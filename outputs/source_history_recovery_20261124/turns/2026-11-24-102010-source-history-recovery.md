# Turn record — 24 November 2026, 10:20 PHT

Summary status: recorded

- Request: fix the reported Gold-history assertion and resulting dashboard 502 on `medshield/update_10`.
- Owner/outcome: Backend Engineer; implementation and read-only live verification completed. Branch remains `medshield/update_10`, base `43dec99630e5d72b6e78e68c5c6548dab4a621e4`; no commit/push.
- Observed cause: fact v4/v5 VACUUM START/END on 23 November selected/deleted no data files; old allowlist rejected both operation names. Pinned Delta0 and all count/key/receipt/net identities remain intact.
- Changed source: `backend/src/itemizedPreview.ts`, the retention-plan inspector, two focused test files, and canonical status/database/testing documentation. Rule requires a complete bounded history, adjacent completed zero-file cleanup evidence and every existing version-0 source control. No warehouse writes, altered pins, values, credentials or publication/model approval.
- Evidence: [recovery report](../README.md), [history](../history-before.json), [independent snapshot preflight](../snapshot-preflight.json), [live source/dashboard result](../live-recovery.json), and source-diff identity in `../working-diff-identity.json`.
- Verification: 27/27 distinct source/preview/adapter/retention cases pass after correcting the new retention fixture's resealing hash; application source and affected maintenance script types pass. Live source, dashboard and summary readers return the original 40,171 rows and ₱638,015,351.53; before/after histories match. Health 200; anonymous dashboard 401.
- Limits: full script types fail on existing retired contract modules/scopes. Signed-in UI verification stopped because Computer Use could not establish Windows browser URL confidence; no app input was sent. No shared-cache frontend build while Next dev runs. Project-memory pointer absent; this repository record is the fallback, not shared-vault synchronization.
- Skills: backend, coding, testing, database, technology stack and security repository standards; computer-use skill for the attempted browser verification. Review mode: implementer self-review; no agents delegated.
- Next action/owner: user refreshes the signed-in dashboard; separate branch findings and obsolete verification scripts remain with their implementation/QA owner. This record does not grant business/model/procurement acceptance.
