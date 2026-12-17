# OG content operations

## What is safe to version

`supabase/seed.sql` is the reviewable, public catalog: original statements, public examples, editorials, and language templates. It never contains hidden inputs or expected outputs.

## Hidden suites

For every published problem version, a content administrator must import a protected suite directly into `public.test_cases` through a server-only job using `SUPABASE_SERVICE_ROLE_KEY`. At least one public-equivalent regression, boundary, invalid/edge, and performance case should be present. The UI, public REST role, AI provider, and repository must never be able to read that table.

Before publishing, the administrator must verify:

1. A version is immutable and has a statement, constraints, four language templates, and at least one public example.
2. An editorial is reviewed and marked published.
3. The hidden suite is present in the private environment and passes against the official reference solution for each supported runner.
4. A negative control fails; this confirms the suite can reject an incorrect implementation.
5. The isolated worker, not the web API, has the service credential needed to read hidden cases.

After all validation records are present, the service-only importer must call
`publish_validated_problem_version(version_uuid)`. The database rejects direct
attempts to publish a problem or version. The gate requires reviewed provenance,
an editorial, a public example, all four launch-language templates and completed
isolated-worker checks for correct, incorrect, compile-error, runtime-error, and
timeout controls. A local trusted-reference run is useful, but cannot satisfy
this publication gate.

## Judge contract

The website sends only a submission ID, source, selected approved runtime, and runner version to `JUDGE_SERVICE_URL`. A worker must run non-root with no network, read-only filesystem, strict CPU/memory/process/output/time limits, and automatic cleanup. It writes normalized results back with a service role. Do not configure `JUDGE_SERVICE_URL` until such a runner is deployed.

## Admin access

Content publishing and private-test import need a server-side `app_metadata.role = "admin"` or a user ID listed in `OG_ADMIN_USER_IDS`. Never infer this from browser metadata or `user_metadata`.
