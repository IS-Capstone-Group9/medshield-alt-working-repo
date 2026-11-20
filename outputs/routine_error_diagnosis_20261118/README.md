# Five routine-sales forecast misses — 18 November 2026

**Investigation complete; no WAPE reduction or replacement model established.** This follows the lower-WAPE plan by diagnosing its five largest routine-PHP underforecasts before deciding whether a challenger has new information to use. [Scope and checks](PROTOCOL.md).

The full **33-case** assessment (January 2024–September 2026, one month ahead, same last-six-recorded-month reference) still has **32.6732% WAPE** and **−20.0268% normalized bias**. The five selected months account for **56.8136% of absolute error**. All cases and genuine spikes are retained; no target or denominator was changed.

## What the source-bound investigation found

**“Routine” is a document-size category, not a verified regular-demand segment.** It excludes eligible monthly delivery documents at least ₱500,000, but smaller documents can still make up sizable institutional purchase batches. All selected routine amounts reconcile to known-reference documents; no missing-reference amount explains the misses. The recorded `GOVERNMENT` and `HOSPITAL` buyer labels account for essentially all signed net underforecasts, with declines elsewhere offsetting part of their contributions in four months. These labels are not customer accounts, geography or proof of a tender.

- **September 2025:** actual routine sales **₱8.964M** versus forecast **₱2.642M**, a **₱6.322M** miss. Hospital contributes **₱4.354M**, Government **₱1.949M** before other offsets. **69.60%** of routine value is recorded on **13 September**. Routine documents: **127** versus a preceding-six-month mean of **82.5**; average value per document about **₱70,580** versus **₱32,024**. The source status is `ORIGINAL_SOURCE_EXPORT`; that does not itself certify complete or correctly timed business activity.
- **July 2026:** actual **₱9.515M**, forecast **₱4.389M**, miss **₱5.126M**. Government/Hospital signed contributions total **₱5.377M**, offset by **−₱0.251M** elsewhere. Both document count and average value are above the preceding six-month baseline. All **330** routine lines retain `UNREVIEWED_SOURCE_EXPORT` status.
- **September 2026:** actual **₱11.347M**, forecast **₱6.285M**, miss **₱5.063M**. Routine lines **502** versus **292.5** on average; document count **156** versus **102**. All **502** routine lines retain unreviewed status. September is the confirmed collection month, while completeness and line-level review remain separate.
- **December 2025:** actual **₱7.358M**, forecast **₱4.076M**, miss **₱3.282M**. **41.16%** of routine value is dated **31 December**. There are more itemized lines (**637** versus **274.3**) but slightly fewer documents (**91** versus **93.7**); average document value is higher. This is why line-count growth alone cannot establish more orders or demand. **16/637** routine lines retain unreviewed status; their recorded 2025 dates are preserved.
- **August 2026:** actual **₱8.633M**, forecast **₱5.657M**, miss **₱2.976M**. Government/Hospital increases exceed the net miss after other offsets; **32.26%** of routine value is dated **12 August**. All **316** routine lines retain unreviewed status.

**Observed:** counts, recorded values, buyer/product contributions, source statuses and date concentration. **Plausible but unverified:** order batching, changes in itemization/coverage, unusually timed deliveries, or a lasting level shift. No recorded order-entry/publication vintage establishes what was known before forecast time. A delivery-date concentration does not prove batch posting or causation. First-in-six-month-window labels/families in results are not certified new products. Candidate family grouping is retained separately from source labels.

## Implication for a lower-WAPE experiment

The strongest supported next hypothesis is **advance knowledge of eligible institutional orders**, rather than forcing another seasonal pattern onto the same inspected sales history. If permitted, a historical monthly order snapshot needs its as-of date, expected delivery month, amount, cancellations/reschedules and the correct itemized scope. Product names and confidential contract itemization are not prerequisites. Known orders must reconcile with the statistical residual to avoid double counting; contract-summary values must not be added to itemized sales without the existing overlap/eligibility checks.

**No challenger was fitted in this investigation.** Fresh captured sales still end September 2026: **zero unseen months**. Existing calendar/level-adjustment attempts failed their earlier tests, and registered routine ETS/blend attempts await the prescribed new-month window. These five inspected misses cannot become a fresh holdout, nor justify selecting an uplift from their outcomes. The diagnostic result does not grant an exception to the current model register.

Next actions and owners:

1. **Source steward/Sales:** review the date concentrations and 2026 recorded-period/completeness status, using only permitted source evidence. No withheld contract-product detail is requested.
2. **Client/source steward, if permissible:** provide issue-time aggregate order information in the same eligible scope. If unavailable, preserve that limitation.
3. **Analyst/model owner:** with genuinely new information, freeze one order-aware challenger and evaluate on later untouched accepted months against mean_6, keeping target, horizon, coverage, bias and gain rules intact. Otherwise use the existing registered queue when enough new months arrive.

The existing day-20 estimate is a separate in-month decision option; it is not evidence of better advance accuracy on this target. No dashboard, pipeline, source, active model, approval or manuscript score changed in this turn.

## Evidence identity and verification

- [Fresh SELECT-only aggregate capture](capture.json): dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, original itemized fact Delta0; 107 monthly controls, 7,138 buyer/product/stream cells, 541 day controls, 57 source-provenance groups, 56 document summaries, zero null-reference groups. No raw customer or document identifiers were captured.
- [Results](results.json), [five-miss CSV](five_misses.csv), [independent receipt](verification.json). Source-label, candidate-family and buyer signed contributions reconcile to each actual-minus-reference miss. Count and average-line-value effects reconcile as an accounting identity, not a causal explanation.
- `python -X utf8 outputs/routine_error_diagnosis_20261118/verify.py`: **4,040 independent assertions pass** across source/identity, all 33 exact errors, rank/concentration, all selected label/buyer contributions, count/value identity, date and provenance controls.
- `python -X utf8 -m unittest discover -s outputs/routine_error_diagnosis_20261118 -p test_analysis.py -v`: **3 tests pass**, including signed offsets, observed-zero versus absent label, alias-group conservation and explicit missing mapping. A Decimal accumulation issue found by the initial exact fixture was repaired by summing before dividing; [attempt record](attempts.json).
- Capture reproduction: from `backend`, `npx tsx ../outputs/routine_error_diagnosis_20261118/capture.ts` (the retained capture is write-once; preserve it). Offline: run `analyze.py`, then `verify.py` and the focused unit tests above. Offline artifacts are not runtime fallback sources.

Revision, exact code/input hashes, skills, checks and limitations: [handoff](handoff.json). This was targeted debugging and implementer self-review, with fresh Gold aggregates and independent arithmetic. No separate reviewer, causal validation, source-owner acceptance, model fit, WAPE improvement, deployment or procurement approval. Existing services/unrelated changes were preserved; application builds were unnecessary for offline analytical helpers and documentation.
