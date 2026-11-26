# Product Sales card clarity — 24 November 2026

The user asked whether the current Product Sales dashboard/cards could be understood by a nontechnical person or teenager. Owner: Frontend Engineer with same-agent self-review/QA; no delegation. Current-code review found a useful three-tab structure but unclear financial explanations, buried review reasons, abstract study summaries and an incorrect coverage label. This change improves those specific points; actual teenage/client comprehension has not been measured.

## Changes

- Sales summary: the existing closed What these figures mean guide now sits directly after the four headline cards. It explains gross margin using an explicitly illustrative ₱20/₱100 example, K/M amounts, recorded names and candidate/group meanings.
- Corrected Records with costs: the source Margin record coverage is supported record count / retained record count. The old Sales with cost records label and net-sales explanation suggested a monetary denominator. The underlying calculation is unchanged. The main note and guide now explain records; unavailable-count guidance is separate from unavailable margin.
- The sales-group card explains its top sales-value bar and bottom name-count bar. Products to review shows each existing review action directly under the product name; full financial evidence remains behind its existing control.
- Planning studies: four plain questions, defined measures, short purposes/limits and keyboard-accessible Read this study buttons. Each button opens the existing disclosures and focuses the correct original study. Full source findings and technical results remain in those studies. No new stock instruction, family approval or model claim is created.
- Ingredient headlines now read only the primary percentage, excluding the nested ingredient-count context. Existing numeric values and precision are retained. Source failure retains an unavailable state and omits the study action.

Runtime change: only `frontend/services/api/product-sales-workspace.ts`. Existing Product layout expectations were updated, two older research tests now use the actual current tab/disclosure, and `product-card-guidance.spec.ts` adds denominator and evidence-link controls. Current Planning/backend/warehouse work is preserved. No API, data, algorithm or dependency change.

## Evidence

Final run: **29 passed, one skipped, no failures or flaky cases**, across five specs. The skipped test explicitly requires signed-in E2E credentials. [Full machine-readable report](verified-report.json); [browser artifacts](verified-browser/). Types and focused lint pass. [Source/scope identity](verification.json) and [commands/results](checks.json) bind the relevant dirty state to base HEAD `d1bb3dc3f65535ef19d89be0007ce552a3bce598` on `medshield_frontend_05`.

The hand-worked coverage control supplies two records: ₱100 with matching cost/profit and ₱900 without. One of two records supports margin, so the card must show **50.00%**, even though that record represents only 10% of peso sales. Its supported gross profit is ₱20 on ₱100, giving **20.00%** margin. Populated synthetic studies display **60%**, a suggested-group label, **25.0%**, and **45%** from the actual existing renderers. All four evidence buttons open/focus the matching study at 390/1440px.

Self-reviewed [updated study cards, illustrative data](verified-browser/product-card-guidance-stud-8963a-matching-evidence-at-1440px-chromium/product-studies-1440.png) and [summary preview, illustrative data](verified-browser/product-page-layout-Produc-ffe3b-raphy-and-spacing-at-1440px-chromium/product-sales-1440.png); phone and other-width previews remain in the browser directory. Fixtures are isolated; they do not populate the live dashboard or authenticate a real account.

The [initial report](browser-report.json) remains 23 passed / six failed / one skipped. Four tests targeted the retired View planning studies button; they now navigate through the current tab and evidence disclosure without removing their analytical assertions. Two new headline assertions expected 25% instead of the renderer's retained 25.0%; the assertion was corrected. The final rerun uses a separate artifact directory. No initial failure was relabelled as passing.

The initial evidence-link check flagged its own receipt before creating it. The verifier now recognizes its generated receipt path; [the original failed check](verification-initial.json) remains separate. This evidence-checker repair changes no application or browser result.

The in-app browser was inspected through the computer-use skill and was at `/login`. No sign-in, credential lookup or authenticated Product page review occurred. Current source and actual-renderer synthetic previews supply the UI assessment. No production build or service restart was needed; the previously requested servers stay running. Changes remain local and uncommitted. The source-preservation check uses the preceding Objective 5 snapshot as its comparison, not its older test pass as proof of this changed Product UI.

Guidance applied/reused: worker/execution/frontend role; frontend/coding/testing/stack/analytics standards; UI rules; business definitions for margin/record counts; project-memory and current canonical contracts. Computer-use skill inspected the current browser only. The local shared-memory connection is absent; a [dated repository turn record](turns/2026-11-24-product-card-clarity.md) is the fallback. Next owner: user/client reviewer walks the three tabs and explains the main cards in their own words; retain actual feedback for Objective 5 acceptance. No new completion percentage or acceptance approval is assigned.
