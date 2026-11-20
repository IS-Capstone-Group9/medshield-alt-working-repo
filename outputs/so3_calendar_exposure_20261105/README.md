# SO3 sales-only calendar test — 5 November 2026

The team reported the new sales snapshot and order archive are unavailable.
This study uses the retained original itemized PHP series through September
2026. It tests whether calendar exposure helps the one-month sales forecast.

Two fixed recipes scale the signed net sales rate over the prior six months to
the next month's total days or Monday–Friday days. Weekday counts are calendar
features. The study assumes no holiday or company operating calendar. All
30 original cases and four transparent baselines are retained.
[Registered design](registration.json)

| One-month recipe | Development WAPE, 19 cases | Audit WAPE, 7 cases | Extension WAPE, 4 cases |
|---|---:|---:|---:|
| Six-month mean | 71.66% | 58.23% | 56.53% |
| Calendar-day rate | 72.60% | 59.24% | 58.98% |
| Weekday rate | 72.46% | 59.34% | 58.00% |

Both candidates raised WAPE in every window. Both failed the development guard
of at least 5% lower MAE against the strongest complete baseline and absolute
normalized bias no greater than 5%. The six-month mean remains the research
reference. Error is absolute signed-net forecast deviation relative to total
absolute actual sales for WAPE. All windows are retrospective and were previously
inspected. [Scores and cases](results.json) · [Development decision](development.json)

The [offline runner](../../services/analytics_service/jobs/run_calendar_exposure.py)
reconciled the retained source and baseline cases. A separate checker enumerated
days, recomputed the forecasts and metrics, and checked all 180 cases and 18
score groups. All 663 checks passed. [Verification](verification.json)

The model owner can report this as a bounded SO3 finding and keep the sales-only
baseline for later evidence. Measuring prospective accuracy requires new
observed sales and correctly timed forecasts. An order-informed comparison
requires a verified order archive.
