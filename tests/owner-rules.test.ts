import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';

const db = new PGlite();
const first = '00000000-0000-0000-0000-000000000001';
const second = '00000000-0000-0000-0000-000000000002';
const visitor = '00000000-0000-0000-0000-000000000003';

beforeAll(async () => {
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE SCHEMA auth;
    CREATE TABLE auth.users(id uuid PRIMARY KEY, email text, email_confirmed_at timestamptz, created_at timestamptz DEFAULT now());
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('test.user',true),'')::uuid $$;
    GRANT USAGE ON SCHEMA auth TO authenticated,anon;
    CREATE TYPE public.app_role AS ENUM ('admin','user');
    CREATE TABLE public.user_roles(id uuid DEFAULT gen_random_uuid(),user_id uuid,role public.app_role, UNIQUE(user_id,role));
    CREATE FUNCTION public.touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at=now(); RETURN NEW; END $$;
    INSERT INTO auth.users(id,email,email_confirmed_at) VALUES ('${first}','first@example.test',now());
    INSERT INTO public.user_roles(user_id,role) VALUES ('${first}','admin');
  `);
  await db.exec(readFileSync('drizzle/migrations/0001_shared_owner_access.sql','utf8'));
  await db.exec(`
    CREATE TRIGGER original_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.assign_first_admin();
    INSERT INTO public.owner_slots(slot,email) VALUES(2,'second@example.test');
    INSERT INTO auth.users(id,email) VALUES ('${second}','second@example.test'),('${visitor}','visitor@example.test');
    UPDATE auth.users SET email_confirmed_at=now() WHERE id='${second}';
  `);
}, 30000);
afterAll(() => db.close());

async function asUser(user: string, sql: string) {
  try {
    await db.exec(`SET ROLE authenticated; SELECT set_config('test.user','${user}',false);`);
    return await db.query(sql);
  } finally { await db.exec('RESET ROLE'); }
}

describe('Two independent owners share the same permissions', () => {
  test('exactly two owner slots, never a third', async () => {
    const count = await db.query<{ count: number }>('SELECT count(*)::int AS count FROM public.owner_slots');
    expect(count.rows[0]?.count).toBe(2);
    await expect(db.exec("INSERT INTO public.owner_slots(slot,email) VALUES(3,'third@example.test')")).rejects.toThrow();
  });
  test('both verified owners get the same admin role', async () => {
    const result = await db.query<{ owner1: boolean; owner2: boolean }>(`SELECT public.has_role('${first}','admin') AS owner1,public.has_role('${second}','admin') AS owner2`);
    expect(result.rows[0]).toEqual({ owner1: true, owner2: true });
  });
  test('visitor signup and manual role escalation never grant admin', async () => {
    await db.exec(`UPDATE auth.users SET email_confirmed_at=now() WHERE id='${visitor}'`);
    const result = await db.query<{ allowed: boolean }>(`SELECT public.has_role('${visitor}','admin') AS allowed`);
    expect(result.rows[0]?.allowed).toBe(false);
    await expect(db.exec(`INSERT INTO public.user_roles(user_id,role) VALUES('${visitor}','admin')`)).rejects.toThrow();
  });
  test('unverified approved address does not get owner access', async () => {
    await db.exec(`UPDATE auth.users SET email_confirmed_at=NULL WHERE id='${second}'`);
    const result = await db.query<{ allowed: boolean }>(`SELECT public.has_role('${second}','admin') AS allowed`);
    expect(result.rows[0]?.allowed).toBe(false);
    await db.exec(`UPDATE auth.users SET email_confirmed_at=now() WHERE id='${second}'`);
  });
  test('each owner creates, updates, reads and deletes shared orders', async () => {
    for (const [writer,reader] of [[first,second],[second,first]]) {
      if (!writer || !reader) throw new Error('Missing test owner');
      await asUser(writer,"INSERT INTO public.orders(customer_name,articles,total) VALUES ('Shared customer','Manette × 1',8500)");
      const read = await asUser(reader,'SELECT total FROM public.orders');
      expect(read.rows[0]?.['total']).toBe(8500);
      await asUser(reader,"UPDATE public.orders SET status='Confirmée'");
      const reread = await asUser(writer,'SELECT status FROM public.orders');
      expect(reread.rows[0]?.['status']).toBe('Confirmée');
      await asUser(reader,'DELETE FROM public.orders');
      expect((await asUser(writer,'SELECT id FROM public.orders')).rows).toEqual([]);
    }
  });
  test('both owners manage the same delivery settings', async () => {
    await asUser(first,'INSERT INTO public.site_settings(id) VALUES(1)');
    await asUser(second,'UPDATE public.site_settings SET delivery_fee=3000 WHERE id=1');
    const result = await asUser(first,'SELECT delivery_fee FROM public.site_settings');
    expect(result.rows[0]?.['delivery_fee']).toBe(3000);
    await asUser(first,'UPDATE public.site_settings SET delivery_fee=2000 WHERE id=1');
    expect((await asUser(second,'SELECT delivery_fee FROM public.site_settings')).rows[0]?.['delivery_fee']).toBe(2000);
  });
  test('clients cannot read orders or change shared settings', async () => {
    expect((await asUser(visitor,'SELECT id FROM public.orders')).rows).toEqual([]);
    await expect(asUser(visitor,"INSERT INTO public.orders(customer_name,articles,total) VALUES('Client','Test',1)")).rejects.toThrow();
    await asUser(visitor,'UPDATE public.site_settings SET delivery_fee=999 WHERE id=1');
    expect((await asUser(first,'SELECT delivery_fee FROM public.site_settings')).rows[0]?.['delivery_fee']).toBe(2000);
  });
});