import { strict as assert } from 'node:assert';
import { HttpError, assertSameOrigin, corsHeaders, createRateLimiter, httpsRedirectLocation, isAdminUser, requireAdmin, requireResourceOwner, sanitizeCoachPayload, sanitizeText, securityHeaders } from '../server/security.mjs';
import { getPublicProblemContext } from '../server/problem-catalog.mjs';
import { clearSessionCookies, createSessionCookie, createSessionCookies, readRefreshToken, readSessionToken } from '../server/session.mjs';
import { passwordAuth } from '../server/auth.mjs';

const validPayload = { stage: 'concept', mode: 'mentor', language: 'Python 3.12', problemId: 'two-sum', learnerMessage: 'How do I begin?', code: '' };
const clean = sanitizeCoachPayload(validPayload);
assert.equal(clean.learnerMessage, 'How do I begin?');
assert.equal(clean.code, '');
assert.equal(sanitizeText('  hello\u0000 world  ', 30, 'message'), 'hello world');
assert.throws(() => sanitizeCoachPayload({ ...validPayload, language: 'Ruby' }), (error) => error instanceof HttpError && error.status === 400);
assert.throws(() => sanitizeCoachPayload({ ...validPayload, learnerMessage: 'x'.repeat(1601) }), (error) => error instanceof HttpError && error.status === 400);
assert.equal(getPublicProblemContext('two-sum').topic, 'Arrays');
assert.equal(getPublicProblemContext('not-a-real-problem'), null);
assert.equal(isAdminUser({ id: 'learner', appMetadata: {} }), false);
assert.equal(requireAdmin({ id: 'admin', appMetadata: { role: 'admin' } }).id, 'admin');
assert.throws(() => requireAdmin({ id: 'learner', appMetadata: {} }), (error) => error instanceof HttpError && error.status === 403);
assert.equal(requireResourceOwner({ id: 'a' }, { user_id: 'a', id: 's1' }).id, 's1');
assert.throws(() => requireResourceOwner({ id: 'a' }, { user_id: 'b', id: 's2' }), (error) => error instanceof HttpError && error.status === 404);
const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
assert.equal(limiter('learner', 0).allowed, true);
assert.equal(limiter('learner', 1).allowed, true);
assert.equal(limiter('learner', 2).allowed, false);
assert.equal(limiter('learner', 1001).allowed, true);
assert.throws(() => assertSameOrigin({ headers: { origin: 'https://untrusted.example' } }), (error) => error instanceof HttpError && error.status === 403);
assert.match(securityHeaders()['Content-Security-Policy'], /frame-ancestors 'none'/);
assert.equal(corsHeaders({ headers: { origin: 'https://untrusted.example' } })['Access-Control-Allow-Origin'], undefined);
assert.equal(corsHeaders({ headers: { origin: 'http://localhost:4174' } })['Access-Control-Allow-Origin'], 'http://localhost:4174');
assert.equal(readSessionToken({ headers: { cookie: 'other=value; og_session=cookie-token' } }), 'cookie-token');
assert.equal(readSessionToken({ headers: { authorization: 'Bearer header-token', cookie: 'og_session=cookie-token' } }), 'header-token');
assert.equal(readSessionToken({ headers: { cookie: 'og_session=%E0%A4%A' } }), null);
assert.equal(readRefreshToken({ headers: { cookie: 'og_refresh=refresh-token; og_session=cookie-token' } }), 'refresh-token');
assert.match(createSessionCookie('token-value', 120), /HttpOnly; SameSite=Strict; Max-Age=120/);
assert.equal(createSessionCookies('access-token', 'refresh-token', 120).length, 2);
assert.match(createSessionCookies('access-token', 'refresh-token', 120)[1], /og_refresh=refresh-token; Path=\/; HttpOnly; SameSite=Strict; Max-Age=2592000/);
assert.deepEqual(clearSessionCookies().map((cookie) => cookie.split('=')[0]), ['og_session', 'og_refresh']);
const originalForceHttps = process.env.FORCE_HTTPS; const originalTrustProxy = process.env.TRUST_PROXY; const originalPublicOrigin = process.env.PUBLIC_ORIGIN;
process.env.FORCE_HTTPS = 'true'; process.env.TRUST_PROXY = 'true'; process.env.PUBLIC_ORIGIN = 'https://og.example';
assert.equal(httpsRedirectLocation({ headers: { 'x-forwarded-proto': 'http' }, url: '/api/me' }), 'https://og.example/api/me');
assert.equal(httpsRedirectLocation({ headers: { 'x-forwarded-proto': 'https' }, url: '/api/me' }), null);
process.env.FORCE_HTTPS = originalForceHttps; process.env.TRUST_PROXY = originalTrustProxy; process.env.PUBLIC_ORIGIN = originalPublicOrigin;
const originalFetch = globalThis.fetch;
const originalSupabaseUrl = process.env.SUPABASE_URL;
const originalSupabaseAnonKey = process.env.SUPABASE_ANON_KEY;
process.env.SUPABASE_URL = 'https://auth.example.test';
process.env.SUPABASE_ANON_KEY = 'test-anon-key';
globalThis.fetch = async () => new Response(JSON.stringify({ message: 'provider detail must remain private' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
await assert.rejects(
  () => passwordAuth({ action: 'signup', email: 'learner@example.test', password: 'safe-password' }),
  (error) => error instanceof HttpError && error.status === 400 && error.message === 'Account creation was not accepted. Use an email address that can receive a confirmation message, then try again.'
);
await assert.rejects(
  () => passwordAuth({ action: 'signin', email: 'learner@example.test', password: 'safe-password' }),
  (error) => error instanceof HttpError && error.status === 401 && error.message === 'Sign-in was not accepted. Check your details and try again.'
);
globalThis.fetch = originalFetch;
process.env.SUPABASE_URL = originalSupabaseUrl;
process.env.SUPABASE_ANON_KEY = originalSupabaseAnonKey;
console.log('PASS: validation, sanitization, rate limiting, origin, admin roles, and IDOR ownership protection.');
