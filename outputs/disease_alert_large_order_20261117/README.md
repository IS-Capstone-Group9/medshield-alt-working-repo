# Disease alert → large-order early-warning test, 17 November 2026

**Exploratory, retrospective, offline.** The rules were fixed in the `run.py` docstring before the first run (hash
`4063b9481cb5…` in `results.json`). These months were inspected by earlier studies. Nothing was written to the
warehouse, dashboard or model register. Authorizes no purchase.

## Question

The original paper (CapstonePaper_1.pdf, §3.4.3.1.7.1, eq. 15–16) planned a disease alert: raise demand when weekly
DOH cases exceed μ + 2σ. Earlier tests found that disease does not move *average* monthly sales. This test asks the
narrower question: does an alert give **advance warning of large institutional orders** (documents ≥ ₱500k) in the
medicine categories matched to that disease?

## Method (summary; full rules in `run.py`)

- Alert: weekly cases in IV-A + MIMAROPA + V above μ + 2σ of all prior weeks (origin-safe, minimum 52 weeks). The
  first month of each run of alert months counts as an episode start. Evaluation runs from 2022-01 to 2025-12.
- Event: ≥ ₱100k of the matched category inside large documents in a month. Hit: an event 1–3 months after an
  episode start. The 16 disease → category pairs are unchanged from the 15 Nov category test.
- Null: shift all episode starts together by 1–47 months. Pass: p < 0.05 **and** lift ≥ 1.5.

## Result: not supported

| Geography | Window | Episode starts | Hit rate | Base rate | Lift | p | Recall |
|---|---|---|---|---|---|---|---|
| **Territory (primary)** | **m+1..m+3** | **65** | **43.1%** | **45.6%** | **0.94** | **0.77** | **39% of 59** |
| National | m+1..m+3 | 52 | 51.9% | 47.4% | 1.09 | 0.38 | 42% |
| Territory | m+0..m+2 | 65 | 44.6% | 45.3% | 0.99 | 0.69 | 37% |
| Territory | m+1..m+6 | 65 | 55.4% | 60.6% | 0.91 | 0.88 | 53% |

A large order follows an alert no more often than it follows any month. The highest single-pair lifts (COVID-19 →
PPE 6.0 and → anticoagulants 3.0) each rest on **one** episode (January 2022), so they are anecdotes, not evidence.
Diarrhoeal disease → antibacterials (lift 1.19, p = 0.38) is the strongest pair with repeated episodes, and it is
also not significant. Antibacterials have large orders in 75% of 3-month windows, so an alert adds little to them.

## Meaning

The disease side of the original plan has now been tested on real data in three forms: as a forecast input
(rejected), as a link to category sales (0 of 64 tests supported) and as an early warning of large orders (this test,
rejected). The rainfall/typhoon alerts and the use of disease and rainfall as XGBoost features remain untested on real data.
For MedShield's institutional buyers, DOH case surges do not precede orders in the matched categories within 0–6
months. Disease data stays as dashboard context, not a forecast or planning input.

Limits: sales mostly lack a delivery location, so national sales are compared with regional cases; the category
mapping is an AI-inferred candidate; 48 months gives only 47 shifts, so p cannot go below 0.021.
