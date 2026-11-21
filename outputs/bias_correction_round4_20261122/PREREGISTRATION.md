# Pre-registration: accuracy round 4 — bias corrections for log mean_6 and the global model (22 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded before the first execution:

`b6933d2b8e5a7b694bd20179c06c399f51d0af56a54c5209c05d523ad3ccc520`

Three challengers (log mean_6 with Duan smearing, global XGBoost with a Tweedie objective, global XGBoost with an
out-of-sample ratio correction) against mean_6 on the same 33 routine-PHP lead-1 test months as rounds 1–3, with a
Bonferroni-adjusted interval (96.67%). One execution; `run.py` refuses to run if `results.json` exists. Failures are
reported as failures. XGBoost 3.4.1.

Before freezing, only synthetic checks were run: on a lognormal series (400 points, σ = 0.5) the uncorrected log
mean_6 bias was −9.3% and the smeared bias +2.0%; a constant series returns its value with factor 1.0; the bootstrap
on zero differences returns (0, 0). No study result was viewed for this round.

Disclosed limits: the test months were inspected in earlier rounds, and log mean_6 was already known to have the lowest
test error with negative bias (preprocessing round; pharma retest). The corrections were chosen because of that
knowledge, so a pass is retrospective evidence, not a forward test (September 2026 is the final month obtainable).

Decision on result (Adrian, 22 November 2026): if LOG_SM passes all three checks, it replaces mean_6 as the forecast
reference under decision 017's rule. A GLOBAL_* pass applies to ingredient-level stock work (SO4) only.
