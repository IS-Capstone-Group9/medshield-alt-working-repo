# Analytical delivery completion assessment — rescore

29 November 2026, Asia/Manila. This rescores the [17 October assessment](ANALYTICS_COMPLETION_ASSESSMENT_20261017.md) against evidence added through November. It uses the same rubric: 40 equally weighted checkpoints, one point only for retained evidence, no partial credit, and the same checkpoint wording. This is a planning rubric, not capstone acceptance. The approved objective status lives in the [objective evaluation table](OBJECTIVE_EVALUATION_TABLE.md).

## Result

| Category | 17 Oct | 29 Nov | Change |
|---|---:|---:|---|
| Descriptive | 8/10 (80%) | 8/10 (80%) | none |
| Diagnostic | 7/10 (70%) | 8/10 (80%) | G8 |
| Predictive | 5/10 (50%) | 7/10 (70%) | F7, F8 |
| Prescriptive | 3/10 (30%) | 3/10 (30%) | none |
| **Overall, equal weights** | 23/40 (57.5%) | **26/40 (65.0%)** | +3 |

Overall: (80 + 80 + 70 + 30) / 4 = 65.0%.

## Checkpoints newly earned

| ID | Checkpoint | Evidence |
|---|---|---|
| G8 | Accepted territory/time/product external joins and evaluated explanatory analysis | Province joins run live (16 provinces, `regionalMarketContext` route), and pre-registered tests at brand, category (0 of 64 after Holm), territory, surge (0 usable of 8), weather (W1/W2 failed) and PhilGEPS lead ([FAIL at all lags](../outputs/philgeps_lead_test_20261129/README.md)) levels. The joins were evaluated, and the explanatory link was rejected ([decision 017](DECISIONS.md#017-disease-and-weather-inform-planning-forecasts-stay-on-mean_6)). The point is for the evaluated analysis, not a positive finding. |
| F7 | Accepted issue-time disease/weather predictors and evaluated external model | Dengue province case model evaluated with and without weather. Weather adds no skill (Stage 1), so the case forecast runs without it. It is frozen in [the prospective packet](../outputs/frozen_forecasts_20261127/README.md). [Weather prediction tests](../outputs/weather_prediction_tests_20261117/README.md) and the [external DII/RSI ablation](../outputs/wp5_external_dii_rsi_ablation_20261030/README.md) are retained. |
| F8 | Original predictive classification/urgency targets and held-out evaluation | Next-month "will sell" classifier (P5): held-out 2024-01 to 2026-08, 3,448 cases, Brier 0.142 vs 0.244, AUC 0.87, passed. The XGBoost ABC classifier was also evaluated and lost to the prior-year class ([predictive targets](../outputs/predictive_targets_20261117/), [ABC classifier evaluation](../outputs/wp6_abc_classifier_evaluation_20261030/)). Urgency ground truth stays open, and it is not claimed here. |

## Still open, and why

| ID | Blocker | Type | Path |
|---|---|---|---|
| D9, F6 | Independent historical medicine-unit verification (`unit_status` open) | Data | Catalog-owner confirmation |
| D10, G10 | Stakeholder acceptance of descriptive and diagnostic findings | People | Client walkthrough before the defense |
| G9 | Independent evidence for business causes (stockouts, contracts, pricing) | Data | Client records; contribution arithmetic is not causation |
| F9 | Prospective confirmation. Receipts already meet the 10% goal retrospectively (9.99% WAPE, 11 quarters), and decision 035 sets the 20% bar | Time | Frozen, hash-locked forecasts scored with `scripts/score_frozen_forecasts.py` after turnover |
| F10 | Governed model activation (`forecast_approved: false`). Decisions 031/032/035 allow bounded planning use only | People | Client approval after turnover |
| P4–P7 | Stock, open orders, supplier lead times, lot expiry, operating costs | Data | Not available from the client. SO4 stays simulated, and its ordering holds across lead time 7–30 days × shelf life 6–24 months ([sensitivity](../outputs/so4_segment_policy_20261121/README.md#post-hoc-sensitivity-lead-time--shelf-life-29-november-2026)) |
| P8 | Accepted operational optimization objective | People | Client |
| P9 | Clinically reviewed urgency model (Medicine Outlook protocol v0.1 not reviewed) | People | Clinical reviewer |
| P10 | Operational pilot with measured expiry, stockout and cost | Time + data | Post-turnover |

None of the 14 open checkpoints can be closed by more engineering before the defense. Each needs client data, a reviewer, or time after turnover. Two are closest: D10/G10 close with the client walkthrough, and F9 closes when the client loads October–December 2026 and the scorer runs.
