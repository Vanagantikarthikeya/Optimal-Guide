# Production architecture

## API surface

`GET /problems`, `GET /problems/:slug`, `POST /submissions`, `GET /submissions/:id`, `GET /me/dashboard`, `POST /coach/hint`, and restricted `/admin/problems` endpoints form the initial REST surface. Submission state is sent through SSE (`queued`, `running`, terminal verdict).

## Trust boundary

The browser may receive public examples and sanitized verdict summaries only. Source, hidden test cases, expected output, worker credentials, and model credentials never leave backend services. Persist a `problemVersionId` and `runnerVersion` on every submission.

Every user-owned route loads a record scoped by `user_id = authenticatedUser.id`, then returns `404` for a missing or foreign record; IDs alone never authorize access. Coach requests contain a problem ID only—the API resolves canonical metadata itself. Never use browser-supplied roles, prices, subscriptions, ownership IDs, or hidden form values as authorization facts.

## Authorization and bot protection

All `/api/*` routes require a verified Supabase access token. `/api/admin/*` additionally requires a server-verified admin role from `app_metadata.role` or the server-only `OG_ADMIN_USER_IDS` allowlist; the browser merely hides the admin entry for guests. Configure Supabase Auth CAPTCHA for sign-up, sign-in, and password reset, and call `verifyTurnstile()` in `server/turnstile.mjs` immediately before every custom unauthenticated write endpoint (such as contact forms). Configure `TURNSTILE_SITE_KEY` for the widget and `TURNSTILE_SECRET_KEY` only on the server.

## Production transport and dependency posture

Set `TRUST_PROXY=true`, `FORCE_HTTPS=true`, `PUBLIC_ORIGIN=https://your-real-domain`, and `ENABLE_HSTS=true` only after a trusted TLS proxy (Cloudflare or the hosting platform) terminates HTTPS. The API redirects forwarded HTTP traffic with `308` and emits HSTS; configure the same redirect/HSTS policy at Cloudflare as defense in depth. `OG_ALLOWED_ORIGINS` must be a comma-separated allowlist of real HTTPS frontend origins—there is no wildcard CORS policy. Production errors are generic JSON only; stack traces and configuration values are never sent to clients.

This repository currently has no third-party runtime packages. Run `npm run audit` in CI whenever dependencies are introduced, and Dependabot checks the npm manifest weekly. Keep Node.js and any future runner/container images patched independently.

## Judge contract

`JudgeAdapter.evaluate({ language, source, problemVersionId, mode })` queues an isolated job. Worker containers have no network, non-root UID, read-only root filesystem, temporary writable workspace, resource/process/output limits, and deletion after every execution. The API normalizes worker results to `ACCEPTED`, `WRONG_ANSWER`, `COMPILATION_ERROR`, `RUNTIME_ERROR`, `TIME_LIMIT_EXCEEDED`, `MEMORY_LIMIT_EXCEEDED`, or `INTERNAL_ERROR`.

## AI coach contract

`CoachProvider.createHint({ stage, problemMetadata, learnerSummary, permittedVerdictSummary })` returns a JSON-validated `{ title, body, nextStage }` response. The service excludes hidden tests and gates explanation/full solution access behind explicit learner action.

## Data model

Core tables: users, user_profiles, topics, problems, problem_versions, examples, hidden_test_cases, language_templates, submissions, submission_results, user_topic_skills, recommendations, coach_conversations and audit_logs. Problem versions are immutable once published.
