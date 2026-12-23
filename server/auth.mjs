import { HttpError, sanitizeText } from './security.mjs';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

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

export function sanitizeEmailRequest(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new HttpError(400, 'Invalid request body.');
  const email = sanitizeText(payload.email, 254, 'email').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  return { email, captchaToken: sanitizeText(payload.captchaToken, 4096, 'captcha token') };
}

export function sanitizeRecoveryTokens(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new HttpError(400, 'Invalid recovery session.');
  return { accessToken: sanitizeText(payload.accessToken, 4096, 'recovery token'), refreshToken: sanitizeText(payload.refreshToken, 4096, 'recovery token') };
}

export function sanitizeRecoveryTokenHash(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new HttpError(400, 'Invalid recovery link.');
  return sanitizeText(payload.tokenHash, 4096, 'recovery token');
}

function emailRedirectUrl() {
  const origin = process.env.PUBLIC_ORIGIN?.replace(/\/$/, '');
  return origin?.startsWith('http') ? `${origin}/auth/recovery` : undefined;
}

function publicOrigin() {
  const origin = process.env.PUBLIC_ORIGIN?.replace(/\/$/, '');
  if (!origin?.startsWith('http://') && !origin?.startsWith('https://')) throw new HttpError(503, 'Google sign-in is not configured.');
  return origin;
}

function base64Url(value) { return Buffer.from(value).toString('base64url'); }

function safeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false;
  return timingSafeEqual(Buffer.from(left), Buffer.from(right));
}

export function createGoogleOAuthAttempt() {
  const { url } = authConfig();
  const verifier = base64Url(randomBytes(48));
  const state = base64Url(randomBytes(32));
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  const authorize = new URL(`${url}/auth/v1/authorize`);
  authorize.searchParams.set('provider', 'google');
  authorize.searchParams.set('redirect_to', `${publicOrigin()}/auth/callback`);
  authorize.searchParams.set('code_challenge', challenge);
  authorize.searchParams.set('code_challenge_method', 'S256');
  authorize.searchParams.set('state', state);
  return { authorizationUrl: authorize.toString(), state, verifier };
}

export async function exchangeGoogleAuthorizationCode({ code, state, attempt }) {
  const safeCode = sanitizeText(code, 4096, 'Google sign-in response');
  const safeState = sanitizeText(state, 4096, 'Google sign-in response');
  if (!attempt?.state || !attempt?.verifier || !safeEqual(safeState, attempt.state)) throw new HttpError(401, 'Google sign-in could not be verified. Please try again.');
  const { url, anonKey } = authConfig();
  let response;
  try {
    response = await fetch(`${url}/auth/v1/token?grant_type=pkce`, { method: 'POST', headers: { apikey: anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ auth_code: safeCode, code_verifier: attempt.verifier }) });
  } catch { throw new HttpError(503, 'Authentication service is unavailable.'); }
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.access_token || !result.refresh_token) {
    if (response.status >= 500) throw new HttpError(503, 'Authentication service is unavailable.');
    throw new HttpError(401, 'Google sign-in could not be completed. Please try again.');
  }
  return { accessToken: result.access_token, refreshToken: result.refresh_token, expiresIn: result.expires_in || null };
}

async function requestEmail(endpoint, body) {
  const { url, anonKey } = authConfig();
  let response;
  try { response = await fetch(`${url}${endpoint}`, { method: 'POST', headers: { apikey: anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch { throw new HttpError(503, 'Authentication service is unavailable.'); }
  if (response.status === 429) throw new HttpError(429, 'Please wait before requesting another email.');
  if (!response.ok && response.status >= 500) throw new HttpError(503, 'Authentication service is unavailable.');
}

export async function requestPasswordRecovery(email) { await requestEmail('/auth/v1/recover', { email, redirect_to: emailRedirectUrl() }); }
export async function resendConfirmation(email) { await requestEmail('/auth/v1/resend', { type: 'signup', email, options: { emailRedirectTo: emailRedirectUrl() } }); }

export async function updatePassword(accessToken, password) {
  if (!accessToken) throw new HttpError(401, 'Your recovery session has ended. Request a new reset email.');
  const { url, anonKey } = authConfig();
  let response;
  try { response = await fetch(`${url}/auth/v1/user`, { method: 'PUT', headers: { apikey: anonKey, Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) }); }
  catch { throw new HttpError(503, 'Authentication service is unavailable.'); }
  if (response.status === 401) throw new HttpError(401, 'Your recovery session has ended. Request a new reset email.');
  if (response.status === 400 || response.status === 422) throw new HttpError(400, 'Choose a stronger password and try again.');
  if (!response.ok) throw new HttpError(503, 'Password update is temporarily unavailable.');
}

export async function verifyRecoverySession(accessToken, refreshToken) {
  const { url, anonKey } = authConfig();
  let response;
  try { response = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anonKey, Authorization: `Bearer ${accessToken}` } }); }
  catch { throw new HttpError(503, 'Authentication service is unavailable.'); }
  const user = await response.json().catch(() => null);
  if (!response.ok || !user?.id) throw new HttpError(401, 'Your recovery link is invalid or has expired. Request a new reset email.');
  return { accessToken, refreshToken };
}

export async function verifyRecoveryTokenHash(tokenHash) {
  const { url, anonKey } = authConfig();
  let response;
  try { response = await fetch(`${url}/auth/v1/verify`, { method: 'POST', headers: { apikey: anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ token_hash: tokenHash, type: 'recovery' }) }); }
  catch { throw new HttpError(503, 'Authentication service is unavailable.'); }
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.access_token || !result.refresh_token) throw new HttpError(401, 'Your recovery link is invalid or has expired. Request a new reset email.');
  return { accessToken: result.access_token, refreshToken: result.refresh_token, expiresIn: result.expires_in || null };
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
