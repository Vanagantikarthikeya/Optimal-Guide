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

The local API now requires a valid Supabase access token for every `/api/*` route, applies a per-IP rate limit, permits only configured same-origin requests, and validates/sanitizes coach payloads before they reach Gemini. Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `OG_ALLOWED_ORIGINS`, and `GEMINI_API_KEY` only in the server environment. Apply [the RLS migration](supabase/migrations/001_row_level_security.sql) to the production Supabase database after its tables exist; it limits learner records to `auth.uid()`.

See `docs/production-architecture.md` for contracts and the safe runner requirements.
