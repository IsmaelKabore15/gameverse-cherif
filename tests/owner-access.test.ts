import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const config = readFileSync('public/js/config.js', 'utf8');
const url = config.match(/url:\s*"([^"]+)"/)?.[1];
const key = config.match(/key:\s*"([^"]+)"/)?.[1];
if (!url || !key) throw new Error('Public configuration missing');
const headers = { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=representation' };

describe('Visitors never have owner permissions', () => {
  test('cannot read private orders', async () => {
    const response = await fetch(`${url}/rest/v1/orders?select=id`, { headers });
    if (response.ok) expect(await response.json()).toEqual([]);
    else expect([401,403]).toContain(response.status);
  });
  test('cannot read owner identities', async () => {
    const response = await fetch(`${url}/rest/v1/owner_slots?select=slot`, { headers });
    if (response.ok) expect(await response.json()).toEqual([]);
    else expect([401,403]).toContain(response.status);
  });
  test('cannot add orders', async () => {
    const response = await fetch(`${url}/rest/v1/orders`, { method: 'POST', headers, body: JSON.stringify({ customer_name: 'Unauthorized test', articles: 'Test', total: 1 }) });
    expect(response.ok).toBe(false);
  });
  test('cannot change shared settings', async () => {
    const response = await fetch(`${url}/rest/v1/site_settings?id=eq.1`, { method: 'PATCH', headers, body: JSON.stringify({ delivery_fee: 2000 }) });
    if (response.ok) expect(await response.json()).toEqual([]);
    else expect([401,403]).toContain(response.status);
  });
  test('cannot grant owner permissions', async () => {
    const response = await fetch(`${url}/rest/v1/user_roles`, { method: 'POST', headers, body: JSON.stringify({ user_id: '00000000-0000-0000-0000-000000000001', role: 'admin' }) });
    expect(response.ok).toBe(false);
  });
});