# Turn record — 26 November 2026
Status: recorded
Request: Explain attached Databricks unavailable screen.
Owner: Backend Engineer; applied .skills/backend-standards.md, reused execution contract and memory guidance.
Outcome: Diagnosed from current runtime logs. Databricks statement request returns HTTP 400 BAD_REQUEST during original Gold source validation (readItemizedPreviewSource / validateOriginalItemizedRelease). Gateway returns 502 DATABRICKS_QUERY_FAILED for /api/financial/dashboard; frontend explicitly displays unavailable state.
Evidence: .cache/runlogs/20261126-094320/backend.stderr.log and frontend.stderr.log; backend.stdout.log confirms gateway listening. Exact provider-side reason is not established by these sanitized logs.
No source/configuration changes. Earlier startup verification covered health/login only, not analytical readiness.
Limits: Shared-memory pointer absent. No signed-in data or provider status verification.
Next action: Inspect Databricks warehouse status and provider error details to establish the underlying rejection.
