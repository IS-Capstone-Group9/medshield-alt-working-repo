# MedShield model accuracy scorecard

**The below-15% WAPE target was not met on assessed cases. Prospective improvement is not yet verifiable.**

The [assessment plan](../../docs/MODEL_ACCURACY_ASSESSMENT_PLAN_20261107.md) was executed as offline research. The scorecard separates each model, target, lead and cohort. The plan's ≥15% relative WAPE reduction gate also requires absolute normalized bias ≤5%, a paired 95% interval entirely below zero and at least 12 prospective or untouched cases. The requested absolute WAPE below 15% is reported separately. All scored targets were previously inspected.

## What the scores show

- **T1 company recorded PHP.** The frozen lead-1 mean_6 control reproduced **49.6729% WAPE and −10.76% bias** on 57 cases. Full-history mean_6 controls at source leads 3 and 6 reproduced 53.67% and 63.20%. Seasonal naive is the plan's frozen reference at those leads. On the same full-history cases, mean_3 had lower WAPE than that reference at both leads (48.69% vs 69.61%, and 60.18% vs 70.92%). These simple alternatives stay visible.
- **T1 prospective lead analogues.** On the 36-month minimum-history cases at source leads 4 and 7, the re-frozen mean_6 bias corrections reduced WAPE from **68.49% to 55.06%** (19.60% relative, n=42) and **67.60% to 55.11%** (18.47% relative, n=39). Bias was −36.18% and −37.39%. Paired intervals for the change were [−33.06, +1.78] and [−28.06, +0.83] percentage points. At source lead 4, mean_3 was already lower at 54.14%. The lead-2 mean_6/last-value blend raised WAPE from 51.42% to 53.48%.
- **T2 recorded area totals.** The lowest WAPE anywhere in the scorecard was **18.10%** for the previously inspected BATANGAS 12-month half-growth recipe (46 cases, trailing reference 22.32%). Its +6.97% bias and [−12.78, +7.13] pp interval fail the numeric guards. The new trailing/annualized recent-level blend reached 20.98% for BATANGAS and 18.16% for QUEZON, with intervals crossing zero. The latter is a 2.79% relative reduction from 18.68%.
- **T3 BUPIRIGHT 4 mL HOSPITAL.** The confirmed ampoule pilot's seasonal-naive reference remained lowest at source leads 1 and 3, at 31.60% (6 cases) and 30.00% (4 cases). The histories measure recorded fulfilment. Stockout outcomes, pooled unit models and broader SKU coverage need separate inputs.
- **T4 intervals.** On paired company targets, the retained volatility-scaled 80% ranges covered 82.1%, 75.8% and 54.2% at source leads 1, 3 and 6. The first two ranges were wider than recent-24 conformal. Lead 6 missed the 75–85% coverage band. Matched 95% and ampoule interval cases are unavailable.
- **T5 ABC.** Prior-year persistence macro-F1 was 0.537 in 2024, 0.438 in 2025 and 0.366 for partial 2026. No evaluated alternative gained 0.02 while preserving class-A recall. Product identifiers are anonymized recorded-label keys. The 2026 cohort covers January–September.
- **T6 signals and T7 decisions.** A paired signal ablation needs reviewed mappings and issue-time vintages or a dated linked order archive. Decision performance requires verified operating inputs and measured outcomes. Existing planning simulations retain scenario status.

## Source and method

Read-only Databricks queries on the pinned original itemized Delta v0 reconciled **40,171 source rows, 39,286 eligible rows and ₱638,015,351.53** across 107 observed months through September 2026. All 238 company, BATANGAS and QUEZON training-month values matched the retained frozen series to the cent. The [aggregate Gold receipt](live-gold.json) stores the queries, date, identity and monthly aggregates. Source-relative leads 1/3/6 reproduce historical controls. Source-relative 2/4/7 approximate the calendar 1/3/6 issue protocol using a 36-month minimum for the frozen adaptive recipes. Historical issue months are simulated. Availability of every included row at its simulated issue time remains an assumption.

The [registration](registration.json) and [digest](registration.sha256) bind the original plan, source receipts, calendar and configuration. The run used two re-frozen bias recipes and three fixed blends, with zero fitted estimators. A rerun refuses the sealed attempt. Forecast cells report WAPE, signed normalized bias, MAE/RMSE, point or total seasonal MASE where defined, and paired 4,000-draw block intervals. MASE averages absolute errors divided by each origin's seasonal-naive training scale. The value subgroup takes the largest floor(n/4) actuals with a minimum of one, breaking ties by target month. The June–September subgroup uses target months or total-window endpoints. DOH surge flags were unavailable at an approved vintage. WAPE and bias use the absolute actual denominator and are undefined at zero volume.

## Files and checks

- [Scorecard](scorecard.json) · [Paired predictions](paired_predictions.csv) · [Execution plan](PLAN.md)
- [One-shot runner](build.py) · [Independent verifier](../../services/analytics_service/verify_model_assessment.py) · [Verification receipt](verification.json)

From the repository root, check the existing scorecard with:

```powershell
python -B -I -X utf8 services/analytics_service/verify_model_assessment.py outputs/model_scorecard_20261107
```

The verifier rebuilt 5,393 metrics and checked PHP actuals against the live aggregate receipt. A separate Decimal calculation reproduced all 293 fixed or blended candidate forecasts. The 10 November check also passed 86 focused tests, five failure probes and the run-once guard. The fresh Databricks control returned the same totals and zero rows with missing identity, date or eligible net values. Bootstrap intervals use the registered shared helpers. Same-agent self-review. A new dated attempt requires its own frozen inputs and registration.

## Applied guidance

- Use matched cases, origin-local history and explicit evidence classes. Report the absolute error target separately from the plan's relative reduction gate. [Analytics frameworks](../../.skills/analytics-frameworks.md) · [Business analysis](../../.skills/business-analysis-frameworks.md)
- Reconcile the pinned Delta aggregates and anonymize the retained case evidence. [Database](../../.skills/database-standards.md) · [Security](../../.skills/security-standards.md)
- Reuse the offline Python helpers, verify the affected logic and retain a dated, reproducible handoff. [Coding](../../.skills/coding-standards.md) · [Testing](../../.skills/testing-standards.md) · [Technology stack](../../.skills/technology-stack.md) · [Documentation](../../.skills/documentation-standards.md)

## Next action and owner

**Adrian, model owner and operator**, reviews the [sealed prospective addenda](prospective-addenda.json), confirms the November issue disposition and supplies the controlled November-close snapshot for December 1–3, 2026. The [preflight](forward-preflight.json) recorded no snapshot or order archive supplied. The original protocols end in October 2027, so December through October provides 11 issue windows. The draft proposes a separate December 2026–November 2027 cohort. If all 12 issues mature, the first complete company assessments are in January, March and June 2028 for calendar leads 1, 3 and 6. The draft requires owner approval and a versioned issue/scoring implementation to include November 2027.

**Source steward and client** supply dated confirmed order history with in-scope PHP, expected delivery month, revisions and sales linkage. **Data Analyst** registers an order-informed comparison once the source passes readiness, then refreshes this scorecard as actuals mature. **Adviser** confirms which forecast leads and target scopes count toward the capstone objective.
