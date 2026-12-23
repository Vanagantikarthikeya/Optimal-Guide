# Deploy OG on Railway

This checklist deploys the current OG prototype safely. It supports real
Supabase accounts and learner profiles. It does **not** enable verified code
submissions; those remain unavailable until an isolated runner is deployed.

## Before creating a Railway service

1. Push the current project to the GitHub repository.
2. In Supabase, keep the existing Row Level Security policies enabled.
3. Create a free Cloudflare account and a Turnstile widget for the Railway
   domain (or your future custom domain). Do not use Cloudflare's development
   test keys on a public site.
4. Rotate the Gemini key that was previously shared in chat, then keep the
   new value only in Railway's Variables screen.

## Railway service settings

Create a service from the repository. Railway detects Node automatically.
Use these service settings:

- Build command: `npm ci`
- Start command: `npm start`
- Health check path: `/healthz`
- Restart policy: `ON_FAILURE`

Generate the Railway public domain before setting origin-related variables.

## Railway Variables

Enter these values in Railway's Variables screen, never in committed files:

```
NODE_ENV=production
HOST=0.0.0.0
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_ANON_KEY=<active publishable/anon key>
TURNSTILE_SITE_KEY=<production Turnstile site key>
TURNSTILE_SECRET_KEY=<production Turnstile secret>
OG_ALLOWED_ORIGINS=https://<your-app>.up.railway.app
PUBLIC_ORIGIN=https://<your-app>.up.railway.app
TRUST_PROXY=true
FORCE_HTTPS=true
ENABLE_HSTS=true
API_RATE_LIMIT=12
```

`GEMINI_API_KEY` is optional. Set a newly rotated key only if Nova coaching
should be live. Do not set `JUDGE_SERVICE_URL` or `JUDGE_SERVICE_TOKEN`
until the separate isolated runner has been built and verified.

## Supabase Auth settings

In **Authentication → URL Configuration**, set the Site URL to the generated
Railway URL and add both it and `http://127.0.0.1:4174` as allowed redirect
URLs. This lets email-confirmation and password-recovery links return learners
to OG. Set the recovery redirect to `https://<your-app>.up.railway.app/auth/recovery`
(and the matching local path during local testing); OG verifies the returned
recovery token on the server before it displays the new-password form.

For Google sign-in, enable Google under **Authentication → Providers** in
Supabase and keep its Google client ID and secret in Supabase—not Railway or
the browser. In Google Cloud, the authorized redirect URI must be
`https://<your-project-ref>.supabase.co/auth/v1/callback`. Add
`https://<your-app>.up.railway.app/auth/callback` (and the matching local URL)
to Supabase Auth's allowed redirect URLs. OG then performs the final PKCE code
exchange on its server and creates its normal secure session cookies.

## Production acceptance check

After deployment:

1. Open `https://<your-app>.up.railway.app/healthz`; it must return
   `{"status":"ok"}`.
2. Confirm the site redirects to HTTPS.
3. Create an account with a real Turnstile challenge, confirm the email, then
   sign in and save a profile.
4. Request a password reset, use the email link once, set a new password, and
   confirm that the old password no longer works.
5. Select **Continue with Google**, complete Google authorization with a
   non-production test account, and confirm OG returns to the signed-in
   profile without storing a token in browser storage.
6. Confirm that a code submission says verified evaluation is unavailable
   rather than reporting an invented verdict.
7. Check the Railway logs contain no passwords, access tokens, API keys, or
   private test data.

If the Turnstile widget is not configured, OG deliberately blocks sign-up and
sign-in instead of weakening bot protection.
