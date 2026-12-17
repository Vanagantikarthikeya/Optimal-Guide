const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const SAFE_LANGUAGES = new Set(['Python 3.12', 'JavaScript (Node 20)', 'Java 21', 'C++ 23']);
const SAFE_STAGES = new Set(['concept', 'approach', 'pseudocode', 'explanation']);
const SAFE_MODES = new Set(['mentor', 'code_review']);
import { readSessionToken } from './session.mjs';

export class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }

export function securityHeaders() {
  const headers = { 'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' https://challenges.cloudflare.com; connect-src 'self'; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'", 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Resource-Policy': 'same-origin', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' };
  if (process.env.ENABLE_HSTS === 'true') headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains; preload';
  return headers;
}

export function sanitizeText(value, maxLength, field) {
  if (typeof value !== 'string') throw new HttpError(400, `Invalid ${field}.`);
  const clean = value.normalize('NFC').replace(CONTROL_CHARACTERS, '').trim();
  if (!clean || clean.length > maxLength) throw new HttpError(400, `Invalid ${field}.`);
  return clean;
}

export function sanitizeCoachPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new HttpError(400, 'Invalid request body.');
  const stage = sanitizeText(payload.stage, 24, 'hint stage');
  const mode = sanitizeText(payload.mode ?? 'mentor', 24, 'coach mode');
  const language = sanitizeText(payload.language, 40, 'language');
  if (!SAFE_STAGES.has(stage) || !SAFE_MODES.has(mode) || !SAFE_LANGUAGES.has(language)) throw new HttpError(400, 'Unsupported coaching request.');
  const learnerSession = payload.learnerSession && typeof payload.learnerSession === 'object' && !Array.isArray(payload.learnerSession)
    ? { activeSeconds: Number.isFinite(payload.learnerSession.activeSeconds) ? Math.max(0, Math.min(Math.floor(payload.learnerSession.activeSeconds), 86400)) : 0, topicVisits: Math.max(0, Math.min(Math.floor(Number(payload.learnerSession.topicVisits) || 0), 1000)), hintUsage: Math.max(0, Math.min(Math.floor(Number(payload.learnerSession.hintUsage) || 0), 1000)) }
    : null;
  return { stage, mode, language, problemId: sanitizeText(payload.problemId, 80, 'problem ID'), learnerMessage: sanitizeText(payload.learnerMessage, 1600, 'message'), code: payload.code === undefined || payload.code === '' ? '' : sanitizeText(payload.code, 12000, 'code'), learnerSession };
}

export function sanitizeSubmissionPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new HttpError(400, 'Invalid request body.');
  const problemId = sanitizeText(payload.problemId, 80, 'problem ID');
  const language = sanitizeText(payload.language, 40, 'language');
  const source = sanitizeText(payload.source, 30000, 'source code');
  if (!SAFE_LANGUAGES.has(language)) throw new HttpError(400, 'Unsupported language.');
  return { problemId, language, source };
}

export async function readJsonBody(req, maxBytes = 20000) {
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) throw new HttpError(415, 'Expected application/json.');
  let raw = ''; let size = 0;
  for await (const chunk of req) { size += chunk.length; if (size > maxBytes) throw new HttpError(413, 'Request too large.'); raw += chunk; }
  try { return JSON.parse(raw); } catch { throw new HttpError(400, 'Malformed JSON.'); }
}

export function createRateLimiter({ limit = 12, windowMs = 60_000, maxKeys = 10_000 } = {}) {
  const buckets = new Map();
  let nextPruneAt = 0;
  return (key, now = Date.now()) => {
    if (now >= nextPruneAt) {
      for (const [existingKey, values] of buckets) {
        if (!values.some((time) => now - time < windowMs)) buckets.delete(existingKey);
      }
      nextPruneAt = now + windowMs;
    }
    if (!buckets.has(key) && buckets.size >= maxKeys) buckets.delete(buckets.keys().next().value);
    const current = (buckets.get(key) || []).filter((time) => now - time < windowMs);
    if (current.length >= limit) { buckets.set(key, current); return { allowed: false, retryAfter: Math.max(1, Math.ceil((windowMs - (now - current[0])) / 1000)) }; }
    current.push(now); buckets.set(key, current); return { allowed: true, remaining: limit - current.length };
  };
}

export function requestIp(req) { return process.env.TRUST_PROXY === 'true' ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown' : req.socket.remoteAddress || 'unknown'; }
export function allowedOrigins() { const configured = process.env.OG_ALLOWED_ORIGINS; if (configured) return configured.split(',').map((entry) => entry.trim()).filter(Boolean); return process.env.NODE_ENV === 'production' ? [] : ['http://127.0.0.1:4174', 'http://localhost:4174']; }
export function assertSameOrigin(req) { const origin = req.headers.origin; if (!origin) return; if (!allowedOrigins().includes(origin)) throw new HttpError(403, 'Cross-origin request denied.'); }
export function corsHeaders(req) { const origin = req.headers.origin; if (!origin || !allowedOrigins().includes(origin)) return {}; return { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '600', Vary: 'Origin' }; }
export function httpsRedirectLocation(req) { if (process.env.FORCE_HTTPS !== 'true') return null; if (process.env.TRUST_PROXY !== 'true') throw new Error('FORCE_HTTPS requires TRUST_PROXY=true behind a trusted TLS proxy.'); if (String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https') return null; const origin = process.env.PUBLIC_ORIGIN; if (!origin?.startsWith('https://')) throw new Error('PUBLIC_ORIGIN must be an HTTPS URL when FORCE_HTTPS=true.'); return origin.replace(/\/$/, '') + (req.url || '/'); }

export async function requireAuthenticatedUser(req) {
  const token = readSessionToken(req);
  if (!token) throw new HttpError(401, 'Sign in is required.');
  const url = process.env.SUPABASE_URL; const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new HttpError(503, 'Authentication is not configured.');
  let response; try { response = await fetch(`${url.replace(/\/$/, '')}/auth/v1/user`, { headers: { Authorization: `Bearer ${token}`, apikey: anonKey } }); } catch { throw new HttpError(503, 'Authentication service is unavailable.'); }
  if (!response.ok) throw new HttpError(401, 'Sign in is required.');
  const user = await response.json(); if (!user?.id || typeof user.id !== 'string') throw new HttpError(401, 'Sign in is required.');
  return { id: user.id, appMetadata: user.app_metadata || {} };
}

export function isAdminUser(user) {
  const configuredIds = new Set((process.env.OG_ADMIN_USER_IDS || '').split(',').map((id) => id.trim()).filter(Boolean));
  return configuredIds.has(user.id) || user.appMetadata?.role === 'admin';
}
export function requireAdmin(user) { if (!isAdminUser(user)) throw new HttpError(403, 'Administrator access is required.'); return user; }
// Call this after a resource lookup; use 404 to prevent ID enumeration.
export function requireResourceOwner(user, resource) { if (!resource || resource.user_id !== user.id) throw new HttpError(404, 'Resource not found.'); return resource; }
