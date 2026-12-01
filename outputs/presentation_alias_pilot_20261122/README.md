# Same-brand presentation alias pilot

22 November 2026 · Retrospective one-month-ahead sales in Philippine pesos

The selective catalog screen found 21 candidate groups. The pilot reviewed the 12 highest by 2020–2023 recorded value plus SPEEDA, for 13 medicine presentations and 29 original labels. The review list records the retained catalog evidence and the reason for joining each label. Some bare labels inherit the candidate presentation from a uniquely mapped brand and still need steward review. [Alias review](alias-review.csv) · [Frozen protocol](PROTOCOL.md)

## Forecast coverage and error

For routine sales, the six-month average had enough prior history and an actual in **18 presentation-months after linking the aliases**. The dominant-label approach, fixed by development-period value, had **zero**. The three-month averages could be scored in **26 linked presentation-months** and **four dominant-label months**. On those same four actuals, pooled WAPE was **50.53%** and dominant-label WAPE was **51.89%**. Those four months were one LACTAMOX month and three SPEEDA months. All-itemized results similarly showed 18 versus zero available six-month cases and 27 versus four three-month cases. The paired sample is too small to establish an accuracy gain. [Monthly case export](monthly-cases.csv) · [Metrics and hashes](results.json)

The strict comparison also sums forecasts for every alias when their preceding windows are fully observed. Its one scorable three-month case equals the pooled forecast, as expected when all histories are present over the same window. The observed benefit is recovering usable months when labels fragment the sales record.

## Evidence and next action

From the repository root, run `python -B -X utf8 outputs/presentation_alias_pilot_20261122/run.py` and `python -B -X utf8 outputs/presentation_alias_pilot_20261122/verify.py`. Independent Fraction arithmetic verified 1,716 exported cases, coverage and paired metrics. Original normalized labels, signed net sales and routine versus large-document status remain traceable to the pinned itemized source. Confidential standalone contracts remain outside the capture.

The November catalog is retrospective and some brand shorthand has incomplete presentation detail. September 2026 is the final available actual. Catalog-steward review should confirm the candidate aliases and retain a separate pack-unit mapping before quantities are used. The pilot changes no catalog approvals, operational forecasts or procurement outputs.
