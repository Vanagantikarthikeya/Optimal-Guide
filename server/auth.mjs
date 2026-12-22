import { HttpError, sanitizeText } from './security.mjs';

function authConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new HttpError(503, 'Supabase authentication is not configured.');
  return { url, anonKey };
}

export function sanitizeCredentials(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new HttpError(400, 'Invalid request body.');
  const email = sanitizeText(payload.email, 254, 'email').toLowerCase();
  const password = sanitizeText(payload.password, 128, 'password');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) throw new HttpError(400, 'Enter a valid email and a password of at least 8 characters.');
  return { email, password, captchaToken: sanitizeText(payload.captchaToken, 4096, 'captcha token') };
}

export async function passwordAuth({ action, email, password }) {
  const { url, anonKey } = authConfig();
  const endpoint = action === 'signup' ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password';
  let response;
  try {
    response = await fetch(`${url}${endpoint}`, { method: 'POST', headers: { apikey: anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  } catch { throw new HttpError(503, 'Authentication service is unavailable.'); }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 429) throw new HttpError(429, 'Too many account attempts. Please wait a moment and try again.');
    if (response.status >= 500) throw new HttpError(503, 'Authentication service is unavailable.');
    // Keep provider details private so account existence cannot be inferred, but
    // name the action correctly and explain why a sign-up needs a usable inbox.
    if (action === 'signup') throw new HttpError(400, 'Account creation was not accepted. Use an email address that can receive a confirmation message, then try again.');
    throw new HttpError(401, 'Sign-in was not accepted. Check your details and try again.');
  }
  return { accessToken: result.access_token || null, refreshToken: result.refresh_token || null, expiresIn: result.expires_in || null, requiresEmailConfirmation: !result.access_token };
}

export async function refreshAuthSession(refreshToken) {
  if (!refreshToken) throw new HttpError(401, 'Your session has ended. Sign in again.');
  const { url, anonKey } = authConfig();
  let response;
  try {
    response = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { apikey: anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: refreshToken }) });
  } catch { throw new HttpError(503, 'Authentication service is unavailable.'); }
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.access_token || !result.refresh_token) {
    if (response.status === 429) throw new HttpError(429, 'Too many session refresh attempts. Please wait a moment and try again.');
    if (response.status >= 500) throw new HttpError(503, 'Authentication service is unavailable.');
    throw new HttpError(401, 'Your session has ended. Sign in again.');
  }
  return { accessToken: result.access_token, refreshToken: result.refresh_token, expiresIn: result.expires_in || null };
}

export async function revokeAuthSession(accessToken) {
  if (!accessToken) return;
  const { url, anonKey } = authConfig();
  let response;
  try {
    response = await fetch(`${url}/auth/v1/logout?scope=local`, { method: 'POST', headers: { apikey: anonKey, Authorization: `Bearer ${accessToken}` } });
  } catch { throw new HttpError(503, 'Authentication service is unavailable.'); }
  if (response.ok || response.status === 401) return;
  if (response.status === 429) throw new HttpError(429, 'Too many account requests. Please wait a moment and try again.');
  throw new HttpError(503, 'Authentication service is unavailable.');
}
