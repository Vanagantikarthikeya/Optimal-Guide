import { strict as assert } from 'node:assert';
import { createOgServer } from '../server/server.mjs';

const originalFetch = globalThis.fetch;
const originalSupabaseUrl = process.env.SUPABASE_URL;
const originalSupabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const originalTurnstileSecret = process.env.TURNSTILE_SECRET_KEY;
process.env.SUPABASE_URL = 'https://auth.example.test';
process.env.SUPABASE_ANON_KEY = 'test-anon-key';
process.env.TURNSTILE_SECRET_KEY = 'test-turnstile-secret';

const upstream = [];
globalThis.fetch = async (url, options = {}) => {
  upstream.push({ url: String(url), options });
  if (String(url).startsWith('http://127.0.0.1:')) return originalFetch(url, options);
  if (String(url).includes('siteverify')) return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  if (String(url).includes('grant_type=password')) return new Response(JSON.stringify({ access_token: 'access-1', refresh_token: 'refresh-1', expires_in: 3600 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  if (String(url).includes('grant_type=refresh_token')) return new Response(JSON.stringify({ access_token: 'access-2', refresh_token: 'refresh-2', expires_in: 3600 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  if (String(url).includes('/logout?scope=local')) return new Response(null, { status: 204 });
  throw new Error(`Unexpected upstream request: ${url}`);
};

const server = createOgServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

try {
  const signIn = await fetch(`${baseUrl}/api/auth/sign-in`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'learner@example.test', password: 'safe-password', captchaToken: 'test-captcha-token' })
  });
  assert.equal(signIn.status, 200);
  const signInCookies = signIn.headers.get('set-cookie') || '';
  assert.match(signInCookies, /og_session=access-1/);
  assert.match(signInCookies, /og_refresh=refresh-1/);
  assert.match(signInCookies, /HttpOnly; SameSite=Strict/);

  const refresh = await fetch(`${baseUrl}/api/auth/refresh`, { method: 'POST', headers: { Cookie: 'og_session=access-1; og_refresh=refresh-1' } });
  assert.equal(refresh.status, 200);
  assert.deepEqual(await refresh.json(), { refreshed: true });
  const refreshedCookies = refresh.headers.get('set-cookie') || '';
  assert.match(refreshedCookies, /og_session=access-2/);
  assert.match(refreshedCookies, /og_refresh=refresh-2/);

  const signOut = await fetch(`${baseUrl}/api/auth/sign-out`, { method: 'POST', headers: { Cookie: 'og_session=access-2; og_refresh=refresh-2' } });
  assert.equal(signOut.status, 200);
  assert.deepEqual(await signOut.json(), { signedOut: true });
  const signOutCookies = signOut.headers.get('set-cookie') || '';
  assert.match(signOutCookies, /og_session=; Path=\/; HttpOnly; SameSite=Strict; Max-Age=0/);
  assert.match(signOutCookies, /og_refresh=; Path=\/; HttpOnly; SameSite=Strict; Max-Age=0/);
  const logoutRequest = upstream.find((request) => request.url.endsWith('/auth/v1/logout?scope=local'));
  assert.equal(new Headers(logoutRequest?.options.headers).get('authorization'), 'Bearer access-2');
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  globalThis.fetch = originalFetch;
  process.env.SUPABASE_URL = originalSupabaseUrl;
  process.env.SUPABASE_ANON_KEY = originalSupabaseAnonKey;
  process.env.TURNSTILE_SECRET_KEY = originalTurnstileSecret;
}

console.log('PASS: HTTP auth rotates HttpOnly cookies and revokes only the local remote session.');
