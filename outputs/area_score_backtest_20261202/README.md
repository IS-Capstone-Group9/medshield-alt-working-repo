# Area score back-test (post-hoc, 2 Dec 2026)

Question: does the area score (60% sales scale + 40% active coverage) rank next year's delivery areas well?

Setup: 11–13 province-confirmed area labels, annual grain, trailing 3 years → next full year, 2020–2025 (6 years). See `run.py` / `results.json`.

| Rule | Mean Spearman with next-year sales | Top-5 areas correctly named |
|---|---|---|
| Area score 60/40 | **0.841** | **27/30** |
| Sales scale only | 0.844 | 27/30 |
| Last year's sales | 0.834 | 26/30 |

Reading: the ranking is stable and predicts the following year well (27 of 30 top-5 places). The 40% coverage
part adds nothing: established areas sell every year, so coverage only separates new or lapsed labels. The score is
validated as a stable ranking, **not** as better than plain sales. Not pre-registered; descriptive evidence only.
