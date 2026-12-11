# Content import validation

## Pilot: Earliest Nearby Repeat

The importer reads only the original problem's public JSON, public starter files, and public examples. It detects the private fixture folder only as a boolean; it never reads, copies, logs, or writes reference implementations or private cases.

Run the non-mutating review first:

```powershell
node tools/content-import.mjs --pack "D:\OG\OG content\og-content" --scope pilot
node tools/content-import.mjs --pack "D:\OG\OG content\og-content" --scope recommended
```

The pilot can be sent to the service-only import RPC only after the database migration has been applied:

```powershell
node tools/content-import.mjs --pack "D:\OG\OG content\og-content" --scope pilot --apply
```

This makes a `DRAFT` record. It is not published and must not be marked validated until an isolated judge proves correct, incorrect, compilation-error, runtime-error, and time-limit behavior for all four supported languages.

## Selected Exercism batch

All 17 selected candidates remain blocked. Their upstream tests are public and their function/class contracts vary by language. Each record requires its own OG stdin/stdout adapter, original private suite, attribution review, independent oracle, faulty-solution check, and sandbox validation before it is eligible for import or publication.
