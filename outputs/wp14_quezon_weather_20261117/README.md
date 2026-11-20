# Quezon weather early-warning check — 17 November 2026

The combined weather flag preceded a spike in **6 of 15** alert months (40%), compared with **11 of 44** eligible months (25%). It met the exploratory lift threshold (1.60×) and missed the year-block permutation threshold (p = 0.375). The study therefore supplies **no supported warning rule** for the assessed Quezon sales series.

This is a bounded O5.04 weather-path result for [WP14](../../docs/IMPLEMENTATION_PLAN_SALES_EXTERNAL_DATA.md#wp14-early-warning-surge-signal--regional-decision-board-o501-o502-o504-o207). The rule uses observed PAGASA rainfall in Tayabas and cyclone presence dates from the historical PAGASA Philippine Area of Responsibility (PAR) summary. Cyclone presence is national context. The supplied workbook does not establish a cyclone's local path or an official warning for Quezon.

## Evaluation

- Fixed a separate daily rainfall P95 for each calendar month using 2017–2020 Tayabas observations. All 1,461 days were available in calibration and all 1,461 in 2021–2024 evaluation. Trace observations were treated as 0.05 mm, below every fitted threshold. A month with missing daily coverage would stop this fixed four-year comparison.
- Marked an alert at month close when rainfall exceeded P95 on a day inside any recorded PAR presence interval. The union of the 60 workbook records avoids counting overlapping cyclones twice. Checked rainfall alone and PAR presence alone on the same months as descriptive comparisons.
- Defined an event when next-calendar-month Quezon recorded net sales exceeded the nearest-rank P90 of the prior 12 complete calendar months ending at the origin. Original itemized Gold Delta 0 supplied the monthly net PHP aggregate, with contract summaries excluded. Four early 2021 origins had incomplete sales histories and were excluded. The remaining 44 origins link one weather month to one next-month sales outcome, through January 2025.
- Compared the primary flag against the same eligible months' event rate. The test permuted four full weather-year blocks against fixed sales years and kept months aligned to preserve seasonality. Nine of 24 permutations matched or exceeded observed precision. Four blocks give coarse inference and assume exchangeability across years. The frozen exploratory rule required at least 1.5× lift and p ≤ 0.05.

| Rule | Hits / alerts | Precision | Recall | False-alarm rate |
|---|---:|---:|---:|---:|
| Extreme rain during PAR presence | 6 / 15 | 40.0% | 54.5% | 27.3% |
| Extreme rain, regardless of PAR | 11 / 37 | 29.7% | 100.0% | 78.8% |
| PAR presence, regardless of rain | 8 / 30 | 26.7% | 72.7% | 66.7% |

The false-alarm rate is alerts among non-event months. The combined rule gave nine false alarms and missed five spikes. The comparison uses one calendar month of lead by design. The historical archives do not establish the publication times needed to prove that lead in operation. These months were inspected in earlier work. The outcome is recorded peso sales for one mapped area, so therapeutic-class unit demand, full three-region coverage, the formal DOH trigger, and live official alerts remain separate work. The [exploratory disease-alert check](../disease_alert_large_order_20261117/README.md) uses a different target and cohort.

## Reproduction and verification

Run `python -B -X utf8 outputs/wp14_quezon_weather_20261117/run.py` from the repository root with openpyxl available. The default prints the result. To retain a new copy, supply `--out` with a new path. [Results](results.json) bind the four source files and runner by SHA-256 and retain each origin's eligibility and flags. The method was fixed in the runner before first scoring. The first-run SHA-256 is `3560619211349ad307d156c456cecf474266cf60e48127b368ac05351d0d16ea`.

Same-agent verification on working tree base `54ab85f` reproduced the JSON, checked all five digests, independently tallied the confusion counts and the exact 9/24 permutation rank, and confirmed an attempted overwrite left the retained result intact. Separately, 35 gateway fixture tests passed for missing-source behavior, forecast and official bulletin boundaries, and inventory/pack/expiry constraints. No live service or source was used in these checks.
