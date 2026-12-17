# OG production-readiness handoff

## Implemented in this revision

- The Practice Library requests the public, RLS-protected database catalog for
  guests as well as signed-in learners. If the server lacks its Supabase
  configuration, it keeps the local exploratory catalog available rather than
  pretending the database is connected.
- Browser access tokens are no longer stored in `localStorage`. Successful
  password sign-in sets an HttpOnly, `SameSite=Strict` session cookie; protected
  endpoints resolve that session on the server.
- Turnstile uses its real widget only when a site key is configured. A missing
  key disables account writes instead of accepting a typed placeholder token.
- `/healthz` supports load-balancer health checks. Static-file path checks,
  image MIME types, CSP, strict CORS, HTTPS redirect support, and a bounded
  in-memory rate limiter are in place.
- The database migration `20261217092000_publish_validation_guard.sql` makes
  browser-role access to private test/content records explicitly deny-by-default
  and requires a service-only publication gate.

## Required before a public launch

1. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in the server's `.env`; do not
   expose `SUPABASE_SERVICE_ROLE_KEY`.
2. Configure Supabase Auth's redirect URLs and email settings, then configure
   a Cloudflare Turnstile site key and secret for the real domain.
3. Set `NODE_ENV=production`, `TRUST_PROXY=true`, `FORCE_HTTPS=true`,
   `ENABLE_HSTS=true`, `PUBLIC_ORIGIN`, and a precise `OG_ALLOWED_ORIGINS`
   allowlist at the trusted HTTPS host.
4. Set a server-side `GEMINI_API_KEY` and test a progressive coach request.
5. Deploy a real isolated judge before setting either `JUDGE_SERVICE_URL` or
   `JUDGE_SERVICE_TOKEN`. Until then, OG intentionally returns a safe
   judge-offline message and does not create a success verdict.

## Verification commands

```text
npm test
npm run audit
npm run content:validate
```

The current research-pack validation report is structural only: the 17 selected
external exercises stay blocked from publication until the excluded isolated
judge and their per-language wrappers/private suites are available.
