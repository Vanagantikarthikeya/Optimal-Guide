import { strict as assert } from 'node:assert';
import { HttpError } from '../server/security.mjs';
import { passwordAuth, refreshAuthSession, revokeAuthSession } from '../server/auth.mjs';

const originalFetch = globalThis.fetch;
const originalSupabaseUrl = process.env.SUPABASE_URL;
const originalSupabaseAnonKey = process.env.SUPABASE_ANON_KEY;
process.env.SUPABASE_URL = 'https://auth.example.test';
process.env.SUPABASE_ANON_KEY = 'test-anon-key';

try {
  const requests = [];
  globalThis.fetch = async (url, options = {}) => {
    requests.push({ url, options });
    if (String(url).includes('grant_type=password')) return new Response(JSON.stringify({ access_token: 'access-1', refresh_token: 'refresh-1', expires_in: 3600 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (String(url).includes('grant_type=refresh_token')) return new Response(JSON.stringify({ access_token: 'access-2', refresh_token: 'refresh-2', expires_in: 3600 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if (String(url).includes('/logout?scope=local')) return new Response(null, { status: 204 });
    throw new Error(`Unexpected auth request: ${url}`);
  };
  const signIn = await passwordAuth({ action: 'signin', email: 'learner@example.test', password: 'safe-password' });
  assert.deepEqual(signIn, { accessToken: 'access-1', refreshToken: 'refresh-1', expiresIn: 3600, requiresEmailConfirmation: false });
  const refreshed = await refreshAuthSession('refresh-1');
  assert.deepEqual(refreshed, { accessToken: 'access-2', refreshToken: 'refresh-2', expiresIn: 3600 });
  await revokeAuthSession('access-2');
  assert.equal(requests[1].options.body, JSON.stringify({ refresh_token: 'refresh-1' }));
  assert.equal(requests[2].options.headers.Authorization, 'Bearer access-2');
  assert.match(requests[2].url, /\/logout\?scope=local$/);
  globalThis.fetch = async () => new Response(JSON.stringify({ error: 'bad refresh' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  await assert.rejects(() => refreshAuthSession('stale-refresh'), (error) => error instanceof HttpError && error.status === 401 && error.message === 'Your session has ended. Sign in again.');
} finally {
  globalThis.fetch = originalFetch;
  process.env.SUPABASE_URL = originalSupabaseUrl;
  process.env.SUPABASE_ANON_KEY = originalSupabaseAnonKey;
}

console.log('PASS: password sessions rotate securely and sign-out revokes only the local remote session.');
