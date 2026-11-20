# Remaining panel lifetime QA — 31 October 2026

**Scoped repairs and fresh Admin checks pass; FINAL QA remains open.**

Accountable QA Engineer; frontend repair, DevOps prerequisite inspection and documentation performed sequentially by the same agent. Self-review, no delegation. [Plan](PLAN.md), [startup](startup.json), [final production identity](identity.json) and [incremental patch](incremental-source.patch) bind this turn to the dirty migration checkout. HEAD alone is insufficient. All 16 protected chapter/test files retain startup SHA-256. The original checkout was not written. Existing gateway/Next dev processes were inspected using CIM (manage_task unavailable), left running, and no Next build ran.

## Changes and expected behavior

Independent ABC, tournament, current/rolling, unit, area, historical, regional decision-board/sales/STL, SO1, diagnostic and overview installers now own AbortSignals. Existing generation/disposal guards still reject late unabortable responses. Current/rolling error/finally handling now also checks generation, so an old failure cannot erase a newer load or release its loading guard. Current/rolling source invalidation clears data/exports; disposal removes its source listener.

Regional sales and decomposition have separate controllers; source reload invalidates the prior decomposition generation before accepting a new one. Diagnostic/overview reads have independent ownership, preserving same-key pending sharing while cancelling replaced keys. Late overview responses cannot repopulate the disposed cache.

Ledger replacement/reset/input invalidation aborts its three reads and pending export; genuine read failure aborts siblings and remains explicit. Weather reads and selected-provider refresh own separate controllers. Input changes cancel selected-provider refresh and restore controls; old refreshes cannot launch a new read or overwrite a later scope. No live provider refresh was invoked: the new POST cancellation probe uses only an ephemeral loopback server. Browser cancellation does not undo gateway/provider/Databricks work.

Dated Planning review and selection have independent controllers, passed through hook callbacks into authenticatedJson. Input invalidation/disposal aborts both and clears reviews/exports; sequence/signal checks reject late results. One operation does not cancel the other.

Production paths are listed in identity.json. New regressions are `frontend/e2e/panel-request-lifetimes.cjs` and `ledger-weather-lifetimes.cjs`; dated-capacity checks now assert signals. Existing isolated VM harnesses explicitly provide the standard AbortController API. Current/rolling harnesses accept a separate evidence directory so historical receipts need not be overwritten.

## Actual checks

| Check | Observed result / limit |
|---|---|
| Installer lifetime matrix | 13 configurations pass, including current and rolling instances: owned signal, explicit current failure, new recovery request, pending disposal abort, ignored-abort late-result rejection and observer disposal. Source-aware installers additionally reject old failures after source invalidation/replacement. `panels-final.json`. DOM/Chart/transport modeled; this does not prove valid data rendering for every panel. |
| Ledger/weather transport | Nine grouped checks pass using compiled production clients/services/interactions and actual Node HTTP/fetch: three-read reset/replacement, recovery, unrelated weather survival, current error, reset, cancelled export, failure sibling closure, detached-root guard and synthetic refresh POST cancellation/no follow-up. Some grouped cases cover multiple assertions. `ledger-weather-final.json`. Not browser networking or warehouse-job evidence. |
| Dated Planning | 59 compiled UI/actual gateway-function cases pass with synthetic operating inputs, including both owned signals, input invalidation and late review rejection. `dated/results.json`. No real operating snapshot or procurement outcome. |
| Tournament / ABC | 198 views/1,980 exported points and 60 stage/model/cohort views pass, including source invalidation, stale/disposal and current failure/recovery. Logs retain actual runs; these are isolated DOM checks. |
| Regional sales/STL | 55 regional views/165 CSVs, 33 decomposition views/162 component rows and six invalid-contract cases pass. Fixture copied by named file into this packet; previous evidence was not overwritten. `regional.log`. |
| Shared runtime regressions | 27 common real-HTTP cases, 11 client/Planning cases and current/reapply hook phases pass. Prior-HEAD chart-cleanup failure remains in hook.json and is not passing rollback evidence. Hook dependencies modeled. |
| Frontend types/lint | Final `npx tsc --noEmit` and `npm run lint` exit0 after the last production edit. `final-types.log`, `final-lint.log`. No build or unrelated full backend/Python/hosted CI run. |
| Downloads | Actual browser Planning CSV has five rows: independent Decimal/integer checks confirm 50 purchased synthetic units, ₱25 spend and false operational/procurement/expiry approval flags. Actual regional CSV is byte-identical to previous source-bound native download. `download-verification.json`, `verify_downloads.py`. |
| Native Admin | Browser access works in this fresh session. Loading/busy scope state followed by ready/cleared loading, settled current/rolling/tournament/regional/unit research and explicit unavailable stored research observed. Main-source forced failure and old-follow-up suppression remain isolated-test evidence, not a browser network trace. |
| Native departure/remount | Reload tournament → observed Loading → actual Itemized preview navigation → back/remount. Scenario inputs, acknowledgment, ordinary/dated exports clear; one style owner and no duplicate IDs. Final restored Overview remains ready, no QA inputs/results. `native-observations.json`. |
| Responsive/keyboard | Nine pages at each measured 1440×900, 769×1024 and 391×845: no document overflow or unnamed visible controls in the sampled DOM. Desktop keyboard and recovered tablet/phone pointer routes; phone Planning region takes focus and ArrowRight scrolls 0→37.93px with solid outline. Help is named/modal, focuses Got it, contains Tab/Shift+Tab; Escape closes and returns focus to Open navigation. `native-layout.json`. |

[Commands](commands.json) contains exact argv/cwd, execution timestamps, exit status and environment overrides for the recorded checks. Some initial ad hoc harness-development checks preceded this runner; [attempts](attempts.json) records those and remaining failures separately. The original runner stopped on a missing historical current-source fixture; resumed checks retain their own logs. Original/rolling historical numerical suites were not run. Startup baseline fails the first owned-signal assertion; it is not a complete before-run of the final matrix.

Native sample rows with Loading statuses are not settled analytical acceptance. Phone ledger was revisited after actual `Showing 1–25 of 40,171 recorded entries`; the extra settled row is retained separately. The failed tablet batch is excluded, including its mismatched first page, and smaller recovered batches assert actual active IDs. Screenshot JPEGs retain clipping/paint/scale artifacts: DOM geometry/focus does not establish pixel-perfect visual signoff. Empty captured warn/error console array is bounded to this tab, not proof of every runtime path.

## Remaining prerequisites and owners

- **QA / accessibility reviewer:** full visual/pointer/chart/table acceptance, complete keyboard focus-order and actual screen-reader announcement review. Available browser observations expose DOM/AX/focus but no actual spoken announcement receipt. Screenshots are retained with limitations, not certified visuals.
- **Identity owner / QA:** existing authorized manager/analyst/viewer identities. User says only one Admin exists; none were manufactured. Synthetic role-matrix receipts remain separate from real identity/RLS acceptance.
- **Release operator / QA:** approved isolated/staging origin and actual target, final current/prior artifacts, operator access and recovery procedure. Canonical deployment guidance still says no approved production host; earlier port3101 rehearsal was denied by CORS and predates these edits. No new host, allowlist change, deployment, source/model pointer switch or rollback was attempted. Final-source frontend/hosted/source/model/publication parity remains unverified.
- **Engineering/QA:** broader all-panel native transport/release parity, independent valid-data fixtures for absent historical current/rolling numerical suites and final release checks above. Scoped signal/HTTP results do not certify all application transports or warehouse cancellation.
- **Business/data/model owners:** existing data/model/publication/human/operating-input gates. Technical QA grants no publication or procurement approval.

No commit, push, publish, account/role/credential/CORS/source/model change, scratch-cleanup retry or recursive cache/config/junction copy. No schema, analytical formula, dataset, approval, original-objective score or paper change. Graphs/dashboard and Documentation are affected; Pipeline and Paper have no project change.
