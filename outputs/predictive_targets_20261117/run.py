"""Predictive targets P5 and P6 — rules fixed before the first run (17 November 2026).

Input: cells.csv (monthly net PHP per source label, routine vs big-order lines; big-order = the delivery document
totals PHP 500,000 or more in that month), family_mapping.json (label -> family), category_mapping.json
(family -> therapeutic category). Months 2020-01 to 2026-09 (contiguous, all recorded). A family or group with no
lines in a recorded month has 0 for that month. Offline, retrospective, candidate evidence only.

P5. Will a top product family sell next month? (yes/no)
  Origins T = 2021-06 .. 2026-08; target month T+1. Universe at T: class-A families by positive total net over the 12
  months T-11..T (descending; include families until cumulative share reaches 80%, the crossing family included).
  Outcome y = 1 when the family's total net in T+1 is > 0.
  Candidate C: p = (number of months with net > 0 among T-5..T) / 6, clipped to [0.02, 0.98].
  Baseline B (persistence): p = 0.98 if net in T > 0 else 0.02.
  Development origins <= 2023-12 (reported only); test origins 2024-01 .. 2026-08.
  PASS on test when all hold: (i) the 90% moving-block bootstrap interval (blocks of 3 consecutive origins, 2,000
  resamples, seed 20261117) of the mean per-origin Brier difference C - B lies entirely below 0; (ii) |mean predicted -
  observed rate| <= 0.10; (iii) Brier C < Brier B in both halves of the test origins; (iv) AUC of C >= 0.70.

P6. Routine sales by therapeutic group next month (PHP)
  Groups: every therapeutic category except NOT_CLASSIFIED. Routine = big-order flag 0.
  Origins T = 2021-01 .. 2026-08; target month T+1; development <= 2023-12 (reported only); test 2024-01 .. 2026-08.
  Candidate C: the group's mean routine net over T-5..T.
  Baselines: B1 last value (group routine net in T); B2 top-down (company routine mean over T-5..T x the group's share of
  company routine net over T-11..T).
  PASS on test when C beats B1 and C beats B2, each by the standard win rule: (i) the 90% moving-block bootstrap
  interval (blocks of 3 origins, 2,000 resamples, seed 20261117) of the per-origin sum over groups of |error C| - |error B|
  lies entirely below 0; (ii) |normalized bias of C| = |sum(pred - actual)| / sum|actual| <= 5%; (iii) total absolute
  error of C below B in both halves of the test origins. If P6 passes, a group is shown only when its test WAPE <= 50%.

Nothing here changes the dashboard forecast; a pass makes a target eligible for a later, separate dashboard decision.
"""
import csv, hashlib, json, math, random, sys
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


MONTHS = months('2020-01', '2026-09'); IDX = {p: i for i, p in enumerate(MONTHS)}


def load():
    fam_map = json.loads((HERE / 'family_mapping.json').read_text(encoding='utf-8'))['families']
    cat_map = json.loads((HERE / 'category_mapping.json').read_text(encoding='utf-8'))['categories']
    fam_total = defaultdict(lambda: [0.0] * len(MONTHS))
    grp_routine = defaultdict(lambda: [0.0] * len(MONTHS)); company_routine = [0.0] * len(MONTHS)
    with open(HERE / 'cells.csv', encoding='utf-8') as fh:
        for r in csv.DictReader(fh):
            if r['period'] not in IDX: continue
            i, v = IDX[r['period']], float(r['net_php']); fam = fam_map.get(r['normalized_product'])
            if fam is None: raise SystemExit('label missing from family mapping: ' + r['normalized_product'])
            fam_total[fam][i] += v
            if r['large'] == '0':
                company_routine[i] += v
                cat = cat_map.get(fam, 'NOT_CLASSIFIED')
                if cat != 'NOT_CLASSIFIED': grp_routine[cat][i] += v
    return fam_total, grp_routine, company_routine


def block_bootstrap(diffs, seed=20261117, reps=2000, block=3):
    rng = random.Random(seed); n = len(diffs); means = []
    for _ in range(reps):
        sample = []
        while len(sample) < n:
            s = rng.randrange(0, n - block + 1); sample.extend(diffs[s:s + block])
        means.append(sum(sample[:n]) / n)
    means.sort(); return means[int(0.05 * reps)], means[int(0.95 * reps) - 1]


def auc(scores, labels):
    pos = [s for s, y in zip(scores, labels) if y]; neg = [s for s, y in zip(scores, labels) if not y]
    if not pos or not neg: return None
    wins = sum((p > q) + 0.5 * (p == q) for p in pos for q in neg); return wins / (len(pos) * len(neg))


def p5(fam_total):
    rows = []
    for T in months('2021-06', '2026-08'):
        t = IDX[T]; window = {f: sum(max(v, 0) for v in s[t - 11:t + 1]) for f, s in fam_total.items()}
        total = sum(window.values()); cum = 0.0; universe = []
        for f, v in sorted(window.items(), key=lambda kv: -kv[1]):
            if v <= 0 or cum >= 0.8 * total: break
            universe.append(f); cum += v
        for f in universe:
            s = fam_total[f]; c = min(max(sum(1 for v in s[t - 5:t + 1] if v > 0) / 6, 0.02), 0.98)
            b = 0.98 if s[t] > 0 else 0.02; y = 1 if s[t + 1] > 0 else 0
            rows.append({'origin': T, 'family': f, 'c': c, 'b': b, 'y': y})
    def score(rs):
        bc = sum((r['c'] - r['y']) ** 2 for r in rs) / len(rs); bb = sum((r['b'] - r['y']) ** 2 for r in rs) / len(rs)
        return {'cases': len(rs), 'origins': len({r['origin'] for r in rs}), 'base_rate': sum(r['y'] for r in rs) / len(rs),
                'brier_candidate': bc, 'brier_baseline': bb, 'mean_predicted': sum(r['c'] for r in rs) / len(rs),
                'auc_candidate': auc([r['c'] for r in rs], [r['y'] for r in rs]), 'accuracy_at_half': sum((r['c'] >= 0.5) == bool(r['y']) for r in rs) / len(rs)}
    dev = [r for r in rows if r['origin'] <= '2023-12']; test = [r for r in rows if r['origin'] >= '2024-01']
    origins = sorted({r['origin'] for r in test}); per = []
    for o in origins:
        rs = [r for r in test if r['origin'] == o]; per.append(sum((r['c'] - r['y']) ** 2 - (r['b'] - r['y']) ** 2 for r in rs) / len(rs))
    lo, hi = block_bootstrap(per); half = len(origins) // 2
    h1 = score([r for r in test if r['origin'] in origins[:half]]); h2 = score([r for r in test if r['origin'] in origins[half:]])
    t = score(test)
    checks = {'bootstrap_below_zero': hi < 0, 'calibration_within_10pts': abs(t['mean_predicted'] - t['base_rate']) <= 0.10,
              'better_in_both_halves': h1['brier_candidate'] < h1['brier_baseline'] and h2['brier_candidate'] < h2['brier_baseline'],
              'auc_at_least_070': (t['auc_candidate'] or 0) >= 0.70}
    return {'development': score(dev), 'test': t, 'test_halves': [h1, h2], 'bootstrap_90pct_mean_brier_diff': [lo, hi], 'checks': checks, 'passed': all(checks.values())}


def p6(grp_routine, company_routine):
    groups = sorted(grp_routine); recs = []
    for T in months('2021-01', '2026-08'):
        t = IDX[T]; comp_mean = sum(company_routine[t - 5:t + 1]) / 6; comp12 = sum(company_routine[t - 11:t + 1])
        for g in groups:
            s = grp_routine[g]; share = sum(s[t - 11:t + 1]) / comp12 if comp12 else 0.0
            recs.append({'origin': T, 'group': g, 'actual': s[t + 1], 'c': sum(s[t - 5:t + 1]) / 6, 'b1': s[t], 'b2': comp_mean * share})
    def wape(rs, k): den = sum(abs(r['actual']) for r in rs); return 100 * sum(abs(r[k] - r['actual']) for r in rs) / den if den else None
    def bias(rs, k): den = sum(abs(r['actual']) for r in rs); return 100 * sum(r[k] - r['actual'] for r in rs) / den if den else None
    test = [r for r in recs if r['origin'] >= '2024-01']; dev = [r for r in recs if r['origin'] <= '2023-12']
    origins = sorted({r['origin'] for r in test}); half = len(origins) // 2; out = {}
    for b in ('b1', 'b2'):
        per = [sum(abs(r['c'] - r['actual']) - abs(r[b] - r['actual']) for r in test if r['origin'] == o) for o in origins]
        lo, hi = block_bootstrap(per)
        ae = lambda rs, k: sum(abs(r[k] - r['actual']) for r in rs)
        h1 = [r for r in test if r['origin'] in origins[:half]]; h2 = [r for r in test if r['origin'] in origins[half:]]
        checks = {'bootstrap_below_zero': hi < 0, 'bias_within_5pct': abs(bias(test, 'c')) <= 5, 'better_in_both_halves': ae(h1, 'c') < ae(h1, b) and ae(h2, 'c') < ae(h2, b)}
        out[b] = {'bootstrap_90pct_mean_abs_error_diff_php': [lo, hi], 'checks': checks, 'passed': all(checks.values())}
    per_group = {g: {'test_wape_candidate': wape([r for r in test if r['group'] == g], 'c'), 'test_routine_php': sum(r['actual'] for r in test if r['group'] == g)} for g in groups}
    return {'groups': groups, 'development': {k: wape(dev, k) for k in ('c', 'b1', 'b2')}, 'test': {k: wape(test, k) for k in ('c', 'b1', 'b2')},
            'test_bias_pct_candidate': bias(test, 'c'), 'vs_last_value': out['b1'], 'vs_top_down': out['b2'], 'per_group': per_group,
            'passed': out['b1']['passed'] and out['b2']['passed'],
            'groups_eligible_if_passed': sorted(g for g, v in per_group.items() if v['test_wape_candidate'] is not None and v['test_wape_candidate'] <= 50)}


if __name__ == '__main__':
    expected = (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8')
    if RULES_SHA not in expected: sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    fam_total, grp_routine, company_routine = load()
    result = {'rules_sha256': RULES_SHA, 'input_manifest': json.loads((HERE / 'input_manifest.json').read_text(encoding='utf-8')),
              'P5_top_family_sells_next_month': p5(fam_total), 'P6_routine_sales_by_therapeutic_group': p6(grp_routine, company_routine),
              'forecast_approved': False, 'procurement_approved': False}
    (HERE / 'results.json').write_text(json.dumps(result, indent=2, default=float) + '\n', encoding='utf-8')
    print(json.dumps({'P5': {k: result['P5_top_family_sells_next_month'][k] for k in ('test', 'checks', 'passed', 'bootstrap_90pct_mean_brier_diff')},
                      'P6': {k: result['P6_routine_sales_by_therapeutic_group'][k] for k in ('test', 'test_bias_pct_candidate', 'passed', 'groups_eligible_if_passed')},
                      'P6_vs': {b: result['P6_routine_sales_by_therapeutic_group'][b]['checks'] for b in ('vs_last_value', 'vs_top_down')}}, indent=1, default=float))
