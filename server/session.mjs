const SESSION_COOKIE = 'og_session';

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

export function createSessionCookie(accessToken, expiresIn = 3600) {
  const secure = process.env.NODE_ENV === 'production' || process.env.FORCE_HTTPS === 'true';
  const maxAge = Math.max(60, Math.min(Number(expiresIn) || 3600, 86_400));
  return `${SESSION_COOKIE}=${encodeURIComponent(accessToken)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === 'production' || process.env.FORCE_HTTPS === 'true';
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? '; Secure' : ''}`;
}
