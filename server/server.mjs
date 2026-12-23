import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve } from 'node:path';
import { createGeminiHint } from './gemini-coach.mjs';
import { HttpError, assertSameOrigin, corsHeaders, createRateLimiter, httpsRedirectLocation, isAdminUser, readJsonBody, requestIp, requireAdmin, requireAuthenticatedUser, sanitizeCoachPayload, sanitizeSubmissionPayload, sanitizeText, securityHeaders } from './security.mjs';
import { getPublicProblemContext } from './problem-catalog.mjs';
import { catalogFromDatabase, profileFromDatabase, publicCatalogFromDatabase, supabaseRest } from './supabase-rest.mjs';
import { enqueueIsolatedSubmission, judgeConfigured } from './judge-adapter.mjs';
import { createGoogleOAuthAttempt, exchangeGoogleAuthorizationCode, passwordAuth, refreshAuthSession, requestPasswordRecovery, resendConfirmation, revokeAuthSession, sanitizeCredentials, sanitizeEmailRequest, sanitizeRecoveryTokenHash, sanitizeRecoveryTokens, updatePassword, verifyRecoverySession, verifyRecoveryTokenHash } from './auth.mjs';
import { verifyTurnstile } from './turnstile.mjs';
import { clearOAuthAttemptCookies, clearSessionCookies, createOAuthAttemptCookies, createSessionCookies, readOAuthAttempt, readRefreshToken, readSessionToken } from './session.mjs';
const root = resolve('dist');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const apiLimiter = createRateLimiter({ limit: Number(process.env.API_RATE_LIMIT || 12), windowMs: 60_000 });
function sendJson(req, res, status, body, extra = {}) { res.writeHead(status, { ...securityHeaders(), ...corsHeaders(req), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }); res.end(JSON.stringify(body)); }
function redirect(res, location, cookies = []) { res.writeHead(302, { ...securityHeaders(), Location: location, 'Cache-Control': 'no-store', ...(cookies.length ? { 'Set-Cookie': cookies } : {}) }); res.end(); }
function isInsideRoot(file) { const path = relative(root, file); return path && !path.startsWith('..') && !isAbsolute(path); }

export function createOgServer() { return createServer(async (req, res) => {
  try { const redirect = httpsRedirectLocation(req); if (redirect) { res.writeHead(308, { ...securityHeaders(), Location: redirect }); return res.end(); } } catch { return sendJson(req, res, 503, { error: 'Secure transport is not configured.' }); }
  const path = req.url?.split('?')[0] || '/';
  if (req.method === 'GET' && path === '/healthz') return sendJson(req, res, 200, { status: 'ok' });
  if (path.startsWith('/api/')) {
    try { assertSameOrigin(req); } catch (error) { return sendJson(req, res, 403, { error: 'Cross-origin request denied.' }); }
    if (req.method === 'OPTIONS') { res.writeHead(204, { ...securityHeaders(), ...corsHeaders(req), 'Cache-Control': 'no-store' }); return res.end(); }
    const rate = apiLimiter(requestIp(req));
    if (!rate.allowed) return sendJson(req, res, 429, { error: 'Too many requests. Please try again shortly.' }, { 'Retry-After': String(rate.retryAfter) });
    try {
      // Unauthenticated account actions are rate-limited and same-origin.
      // Password actions use Turnstile; Google uses provider authentication plus PKCE/state.
      if (req.method === 'GET' && path === '/api/auth/google') {
        const attempt = createGoogleOAuthAttempt();
        return redirect(res, attempt.authorizationUrl, createOAuthAttemptCookies(attempt.state, attempt.verifier));
      }
      if (req.method === 'POST' && (path === '/api/auth/sign-in' || path === '/api/auth/sign-up')) {
        const body = sanitizeCredentials(await readJsonBody(req));
        await verifyTurnstile(body.captchaToken, requestIp(req));
        const result = await passwordAuth({ action: path.endsWith('sign-up') ? 'signup' : 'signin', ...body });
        const headers = result.accessToken ? { 'Set-Cookie': createSessionCookies(result.accessToken, result.refreshToken, result.expiresIn) } : {};
        return sendJson(req, res, 200, { requiresEmailConfirmation: result.requiresEmailConfirmation }, headers);
      }
      if (req.method === 'POST' && path === '/api/auth/refresh') {
        const result = await refreshAuthSession(readRefreshToken(req));
        return sendJson(req, res, 200, { refreshed: true }, { 'Set-Cookie': createSessionCookies(result.accessToken, result.refreshToken, result.expiresIn) });
      }
      if (req.method === 'POST' && (path === '/api/auth/password-reset' || path === '/api/auth/resend-confirmation')) {
        const body = sanitizeEmailRequest(await readJsonBody(req));
        await verifyTurnstile(body.captchaToken, requestIp(req));
        if (path.endsWith('password-reset')) await requestPasswordRecovery(body.email); else await resendConfirmation(body.email);
        return sendJson(req, res, 200, { requested: true });
      }
      if (req.method === 'POST' && path === '/api/auth/recovery-session') {
        const tokens = sanitizeRecoveryTokens(await readJsonBody(req));
        const result = await verifyRecoverySession(tokens.accessToken, tokens.refreshToken);
        return sendJson(req, res, 200, { recovered: true }, { 'Set-Cookie': createSessionCookies(result.accessToken, result.refreshToken) });
      }
      if (req.method === 'POST' && path === '/api/auth/recovery-verify') {
        const tokenHash = sanitizeRecoveryTokenHash(await readJsonBody(req));
        const result = await verifyRecoveryTokenHash(tokenHash);
        return sendJson(req, res, 200, { recovered: true }, { 'Set-Cookie': createSessionCookies(result.accessToken, result.refreshToken, result.expiresIn) });
      }
      if (req.method === 'GET' && path === '/api/public-config') return sendJson(req, res, 200, { turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || null });
      // Published catalog metadata is deliberately public. Drafts, tests,
      // editorials, learner activity, and submissions remain authenticated.
      if (req.method === 'GET' && path === '/api/catalog') return sendJson(req, res, 200, { problems: await publicCatalogFromDatabase() }, { 'Cache-Control': 'public, max-age=60' });
      if (req.method === 'POST' && path === '/api/auth/sign-out') {
        await revokeAuthSession(readSessionToken(req));
        return sendJson(req, res, 200, { signedOut: true }, { 'Set-Cookie': clearSessionCookies() });
      }
      const user = await requireAuthenticatedUser(req);
      if (req.method === 'POST' && path === '/api/auth/password-update') {
        const body = await readJsonBody(req);
        const password = sanitizeText(body.password, 128, 'password');
        if (password.length < 8) throw new HttpError(400, 'Choose a password with at least 8 characters.');
        await updatePassword(readSessionToken(req), password);
        return sendJson(req, res, 200, { updated: true });
      }
      if (req.method === 'GET' && path === '/api/me') {
        const profile = await profileFromDatabase(req, user.id);
        return sendJson(req, res, 200, { user: { id: user.id, isAdmin: isAdminUser(user) }, profile, judge: { enabled: judgeConfigured() } });
      }
      if (req.method === 'PATCH' && path === '/api/profile') {
        const body = await readJsonBody(req);
        const displayName = body.displayName === undefined ? null : String(body.displayName).normalize('NFC').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 80);
        const targetRole = body.targetRole === undefined ? null : String(body.targetRole).normalize('NFC').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 80);
        const preferredLanguages = Array.isArray(body.preferredLanguages) ? body.preferredLanguages.filter((item) => typeof item === 'string' && ['Python 3.12', 'JavaScript (Node 20)', 'Java 21', 'C++ 23'].includes(item)).slice(0, 4) : [];
        const mentorInsightsConsent = body.mentorInsightsConsent === true;
        const rows = await supabaseRest(req, 'user_profiles?on_conflict=user_id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=representation', body: { user_id: user.id, display_name: displayName || null, target_role: targetRole || null, preferred_languages: preferredLanguages, mentor_insights_consent: mentorInsightsConsent } });
        return sendJson(req, res, 200, { profile: rows[0] || null });
      }
      if (req.method === 'POST' && path === '/api/submissions') {
        if (!judgeConfigured()) throw new HttpError(503, 'Verified submissions are not enabled: the isolated judge is not configured.');
        const body = sanitizeSubmissionPayload(await readJsonBody(req, 32000));
        const catalog = await catalogFromDatabase(req);
        const problem = catalog.find((entry) => entry.id === body.problemId);
        const version = problem?.versions?.[0];
        if (!version) throw new HttpError(404, 'Problem version not found.');
        const rows = await supabaseRest(req, 'submissions', { method: 'POST', prefer: 'return=representation', body: { user_id: user.id, problem_version_id: version.id, language: body.language, source: body.source, runner_version: version.runnerVersion, status: 'QUEUED' } });
        const submission = rows[0];
        if (!submission?.id) throw new HttpError(503, 'Unable to queue submission.');
        const job = await enqueueIsolatedSubmission({ submissionId: submission.id, language: body.language, source: body.source, runnerVersion: version.runnerVersion });
        return sendJson(req, res, 202, { submission: { id: submission.id, status: 'QUEUED', jobId: job.id } });
      }
      if (path.startsWith('/api/admin/')) { requireAdmin(user); return sendJson(req, res, 404, { error: 'API route not found.' }); }
      if (req.method === 'POST' && path === '/api/coach') { const body = sanitizeCoachPayload(await readJsonBody(req)); const problem = getPublicProblemContext(body.problemId); if (!problem) return sendJson(req, res, 404, { error: 'Problem not found.' }); const hint = await createGeminiHint({ ...body, problem }); return sendJson(req, res, 200, { hint }); }
      return sendJson(req, res, 404, { error: 'API route not found.' });
    } catch (error) { const status = error instanceof HttpError ? error.status : 503; return sendJson(req, res, status, { error: error instanceof HttpError ? error.message : 'Service temporarily unavailable.' }); }
  }
  if (req.method === 'GET' && path === '/auth/callback') {
    const callback = new URL(req.url || '/', 'http://localhost');
    try {
      const result = await exchangeGoogleAuthorizationCode({ code: callback.searchParams.get('code'), state: callback.searchParams.get('state'), attempt: readOAuthAttempt(req) });
      return redirect(res, '/#profile?auth=google', [...createSessionCookies(result.accessToken, result.refreshToken, result.expiresIn), ...clearOAuthAttemptCookies()]);
    } catch {
      return redirect(res, '/#profile?auth=google-error', clearOAuthAttemptCookies());
    }
  }
  // Supabase recovery emails return here with credentials in the URL fragment.
  // Serve the single-page app without handing that fragment to the web server.
  const file = resolve(root, '.' + (path === '/' || path === '/auth/recovery' ? '/index.html' : path));
  if (!isInsideRoot(file)) return sendJson(req, res, 403, { error: 'Forbidden' });
  try { const data = await readFile(file); res.writeHead(200, { ...securityHeaders(), 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache, max-age=0, must-revalidate' }); res.end(data); }
  catch { try { const page = await readFile(resolve(root, '404.html')); res.writeHead(404, { ...securityHeaders(), 'Content-Type': types['.html'] }); res.end(page); } catch { sendJson(req, res, 404, { error: 'Not found.' }); } }
}); }

if (process.argv[1] && resolve(process.argv[1]) === resolve('server/server.mjs')) {
  // Cloud hosts (including Railway) must receive connections on all interfaces.
  // HOST remains configurable for an intentionally local-only environment.
  createOgServer().listen(process.env.PORT || 4174, process.env.HOST || '0.0.0.0', () => console.log('OG server running.'));
}
