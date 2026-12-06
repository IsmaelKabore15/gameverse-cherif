import { beforeAll, afterAll, test, expect } from 'bun:test';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';

const db = new PGlite();
const first = '00000000-0000-0000-0000-000000000001';
const second = '00000000-0000-0000-0000-000000000002';
const visitor = '00000000-0000-0000-0000-000000000003';
beforeAll(async () => {
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE SCHEMA auth; CREATE SCHEMA storage;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('test.user',true),'')::uuid $$;
    GRANT USAGE ON SCHEMA auth TO anon,authenticated;
    CREATE TYPE public.app_role AS ENUM ('admin','user');
    CREATE FUNCTION public.has_role(u uuid,r public.app_role) RETURNS boolean LANGUAGE sql AS $$ SELECT r='admin' AND u IN ('${first}'::uuid,'${second}'::uuid) $$;
    CREATE FUNCTION public.touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at=now(); RETURN NEW; END $$;
    CREATE TABLE storage.objects(bucket_id text,name text);
    GRANT USAGE ON SCHEMA storage TO anon,authenticated;
    GRANT SELECT,INSERT,UPDATE,DELETE ON storage.objects TO anon,authenticated;
    ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
  `);
  await db.exec(readFileSync('drizzle/migrations/0003_repair_requests.sql', 'utf8'));
  await db.exec(readFileSync('drizzle/migrations/0004_repair_photo_capability_upload.sql', 'utf8'));
}, 30000);
afterAll(() => db.close());
async function asUser(user: string, sql: string) {
  try {
    await db.exec(`SET ROLE authenticated; SELECT set_config('test.user','${user}',false);`);
    return await db.query(sql);
  } finally { await db.exec('RESET ROLE'); }
}
const insert = `INSERT INTO public.repair_requests(full_name,whatsapp,console_type,service_type,description) VALUES('Client test','0500000000','PS5','Diagnostic','Ne démarre plus')`;
test('a visitor can submit a separate request defaulting to Nouvelle demande', async () => {
  await db.exec('SET ROLE anon');
  try { await db.exec(insert); } finally { await db.exec('RESET ROLE'); }
  const result = await asUser(first, 'SELECT status,service_type FROM public.repair_requests');
  expect(result.rows[0]).toEqual({ status: 'Nouvelle demande', service_type: 'Diagnostic' });
});
test('both owners can read dossiers and use all four requested statuses', async () => {
  for (const status of ['Nouvelle demande', 'En cours', 'Terminée', 'Refusée']) {
    await asUser(second, `UPDATE public.repair_requests SET status='${status}'`);
    expect((await asUser(first, 'SELECT status FROM public.repair_requests')).rows[0]?.['status']).toBe(status);
  }
});
test('a non-owner cannot read or change repair dossiers', async () => {
  expect((await asUser(visitor, 'SELECT id FROM public.repair_requests')).rows).toEqual([]);
  await asUser(visitor, "UPDATE public.repair_requests SET status='Terminée'");
  expect((await asUser(first, 'SELECT status FROM public.repair_requests')).rows[0]?.['status']).toBe('Refusée');
});
test('a visitor cannot submit an already completed repair', async () => {
  await expect(asUser(visitor, insert.replace('description)', 'description,status)').replace("'Ne démarre plus')", "'Ne démarre plus','Terminée')"))).rejects.toThrow();
});
test('only entretien, réparation or diagnostic are accepted as service types', async () => {
  for (const type of ['Entretien', 'Réparation', 'Diagnostic']) await asUser(visitor, insert.replace("'Diagnostic'", `'${type}'`));
  await expect(asUser(visitor, insert.replace("'Diagnostic'", "'Commande'"))).rejects.toThrow();
});
test('anonymous visitors cannot write directly to private repair photo storage', async () => {
  await db.exec('SET ROLE anon');
  try {
    await expect(db.exec("INSERT INTO storage.objects VALUES ('repair-photos','demandes/visitor.jpg')")).rejects.toThrow();
  } finally { await db.exec('RESET ROLE'); }
});
test('signed-in non-owners cannot write to another repair photo namespace', async () => {
  await expect(asUser(visitor, "INSERT INTO storage.objects VALUES ('repair-photos','demandes/another-visitor.jpg')")).rejects.toThrow();
});
test('repair photos remain visible to both owners but not to visitors', async () => {
  await db.exec("INSERT INTO storage.objects VALUES ('repair-photos','demandes/private-photo.jpg')");
  expect((await asUser(visitor, 'SELECT name FROM storage.objects')).rows).toEqual([]);
  for (const owner of [first, second]) {
    expect((await asUser(owner, 'SELECT name FROM storage.objects')).rows).toEqual([{ name: 'demandes/private-photo.jpg' }]);
  }
});