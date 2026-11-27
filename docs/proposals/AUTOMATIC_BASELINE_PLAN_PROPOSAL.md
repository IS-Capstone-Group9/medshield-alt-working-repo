# Proposal: automatic baseline plan (for adviser decision)

**Status:** proposed, 27 November 2026. Not approved. It becomes a numbered decision in `docs/DECISIONS.md` only after approval. The feature is built but switched off (`MEDSHIELD_BASELINE_PLAN_ENABLED` unset; `GET /api/planning/baseline-plan` returns `409 BASELINE_PLAN_NOT_APPROVED`).

## Problem

Today the prescriptive layer needs manual inputs. Build a scenario asks for budget, stock, pack size, pack cost and supplier limits for each product. MedShield holds none of these (decision 019), so planners must type assumptions or get no plan.

## Proposal

Allow the dashboard to produce a **baseline plan with no manual input**, using only:

| Input | Source | Evidence type |
|---|---|---|
| Family demand, safety stock, order-up-to | Existing served policy `sales_led_family_policy_v2` (mean_6 demand, error-quantile buffer) | Derived from recorded sales |
| Lead time | Registered A3 values 7, 14 and 30 days, all evaluated | Assumed (not supplier-verified) |
| Cost | Recorded family acquisition-cost ratios, where available | Derived |

Each family is classified, with a fixed action:

| Class | Rule | Action shown |
|---|---|---|
| Large-order driven | Erratic (Z) demand class | Prepare readiness from tender or order notices; stock cannot cover these orders |
| Lead-time sensitive | Order-up-to changes by more than the sensitivity threshold of the 14-day level across 7–30 days | Confirm the supplier lead time before relying on this level |
| Robust | Otherwise | Review the 14-day level as the baseline |

## Result on live data (September 2026 origin; computed read-only, route still off)

- 45 families: **2 robust, 15 lead-time sensitive, 28 large-order driven**.
- Total 14-day order-up-to: ₱13.85M at sales value. Robust families hold ₱0.10M of it.
- Largest families (SPEEDA, ZINACARE, RELAXSAPH, MORNEM, IV CANNULA, BUPIRIGHT, CORSIN) are all large-order driven.

**What this means:** with sales history alone, most stock value cannot be planned as routine stock. It needs either a lead-time confirmation (15 families) or tender-based readiness (28 families). The plan's main value is turning missing data into a short, specific question list.

## Open choice for the adviser

**Sensitivity threshold.** The proposal uses 25%. Order-up-to always grows with lead time: the protection period runs from 1.23 to 2 months, and the earlier study found 7 → 30 days adds about 68% stock. So any threshold below about 50% marks most steady families as sensitive. Options:

- **Keep 25% (conservative):** nearly every steady family asks for lead-time confirmation.
- **Use 50%:** only families whose buffer is unusually lead-time dependent are flagged.

## Boundaries (unchanged)

- No purchase quantities; amounts are pesos at sales value (decisions 028–029).
- Earlier policy benefits (94.4% service, 15–52% less stock) are **not** evaluated for this cohort. The plan carries the G05 crosswalk.
- Labelled "Planning estimate (assumed inputs)"; `procurement_approved: false`; `operational_inputs_verified: false`.
- The manual Build a scenario stays available for planners who have real inputs.

## If approved

1. Record the decision in `docs/DECISIONS.md` with the chosen threshold.
2. Set `MEDSHIELD_BASELINE_PLAN_ENABLED=1` in the gateway environment.
3. Add the Stock review panel that reads `GET /api/planning/baseline-plan` (backend contract and tests are in place: `backend/src/baselinePlan.ts`, `backend/tests/baselinePlan.test.ts`).
