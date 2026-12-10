import { HttpError, sanitizeText } from './security.mjs';

// Invoke immediately before each unauthenticated write action. A browser-only
// CAPTCHA pass is never sufficient: verification always happens on this server.
export async function verifyTurnstile(token, remoteIp) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) throw new HttpError(503, 'Bot protection is not configured.');
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: sanitizeText(token, 4096, 'captcha token'), remoteip: remoteIp || '' })
  });
  if (!response.ok) throw new HttpError(503, 'Bot protection is temporarily unavailable.');
  const result = await response.json();
  if (!result?.success) throw new HttpError(400, 'Bot verification failed.');
  return result;
}
