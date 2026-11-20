# Origin-known grouped sales forecast experiment

The three registered grouped recipes did not meet the requested below-10% or below-5% WAPE targets, or the development improvement guard. The frozen development choice remains company `mean_6`. Nothing was promoted or changed in runtime defaults.

| Model | Development WAPE | Retrospective audit WAPE | Inspected extension WAPE |
| --- | ---: | ---: | ---: |
| Company mean6 | 71.66% | 58.23% | 56.53% |
| Group selector, trailing12 | 85.26% | 51.76% | 68.05% |
| Group selector, trailing24 | 91.97% | 63.60% | 56.48% |
| Half trailing12 selector / half company mean6 | 75.79% | 55.00% | 59.14% |

All 90 new predictions completed; 210 points include the four retained company controls. Selection used only the 19 development cases, requiring at least 5% lower MAE than the strongest complete baseline and absolute normalized bias at most 5%. The seven audit and four extension cases were already inspected before this experiment; none is an untouched test. Audit-only gains do not authorize selecting a recipe.

## Source and temporal contract

The retained Databricks capture `outputs/original_so1_20261027/input/source.json`, query `monthly_control`, supplies 1,032 sparse raw-label/month cells. Its release identity matches the frozen company source `outputs/wp4_forecast_tournament_20261030/source.json`, including dataset, policy, table, Delta version, receipt and source-key hashes. The registered input hashes are in `study/registration.json`.

Every one of the 81 company months from January 2020 through September 2026 reconciles exactly using Decimal arithmetic: record count, eligible record count and signed net PHP sales. `study/source-controls.json` preserves the source cells and reconciliation controls. These labels are mixed source labels, not verified geographic territories or homogeneous commercial segments.

At each origin, only previously captured labels are included. For each label, the four fixed baseline formulas are compared using completed one-month targets within the preceding 12 or 24 inner origins. Training begins January 2020; inner forecasts require 12 months of history and at least eight completed examples. Ties follow the fixed baseline order. The third recipe is a fixed 50% blend, not a fitted weight. Trace data retain inner origins, actuals, expert predictions/losses, choices, absent cells and linear aggregation controls.

Missing group cells contribute additive zero only within a completely captured company financial month. This means no eligible financial contribution in the retained row-set, not verified zero demand or source completeness. Unknown whole company months fail validation. Ineligible-only null revenue remains explicitly identified. Null, blank and literal label strings have distinct typed keys. All signed finances are preserved. New labels first appearing after an origin have no invented forecast contribution; their sales remain in the full company actual and forecast error.

## Verification and reproduction

Registration preceded evaluation at `2026-11-01T14:26:33.609420+00:00`; code, inputs, environment, exact recipes and folds were bound before fitting. `commands.json` records the commands. The study directory refuses overwrite and partial evaluation reuse. Keep test logs outside it.

- Nine focused tests passed before registration (`tests-before-fit.txt`). A failed first attempt exposed string-versus-integer Delta version representation; the normalization fix was made before registration and its log remains in `tests-first-attempt.txt`.
- No fit failures or dropped cases occurred (`execute.txt`, `study/results.json`).
- The primary agent's independent standard-library verifier passed 8,385 checks, rebuilding source reconciliation, origin-only vocabulary, completed losses, all 90 predictions and metrics without importing experiment code: `outputs/forecast_error_concentration_20261101/grouped_verification.json`.
- The primary agent additionally reports 12 combined grouped/audit tests passing; canonical integration and project memory belong to the primary agent.

Skills applied: analytics frameworks, database, coding, testing and technology-stack standards under the Data Analyst role and execution contract. No remote action, price-list feature, source rewrite, dashboard activation, business publication or procurement approval occurred. The next modeling decision belongs to the accountable primary analyst; the present evidence rejects these three recipes for promotion and does not establish achievable future accuracy.
