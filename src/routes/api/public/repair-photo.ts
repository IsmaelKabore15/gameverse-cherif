import { createFileRoute } from '@tanstack/react-router';
import { issueRepairUpload, verifyRepairUpload, repairPhotoPath, validRepairPhoto, REPAIR_UPLOAD_COOKIE, REPAIR_PHOTO_MAX_BYTES } from '@/lib/repair-upload';

const failure = (status: number) => Response.json({ error: 'Envoi impossible pour le moment.' }, { status, headers: { 'Cache-Control': 'no-store' } });

export const Route = createFileRoute('/api/public/repair-photo')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // Only the site's own form can request a browser-bound upload capability.
        if (request.headers.get('Sec-Fetch-Site') !== 'same-origin') return failure(403);
        const secret = process.env['REPAIR_UPLOAD_SIGNING_SECRET'];
        if (!secret) return failure(503);
        const { id, token } = await issueRepairUpload(secret);
        const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
        return Response.json({ id }, { headers: {
          'Cache-Control': 'no-store',
          'Set-Cookie': `${REPAIR_UPLOAD_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api/public/repair-photo; Max-Age=600${secure}`,
        } });
      },
      POST: async ({ request }) => {
        const secret = process.env['REPAIR_UPLOAD_SIGNING_SECRET'];
        if (!secret) return failure(503);
        if (request.headers.get('Origin') !== new URL(request.url).origin) return failure(403);
        const id = request.headers.get('X-Repair-Upload') ?? '';
        const token = (request.headers.get('Cookie') ?? '').split(';').map((part) => part.trim()).find((part) => part.startsWith(`${REPAIR_UPLOAD_COOKIE}=`))?.slice(REPAIR_UPLOAD_COOKIE.length + 1) ?? '';
        // Verify possession and signature before accessing the privileged client.
        if (!await verifyRepairUpload(token, id, secret)) return failure(403);
        if (!request.headers.get('Content-Type')?.startsWith('multipart/form-data;')) return failure(400);
        try {
          const reader = request.body?.getReader();
          if (!reader) return failure(400);
          const chunks: Uint8Array[] = [];
          let size = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > REPAIR_PHOTO_MAX_BYTES + 64 * 1024) {
              await reader.cancel();
              return failure(413);
            }
            chunks.push(value);
          }
          const bytes = new Uint8Array(size);
          let offset = 0;
          for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
          const form = await new Response(bytes, { headers: { 'Content-Type': request.headers.get('Content-Type') ?? '' } }).formData();
          const photo = form.get('photo');
          if (!(photo instanceof File) || !validRepairPhoto(photo)) return failure(400);
          const path = repairPhotoPath(id);
          const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
          // A capability can create exactly one object, never overwrite any object.
          const { error } = await supabaseAdmin.storage.from('repair-photos').upload(path, photo, { contentType: photo.type, upsert: false });
          if (error) return failure(409);
          return Response.json({ path }, { headers: { 'Cache-Control': 'no-store', 'Set-Cookie': `${REPAIR_UPLOAD_COOKIE}=; HttpOnly; SameSite=Strict; Path=/api/public/repair-photo; Max-Age=0` } });
        } catch { return failure(500); }
      },
    },
  },
});