# OG — Optimal Guide

Interactive product prototype for an AI-powered DSA practice platform.

## What is implemented

- A focused student dashboard with real-time derived progress stats.
- Searchable/filterable practice catalogue with curated original exercises.
- Problem workspace with language selection, starter templates, local custom-run simulation, submission verdicts, test feedback and submission history.
- Progressive AI coach UI that keeps hints staged (concept → approach → pseudocode → explanation).
- Analytics and recommendation views plus an admin content-management preview.

## Production integration boundaries

This static prototype deliberately does **not** execute untrusted code in the browser or expose tests. A production deployment connects its UI to:

1. NestJS API + PostgreSQL/Prisma for identity, catalogues, submissions and analytics.
2. Redis queue + isolated Judge0/Piston/Firecracker worker service for Python, JavaScript, Java and C++ evaluation.
3. OpenAI-backed `CoachProvider` for structured, policy-controlled hints.
4. Supabase Auth/Storage and managed observability/security services.

## Security controls

The local API requires a valid Supabase access token for protected routes, applies a per-IP rate limit, permits only configured same-origin requests, and validates/sanitizes coach and submission payloads before they reach Gemini or the judge queue. The narrowly scoped sign-in/sign-up routes are the only unauthenticated exception; they are same-origin, rate-limited, and server-verified with Turnstile.

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `JUDGE_SERVICE_URL`, `JUDGE_SERVICE_TOKEN`, `OG_ALLOWED_ORIGINS`, and `GEMINI_API_KEY` only in the server environment. Apply the generated [database migration](supabase/migrations/20261211063840_core_schema_and_content.sql) and then [seed the reviewed public content](supabase/seed.sql). The database is the authoritative catalog once configured. Read [content operations](docs/content-operations.md) before loading hidden test suites: they must stay server-only and out of Git.

See `docs/production-architecture.md` for contracts and the safe runner requirements.
