import { strict as assert } from 'node:assert';
import { createOgServer } from '../server/server.mjs';

const originalFetch = globalThis.fetch;
const savedEnvironment = Object.fromEntries(['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'TURNSTILE_SECRET_KEY', 'PUBLIC_ORIGIN'].map((key) => [key, process.env[key]]));
Object.assign(process.env, {
  SUPABASE_URL: 'https://auth.example.test',
  SUPABASE_ANON_KEY: 'test-anon-key',
  TURNSTILE_SECRET_KEY: 'test-turnstile-secret',
  PUBLIC_ORIGIN: 'http://127.0.0.1:4175'
});

const upstream = [];
globalThis.fetch = async (url, options = {}) => {
  const address = String(url);
  if (address.startsWith('http://127.0.0.1:')) return originalFetch(url, options);
  upstream.push({ url: address, options });
  if (address.includes('siteverify')) return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  if (address.endsWith('/auth/v1/recover') || address.endsWith('/auth/v1/resend')) return new Response(JSON.stringify({}), { status: 200, headers: { 'Content-Type': 'application/json' } });
  if (address.endsWith('/auth/v1/verify')) return new Response(JSON.stringify({ access_token: 'verified-access', refresh_token: 'verified-refresh', expires_in: 3600 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  if (address.endsWith('/auth/v1/user')) return new Response(JSON.stringify({ id: 'recovery-user' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  throw new Error(`Unexpected upstream request: ${address}`);
};

const server = createOgServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

async function post(path, body, headers = {}) {
  return fetch(`${baseUrl}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
}

try {
  const reset = await post('/api/auth/password-reset', { email: 'learner@example.test', captchaToken: 'test-captcha-token' });
  assert.equal(reset.status, 200);
  assert.deepEqual(await reset.json(), { requested: true });

  const resend = await post('/api/auth/resend-confirmation', { email: 'learner@example.test', captchaToken: 'test-captcha-token' });
  assert.equal(resend.status, 200);
  assert.deepEqual(await resend.json(), { requested: true });

  const recoveryRequest = upstream.find((request) => request.url.endsWith('/auth/v1/recover'));
  assert.deepEqual(JSON.parse(recoveryRequest.options.body), { email: 'learner@example.test', redirect_to: 'http://127.0.0.1:4175/auth/recovery' });
  const resendRequest = upstream.find((request) => request.url.endsWith('/auth/v1/resend'));
  assert.deepEqual(JSON.parse(resendRequest.options.body), { type: 'signup', email: 'learner@example.test', options: { emailRedirectTo: 'http://127.0.0.1:4175/auth/recovery' } });

  const recovery = await post('/api/auth/recovery-session', { accessToken: 'recovery-access', refreshToken: 'recovery-refresh' });
  assert.equal(recovery.status, 200);
  assert.deepEqual(await recovery.json(), { recovered: true });
  const recoveryCookies = recovery.headers.get('set-cookie') || '';
  assert.match(recoveryCookies, /og_session=recovery-access/);
  assert.match(recoveryCookies, /og_refresh=recovery-refresh/);

  const verifiedRecovery = await post('/api/auth/recovery-verify', { tokenHash: 'recovery-token-hash' });
  assert.equal(verifiedRecovery.status, 200);
  assert.deepEqual(await verifiedRecovery.json(), { recovered: true });
  const verifiedCookies = verifiedRecovery.headers.get('set-cookie') || '';
  assert.match(verifiedCookies, /og_session=verified-access/);
  assert.match(verifiedCookies, /og_refresh=verified-refresh/);
  const verifyRequest = upstream.find((request) => request.url.endsWith('/auth/v1/verify'));
  assert.deepEqual(JSON.parse(verifyRequest.options.body), { token_hash: 'recovery-token-hash', type: 'recovery' });

  const tooShort = await post('/api/auth/password-update', { password: 'short' }, { Cookie: 'og_session=recovery-access' });
  assert.equal(tooShort.status, 400);
  assert.deepEqual(await tooShort.json(), { error: 'Choose a password with at least 8 characters.' });

  const update = await post('/api/auth/password-update', { password: 'new-safe-password' }, { Cookie: 'og_session=recovery-access' });
  assert.equal(update.status, 200);
  assert.deepEqual(await update.json(), { updated: true });
  const updateRequest = upstream.find((request) => request.url.endsWith('/auth/v1/user') && request.options.method === 'PUT');
  assert.equal(new Headers(updateRequest.options.headers).get('authorization'), 'Bearer recovery-access');
  assert.deepEqual(JSON.parse(updateRequest.options.body), { password: 'new-safe-password' });
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  globalThis.fetch = originalFetch;
  for (const [key, value] of Object.entries(savedEnvironment)) {
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
  }
}

console.log('PASS: password recovery and confirmation resend protect email privacy and update only an authenticated recovery session.');
