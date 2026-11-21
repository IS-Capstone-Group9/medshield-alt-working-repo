# Local Compose configuration recovery — 5 November 2026

Primary DevOps Engineer; local-only rehearsal. Eight acceptance checks passed with the exact previously tested backend/frontend image IDs, loopback ports and an isolated QA audit volume. Production-mode Supabase JWT, anonymous denial, allowed/denied CORS, login/static assets and a native-export browser flow passed.

The baseline returned 40,171 rows in 48.5 seconds. An isolated invalid adapter returned 503 with code/error only and no analytical payload. Restoring the valid adapter returned the same row checksum/count in 42.7 seconds. This is measured local configuration restoration, not approved artifact rollback, hosted verification or an SLA. Liveness/health alone is insufficient analytical acceptance; the authenticated source read was checked separately.

Owned containers/network/volume were removed and ports freed. Images and Docker Desktop remain available. No source data, model choice, publication, application configuration file or business input changed. The invalid selector lived only in the QA override.

Evidence: execution.json, verification.json, browser.log, healthy/invalid/restored/down logs, qa.compose.yml, invalid-source.compose.yml and ports.json. Run: `node outputs/compose_recovery_20261105/run.cjs`; archive fixed-name receipts and use a unique owned project for any retry. `python -X utf8 outputs/compose_recovery_20261105/verify.py` checks receipt integrity and cleanup. No credentials are retained in the override.

DevOps, service-management, testing and security guidance applied; self-review. User steering after this phase: keep local and continue data/model validation. [Following analytical packet](../local_data_model_validation_20261105/README.md).
