"""POST-HOC sensitivity (not pre-registered, added 29 Nov 2026): lead time x shelf life.

Re-runs the SO4 stock-policy replay from run.py unchanged except the lead-time assumption
(protection period P = 1 + lead/30; lead in 7, 14, 21, 30 days) and shelf life (6, 12, 24 months).
The pre-registered result (lead 14 days) is not altered and no rule is re-judged. Purpose: show
whether the SINGLE / SEGMENT / COVER trade-off ordering holds across assumptions, since no stock,
lead-time or expiry records exist. Simulated only; no purchase instruction.
Output: sensitivity_lead_time.json
"""
import csv
import json
from collections import defaultdict

import numpy as np

import run as R0

LEADS = (7, 14, 21, 30)
SLS = (6, 12, 24)
POL = ('SINGLE', 'SEGMENT', 'COVER')


def load():
    O = R0.O
    cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    rows = list(csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')))
    R = defaultdict(lambda: np.zeros(R0.N)); L = defaultdict(lambda: np.zeros(R0.N))
    for x in rows:
        if x['period'] not in R0.IX: continue
        c = cat.get(x['normalized_product'].strip().upper(), {})
        if c.get('reporting_category') != 'medicine' or not c.get('generic_inn', '').strip(): continue
        g = c['generic_inn'].strip().lower()
        (R if x['large'] == '0' else L)[g][R0.IX[x['period']]] += float(x['net_php'])
    return R, L, sorted(set(R) | set(L))


def main():
    R, L, ings = load()
    out = {'post_hoc': True, 'ingredients': len(ings), 'leads_days': LEADS, 'shelf_life_months': SLS, 'cells': []}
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
                print(f"lead {lead:2}d SL {sl:2} {p:8} fill {m['routine_fill_pct']:5.1f}%  stock ₱{m['avg_stock_php']/1e6:6.2f}M  expired {m['expired_share_pct']:5.1f}%")
    (R0.HERE / 'sensitivity_lead_time.json').write_text(json.dumps(out, indent=1), encoding='utf-8')


if __name__ == '__main__':
    main()
