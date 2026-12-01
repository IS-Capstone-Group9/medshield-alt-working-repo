"""Product planning: reduce, predict, forecast (29 November 2026). Rules fixed before the first run.

Inputs: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0: month x source label x big-order flag, net PHP;
big order = delivery document >= PHP 500,000 in the month), ../catalog_standardization_20261119/catalog_standardized_v2.csv
(decisions 043-046), ../predictive_targets_20261117/family_mapping.json (label -> family, used by P5).
Latest month M = the last month in cells.csv (2026-09 at the first run); target month T = the month after M. A label with no lines in a recorded month counts as 0 for that month.

1. REDUCE (label grain). Window W = the 24 months ending at M (2024-10..2026-09 for M = 2026-09).
   ABC on positive net in W across all labels (descending; A up to and including the label crossing 80%, B to 95%, C rest;
   labels with no positive net in W are 'none'). Months sold = months in W with net > 0.
   Review flag, first match wins:
     non_core       reporting_category == 'non_medical' (corrected category, decisions 064 and 065)
     dormant        nothing sold in the last 21 months (last sale before 2025-01 for M = 2026-09)
     consolidate    medicine with the same generic_inn + strength_from_label + dosage_form_from_label (all non-empty) as
                    another label sold in W; every label in the group except the one with the highest positive net in W
     slow_mover     ABC C or none in W and months sold <= 3
     keep           otherwise
   Flags are prompts for owner review, never delisting or purchase decisions.

2. PREDICT (family grain; the rule that passed P5, predictive_targets_20261117, unchanged). Universe: class-A families by
   positive total net over the 12 months ending at M (80% crossing rule). p(sells in T) = months with net > 0 in the 6 months ending at M
   divided by 6, clipped to [0.02, 0.98]. Labels: likely >= 0.67, possible 0.34-0.66, unlikely <= 0.33. Validated skill is
   copied from that study's results.json, not re-estimated here.

3. FORECAST (ingredient grain, routine sales only). Eligible: ingredient_segments_20261120 rows with abc_W2 in (A, B),
   pattern_W2 == 'smooth' and large_order_led_W2 false. Point for T = mean routine net of the 6 months ending at M (mean_6).
   Range: ratio r = actual / mean_6 at every origin O (target O+1) where mean_6 > 0, pooled over eligible ingredients.
   Calibrate the 10th and 90th percentile of r on origins 2021-12..2023-11 (targets 2022-01..2023-12); test on origins
   2023-12 through the month before M (targets 2024-01..M), reporting WAPE, bias and the share of actuals inside the range.
   Range for 2026-10 = point x [q10, q90]. Other ingredients get no peso forecast; part 2 covers whether they sell.
"""
import csv, hashlib, json
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
M = T = None  # set from the latest month in cells.csv (decision 054)


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m > 12: y, m = y + 1, 1
    return out


def abc(values):
    pos = sorted(((k, v) for k, v in values.items() if v > 0), key=lambda kv: (-kv[1], kv[0]))
    total = sum(v for _, v in pos); out = {k: 'none' for k in values}; cum = 0.0
    for k, v in pos:
        before = cum; cum += v
        out[k] = 'A' if before < 0.8 * total else 'B' if before < 0.95 * total else 'C'
    return out


def pct(xs, q):
    xs = sorted(xs); i = (len(xs) - 1) * q; lo = int(i); hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


cells = defaultdict(float); routine = defaultdict(float); labels = set()
with open(HERE.parent / 'forecast_second_chance_20261118/cells.csv', encoding='utf-8') as f:
    for r in csv.DictReader(f):
        k = (r['normalized_product'], r['period']); v = float(r['net_php'])
        cells[k] += v; labels.add(r['normalized_product'])
        if r['large'] == '0': routine[k] += v
M = max(p for _, p in cells)
T = f'{int(M[:4]) + (M[5:] == "12")}-{(int(M[5:]) % 12) + 1:02d}'
with open(HERE.parent / 'catalog_standardization_20261119/catalog_standardized_v2.csv', encoding='utf-8') as f:
    cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(f)}
fam = json.load(open(HERE.parent / 'predictive_targets_20261117/family_mapping.json', encoding='utf-8'))['families']
info = lambda lbl: cat.get(lbl.strip().upper(), {})

# 1. REDUCE
def back(m, k):
    y, mo = int(m[:4]), int(m[5:]) - k
    while mo < 1: y, mo = y - 1, mo + 12
    return f'{y}-{mo:02d}'
W = months(back(M, 23), M)
netW = {l: sum(max(cells.get((l, p), 0.0), 0.0) for p in W) for l in labels}
cls = abc(netW)
last = {l: max([p for (x, p), v in cells.items() if x == l and v > 0], default=None) for l in labels}
groups = defaultdict(list)
for l in labels:
    c = info(l)
    if c.get('reporting_category') == 'medicine' and c.get('generic_inn') and c.get('strength_from_label') and c.get('dosage_form_from_label') and netW[l] > 0:
        groups[(c['generic_inn'].lower(), c['strength_from_label'].upper(), c['dosage_form_from_label'].lower())].append(l)
consolidate = {}
for key, ls in groups.items():
    if len(ls) > 1:
        keep = sorted(ls, key=lambda l: (-netW[l], l))[0]
        for l in ls:
            if l != keep: consolidate[l] = keep
reduce_rows = []
for l in sorted(labels):
    c = info(l); sold = sum(1 for p in W if cells.get((l, p), 0.0) > 0)
    if c.get('reporting_category') == 'non_medical': flag, why = 'non_core', f"Non-medical item ({c.get('business_category', '')}); outside the pharmacy and hospital lines"
    elif last[l] is None or last[l] < back(M, 20): flag, why = 'dormant', f"No sale since {last[l] or 'before 2017'}"
    elif l in consolidate: flag, why = 'consolidate', f'Same generic, strength and form as {consolidate[l]}'
    elif cls[l] in ('C', 'none') and sold <= 3: flag, why = 'slow_mover', f'Class {cls[l]}; sold in {sold} of 24 months'
    else: flag, why = 'keep', ''
    reduce_rows.append({'product_label': l, 'business_category': c.get('business_category', 'Not in catalog') or 'Not in catalog',
        'generic_inn': c.get('generic_inn', ''), 'abc_24m': cls[l], 'months_sold_24m': sold, 'net_php_24m': round(netW[l], 2),
        'last_sold': last[l] or '', 'review_flag': flag, 'reason': why})

# 2. PREDICT
famnet = defaultdict(lambda: defaultdict(float))
for (l, p), v in cells.items():
    if l in fam: famnet[fam[l]][p] += v
w12, w6 = months(back(M, 11), M), months(back(M, 5), M)
fcls = abc({f: sum(max(famnet[f].get(p, 0.0), 0.0) for p in w12) for f in famnet})
famcat = defaultdict(lambda: defaultdict(float))
for l in labels:
    if l in fam: famcat[fam[l]][info(l).get('business_category') or 'Not in catalog'] += netW[l]
predict_rows = []
for f, k in fcls.items():
    if k != 'A': continue
    n = sum(1 for p in w6 if famnet[f].get(p, 0.0) > 0); prob = min(max(n / 6, 0.02), 0.98)
    predict_rows.append({'family': f, 'business_category': max(famcat[f].items(), key=lambda kv: kv[1])[0] if famcat[f] else 'Not in catalog',
        'months_sold_last_6': n, 'probability_sells_2026_10': round(prob, 4),
        'outlook': 'likely' if prob >= 0.67 else 'possible' if prob >= 0.34 else 'unlikely',
        'net_php_12m': round(sum(max(famnet[f].get(p, 0.0), 0.0) for p in w12), 2)})
predict_rows.sort(key=lambda r: (-r['probability_sells_2026_10'], -r['net_php_12m']))
p5 = json.load(open(HERE.parent / 'predictive_targets_20261117/results.json', encoding='utf-8'))

# 3. FORECAST
seg = list(csv.DictReader(open(HERE.parent / 'ingredient_segments_20261120/ingredient_segments.csv', encoding='utf-8')))
elig = [r['ingredient'] for r in seg if r['abc_W2'] in ('A', 'B') and r['pattern_W2'] == 'smooth' and r['large_order_led_W2'] == 'False']
ing = defaultdict(lambda: defaultdict(float))
for (l, p), v in routine.items():
    c = info(l)
    if c.get('reporting_category') == 'medicine' and c.get('generic_inn'): ing[c['generic_inn'].lower()][p] += v
allm = months('2017-01', M)
def mean6(i, o):
    k = allm.index(o); return sum(ing[i].get(p, 0.0) for p in allm[k - 5:k + 1]) / 6
def cases(o0, o1):
    out = []
    for o in months(o0, o1):
        t = allm[allm.index(o) + 1]
        for i in elig:
            m6 = mean6(i, o)
            if m6 > 0: out.append((i, o, m6, ing[i].get(t, 0.0)))
    return out
cal, test = cases('2021-12', '2023-11'), cases('2023-12', back(M, 1))
q10, q90 = pct([a / m for _, _, m, a in cal], 0.10), pct([a / m for _, _, m, a in cal], 0.90)
err = sum(abs(m - a) for _, _, m, a in test); act = sum(abs(a) for _, _, _, a in test)
inside = sum(1 for _, _, m, a in test if m * q10 <= a <= m * q90)
backtest = {'cases_calibration': len(cal), 'cases_test': len(test), 'ratio_q10': round(q10, 4), 'ratio_q90': round(q90, 4),
    'test_wape_pct': round(100 * err / act, 2), 'test_bias_pct': round(100 * sum(m - a for _, _, m, a in test) / act, 2),
    'test_inside_range_pct': round(100 * inside / len(test), 2)}
forecast_rows = []
for i in elig:
    pt = mean6(i, M)
    forecast_rows.append({'ingredient': i, 'atc_level1': next(r['atc_level1'] for r in seg if r['ingredient'] == i),
        'routine_forecast_php_2026_10': round(pt, 2), 'range_low_php': round(pt * q10, 2), 'range_high_php': round(pt * q90, 2)})
forecast_rows.sort(key=lambda r: -r['routine_forecast_php_2026_10'])

def write(name, rows):
    with open(OUT / name, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
write('reduce_review.csv', reduce_rows); write('predict_2026_10.csv', predict_rows); write('forecast_2026_10.csv', forecast_rows)
counts = defaultdict(lambda: [0, 0.0])
for r in reduce_rows: counts[r['review_flag']][0] += 1; counts[r['review_flag']][1] += r['net_php_24m']
summary = {'rules_sha256': RULES_SHA, 'latest_month': M, 'target_month': T,
    'reduce': {k: {'labels': v[0], 'net_php_24m': round(v[1], 2)} for k, v in sorted(counts.items())},
    'predict': {'families': len(predict_rows), 'by_outlook': {o: sum(1 for r in predict_rows if r['outlook'] == o) for o in ('likely', 'possible', 'unlikely')},
                'validated_test': {**p5['P5_top_family_sells_next_month']['test'], 'passed': p5['P5_top_family_sells_next_month']['passed']}},
    'forecast': {'ingredients': len(forecast_rows), 'total_point_php': round(sum(r['routine_forecast_php_2026_10'] for r in forecast_rows), 2), 'backtest': backtest},
    'approvals': {'forecast_approved': False, 'procurement_approved': False, 'delisting_approved': False}}
json.dump(summary, open(OUT / 'summary.json', 'w', encoding='utf-8'), indent=1)
print(json.dumps(summary, indent=1)[:2500])
