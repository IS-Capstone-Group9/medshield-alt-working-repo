# Original SO1–SO5 reassessment — 30 October 2026

The 33 original clauses were reviewed against current evidence. Only **EOQ and
ROP** change, each from 0 to 0.5 for implemented, tested entered-input methods.
The original wording, equally weighted denominator and 1/0.5/0 rubric are retained.
This is **provisional original-requirement coverage**, not system completion,
academic grading, accuracy, business acceptance or measured benefit.

| Original objective | Points | Coverage | Main remaining requirement |
|---|---:|---:|---|
| SO1 — sales baseline | 3/5 | 60.0% | Complete supported delivery attribution/history and retained regional decomposition scope |
| SO2 — product/account/area priorities | 3/7 | 42.9% | Stable account/SKU/unit identities, stocked-period evidence and useful evaluated classification |
| SO3 — territorial pharmaceutical demand | 2/8 | 25.0% | Supported territorial unit target, future issue/evaluation evidence and origin-known DII/RSI/urgency methods |
| SO4 — procurement and inventory | 3/8 | 37.5% | Verified demand/inventory/cost/lead inputs, original method integration, actual expiry/turnover outcomes |
| SO5 — integrated decision support | 1.5/5 | 30.0% | Complete controlled ingestion workflow, original official-warning/recommender scope and actual client tasks |
| **Aggregate** | **12.5/33** | **37.9%** | **All five original objectives remain partial** |

The prior aggregate was 11.5/33 (34.8%). Descriptive 50.0%, diagnostic 50.0%,
predictive 27.8% and prescriptive 37.5% retain the prior clause mappings. These
categories overlap; do not average or sum them.

## Why these two clauses change

[EOQ/ROP evidence](../inventory_policy_scenario_20261029/README.md) demonstrates
product-specific formulas, units, pack-level cost comparison, reserve-once ROP,
inventory-position triggers, missing/invalid inputs and export/draft behavior.
The retained independent check compares 48 synthetic cases/496 checks with
cost enumeration and exact ROP. Fresh tests this turn pass all **24** cases across
policy, feasibility and weighted allocation. Actual annual demand, ordering and
holding costs, stock/lead times and service policy are still unverified. That
supports partial method credit rather than full original operating delivery.

Weighted integer allocation and dated selection strengthen existing partial
clauses. They do not close the full original procurement scope or make entered
outbreak scores verified facts. A projected absolute-expiry cap is not the
original measured ≤5% wastage target. Rule-based follow-up actions are not
collaborative filtering; a HOSPITAL-channel ampoule comparison is not a territorial
demand forecast. No additional score follows from those substitutions.

## Next work, in dependency order

1. **Engineering/QA:** finish actual EOQ/ROP and weighted-allocation browser tasks,
   including the optional fields, selected method, proof/limits, CSV parity,
   missing inputs, infeasibility and stale clearing. The
   [dated browser packet](../planning_browser_review_20261030/README.md) covers a
   different flow and does not automatically pass these controls. This is the
   next ready engineering slice; retain synthetic-input labels.
2. **Source/inventory/sales owners, with engineering validation:** use the existing
   [source review queues](../so1_so2_data_gaps_20261029/FINDINGS.md) and dated
   snapshot contract to supply transaction-linked delivery/account/SKU identities,
   dated stock/lots, pack conversion, supplier lead/cost and inventory movement
   evidence. Validate conservation and lineage before promotion. Reuse earlier
   label/unit confirmations; no repeated generic approval or unchanged BSG rerun.
3. **Analyst/model owner:** issue the already registered unit research only when
   eligible later source history and the actual issue window exist. The
   [prospective protocol](../unit_prospective_protocol_20261029/README.md) currently
   has unissued cases. Extend territorial targets/external features only with
   source-supported as-of joins; report failed challengers honestly.
4. **Engineering/analyst and business owners:** retain official Signal-2 and
   collaborative filtering as explicit original gaps. Historical weather context
   and rule-based commercial actions remain useful supported outputs. Do not
   silently change scope, infer an official warning or fabricate interactions.
5. **Operations/client:** evaluate actual decisions and a defined expiry/turnover
   baseline/outcome period, then record task acceptance. Technical QA does not
   record acceptance on their behalf. Paper remains deferred.

## Review and verification

Accountable Orchestrator; sequential business-analysis/analytics/QA/documentation
self-review. Applied repository product-management, business-analysis, analytics,
testing and documentation skills. Scope: assessment packet, canonical tracking and
project memory. No runtime, schema, financial eligibility, source, model, credential
or approval change; no application build, live source read or browser action this
turn. Prior source/model/operator receipts retain their actual dates and limits.

[assessment.json](assessment.json) contains each of the 33 decisions, score,
remaining exit, owner and evidence, with current evidence/code SHA256 bindings.
[Verification](verification.json) checks unchanged clauses/rubric/weights, exact
arithmetic, the two permitted changes, source hashes and links. The client
acceptance form and earlier sealed packets are preserved.

From repository root:

```powershell
python -X utf8 outputs/objective_progress_20261030/verify.py
```

`build_assessment.py` records the manual decisions in a reproducible structure;
it does not infer completion from test counts. Rebuilding changes its assessment
timestamp. The verifier can be rerun without rebuilding the dated assessment.
