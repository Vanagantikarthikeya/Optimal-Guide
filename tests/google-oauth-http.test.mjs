import { strict as assert } from 'node:assert';
import { createOgServer } from '../server/server.mjs';

const originalFetch = globalThis.fetch;
const savedEnvironment = Object.fromEntries(['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'PUBLIC_ORIGIN'].map((key) => [key, process.env[key]]));
Object.assign(process.env, {
  SUPABASE_URL: 'https://auth.example.test',
  SUPABASE_ANON_KEY: 'test-anon-key',
  PUBLIC_ORIGIN: 'http://127.0.0.1:4175'
});

const upstream = [];
globalThis.fetch = async (url, options = {}) => {
  const address = String(url);
  if (address.startsWith('http://127.0.0.1:')) return originalFetch(url, options);
  upstream.push({ url: address, options });
  if (address.includes('grant_type=pkce')) return new Response(JSON.stringify({ access_token: 'google-access', refresh_token: 'google-refresh', expires_in: 3600 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  throw new Error(`Unexpected upstream request: ${address}`);
};

const server = createOgServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

try {
  const start = await fetch(`${baseUrl}/api/auth/google`, { redirect: 'manual' });
  assert.equal(start.status, 302);
  const authorize = new URL(start.headers.get('location'));
  assert.equal(authorize.origin, 'https://auth.example.test');
  assert.equal(authorize.pathname, '/auth/v1/authorize');
  assert.equal(authorize.searchParams.get('provider'), 'google');
  assert.equal(authorize.searchParams.get('redirect_to'), 'http://127.0.0.1:4175/auth/callback');
  assert.equal(authorize.searchParams.get('code_challenge_method'), 'S256');
  assert.ok(authorize.searchParams.get('code_challenge'));
  const startCookies = start.headers.get('set-cookie') || '';
  const state = /og_oauth_state=([^;]+)/.exec(startCookies)?.[1];
  const verifier = /og_oauth_verifier=([^;]+)/.exec(startCookies)?.[1];
  assert.ok(state);
  assert.ok(verifier);
  assert.match(startCookies, /HttpOnly; SameSite=Lax; Max-Age=600/);

  const callback = await fetch(`${baseUrl}/auth/callback?code=google-code&state=${state}`, { redirect: 'manual', headers: { Cookie: `og_oauth_state=${state}; og_oauth_verifier=${verifier}` } });
  assert.equal(callback.status, 302);
  assert.equal(callback.headers.get('location'), '/#profile?auth=google');
  const callbackCookies = callback.headers.get('set-cookie') || '';
  assert.match(callbackCookies, /og_session=google-access/);
  assert.match(callbackCookies, /og_refresh=google-refresh/);
  assert.match(callbackCookies, /og_oauth_state=; Path=\/auth\/callback; HttpOnly; SameSite=Lax; Max-Age=0/);
  const exchange = upstream.find((request) => request.url.includes('grant_type=pkce'));
  assert.deepEqual(JSON.parse(exchange.options.body), { auth_code: 'google-code', code_verifier: decodeURIComponent(verifier) });

  const invalidState = await fetch(`${baseUrl}/auth/callback?code=google-code&state=wrong-state`, { redirect: 'manual', headers: { Cookie: `og_oauth_state=${state}; og_oauth_verifier=${verifier}` } });
  assert.equal(invalidState.status, 302);
  assert.equal(invalidState.headers.get('location'), '/#profile?auth=google-error');
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  globalThis.fetch = originalFetch;
  for (const [key, value] of Object.entries(savedEnvironment)) {
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
  }
}

console.log('PASS: Google OAuth uses PKCE, one-time state verification, and server-only session cookies.');
