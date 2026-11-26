# Databricks recovery — 26 November 2026
Status: recorded; blocked by external workspace activation
Request: Fix dashboard data loading.
Owner: Backend Engineer / DevOps. Applied repository backend, security, database, coding and testing standards; reused prior execution and canonical setup reads.
Observed: Authenticated GET of configured warehouse returned 200, STOPPED. Read-only SELECT 1 returned 400 BAD_REQUEST. Explicit warehouse start returned 400: Cannot create the resource, please try again later; resource-gatekeeper reason DENY_NEW_AND_EXISTING_RESOURCES, denyReason INACTIVE.
Conclusion: Databricks workspace resource gate prevents warehouse startup. Exact billing/trial/account cause is unverified. Application code cannot recover this provider restriction.
Changes: No source/configuration/data changes; existing local servers and unrelated dirty edits preserved. No fallback introduced.
Verification: Provider status, minimal read, and authorized warehouse start attempted using existing server credentials without printing credentials. No successful analytical load claimed.
Memory: Local shared-memory pointer absent; repository evidence used.
Next action: Databricks workspace/account administrator restores active workspace/resource entitlement; then start configured warehouse and retry dashboard. Agent can verify source validation once service is restored.
