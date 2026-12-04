# Company-history loading repair

Verified 4 December 2026, Asia/Manila. Base revision:
`42b59a6ee2f71dbfc9871f4807bf401430677f21`, with the scoped working-tree changes
in `backend/src/so1Diagnostics.ts` and `backend/tests/originalSo1.test.ts`.
Pre-existing frontend changes were preserved. Review mode: self-review.

The current validated release adds `itemized_classification`, which the sealed
SO1 package predates. Strict release equality rejected it before reconciliation.
The repair validates the annotation using the existing original-itemized serving
binding guard, then excludes it from the immutable package identity comparison.
The live snapshot is still checked by the release reader. Dataset, policy,
receipt, source, package/row checksum and sales/financial controls still apply.

## Verification

- Before the repair, the new classified-source regression reproduced
  `SO1 release/financial identity differs`.
- From `backend/`, `node --import tsx --test tests/originalSo1.test.ts tests/so1-diagnostics.test.ts tests/so1Financial.test.ts tests/originalItemizedSource.test.ts`:
  **32/32 passed**. This includes the new classified-source success case and
  rejection of unknown/changed classification bindings, snapshot drift, changed
  dataset identity, changed sales controls and tampered saved payloads.
  Existing checks cover authentication, invalid scope, source failure, financial
  control failures and unavailable values. The successful run used host loopback;
  the initial sandbox run could not connect to its HTTP fixture (`EACCES`). An
  initial new-test SQL expectation was corrected to reflect that SO1 reconciles
  its sealed source while classification has its own snapshot check.
- From `backend/`, `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json`:
  passed.
- The exact live SO1 reader returned `medshield.so1.view.v1` in 5,993 ms. All 11
  statements succeeded, including 1,032 monthly sales controls and 1,032 financial
  controls. Both `source_reconciled` flags are true. There are 107 recorded months
  across the 117-month 2017-01–2026-09 calendar. The original diagnostic checksum
  remains `d25cea62e59712b6fdf5e635649c6bdd2430f364ac59a2278bc5e4fa59e1b865`.
  [Sanitized live evidence](live-reader-evidence.json) excludes SQL, credentials
  and raw sales rows.
- In the existing signed-in `http://localhost:3000/` tab, clicked **Reload source**
  under Sales by Area → Territory baseline → Company sales over time. Observed
  Loading → validated diagnostics loaded, populated area/year selectors, enabled
  monthly export, coverage and summary, and a visibly rendered monthly bar chart.
  The development backend picked up the change through its existing watcher;
  no manual service restart or configuration change was needed.

No production build ran while `next dev` was active. The full backend suite and
other dashboard pages were not rerun for this bounded repair. No warehouse write,
model retraining, publication approval, or operational procurement action occurred.
The existing broader network/latency follow-up remains separate. Shared Obsidian
memory is unavailable because `.codex/obsidian-memory.local.json` is missing;
the dated repository turn record supplies the handoff.
