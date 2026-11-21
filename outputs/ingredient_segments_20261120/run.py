"""Ingredient-level demand segments: ABC value class + Syntetos-Boylan demand pattern (20 November 2026).

Why: earlier classes were built on recorded labels (ABC-XYZ: A-X value kept 52%, models_1_to_5_20261111) or 13
therapeutic groups (classes kept 53.8%, demand_profile_20261115). Label churn was the named blocker. Catalog v2
(active ingredient / generic INN, 19-20 Nov 2026) did not exist for those tests. This asks whether the ingredient grain
gives classes that are stable enough to guide planning and that tell the user how far to trust a forecast.

Input: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0; month x recorded label x large-order flag, net PHP)
and ../catalog_standardization_20261119/catalog_standardized_v2.csv (label -> generic_inn, reporting_category, ATC).
Ingredient grain: generic_inn for labels with reporting_category == 'medicine' and a non-empty generic_inn. Other rows
are excluded and their share of value is reported. Label grain (comparison): normalized_product as recorded, using
the same included rows, so only the grain differs.
Routine = large flag 0; total = all rows. A missing cell inside a captured month counts as no recorded sale (0), not a
verified zero demand. Every month of both windows must be present in cells.csv, otherwise the run stops.

Windows: W1 = 2022-10..2024-09 (classify), W2 = 2024-10..2026-09 (judge). Same windows as demand_profile_20261115.

Classes, computed per window and per unit (ingredient or label):
  ABC  on window total net PHP; units sorted descending; A = units up to and including the one that crosses 80% of
       the positive total, B = up to 95%, C = rest (units with total <= 0 are C).
  Pattern (Syntetos-Boylan 2005) on routine monthly net: demand month = net > 0; n = demand months of 24.
       n = 0 -> 'none'; n = 1 -> 'rare'; else ADI = 24 / n, CV2 = (population std / mean of positive months) ** 2;
       smooth ADI < 1.32 and CV2 < 0.49; erratic ADI < 1.32, CV2 >= 0.49; intermittent ADI >= 1.32, CV2 < 0.49;
       lumpy ADI >= 1.32 and CV2 >= 0.49.
  Large-order led: large-order share of the window total >= 50% (reported, not checked).

Checks (ingredient grain; label grain computed the same way for comparison):
  C1 Value stability of A: share of W2 A-class total value held by units that were already A in W1.
     PASS if ingredient >= 70% AND ingredient > label.
  C2 Pattern stability: share of W1 routine value (units with n >= 2 in both windows) whose pattern is the same in W2.
     PASS if ingredient >= 60% AND ingredient > label.
  C3 Forecast trust: lead-1 mean_6 of routine net per unit for every W2 month (origin uses the six previous months
     only); pooled WAPE per W1 pattern over units with n >= 2 in W1. Needs >= 5 units in each of the four patterns.
     PASS if WAPE(smooth) < min(WAPE(erratic), WAPE(intermittent)) AND max(WAPE(erratic), WAPE(intermittent))
     < WAPE(lumpy). Ingredient grain only.
Descriptive: W2 segment table (ABC x pattern x large-order led) with counts and value shares.
A pass makes the classes a candidate planning guide; it does not change mean_6 (decision 017), activate a stock rule,
or authorize procurement. Generic names are catalog v2 candidates (verified by Adrian 2026-11-20, not by the client).
"""
import csv
import hashlib
import json
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


W1, W2 = months('2022-10', '2024-09'), months('2024-10', '2026-09')
PRE = months('2024-04', '2024-09')  # origins for the first W2 targets


def abc(totals):
    pos = {u: v for u, v in totals.items() if v > 0}; s = sum(pos.values()); out = {u: 'C' for u in totals}; cum = 0.0
    for u, v in sorted(pos.items(), key=lambda x: -x[1]):
        prev = cum; cum += v
        out[u] = 'A' if prev < 0.80 * s else ('B' if prev < 0.95 * s else 'C')
    return out


def pattern(series):
    pos = [v for v in series if v > 0]; n = len(pos)
    if n == 0: return 'none', n
    if n == 1: return 'rare', n
    adi = len(series) / n; cv2 = (np.std(pos) / np.mean(pos)) ** 2
    return ('smooth' if cv2 < 0.49 else 'erratic') if adi < 1.32 else ('intermittent' if cv2 < 0.49 else 'lumpy'), n


def classify(rou, tot, units, win):
    t = {u: sum(tot[u].get(m, 0.0) for m in win) for u in units}
    a = abc(t); p = {u: pattern([rou[u].get(m, 0.0) for m in win]) for u in units}
    lg = {u: (t[u] > 0 and (t[u] - sum(rou[u].get(m, 0.0) for m in win)) / t[u] >= 0.5) for u in units}
    return t, a, p, lg


def grain(rou, tot):
    units = sorted(set(rou) | set(tot))
    t1, a1, p1, _ = classify(rou, tot, units, W1); t2, a2, p2, lg2 = classify(rou, tot, units, W2)
    a2val = {u: t2[u] for u in units if a2[u] == 'A'}
    c1 = 100 * sum(v for u, v in a2val.items() if a1[u] == 'A') / sum(a2val.values())
    both = [u for u in units if p1[u][1] >= 2 and p2[u][1] >= 2]
    w = {u: max(sum(rou[u].get(m, 0.0) for m in W1), 0.0) for u in both}
    c2 = 100 * sum(w[u] for u in both if p1[u][0] == p2[u][0]) / sum(w.values())
    c2_count = 100 * sum(p1[u][0] == p2[u][0] for u in both) / len(both)
    return {'units': units, 't2': t2, 'a1': a1, 'a2': a2, 'p1': p1, 'p2': p2, 'lg2': lg2,
            'C1_A_value_already_A_pct': c1, 'C2_pattern_kept_value_pct': c2, 'C2_pattern_kept_count_pct': c2_count,
            'C2_units_compared': len(both), 'A_count_W1': sum(v == 'A' for v in a1.values()), 'A_count_W2': len(a2val)}


def forecast_trust(rou, g):
    num, den, cnt = defaultdict(float), defaultdict(float), defaultdict(int)
    for u in g['units']:
        cls, n = g['p1'][u]
        if n < 2: continue
        cnt[cls] += 1; s = rou[u]
        for i, m in enumerate(W2):
            hist = (PRE + W2)[i:i + 6]; f = np.mean([s.get(h, 0.0) for h in hist]); a = s.get(m, 0.0)
            num[cls] += abs(f - a); den[cls] += abs(a)
    return {c: {'units': cnt[c], 'wape_pct': 100 * num[c] / den[c] if den[c] else None} for c in sorted(cnt)}


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    rows = list(csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')))
    have = {r['period'] for r in rows}; missing = [m for m in W1 + W2 + PRE if m not in have]
    if missing: sys.exit(f'Missing months: {missing}')
    ir, it, lr, lt = (defaultdict(lambda: defaultdict(float)) for _ in range(4))
    atc = {}; excl = incl = 0.0
    keep = set(W1 + W2 + PRE)
    for r in rows:
        m = r['period']
        if m not in keep: continue
        v = float(r['net_php']); k = r['normalized_product'].strip().upper(); c = cat.get(k, {})
        if c.get('reporting_category') == 'medicine' and c.get('generic_inn', '').strip():
            gname = c['generic_inn'].strip().lower(); it[gname][m] += v; lt[k][m] += v; atc.setdefault(gname, c.get('atc_level1', ''))
            if r['large'] == '0': ir[gname][m] += v; lr[k][m] += v
            if m in W1 + W2: incl += v
        elif m in W1 + W2: excl += v
    ing, lab = grain(ir, it), grain(lr, lt)
    c3 = forecast_trust(ir, ing)
    ok = all(c3.get(k, {}).get('units', 0) >= 5 for k in ('smooth', 'erratic', 'intermittent', 'lumpy'))
    w = {k: c3[k]['wape_pct'] for k in c3}
    c3_pass = ok and w['smooth'] < min(w['erratic'], w['intermittent']) and max(w['erratic'], w['intermittent']) < w['lumpy']
    checks = {
        'C1': {'ingredient': ing['C1_A_value_already_A_pct'], 'label': lab['C1_A_value_already_A_pct'],
               'PASS': ing['C1_A_value_already_A_pct'] >= 70 and ing['C1_A_value_already_A_pct'] > lab['C1_A_value_already_A_pct']},
        'C2': {'ingredient': ing['C2_pattern_kept_value_pct'], 'label': lab['C2_pattern_kept_value_pct'],
               'ingredient_count_pct': ing['C2_pattern_kept_count_pct'], 'label_count_pct': lab['C2_pattern_kept_count_pct'],
               'units_compared': {'ingredient': ing['C2_units_compared'], 'label': lab['C2_units_compared']},
               'PASS': ing['C2_pattern_kept_value_pct'] >= 60 and ing['C2_pattern_kept_value_pct'] > lab['C2_pattern_kept_value_pct']},
        'C3': {'by_W1_pattern': c3, 'evaluable': ok, 'PASS': bool(c3_pass)},
    }
    seg = defaultdict(lambda: [0, 0.0]); W2tot = sum(max(v, 0) for v in ing['t2'].values())
    out_rows = []
    for u in ing['units']:
        key = (ing['a2'][u], ing['p2'][u][0], 'large-order led' if ing['lg2'][u] else 'mostly routine')
        seg[key][0] += 1; seg[key][1] += max(ing['t2'][u], 0)
        out_rows.append({'ingredient': u, 'atc_level1': atc.get(u, ''), 'abc_W2': ing['a2'][u], 'pattern_W2': ing['p2'][u][0],
                         'routine_months_W2': ing['p2'][u][1], 'large_order_led_W2': ing['lg2'][u], 'abc_W1': ing['a1'][u],
                         'pattern_W1': ing['p1'][u][0], 'net_php_W2': round(ing['t2'][u], 2)})
    out_rows.sort(key=lambda r: -r['net_php_W2'])
    with open(HERE / 'ingredient_segments.csv', 'w', newline='', encoding='utf-8') as f:
        wr = csv.DictWriter(f, fieldnames=list(out_rows[0])); wr.writeheader(); wr.writerows(out_rows)
    res = {'rules_sha256': RULES_SHA, 'windows': {'W1': [W1[0], W1[-1]], 'W2': [W2[0], W2[-1]]},
           'coverage': {'ingredient_share_of_value_pct': 100 * incl / (incl + excl), 'ingredients': len(ing['units']), 'labels': len(lab['units'])},
           'A_counts': {'ingredient': [ing['A_count_W1'], ing['A_count_W2']], 'label': [lab['A_count_W1'], lab['A_count_W2']]},
           'checks': checks,
           'segments_W2': [{'abc': k[0], 'pattern': k[1], 'orders': k[2], 'ingredients': v[0], 'value_share_pct': 100 * v[1] / W2tot}
                           for k, v in sorted(seg.items(), key=lambda x: -x[1][1])],
           'forecast_approved': False, 'stock_rule_activated': False}
    (HERE / 'results.json').write_text(json.dumps(res, indent=1), encoding='utf-8')
    print(json.dumps({k: res[k] for k in ('coverage', 'A_counts', 'checks')}, indent=1))
