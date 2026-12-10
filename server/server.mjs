import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { createGeminiHint } from './gemini-coach.mjs';
import { HttpError, assertSameOrigin, corsHeaders, createRateLimiter, httpsRedirectLocation, isAdminUser, readJsonBody, requestIp, requireAdmin, requireAuthenticatedUser, sanitizeCoachPayload, securityHeaders } from './security.mjs';
import { getPublicProblemContext } from './problem-catalog.mjs';
const root = resolve('dist');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const apiLimiter = createRateLimiter({ limit: Number(process.env.API_RATE_LIMIT || 12), windowMs: 60_000 });
function sendJson(req, res, status, body, extra = {}) { res.writeHead(status, { ...securityHeaders(), ...corsHeaders(req), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }); res.end(JSON.stringify(body)); }
createServer(async (req, res) => {
  try { const redirect = httpsRedirectLocation(req); if (redirect) { res.writeHead(308, { ...securityHeaders(), Location: redirect }); return res.end(); } } catch { return sendJson(req, res, 503, { error: 'Secure transport is not configured.' }); }
  const path = req.url?.split('?')[0] || '/';
  if (path.startsWith('/api/')) {
    try { assertSameOrigin(req); } catch (error) { return sendJson(req, res, 403, { error: 'Cross-origin request denied.' }); }
    if (req.method === 'OPTIONS') { res.writeHead(204, { ...securityHeaders(), ...corsHeaders(req), 'Cache-Control': 'no-store' }); return res.end(); }
    const rate = apiLimiter(requestIp(req));
    if (!rate.allowed) return sendJson(req, res, 429, { error: 'Too many requests. Please try again shortly.' }, { 'Retry-After': String(rate.retryAfter) });
    try {
      const user = await requireAuthenticatedUser(req);
      if (req.method === 'GET' && path === '/api/me') return sendJson(req, res, 200, { user: { id: user.id, isAdmin: isAdminUser(user) } });
      if (path.startsWith('/api/admin/')) { requireAdmin(user); return sendJson(req, res, 404, { error: 'API route not found.' }); }
      if (req.method === 'POST' && path === '/api/coach') { const body = sanitizeCoachPayload(await readJsonBody(req)); const problem = getPublicProblemContext(body.problemId); if (!problem) return sendJson(req, res, 404, { error: 'Problem not found.' }); const hint = await createGeminiHint({ ...body, problem }); return sendJson(req, res, 200, { hint }); }
      return sendJson(req, res, 404, { error: 'API route not found.' });
    } catch (error) { const status = error instanceof HttpError ? error.status : 503; return sendJson(req, res, status, { error: error instanceof HttpError ? error.message : 'Service temporarily unavailable.' }); }
  }
  const file = resolve(root, '.' + (path === '/' ? '/index.html' : path));
  if (!file.startsWith(root)) return sendJson(req, res, 403, { error: 'Forbidden' });
  try { const data = await readFile(file); res.writeHead(200, { ...securityHeaders(), 'Content-Type': types[extname(file)] || 'application/octet-stream' }); res.end(data); }
  catch { try { const page = await readFile(resolve(root, '404.html')); res.writeHead(404, { ...securityHeaders(), 'Content-Type': types['.html'] }); res.end(page); } catch { sendJson(req, res, 404, { error: 'Not found.' }); } }
}).listen(process.env.PORT || 4174, '127.0.0.1', () => console.log('OG server running.'));
