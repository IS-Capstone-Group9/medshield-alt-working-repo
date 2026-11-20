# Analytical improvement plan — 6 November 2026

**Plan and read-only signal profile. No model was fitted, selected or activated. No source, Gold table, runtime code, score or approval changed.** Deliverable: [the PDF plan](../../output/pdf/MedShield_Analytical_Improvement_Plan_2026-11-06.pdf).

Accountable role: Orchestrator, with Data Analyst, BI Specialist and Business Analyst responsibilities performed sequentially. Self-review; no sub-agents and no independent reviewer. Follows proposed SO1–SO5; adviser decision still not recorded, so original coverage stays 12.5/33 = 37.9%.

Skills applied: `.skills/product-management-frameworks.md` (outcome-first sequencing, commitment versus hypothesis), `.skills/analytics-frameworks.md` (metric, forecast, classifier, diagnostic and scenario contracts), `.skills/business-analysis-frameworks.md` (decision briefs, technical versus business acceptance), `.skills/testing-standards.md` (integrated acceptance), `.skills/architecture-patterns.md` (runtime boundaries), `.skills/documentation-standards.md`. Also the PDF and dataviz skills. Roles read: orchestrator, data-analyst, bi-specialist, technical-writer.

## New findings (retrospective, inspected data, hypotheses to test)

1. **Size, not count.** 231 documents of ₱500,000 or more (2.6%) carry 44.6% of net; 77% of log monthly variance is mean document value, 10% document count.
2. **The models' series changes coverage.** Every stated workbook total for 2020–2026 reconciles to rows held, residual ₱0.00 (2018 −₱0.04, 2019 −₱0.08, 2017 no footer). The itemized series holds 83.4 / 99.6 / 99.7 / 83.1 / 48.5 / 47.7 / 98.5% of stated sales for 2020–2026. The rest is 352 contract rows (₱118.3M) and withheld rows, including 651 no-product rows (₱32.3M, mostly GOVERNMENT, 2023–2025 files) that are not in the 6 November queues.
3. **Consistency fixes bias, not WAPE.** mean_6 on an all-recorded sensitivity series: 2026 bias −27.7% → −0.5%, 2022–2024 +13.8% → +0.3%, 2025 −26.6% → −22.2%; WAPE 49.7% → 53.3% overall.
4. **ABC is limited by identity.** 35–61% of actual A labels had no prior-year sales under the same text, so history-only recall ceilings are 39–65%. A rough brand token (sizing only, not an identity) cuts this to 20–39%. Punctuation cleanup changes almost nothing.
5. **All 2026 value is in the unreviewed export.** The six buckets sum exactly to the 2026 total plus 16 records dated 2025.
6. **Contracts are not an accuracy fix.** Adding them moves mean_6 WAPE from 49.7% to 49.8%; 42 contract rows are dated December 31.

## Files

| File | Purpose |
|---|---|
| `signal_profile.py` / `.json` | Channel, document, pacing, pattern and ABC profile |
| `signal_profile_followup.py` / `.json` | ABC by grain, multi-month base totals, recurrence |
| `signal_profile_composition.py` / `.json` | Large-document channel, category and paired margin |
| `signal_profile_controls.py` / `.json` | Workbook-stated totals and Contracts effect |
| `signal_profile_gaps.py` / `.json` | Exact reconciliation, withheld-row profile, consistency sensitivity |
| `build_charts.py`, `figures/` | Plan figures from retained files |
| `build_pdf.py` | Plan text and PDF build |
| `verify_plan_numbers.py`, `verification.json` | Separate recomputation and PDF string checks |

Aggregates only: no DR numbers, buyer names or row-level records are retained.

## Reproduce

From the repository root, in this order: each `signal_profile*.py` (controls before gaps), then `build_charts.py`, `build_pdf.py`, `verify_plan_numbers.py`, each with `python -X utf8`. Output PDF goes to `output/pdf/`. The build uses Windows Segoe UI fonts.

## Verification

`verify_plan_numbers.py` result: see `verification.json`. It deliberately avoids the canonical parser where it can: company and GOVERNMENT figures come from the 5 Nov area-month capture, ABC from the 6 Nov product-year aggregates, and document counts from a plain CSV read (234 large documents against 231, within a stated 5% tolerance because parser dispositions are not re-applied). Pages were rendered and visually inspected.

**Not verified:** no application, gateway or browser test was run, because no application code changed. Stated workbook totals are source figures, not audited. Overlap between contract, withheld and itemized rows is unverified. The 25 October contract JSON receipt is missing from this checkout, so the contract total was compared with the figure in `databricks_updated_2/CONTRACT_RETENTION_ANALYSIS.md`. Dates, owners and aims in the plan are proposals. Nothing here was sent to the adviser or client.

## Next

Adrian and adviser: D1 error wording. Adrian, client and source steward: D2 target series. Model owner: PD0 harness and registrations. Data steward: 651 no-product rows, then existing queues. Backend/QA: Phase 2 reliability remains open and blocks new Forecast panels.
