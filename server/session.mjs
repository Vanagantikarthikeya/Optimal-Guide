const SESSION_COOKIE = 'og_session';
const REFRESH_COOKIE = 'og_refresh';
const OAUTH_STATE_COOKIE = 'og_oauth_state';
const OAUTH_VERIFIER_COOKIE = 'og_oauth_verifier';
const REFRESH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
const OAUTH_ATTEMPT_MAX_AGE = 10 * 60;

function parseCookies(header = '') {
  return Object.fromEntries(String(header).split(';').map((part) => {
    const index = part.indexOf('=');
    if (index < 1) return null;
    return [part.slice(0, index).trim(), part.slice(index + 1).trim()];
  }).filter(Boolean));
}

export function readSessionToken(req) {
  const authorization = /^Bearer\s+(.+)$/i.exec(String(req.headers.authorization || ''));
  if (authorization) return authorization[1];
  const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
  try { return token ? decodeURIComponent(token) : null; } catch { return null; }
}

export function readRefreshToken(req) {
  const token = parseCookies(req.headers.cookie)[REFRESH_COOKIE];
  try { return token ? decodeURIComponent(token) : null; } catch { return null; }
}

function cookieOptions(maxAge) {
  const secure = process.env.NODE_ENV === 'production' || process.env.FORCE_HTTPS === 'true';
  return `Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

function oauthCookieOptions(maxAge) {
  const secure = process.env.NODE_ENV === 'production' || process.env.FORCE_HTTPS === 'true';
  return `Path=/auth/callback; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

export function createSessionCookie(accessToken, expiresIn = 3600) {
  const maxAge = Math.max(60, Math.min(Number(expiresIn) || 3600, 86_400));
  return `${SESSION_COOKIE}=${encodeURIComponent(accessToken)}; ${cookieOptions(maxAge)}`;
}

export function createSessionCookies(accessToken, refreshToken, expiresIn = 3600) {
  const cookies = [createSessionCookie(accessToken, expiresIn)];
  if (refreshToken) cookies.push(`${REFRESH_COOKIE}=${encodeURIComponent(refreshToken)}; ${cookieOptions(REFRESH_COOKIE_MAX_AGE)}`);
  return cookies;
}

export function clearSessionCookie() {
  return `${SESSION_COOKIE}=; ${cookieOptions(0)}`;
}

export function clearSessionCookies() {
  return [clearSessionCookie(), `${REFRESH_COOKIE}=; ${cookieOptions(0)}`];
}

export function createOAuthAttemptCookies(state, verifier) {
  return [
    `${OAUTH_STATE_COOKIE}=${encodeURIComponent(state)}; ${oauthCookieOptions(OAUTH_ATTEMPT_MAX_AGE)}`,
    `${OAUTH_VERIFIER_COOKIE}=${encodeURIComponent(verifier)}; ${oauthCookieOptions(OAUTH_ATTEMPT_MAX_AGE)}`
  ];
}

export function readOAuthAttempt(req) {
  const cookies = parseCookies(req.headers.cookie);
  try {
    const state = cookies[OAUTH_STATE_COOKIE] ? decodeURIComponent(cookies[OAUTH_STATE_COOKIE]) : null;
    const verifier = cookies[OAUTH_VERIFIER_COOKIE] ? decodeURIComponent(cookies[OAUTH_VERIFIER_COOKIE]) : null;
    return { state, verifier };
  } catch { return { state: null, verifier: null }; }
}

export function clearOAuthAttemptCookies() {
  return [
    `${OAUTH_STATE_COOKIE}=; ${oauthCookieOptions(0)}`,
    `${OAUTH_VERIFIER_COOKIE}=; ${oauthCookieOptions(0)}`
  ];
}
