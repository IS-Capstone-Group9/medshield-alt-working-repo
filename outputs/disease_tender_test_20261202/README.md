# Do public medicine tenders follow dengue? (pre-registered, 2 Dec 2026)

Rules: the docstring of [run.py](run.py), committed in `0e66254` **before** the single run. Results: [results.json](results.json).

The chain tested so far: weather → dengue **passed**; dengue → MedShield sales **failed** (0 of 64); public tenders →
MedShield large orders **failed** twice (29 Nov). The missing middle link, **dengue → public tenders**, is tested here.
7 DOH-covered provinces, award months 2022-01 to 2025-09 (45 months), 101,940 dengue cases, 10,736 drug award lines.

## Result: FAIL by the rule, with a consistent positive direction

| Dengue leads tenders by | ρ (within year) | p raw | p Holm | ρ first half | ρ second half | Pass |
|---|---|---|---|---|---|---|
| 0 months | +0.20 | 0.095 | 0.124 | +0.40 | +0.06 | No |
| 1 month | +0.23 | 0.062 | 0.124 | +0.21 | +0.26 | No |
| 2 months | +0.31 | 0.013 | **0.053** | +0.21 | +0.42 | No |
| 3 months | +0.28 | 0.024 | 0.071 | +0.12 | +0.44 | No |

The closest lag (2 months) missed the Holm threshold by 0.003. Every lag is positive in both halves.

**Descriptive only (not tests):** award **value** moves with dengue at ρ +0.33 to +0.38 (lags 0–3). July–November holds
59.5% of dengue cases but only 41.5% of drug award lines, the share expected with no season (41.7%).

## Plain-language meaning

When dengue rises, public medicine awards in the same provinces tend to rise a month or two later, especially in
value. The pattern is weak, and under the rules fixed beforehand it is **not** proven. Award counts do not bunch in
the rainy season, so procurement has no clear calendar. Because these are all suppliers' awards, not MedShield's, and
earlier tests found tenders do not lead MedShield's large orders, the chain breaks between public tenders and
MedShield: the buyer's contract, not the disease calendar, sets when MedShield sells (client, 2 Dec 2026).
The result is reported as a fail and not re-tested with other lags, provinces or measures. Decision 017 unchanged.
