# Phase 3 pre-registration — ABC rank policy (6 November 2026), written before any score was computed

Evidence class: **retrospective development evidence**. 2025 labels were already inspected by earlier ABC studies. Product identity is `needs_review` for every row; keys are hashes of exact recorded labels, so results concern recorded labels, not verified SKUs. Financial PHP contribution, not clinical priority. Separate from the frozen hash-split protocol `original_abc_label_v1`, which is untouched.

Source: authenticated read-only gateway route `/api/sales/sectors`, dataset e87cae21…ff10, Delta version 0, 40,171 rows (count matches the 5 Nov capture). Only product-by-year aggregates are retained; raw rows are not. Control: summed `revenue` must equal 638,015,351.53 within ₱0.01 or the run stops.

Label (identical to `abc_protocol.abc_labels`): per year over the full portfolio, sort positive contribution descending (ties by key); A if cumulative amount before the item < 80% of total, B if < 95%, else C; zero/negative contribution is unclassified and excluded. Contribution = sum of `positive_sales`.

Target years 2022, 2023, 2024 (development) and 2025 (retrospective confirmation). 2026 is partial and excluded. Population per year: keys classified A/B/C in the target year. Only amounts from years < target are used as inputs.

Baseline B0: prior-year label persistence; a key unclassified or absent in the prior year is predicted C.
Candidates (no tuning): R1 score = mean positive amount of the previous 2 years; R2 = mean of previous 3; R3 = 0.5·y−1 + 0.25·y−2 + 0.125·y−3 (missing year = 0). Predicted labels come from applying the same 80/95 rule to the predicted scores over all keys with score > 0; keys with score 0 are predicted C.

Metrics: macro-F1, accuracy, A recall (detected A / actual A) per year and pooled over 2022–2024. Uncertainty: cluster bootstrap by key (all years of a key resampled together), 4,000 draws, seed 20261106, 95% percentile interval for macro-F1(candidate) − macro-F1(B0).

WIN RULE (all required): pooled 2022–2024 macro-F1 gain ≥ 0.02 with interval lower bound > 0; A recall ≥ B0 pooled and in each of 2022, 2023, 2024; 2025 confirmation: macro-F1 gain ≥ 0 and A recall ≥ B0. Otherwise "not shown". All candidates are reported. No activation, publication or approval follows from any outcome.
