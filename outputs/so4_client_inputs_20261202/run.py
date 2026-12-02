"""POST-HOC re-run (2 Dec 2026): SO4 stock-policy replay with client-provided operating inputs.

Client answers (2 Dec 2026): supplier lead time at least 1 week, worst about 1 month; shelf life on
receipt 2-3 years; storage about PHP 50k/month; actual expired stock PHP 0.5M-1M/year; buying is
contract-driven. Re-runs ../so4_segment_policy_20261121/run.py unchanged except lead time
(7, 14, 30 days) and shelf life (24, 36 months; 12 kept as the old-assumption comparison).
No pre-registered rule is re-judged. Simulated only; no purchase instruction.
Output: results.json
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'so4_segment_policy_20261121'))
import numpy as np  # noqa: E402
import run as R0  # noqa: E402
import sensitivity_lead_time as S0  # noqa: E402

LEADS = (7, 14, 30)
SLS = (12, 24, 36)
POL = ('SINGLE', 'SEGMENT', 'COVER')


def main():
    R, L, ings = S0.load()
    out = {'post_hoc': True, 'client_inputs_date': '2026-12-02', 'ingredients': len(ings),
           'leads_days': LEADS, 'shelf_life_months': SLS, 'cells': []}
    for lead in LEADS:
        R0.P = 1 + lead / 30
        recs = {sl: {p: [] for p in POL} for sl in SLS}
        for g in ings:
            r, l = np.maximum(R[g], 0), np.maximum(L[g], 0)
            S = {p: np.zeros(R0.N) for p in POL}
            for o in range(R0.SIM0 - 1, R0.N):
                s, _, _ = R0.order_up_to(r, l, o)
                for p in POL: S[p][o] = s[p]
            for sl in SLS:
                for p in POL: recs[sl][p].append(R0.simulate(r, l, S[p], sl, p != 'SEGMENT'))
        for sl in SLS:
            for p in POL:
                m = R0.metrics(recs[sl][p], R0.EVAL0, R0.N)
                out['cells'].append({'lead_days': lead, 'shelf_life': sl, 'policy': p, **m})
                print(f"lead {lead:2}d SL {sl:2} {p:8} fill {m['routine_fill_pct']:5.1f}%  stock PHP {m['avg_stock_php']/1e6:6.2f}M  "
                      f"expired {m['expired_share_pct']:5.2f}%  PHP {m['expired_php_per_year']/1e6:5.2f}M/yr")
    (HERE / 'results.json').write_text(json.dumps(out, indent=1), encoding='utf-8')


if __name__ == '__main__':
    main()
