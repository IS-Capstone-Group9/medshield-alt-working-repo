# Screen-reader acceptance checklist — current MedShield QA

Adrian identified himself as the reviewer on31 October 2026 and asked QA to execute available checks. [Final-sidebar operator evidence](../final_qa_sidebar_20261031/README.md) records native/AX/focus results; actual spoken screen-reader execution is **not yet recorded**. All spoken-observation fields below remain NOT VERIFIED. Use an existing authorized session and the reviewer's established screen-reader/browser setup. Do not create accounts, change roles, install tools or change system preferences solely for this checklist. No purchases, source/model publication or live provider refresh.

## Guided execution status — 31 October 2026

Native helper initialization/listing recovered; actual speech observation is unavailable to QA. Guided AT01 awaits Adrian. All cases remain NOT VERIFIED; no spoken results have been supplied. [Current execution record](SCREEN_READER_EXECUTION.md) and [checked dirty-tree identity](SCREEN_READER_IDENTITY.json).

## Review identity

- Reviewer / date / timezone:
- OS, browser and version:
- Screen reader and version / mode:
- Frontend origin and checked release/source identity:
- Existing account role (no token, password or account records):
- Viewport / zoom / keyboard method:

Record each case PASS / FAIL / NOT VERIFIED with a short observation of what was actually announced, reproduction and evidence location. DOM/AX inspection is supplementary; it cannot fill the spoken-observation field. Missing or unexecuted cases stay NOT VERIFIED. No full recording/transcript or credentials are required.

| ID | Action | Expected user-observable behavior | Result / actual spoken observation / evidence |
|---|---|---|---|
| AT01 | Open dashboard through normal authorized session; navigate by heading and landmark commands. | Overview heading and navigation/main areas discoverable; current page and controls understandable without reading decoration. | NOT VERIFIED |
| AT02 | Traverse navigation with Tab/Shift+Tab; activate Sales Diagnostics, Products, Areas, Forecast, Planning, Data Source, ledger and weather pages. | Names match actions, focus stays in active content, closed navigation is not traversed; current page and main heading remain discoverable. | NOT VERIFIED |
| AT03 | Recheck source using Data Source's existing control; observe loading then ready. Do not stop shared services. | Relevant loading/busy and completion state understandable; no misleading stale success. If transition is too fast to assess, record limitation. | NOT VERIFIED |
| AT04 | Open Forecast and read research status, source/candidate/approval limits and any naturally unavailable panel. | Loaded, missing and unavailable states are distinct; no unavailable evidence announced as zero or approved forecast. Candidate labels remain understandable. | NOT VERIFIED |
| AT05 | Expand fixed-origin and monthly-refresh Exact monthly values / Compare all frozen models. Tab into each scroll region and use reader table commands plus horizontal arrows as appropriate. | Four distinct region names, table headers/rows and focus are understandable; pan does not lose the current region or enter hidden content. | NOT VERIFIED |
| AT06 | Review unit baseline errors, scored-month sensitivity and historical predictions. | Three named regions, tables/headers and ampoule/error-unit labels are understandable; no operational approval inferred. | NOT VERIFIED |
| AT07 | Planning: select All within selected cluster explicitly if Quezon is unavailable; leave all operating inputs blank. Traverse ordinary and expanded Optional model inputs. | Product-specific field names, units and expanded/collapsed states understandable; source shortlist is separate from entered assumptions. | NOT VERIFIED |
| AT08 | With blank Planning inputs, activate Calculate scenario and inspect its validation message. Do not enter invented operating facts. | Specific validation failure is announced or reliably discoverable at a clear focus location; no success/result/export from incomplete inputs. Record exact observed behavior without assuming announcement. | NOT VERIFIED |
| AT09 | Open help by keyboard, read dialog, Tab/Shift+Tab, Escape. Repeat with mobile drawer if available. | Dialog title and modality understandable, focus inside, no background escape, Escape closes and returns to the available opener/menu control. | NOT VERIFIED |
| AT10 | Open ledger, read settled pagination/status, column headers and sample cells; change a filter, then navigate away/back. | Loading/settled status and scope are understandable; table navigation associates headers with cells and avoids stale prior results. | NOT VERIFIED |

## Remaining visual and branch review

In the actual browser (not only captured images), inspect all nine pages at reviewer-recorded desktop/tablet/phone dimensions: readable headers/values, source/candidate labels, chart/table alignment, clipped controls, sticky-header focus obstruction and horizontal table scrolling. Record viewport/zoom and failed cases. The local345-step pass covers default/collapsed desktop paths; additionally exercise expanded details, supported year/date selections, Planning's explicit All shortlist path and relevant unavailable states. Do not silently count prior snapshots as current full visual acceptance. No staging switch or live provider refresh is part of this reviewer task.

## Handoff

Return this filled checklist (or case IDs with results), environment/release identity and any reproducible failures to QA. Unavailable real non-Admin identities and hosted rollback are separate gates; Admin/DOM passes do not close them. QA owns repair/retest. Reviewer owns actual spoken observations and accessibility acceptance within the recorded scope.

## Direct page review continuation

[Fresh nine-page review and two heading repairs](PAGE_REVIEW.md) records browser/keyboard observations and per-case limitations. No actual speech was observed; AT01–AT10 remain NOT VERIFIED.

## Silent verification — 1 November 2026

Adrian requests no speech/Narrator. [Fresh silent browser/keyboard verification](SILENT_VERIFICATION_20261101.md) records bounded checks, measurements and source-transition limitation. These SV checks do not relabel original spoken AT01–AT10, which remain NOT VERIFIED outside current requested scope. No further reader setup requested.
