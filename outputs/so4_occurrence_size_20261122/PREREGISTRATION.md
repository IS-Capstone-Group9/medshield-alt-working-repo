# Pre-registration: SO4 third test — occurrence × size stock target (22 November 2026)

Rules are the docstring of [run.py](run.py). SHA-256, recorded before the first execution:

`0012ef4c298e2d97e407d0b65512c1aba8b91af6f6fe845f668994900f534f8c`

One challenger (OCC: XGBoost sell-next-month probability × the ingredient's recent selling-month sizes) against the
single policy. The simulation and rule H are the same as the second SO4 test, and its helper functions are copied unchanged
(checked by comparing their source). One execution; `run.py` refuses to run if `results.json` exists. Failures are
reported as failures. XGBoost 3.4.1.

Before freezing, only synthetic checks of the stock target were run:
- p = 1 with constant size 10 gives P × 10.
- p = 0.5 with sizes 10–40 gives P × the 90th percentile.
- p = 0.04 at q = 0.95 gives 0.
- Fewer than three sizes gives P × the maximum.

No study result was viewed.

Disclosed limits: this is the third SO4 test on the same months, designed after two failures, so it is retrospective and
exploratory. P5 was validated at family grain; this uses ingredient grain to keep the SO4 simulation unchanged. A pass is
reported as a new row in the SO4 trade-off table; it does not activate a stock rule (decision 019 pesos; assumed lead time
and shelf life).
