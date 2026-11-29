# Request to confirm completion standards for SO1, SO4 and SO5

29 November 2026

**To:** Capstone adviser
**From:** MedShield DSS project team
**Subject:** Completion standards for the approved objectives, ahead of the defense

Thank you for approving the revised objectives on 23 November. Before the defense, we ask you to confirm how three of them should be judged complete. SO2 and SO3 are already met against their approved wording. SO1, SO4 and SO5 are delivered, but each has a limit set by the data MedShield holds. We would like your written agreement that the standards below count as complete.

## Where each objective stands

| Objective | Status | Remaining limit |
|---|---|---|
| SO1 Sales description | Delivered | 6.4% of sales (supply/equipment business lines) record no delivery place |
| SO2 Products and areas for review | Met | None |
| SO3 Forecast evaluation | Met (negative findings reported) | Prospective accuracy needs months after September 2026 |
| SO4 Procurement scenarios | Delivered | Results are simulated; MedShield records no stock, batch or expiry data |
| SO5 Integrated dashboard | Delivered | User acceptance survey and hosting in progress |

## Standards we ask you to confirm

**1. SO1: delivery areas are reported where the source supports them.**
SO1 asks for sales "by period, delivery area and season". Period and season cover all ₱638.0M of recorded sales. For delivery area, a province is known for 93.6% of itemized sales (99.2% in 2026) and 97.3% of medicine sales, using the classification confirmed in the client interview (decision 021). The remaining 6.4% is mostly the supply and equipment business lines, which record no place. They appear as their own labelled group, and nothing is assigned by guesswork. Their product mix differs from the rest (38% medical supplies vs 10%), so we state that province findings describe medicine sales, not supply lines ([coverage study](../outputs/so1_area_coverage_20261129/README.md)).

**2. SO4: scenarios from entered assumptions, with a sensitivity check, meet the objective.**
SO4's approved wording is to compare scenarios "from entered assumptions". There is no stock, batch or expiry record to measure real outcomes against. The stock-policy replay covers 246 ingredients from January 2022 to September 2026. Its conclusions hold across every combination tested: lead times of 7 to 30 days and shelf lives of 6 to 24 months (12 of 12 cases). The large-order readiness ranges are provided as SO4 requires. One tested reserve rule missed its pre-registered 70% target (69.7%), and we report it as a miss.

**3. SO3: prospective accuracy is follow-on work after turnover, with the test fixed in advance.**
The approved wording is "on held-out months", and that evaluation is complete. On 27 November we froze and hash-locked the forecasts for October to December 2026, before any of those months existed. After turnover, MedShield will load the new months and a prepared script will score every forecast, including misses. We ask that this be accepted as future work, not as a gap in SO3.

**4. SO5: completion is the delivered dashboard plus a user acceptance survey.**
The dashboard has 10 pages with filters, provenance, availability notices, exports and review recommendations, and its automated tests pass. An automated WCAG 2.1 AA audit (axe-core) of all 10 pages at desktop, tablet and phone widths, signed in and with every section expanded, reports no violations. Before the defense we will run a client walkthrough with the System Usability Scale (target: mean of at least 68). We ask that SO5 count as met once the survey reaches that target.

## What stays reported as limitations

These remain in Chapter 5 as limitations and future work. They are not counted as delivered:

- operational outcomes (actual expiry, stockouts, costs), which need stock and batch records
- independent causes for sales changes (stockouts, contract timing, pricing)
- clinically reviewed medicine urgency (the Medicine Outlook protocol is unreviewed)
- prospective forecast accuracy, until the client loads new months
- manual screen-reader testing (for example with NVDA); accessibility is verified by automated audit only

## Requested response

Please reply with one of the following for each standard:

| Standard | Agree | Agree with changes | Do not agree |
|---|---|---|---|
| 1. SO1 delivery areas as source-supported | ☐ | ☐ | ☐ |
| 2. SO4 assumption-based scenarios with sensitivity | ☐ | ☐ | ☐ |
| 3. SO3 prospective scoring as post-turnover work | ☐ | ☐ | ☐ |
| 4. SO5 met on SUS ≥ 68 | ☐ | ☐ | ☐ |

Adviser name and signature: ______________________ Date: ____________

Evidence: [objective evaluation table](OBJECTIVE_EVALUATION_TABLE.md), [SO4 sensitivity](../outputs/so4_segment_policy_20261121/README.md#post-hoc-sensitivity-lead-time--shelf-life-29-november-2026), [frozen forecasts](../outputs/frozen_forecasts_20261127/README.md), [analytics completion rescore](ANALYTICS_COMPLETION_ASSESSMENT_20261129.md).
