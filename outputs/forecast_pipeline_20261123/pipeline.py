"""MedShield forecasting pipeline (23 Nov 2026): forward planning figures from data through September 2026.

Not a model search. Every step reuses a rule that already passed its own pre-registered test, with the same settings:
  1 Preprocess   approved sales (decision 030); eligible net; routine = delivery receipts under PHP 500,000 in the month,
                 large = the rest; contracts and no-product lines excluded at source (decisions 026, 029); 2020-01 on.
  2 Routine      next month = mean of the last 6 months (mean_6, decision 017 reference);
                 next quarter (= next rolling 3 months) = 3 x mean of the last 6 months (quarterly range study,
                 rules a0464609; decision-grain study: lowest company-level error, 27.8% rolling / 32.0% quarterly).
  3 Ranges       80% range = forecast x (1 + 10th / 90th percentile of the ratio errors of all earlier quarters with a
                 full 6-month history, at least 8). Self-check: the 2024Q1-2026Q3 backtest must reproduce the
                 registered coverage and WAPE (routine 72.7% / 32.0%, total 72.7% / 35.8%), otherwise the pipeline stops.
  4 Large orders chance that next month has a large order = share of months since 2020-01 with one (passed); size range
                 = 10th-90th percentile of the last 24 monthly large-order totals (passed); government range the same on
                 government buyers (P1, passed); cash/credit reserve = 90th percentile of the last 24 months (78.4% cover).
  5 Products     no product peso forecasts (ingredient x quarter error 78%; top-down split failed). Next-month
                 watchlist = P5 six-month activity rule on medicine families (top 80% of the last 12 months' positive
                 sales, ranked by months with sales in the last 6, then trailing value): 94.1% of 10-slot picks sold.
  6 Bias         every forecast carries the backtest bias of its method (trailing averages ran low in 2024-2026 growth);
                 no correction is applied, because bias corrections failed (round 4).
Outputs are planning figures, not purchase quantities; forecast_approved is false (decision 030 approves sales only).
"""
import csv
import hashlib
import json
import sys
from collections import defaultdict
from decimal import Decimal
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
O = HERE.parent
LARGE = 500000


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); MI = {m: i for i, m in enumerate(M)}
qof = lambda m: f"{m[:4]}Q{(int(m[5:]) - 1) // 3 + 1}"
QS = sorted({qof(m) for m in M}); QFIRST = {q: next(m for m in M if qof(m) == q) for q in QS}


def score(act, pred):
    den = sum(abs(a) for a in act)
    return {'wape_pct': round(100 * sum(abs(p - a) for a, p in zip(act, pred)) / den, 4),
            'bias_pct': round(100 * sum(p - a for a, p in zip(act, pred)) / den, 4)}


def quarter_range(series):
    """3 x mean6 before each quarter; 80% range from ratio errors of all earlier evaluable quarters (>= 8)."""
    qtot = {q: sum(series[MI[m]] for m in M if qof(m) == q) for q in QS}
    fc = {}
    for q in QS:
        i = MI[QFIRST[q]]
        if i >= 6: fc[q] = 3 * series[i - 6:i].mean()
    ratios, rows = [], []
    for q in QS:
        if q not in fc: continue
        lo = hi = None
        if len(ratios) >= 8:
            lo, hi = fc[q] * (1 + np.percentile(ratios, 10)), fc[q] * (1 + np.percentile(ratios, 90))
        rows.append(dict(quarter=q, forecast=fc[q], actual=qtot[q], low=lo, high=hi))
        ratios.append(qtot[q] / fc[q] - 1)
    nxt_fc = 3 * series[-6:].mean()
    nxt = dict(quarter='2026Q4', months='2026-10..2026-12', forecast=nxt_fc,
               low=nxt_fc * (1 + np.percentile(ratios, 10)), high=nxt_fc * (1 + np.percentile(ratios, 90)), ratio_errors=len(ratios))
    test = [r for r in rows if r['quarter'] >= '2024Q1']
    cov = 100 * np.mean([r['low'] <= r['actual'] <= r['high'] for r in test])
    return nxt, dict(quarters=len(test), coverage_pct=round(float(cov), 1), **score([r['actual'] for r in test], [r['forecast'] for r in test]))


if __name__ == '__main__':
    out = {'generated_from': 'pinned Gold v0 via approved sales view (decision 030), data through 2026-09', 'forecast_approved': False}
    # 1 preprocess
    routine = np.zeros(len(M)); large = np.zeros(len(M)); gov_large = np.zeros(len(M))
    for r in csv.DictReader(open(O / 'decision_grain_20261123' / 'cells_grain.csv', encoding='utf-8')):
        if r['period'] not in MI: continue
        v = float(r['net_php']); i = MI[r['period']]
        if r['large'] == '0': routine[i] += v
        else:
            large[i] += v
            if r['buyer_type'] == 'government': gov_large[i] += v
    total = routine + large
    out['1_preprocess'] = {'months': len(M), 'routine_php_2020_on': round(float(routine.sum()), 2), 'large_php_2020_on': round(float(large.sum()), 2),
                           'large_share_pct': round(float(100 * large.sum() / total.sum()), 1)}

    # 2-3 routine and total: next month, next quarter with ranges, self-check
    nq_r, bt_r = quarter_range(routine); nq_t, bt_t = quarter_range(total)
    registered = {'routine': (72.7, 32.0), 'total': (72.7, 35.8)}
    for name, bt in (('routine', bt_r), ('total', bt_t)):
        if (bt['coverage_pct'], round(bt['wape_pct'], 1)) != registered[name]:
            sys.exit(f'Self-check failed for {name}: {bt} vs registered {registered[name]}')
    mean6 = float(routine[-6:].mean())
    m6_test = score([routine[MI[m]] for m in months('2024-01', '2026-09')], [routine[MI[m] - 6:MI[m]].mean() for m in months('2024-01', '2026-09')])
    out['2_routine'] = {'next_month': {'month': '2026-10', 'forecast_php': round(mean6, 2), 'method': 'mean_6', 'backtest_2024_2026': m6_test},
                        'next_quarter': {k: (round(float(v), 2) if isinstance(v, (float, np.floating)) else v) for k, v in nq_r.items()} | {'method': '3 x mean_6'},
                        'backtest_quarter_2024Q1_2026Q3': bt_r}
    out['3_total_including_large'] = {'next_quarter': {k: (round(float(v), 2) if isinstance(v, (float, np.floating)) else v) for k, v in nq_t.items()},
                                      'backtest_quarter_2024Q1_2026Q3': bt_t}

    # 4 large orders
    last24 = large[-24:]; gov24 = gov_large[-24:]
    out['4_large_orders'] = {
        'chance_next_month_pct': round(float(100 * np.mean(large > 0)), 1),
        'size_range_if_any_php': [round(float(np.percentile(last24, 10)), 2), round(float(np.percentile(last24, 90)), 2)],
        'government_range_php': [round(float(np.percentile(gov24, 10)), 2), round(float(np.percentile(gov24, 90)), 2)],
        'cash_credit_reserve_p90_php': round(float(np.percentile(last24, 90)), 2),
        'months_with_large_order_last24': int((last24 > 0).sum())}

    # 5 watchlist (P5 six-month rule, medicine families) for 2026-10
    P5 = O / 'predictive_targets_20261117'
    families = json.loads((P5 / 'family_mapping.json').read_text(encoding='utf-8'))['families']
    cat = {r['product_label'].strip().upper(): r['reporting_category'] for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    fam = defaultdict(lambda: [Decimal(0)] * len(M))
    for r in csv.DictReader(open(P5 / 'cells.csv', encoding='utf-8')):
        if r['period'] in MI and cat.get(r['normalized_product'].strip().upper()) == 'medicine':
            fam[families[r['normalized_product']]][MI[r['period']]] += Decimal(r['net_php'])
    t = len(M) - 1
    trailing = {f: sum(max(Decimal(0), v) for v in h[t - 11:t + 1]) for f, h in fam.items()}
    target, cum, elig = Decimal('.8') * sum(trailing.values()), Decimal(0), []
    for f, net in sorted(trailing.items(), key=lambda x: (-x[1], x[0])):
        if net <= 0 or cum >= target: break
        cum += net; h = fam[f]
        elig.append((f, sum(v > 0 for v in h[t - 5:t + 1]), net, sum(h[t - 2:t + 1]) / 3))
    ranked = sorted(elig, key=lambda x: (-x[1], -x[2], x[0]))[:20]
    out['5_watchlist_2026_10'] = {'rule': 'P5 six-month activity, medicine families, top 20', 'eligible_families': len(elig),
        'families': [{'rank': i + 1, 'family': f, 'months_sold_of_last_6': a, 'last_3_month_avg_php': round(float(avg), 2)} for i, (f, a, net, avg) in enumerate(ranked)],
        'note': 'Ranks likelihood of selling next month, not quantities. last_3_month_avg_php is recent level, not a forecast.'}

    # 6 bias statement
    out['6_bias'] = {'routine_month_mean6_bias_pct': m6_test['bias_pct'], 'routine_quarter_bias_pct': bt_r['bias_pct'], 'total_quarter_bias_pct': bt_t['bias_pct'],
                     'reading': 'Trailing averages ran low during 2024-2026 growth. If growth continues, actuals are more likely above the point forecast than below; the 80% range already reflects past errors.'}
    (HERE / 'forecast.json').write_text(json.dumps(out, indent=1, default=float), encoding='utf-8')
    print(json.dumps(out, indent=1, default=float))
