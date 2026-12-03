"""Forecast gap drivers (3 Dec 2026). Post-hoc explanatory analysis, not a registered study; no accuracy claim.

Question: when the 6-month-average peso forecast misses, how much of the gap comes from (1) more or fewer routine orders,
(2) a different routine value per order, and (3) large orders? And is the value change price, volume or product mix?
Inputs (approved sales view, decision 030):
  ../count_target_20261123/monthly_counts.csv  routine receipts and routine PHP per month (receipt < PHP 500,000)
  ../forecast_second_chance_20261118/cells.csv  product x month net PHP, qty, large flag
Gap identity per month t, forecast F = mean of the 6 prior months for each component:
  total gap = actual total - F(total) = COUNT + VALUE + LARGE
  COUNT = (R_t - F(R)) * F(V), VALUE = R_t * (V_t - F(V)) - (F(P) - F(R) * F(V)), LARGE = L_t - F(L)
  where R receipts, P routine PHP, V = P / R, L = total - P. The last VALUE term is the Jensen correction so the three
  parts sum exactly to the routine + large gap.
Views: A) panel view: one origin at end of June 2026, forecast held for Jul-Sep (what the dashboard shows).
       B) rolling lead-1, every month 2024-01..2026-09 (33 months; the registered test window).
Price-volume-mix (routine, product level) for Jul-Sep 2026 vs Jan-Jun 2026 monthly averages:
  PRICE = sum q_B (p_B - p_A), VOLUME = sum (q_B - q_A) p_A over products sold in both with qty > 0;
  NEW = PHP of products absent (or qty <= 0) in A; LOST = PHP of products absent in B; RESID closes the identity.
Caveat: SPEEDA has a known box-vs-vial recording issue (decision 070), which can move value between PRICE and VOLUME.
"""
import csv
import json
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
O = HERE.parent


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09')
rc = {r['period']: r for r in csv.DictReader(open(O / 'count_target_20261123' / 'monthly_counts.csv', encoding='utf-8'))}
R = {m: float(rc[m]['routine_receipts']) for m in M}
P = {m: float(rc[m]['routine_php']) for m in M}
T = defaultdict(float); prod = {'A': defaultdict(lambda: [0.0, 0.0]), 'B': defaultdict(lambda: [0.0, 0.0])}
for x in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
    p = x['period']
    if p not in R: continue
    T[p] += float(x['net_php'])
    if x['large'] == '0':
        g = 'A' if '2026-01' <= p <= '2026-06' else 'B' if '2026-07' <= p <= '2026-09' else None
        if g:
            n = 6 if g == 'A' else 3
            prod[g][x['normalized_product']][0] += float(x['net_php']) / n
            prod[g][x['normalized_product']][1] += float(x['qty']) / n
L = {m: T[m] - P[m] for m in M}


def decompose(m, base):
    fR = sum(R[b] for b in base) / 6; fP = sum(P[b] for b in base) / 6; fL = sum(L[b] for b in base) / 6
    fV = fP / fR; V = P[m] / R[m]
    count = (R[m] - fR) * fV
    value = R[m] * (V - fV)
    large = L[m] - fL
    return {'month': m, 'actual_total': T[m], 'forecast_total': fP + fL, 'gap_total': T[m] - fP - fL,
            'receipts': R[m], 'receipts_fc': fR, 'value_per_receipt': V, 'value_per_receipt_fc': fV,
            'large_actual': L[m], 'large_fc': fL, 'COUNT': count, 'VALUE': value, 'LARGE': large}


def summary(rows):
    s = {k: sum(r[k] for r in rows) for k in ('COUNT', 'VALUE', 'LARGE', 'gap_total')}
    absd = {k: sum(abs(r[k]) for r in rows) for k in ('COUNT', 'VALUE', 'LARGE')}
    tot = sum(absd.values())
    s['share_of_absolute_movement_pct'] = {k: 100 * v / tot for k, v in absd.items()}
    s['largest_driver_months'] = {k: sum(1 for r in rows if max(('COUNT', 'VALUE', 'LARGE'), key=lambda j: abs(r[j])) == k)
                                  for k in ('COUNT', 'VALUE', 'LARGE')}
    s['actual_sum'] = sum(r['actual_total'] for r in rows)
    s['wape_pct'] = 100 * sum(abs(r['gap_total']) for r in rows) / s['actual_sum']
    return s


base_june = months('2026-01', '2026-06')
panel = [decompose(m, base_june) for m in months('2026-07', '2026-09')]
rolling = []
for m in months('2024-01', '2026-09'):
    i = M.index(m); rolling.append(decompose(m, M[i - 6:i]))
for r in panel + rolling:
    assert abs(r['COUNT'] + r['VALUE'] + r['LARGE'] - r['gap_total']) < 1e-3, r['month']

A, B = prod['A'], prod['B']
both = [k for k in B if k in A and A[k][1] > 0 and B[k][1] > 0]
price = sum(B[k][1] * (B[k][0] / B[k][1] - A[k][0] / A[k][1]) for k in both)
volume = sum((B[k][1] - A[k][1]) * A[k][0] / A[k][1] for k in both)
new = sum(v[0] for k, v in B.items() if k not in A or A[k][1] <= 0)
lost = sum(v[0] for k, v in A.items() if k not in B)
ta, tb = sum(v[0] for v in A.values()), sum(v[0] for v in B.values())
movers = sorted(set(A) | set(B), key=lambda k: -abs(B.get(k, [0, 0])[0] - A.get(k, [0, 0])[0]))[:15]

res = {
    'type': 'post-hoc explanatory analysis; not pre-registered; no accuracy or procurement claim',
    'A_panel_view_jul_sep_2026': {'months': panel, 'summary': summary(panel)},
    'B_rolling_lead1_2024_01_2026_09': {'months': rolling, 'summary': summary(rolling)},
    'C_routine_price_volume_mix_jul_sep_vs_jan_jun_2026': {
        'routine_monthly_A': ta, 'routine_monthly_B': tb, 'change': tb - ta,
        'PRICE': price, 'VOLUME_same_products': volume, 'NEW_products': new, 'LOST_products': -lost,
        'RESID': tb - ta - price - volume - new + lost, 'products_both': len(both),
        'products_new': sum(1 for k in B if k not in A or A[k][1] <= 0), 'products_lost': sum(1 for k in A if k not in B),
        'top_movers': [{'product': k, 'monthly_A': A.get(k, [0, 0])[0], 'monthly_B': B.get(k, [0, 0])[0]} for k in movers]},
    'caveats': ['SPEEDA box-vs-vial recording (decision 070) can shift PRICE vs VOLUME; totals unaffected',
                'Routine/large split at PHP 500,000 per receipt in the month, as in earlier studies',
                'Explanation only; causes such as new contracts or vaccine campaigns need client confirmation'],
}
(HERE / 'results.json').write_text(json.dumps(res, indent=1), encoding='utf-8')
sa, sb, c = res['A_panel_view_jul_sep_2026']['summary'], res['B_rolling_lead1_2024_01_2026_09']['summary'], res['C_routine_price_volume_mix_jul_sep_vs_jan_jun_2026']
print('A', json.dumps(sa, indent=1)); print('B', json.dumps(sb, indent=1))
print('C', {k: round(v / 1e6, 2) for k, v in c.items() if isinstance(v, float)})
for r in rolling: print(r['month'], round(r['gap_total'] / 1e6, 2), round(r['COUNT'] / 1e6, 2), round(r['VALUE'] / 1e6, 2), round(r['LARGE'] / 1e6, 2))
