# Proposal: quarterly peso forecast method (for adviser decision)

**Status:** proposed, 28 November 2026. Not approved. The dashboard shows the faster-reacting method only as a "Research only" comparison beside the official range.

## Evidence

Pre-registered tournament, [outputs/quarterly_peso_tournament_20261128](../../outputs/quarterly_peso_tournament_20261128/README.md): retrospective, test 2024 Q1 – 2026 Q3, 11 quarters.

| Target | Official (2-quarter mean) | Last quarter's level | Holt damped | ARIMA(1,1,1) |
|---|---|---|---|---|
| Routine pesos, WAPE (bias) | 32.0% (−24.0%) | 28.8% (−20.4%) | 34.1% (−17.4%) | 31.1% (−23.2%) |
| Total pesos, WAPE (bias) | 35.8% (−30.7%) | **28.5% (−24.0%)** | **27.9% (−23.4%)** | **26.0% (−19.0%)** |

Bold: 90% bootstrap interval of the error difference entirely below zero. Last quarter and Holt damped also beat the official method in both halves. Every method fails the 15% bias limit (decision 038).

## Options

1. **Keep the official method** (status quo). The comparison stays "Research only"; the drift warning tells planners to aim for the upper end.
2. **Adopt last quarter's level for total pesos, with a written exception to the bias rule.** It is the simplest and most transparent method, significantly better on total pesos in both halves, and computable live in the gateway. Caveat: it still under-forecast by 24% historically, and 20 comparisons were made on inspected quarters.
3. **Register a prospective test (recommended).** Freeze the official and faster-reacting forecasts each quarter (the October–December 2026 freeze already exists) and adopt whichever wins on new quarters under the unchanged rule.

## Boundaries

- No change to decision 017 (disease and weather do not drive forecasts) or the receipt workload forecast (decisions 031–032).
- The peso range stays a planning figure, not a purchase quantity.
- Any adopted method is recorded as a numbered decision before the dashboard label changes from "Research only".
