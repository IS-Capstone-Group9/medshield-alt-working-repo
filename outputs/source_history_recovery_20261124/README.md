# Pinned Gold source-history recovery — 24 November 2026

Accountable owner: Backend Engineer. Review mode: implementer self-review. Base revision: `43dec99630e5d72b6e78e68c5c6548dab4a621e4`, branch `medshield/update_10`, with the scoped working diff described below. All timestamps in JSON are UTC; this report uses Asia/Manila dates.

The user reported `Source data/schema operation requires separate reconciliation` and dashboard `502 DATABRICKS_QUERY_FAILED` immediately after adopting the branch. The failure is the runtime history allowlist encountering new provider maintenance, not a frontend rendering or authentication defect.

## Observed cause and source identity

[Read-only history diagnosis](history-before.json) shows fact versions 4/5 recorded at 22:48 PHT on 23 November: `VACUUM START` selected zero files and zero bytes; adjacent `VACUUM END` completed with zero deleted files and one vacuumed directory. The receipt remains at version 0. Databricks documents the separate deleted-file, selected-file and vacuumed-directory metrics in its [history schema reference](https://docs.databricks.com/gcp/en/tables/history-schema).

The previous gateway allowed only `SET TBLPROPERTIES` and `COMPUTE STATS` after the original staging commit, so it rejected this cleanup before attempting the pinned data read. The guard's refusal was retained in the pre-fix regression result: four source-history tests passed and the two new successful-cleanup cases failed with the user's error.

[Independent pinned-snapshot preflight](snapshot-preflight.json), performed before editing the runtime guard, confirms:

- Dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`; analytical Delta version 0.
- 40,171 records and distinct source keys; 39,286 eligible records; exact eligible net `638015351.530000` PHP.
- Source keys SHA-256 `da74cc50c67e22fd33928f5ca3faaebc3e21a6e1b76f7f169829bf6515d8c580`.
- Receipt SHA-256 `d69414d3bb72c706bba30f24489074e4677f403277e18c64bb8d2e643b0012dd`, with decoded receipt content equal to its existing binding.

These are guard/reconciliation observations, not replacement dashboard values. No diagnostic executor override was installed in runtime requests.

## Delivered behavior

`backend/src/itemizedPreview.ts` retains the complete contiguous descending history requirement and 25-commit bound. It accepts a vacuum only as an adjacent start/end pair: explicit zero `numFilesToDelete`, `sizeOfDataToDelete` and `numDeletedFiles`, plus status `COMPLETED`. JSON maps must parse as objects; missing, malformed or unknown metrics reject. Orphaned/running/failed cleanups, file deletion, unsupported operations and writes elsewhere in the chain remain blocked. Every existing receipt, source-key, count, financial and eligibility check still runs against version 0.

`backend/scripts/repair-original-snapshot-retention.ts` now retains operation metrics/parameters when inspecting a maintenance plan; it does not strip the evidence needed by the shared guard. The repair command was not applied to the warehouse. Tests cover sealed plans with zero-file cleanup evidence and rejection of stripped/deleting cleanup evidence.

Canonical status, database contracts and testing guidance were updated. Environment files, credentials, source bindings, forecasts, analytical values, publication status and the active branch were preserved.

## Verification

1. **Pinned snapshot intact — pass.** The independent SQL preflight above read only version 0, reconciled exact counts/keys/net and inflated/hashed the receipt.
2. **Bounded maintenance rule and preserved failure controls — pass.** From `backend/`:

   ```powershell
   node --import tsx --test tests/sourceMetadataHistory.test.ts tests/itemizedPreview.test.ts tests/originalItemizedSource.test.ts tests/snapshot-retention-plan.test.ts
   ```

   The first combined run passed 26/27. The new retention test accidentally resealed a plan including its previous hash; that test fixture was corrected by excluding the old hash. The affected retention suite then passed 4/4, giving 27/27 distinct passing cases. The runtime guard was unchanged by this fixture correction. Success, unknown/malformed metrics, nonzero deletion/selection, incomplete/out-of-order histories, hidden writes, tampered receipts/controls, denied access, unavailable providers and maintenance-plan integrity are covered.
3. **Application source and affected script types — pass.** From `backend/`:

   ```powershell
   node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
   node node_modules/typescript/bin/tsc --noEmit --skipLibCheck --strict --esModuleInterop --module commonjs --target ES2022 scripts/repair-original-snapshot-retention.ts
   ```

4. **Live source, dashboard and summary recovery — pass.** [Actual live receipt](live-recovery.json) records the production readers returning 40,171 rows and ₱638,015,351.53, using the unchanged selected local profile and no diagnostic history override. Both complete source histories exactly match the pre-recovery diagnosis. Local `/api/health` returns 200; an unauthenticated `/api/financial/dashboard` request returns 401. No warehouse writes occurred.
5. **Signed-in UI — not verified.** Computer Use inventory was read, but selecting the Chrome window was stopped by its URL-confidence policy. No page input, login, credential capture or UI modification was performed. The agent stopped computer interactions. Refresh/reopen the user's signed-in dashboard to confirm the frontend consumes the recovered gateway response.

## Other checks and limitations

`tsc --noEmit -p tsconfig.scripts.json` remains failing on `scripts/verify-contract-review.ts` importing the deleted contract module and on `scripts/verify-financial-scopes.ts` referring to retired contract scopes. These scripts were not changed by this fix. The application source check and the affected maintenance script's isolated check pass; no claim is made that all script checks pass.

No production build was run while the user's Next dev server was active. The existing Next/gateway services were preserved; the gateway watch process can reload the source edit. There was no warehouse mutation, data repair, forecast training/activation, mock/local fallback, publication decision or commit/push.

The configured project-memory pointer is absent. Repository evidence and a dated turn record are retained here; no vault synchronization is claimed. Initial source tests, the first retention fixture failure and the existing full-script errors remain disclosed above.

Applied skills: repository backend/coding/testing/database/technology-stack/security standards for the source contract and failure checks; computer-use skill for the attempted UI check. Canonical architecture, database, API/security and current-state guidance supplied the runtime boundaries. No delegation was performed.

Next action: user refreshes the signed-in frontend; implementation/QA owners handle the separately recorded branch issues and retired verification scripts when assigned. Business, model and procurement gates remain separate.
