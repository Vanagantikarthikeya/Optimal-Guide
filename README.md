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

1. NestJS API + PostgreSQL/Prisma for identity, catalogues, submissions and analytics.
2. Redis queue + isolated Judge0/Piston/Firecracker worker service for Python, JavaScript, Java and C++ evaluation.
3. OpenAI-backed `CoachProvider` for structured, policy-controlled hints.
4. Supabase Auth/Storage and managed observability/security services.

## Security controls

The local API uses an HttpOnly, `SameSite=Strict` session cookie after a successful Supabase sign-in. Protected routes enforce the authenticated user server-side, apply a bounded per-IP rate limit, permit only configured same-origin requests, and validate/sanitize coach and submission payloads before they reach Gemini or a future judge queue. The narrowly scoped sign-in/sign-up routes are the only unauthenticated exception; they are same-origin, rate-limited, and server-verified with Turnstile. Browser JavaScript does not persist access tokens.

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `OG_ALLOWED_ORIGINS`, `GEMINI_API_KEY`, `TURNSTILE_SITE_KEY`, and `TURNSTILE_SECRET_KEY` only in the server environment. Never put the service-role key, Gemini key, or Turnstile secret in `dist/` or browser code. Apply the migrations in order, then seed the reviewed public content. The database is the authoritative catalog once configured. [The publication guard](supabase/migrations/20261217092000_publish_validation_guard.sql) prevents a problem from becoming public without complete isolated validation; it does not itself run a judge.

Run `npm test`, `npm run audit`, and `npm run content:validate` before handoff. Read [content operations](docs/content-operations.md) before loading hidden test suites: they must stay server-only and out of Git. See [production architecture](docs/production-architecture.md) for contracts and safe runner requirements.
