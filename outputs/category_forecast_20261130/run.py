"""Routine-sales forecast by business category (decision 066), 30 November 2026. Rules fixed before the first run.

Input: monthly_by_category.csv, exported from workspace.medshield_warehouse.mart_business_category_monthly_v1 (Gold v2,
corrected categories, taxonomy v2; decisions 064-065). Months 2020-01 .. M, where M is the last month in the file
(2026-09). A category with no row in a month has 0 routine sales that month (recorded no sale).
Series: each medical business category, 'All medical' (analysis_scope medical), 'All non-medical', and 'Company total'.
Routine = routine_net_sales (delivery receipts under PHP 500,000 in the month); large orders are reported, not forecast.

Method (the project reference, decisions 017 and 027): mean_6 = mean of the last 6 months of routine sales.
Forecasts: next month T = M + 1, and the quarter T..T+2 = 3 x mean_6.
Backtest: one-month-ahead mean_6 at every origin O with target O+1 in 2024-01 .. M (O from 2023-12).
  WAPE = sum|forecast - actual| / sum|actual|; bias = sum(forecast - actual) / sum|actual|.
Range: 10th and 90th percentile of actual / mean_6 over calibration targets 2021-07 .. 2023-12 (one-month-ahead,
  mean_6 > 0), applied to the next-month point; the share of 2024 .. M actuals inside the range is reported.
Publish rule: a series gets a peso forecast only if its test WAPE <= 50% and it has at least 12 test months with mean_6 > 0.
  Otherwise it is labelled 'too irregular for a peso forecast'; its history stays descriptive.
Nothing here approves a forecast, a purchase or a stock level.
"""
import csv
import hashlib
import json
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
WAPE_LIMIT, MIN_TEST_MONTHS = 50.0, 12


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m > 12: y, m = y + 1, 1
    return out


def shift(mo, k):
    y, m = int(mo[:4]), int(mo[5:]) + k
    while m > 12: y, m = y + 1, m - 12
    while m < 1: y, m = y - 1, m + 12
    return f'{y}-{m:02d}'


def pct(xs, q):
    xs = sorted(xs); i = (len(xs) - 1) * q; lo = int(i); hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


routine, large = defaultdict(lambda: defaultdict(float)), defaultdict(lambda: defaultdict(float))
last = '0000-00'
with open(HERE / 'monthly_by_category.csv', encoding='utf-8') as f:
    for r in csv.DictReader(f):
        mo = r['month']; last = max(last, mo)
        keys = ['Company total']
        if r['analysis_scope'] == 'medical': keys += ['All medical', r['business_category']]
        elif r['analysis_scope'] == 'non_medical': keys += ['All non-medical']
        for k in keys:
            routine[k][mo] += float(r['routine_net_sales']); large[k][mo] += float(r['large_order_net_sales'])
M = last; T = shift(M, 1); ALL = months('2020-01', M)
mean6 = lambda s, o: sum(s.get(p, 0.0) for p in months(shift(o, -5), o)) / 6

results = []
for name, s in routine.items():
    test = [(shift(o, 1), mean6(s, o), s.get(shift(o, 1), 0.0)) for o in months('2023-12', shift(M, -1))]
    cal = [(mean6(s, o), s.get(shift(o, 1), 0.0)) for o in months('2021-06', '2023-11')]
    act = sum(abs(a) for _, _, a in test)
    wape = 100 * sum(abs(f - a) for _, f, a in test) / act if act else None
    bias = 100 * sum(f - a for _, f, a in test) / act if act else None
    ratios = [a / f for f, a in cal if f > 0]
    lo, hi = (pct(ratios, 0.10), pct(ratios, 0.90)) if len(ratios) >= 12 else (None, None)
    inside = (100 * sum(1 for _, f, a in test if f > 0 and lo is not None and f * lo <= a <= f * hi) / max(1, sum(1 for _, f, _ in test if f > 0))) if lo is not None else None
    usable = sum(1 for _, f, _ in test if f > 0)
    point = mean6(s, M)
    ok = wape is not None and wape <= WAPE_LIMIT and usable >= MIN_TEST_MONTHS
    last12 = sum(s.get(p, 0.0) for p in months(shift(M, -11), M))
    large12 = sum(large[name].get(p, 0.0) for p in months(shift(M, -11), M))
    results.append({
        'series': name, 'routine_last_12m_php': round(last12, 2), 'large_orders_last_12m_php': round(large12, 2),
        'test_wape_pct': round(wape, 1) if wape is not None else None, 'test_bias_pct': round(bias, 1) if bias is not None else None,
        'test_months': usable, 'range_inside_pct': round(inside, 1) if inside is not None else None,
        'status': 'peso forecast' if ok else 'too irregular for a peso forecast',
        'forecast_next_month_php': round(point, 2) if ok else None,
        'range_low_php': round(point * lo, 2) if ok and lo is not None else None,
        'range_high_php': round(point * hi, 2) if ok and hi is not None else None,
        'forecast_quarter_php': round(3 * point, 2) if ok else None})
order = ['Company total', 'All medical', 'All non-medical']
results.sort(key=lambda r: (order.index(r['series']) if r['series'] in order else 3, -r['routine_last_12m_php']))
with open(HERE / 'category_forecast.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(results[0])); w.writeheader(); w.writerows(results)
summary = {'rules_sha256': RULES_SHA, 'latest_month': M, 'next_month': T, 'quarter': [T, shift(T, 1), shift(T, 2)],
           'series': len(results), 'with_peso_forecast': sum(r['status'] == 'peso forecast' for r in results), 'results': results,
           'forecast_approved': False, 'procurement_approved': False}
(HERE / 'summary.json').write_text(json.dumps(summary, indent=1) + '\n', encoding='utf-8')
for r in results:
    print(f"{r['series'][:34]:34} WAPE {str(r['test_wape_pct']):>6}% bias {str(r['test_bias_pct']):>6}% in-range {str(r['range_inside_pct']):>5}% | {r['status']:32} next {r['forecast_next_month_php']}")
