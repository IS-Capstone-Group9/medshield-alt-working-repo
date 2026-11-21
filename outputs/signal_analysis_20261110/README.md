# Sales vs disease intensity (DII) and rainfall severity (RSI): exploratory findings, 10 November 2026

**Data:** warehouse release `5df98130b9ec13ef`. Monthly net sales per confirmed territory (`mart_territory_monthly`, 18.1% of net sales) against `territory_signal_monthly_v2`. DII is DOH cases per 100,000 (PSA population, 2018–2025, 7 territories). RSI is the NASA POWER rainfall severity proxy (2021–2025).

**Method:** Spearman rank correlation computed within each territory, then pooled. Signals lead sales by 0, 1 or 2 months. p-values come from 2,000 within-group permutations. There are 12 tests per analysis, so the Bonferroni threshold for 0.05 is 0.0042.

## Within territory, all years
| Signal | Lag 0 | Lag 1 | Lag 2 |
|---|---|---|---|
| Dengue DII | +0.293 (p 0.0005) | +0.257 (p 0.0005) | +0.266 (p 0.0005) |
| Typhoid DII | +0.406 (p 0.0005) | +0.328 (p 0.0005) | +0.372 (p 0.0005) |
| Leptospirosis DII | −0.012 | −0.047 | +0.045 |
| RSI | +0.034 | +0.100 | +0.014 |

## Within territory and year (multi-year trend removed)
| Signal | Lag 0 | Lag 1 | Lag 2 |
|---|---|---|---|
| Dengue DII | +0.109 (p 0.042) | +0.080 (p 0.13) | +0.087 (p 0.11) |
| Typhoid DII | −0.007 | −0.029 | +0.001 |
| Leptospirosis DII | +0.008 | −0.064 | −0.016 |
| RSI | +0.095 (p 0.17) | +0.049 | +0.034 |

## Interpretation
- The strong all-years correlations for dengue and typhoid are mostly a **shared multi-year trend**: both sales and reported cases changed over the years. They are not month-to-month co-movement.
- Within a year, only dengue at lag 0 shows a weak positive association (ρ ≈ 0.11). It does **not** survive the multiple-testing correction.
- Rainfall severity shows no detectable association.
- Conclusion: the current data does not show that seasonal disease or weather surges move these territories' monthly sales. This is association testing, not causation. A null result also does not prove there is no effect.

## Limits
- Only 18.1% of sales have a confirmed territory, and most territory series stop in 2023.
- Sales are pesos, not units.
- DOH disease rows and DII are not join-ready (territory review pending).
- RSI is a proxy.
- The 12 tests here are exploratory and not pre-registered.
