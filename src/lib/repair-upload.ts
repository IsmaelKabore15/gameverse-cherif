// Anonymous visitors receive a short-lived capability, never an auth account.
export const REPAIR_UPLOAD_COOKIE = 'repair_upload';
export const REPAIR_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
const lifetime = 10 * 60 * 1000;
const encoder = new TextEncoder();

async function signingKey(secret: string) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function issueRepairUpload(secret: string, now = Date.now()) {
  const id = crypto.randomUUID();
  const payload = `${id}.${now + lifetime}`;
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', await signingKey(secret), encoder.encode(payload)));
  const signature = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return { id, token: `${payload}.${signature}` };
}

export async function verifyRepairUpload(token: string, id: string, secret: string, now = Date.now()) {
  const parts = token.split('.');
  const [owner, expires, signature] = parts;
  if (parts.length !== 3 || !owner || !expires || !signature || owner !== id || !/^[0-9a-f-]{36}$/.test(owner) || !/^[0-9a-f]{64}$/.test(signature)) return false;
  const expiration = Number(expires);
  if (!Number.isFinite(expiration) || expiration <= now || expiration > now + lifetime) return false;
  const bytes = Uint8Array.from(signature.match(/.{2}/g) ?? [], (pair) => parseInt(pair, 16));
  return crypto.subtle.verify('HMAC', await signingKey(secret), bytes, encoder.encode(`${owner}.${expires}`));
}

export function repairPhotoPath(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) throw new Error('Invalid upload capability');
  return `demandes/${id}.img`;
}

export function validRepairPhoto(photo: File) {
  return photo.size > 0 && photo.size <= REPAIR_PHOTO_MAX_BYTES && photo.type.startsWith('image/');
}