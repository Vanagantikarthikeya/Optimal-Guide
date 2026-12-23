# OG — Optimal Guide

Learning-first web application foundation for an AI-powered DSA practice platform.

## What is implemented

- A focused student dashboard that stays empty until it has verified learner activity.
- Searchable/filterable practice catalogue with curated original exercises.
- Problem workspace with language selection, starter templates, local custom-run simulation, submission verdicts, test feedback and submission history.
- Progressive AI coach UI that keeps hints staged (concept → approach → pseudocode → explanation).
- Analytics and recommendation views plus an admin content-management preview.

## Run locally

1. Copy `.env.example` to `.env` and add the server-only configuration values.
2. Run `npm start`.
3. Open `http://127.0.0.1:4174/`; `GET /healthz` is available for deployment health checks.

`npm start` works without a `.env` file so the guest interface can be reviewed,
but database catalog, sign-in, CAPTCHA, and AI coaching remain explicitly
unavailable until their corresponding server configuration is supplied.

## Production integration boundaries

OG deliberately does **not** execute untrusted code in the browser or expose tests. A production deployment connects its UI to:

1. This Node HTTP API plus Supabase Auth/Postgres for identity, catalogue metadata, submissions and learner profiles.
2. An isolated runner service for Python, JavaScript, Java and C++ evaluation. This is intentionally not enabled in the current prototype.
3. Gemini-backed coaching for structured, policy-controlled hints, enabled only when a fresh server-side Gemini key is configured.
4. Managed logging, error tracking, backups, and an HTTPS-capable host.

## Security controls

The local API uses HttpOnly, `SameSite=Strict` access and refresh cookies after a successful Supabase sign-in. Protected routes enforce the authenticated user server-side, refresh an expired access session only on the server, revoke the local remote session on sign-out, apply a bounded per-IP rate limit, permit only configured same-origin requests, and validate/sanitize coach and submission payloads before they reach Gemini or a future judge queue. The narrowly scoped sign-in, sign-up, and password-reset routes are the only unauthenticated exception; they are same-origin, rate-limited, and server-verified with Turnstile. Each sign-up request sends one confirmation email; OG intentionally does not expose a confirmation-email resend action. Google sign-in uses a server-side PKCE exchange and one-time state cookie, so Google tokens are never stored in browser storage. Password-reset links are also verified server-side and only establish an HttpOnly recovery session.

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `OG_ALLOWED_ORIGINS`, `GEMINI_API_KEY`, `TURNSTILE_SITE_KEY`, and `TURNSTILE_SECRET_KEY` only in the server environment. Never put a service-role key, Gemini key, or Turnstile secret in `dist/` or browser code. Apply the migrations in order, then seed the reviewed public content. The database is the authoritative catalog once configured. [The publication guard](supabase/migrations/20261217092000_publish_validation_guard.sql) prevents a problem from becoming public without complete isolated validation; it does not itself run a judge.

Run `npm test`, `npm run audit`, and `npm run content:validate` before handoff. Read [content operations](docs/content-operations.md) before loading hidden test suites: they must stay server-only and out of Git. See [production architecture](docs/production-architecture.md) for contracts and safe runner requirements.

For a public prototype deployment, follow [the Railway deployment checklist](docs/railway-deployment.md). It deliberately keeps verified code submissions disabled until an isolated runner exists.
