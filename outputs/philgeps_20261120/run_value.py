"""Does PhilGEPS data improve MedShield's forecasting, analytics and prescriptive outputs? Rules fixed before the first run
(21 November 2026). Retrospective: the months below were already examined in the PhilGEPS timing tests.

Inputs: quezon_medical_awards.csv (Quezon medicine and medical-supply line items, 2023-2026 exports), medshield_monthly_by_buyer.csv,
../forecast_second_chance_20261118/cells.csv (company monthly net, pinned Gold v0) and the verified catalog
(../catalog_standardization_20261119/catalog_standardized_v2.csv). Core categories: 'Drugs and Medicines',
'Medical Supplies and Laboratory Instrument'.

T1 FORECASTING (primary target: company TOTAL net sales, one month ahead; secondary: MedShield large government deliveries).
  B_m = approved budget of distinct core bid notices by bid published month (key as in run_extended.py), 2023-02..2026-06.
  REF_t = mean of the last 6 recorded company months (mean_6). Candidate BID_t = REF_t + beta_t x (B_{t-1} - mean of B over
  the 12 months before t-1, or all available if fewer, at least 6), beta_t = least squares through the origin of
  (y_s - REF_s) on the same demeaned bid term over target months s from 2023-09 to t-1 (at least 12 points).
  Development 2024-09..2024-12 (reported), test 2025-01..2026-07 (19 months). PASS: standard rule vs REF on test (90%
  moving-block bootstrap of mean |error| difference below 0, blocks of 3, 2,000 resamples, seed 20261117; |bias| <= 5%;
  better in both halves 9/10). The secondary target uses the same rule, reported only.
T2 ANALYTICS (procurement calendar). For 2023-2025: P_k = mean over years of the core contract amount of distinct awards
  with award date in calendar month k; G_k = mean over years of MedShield government net (large + routine) in month k.
  PASS: Spearman rho(P, G) > 0 with one-sided permutation p < 0.05 (10,000 shuffles, seed 20261117). Reported: each series'
  share of the year in November-December and in January.
T3 PRESCRIPTIVE (opportunity list). Universe: generic INNs in the catalog with MedShield net = 0 in 2023-2024. An INN is
  'publicly bought' when it appears as a whole word (all parts, for combinations) in the item name or description of any
  core line item with a 2023-2024 bid or award date. Outcome: MedShield net > 0 in 2025-01..2026-09. PASS: share with the
  outcome higher among publicly bought than among the rest, one-sided Fisher exact p < 0.05. Reported: counts and the
  2025-2026 net of each group.
Nothing here changes the forecast reference (decision 017) unless T1 passes and is later confirmed on new months.
"""
import csv
import hashlib
import json
import math
import random
import re
import sys
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
CORE = {'Drugs and Medicines', 'Medical Supplies and Laboratory Instrument'}


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


def prev(m, k=1):
    y, mm = int(m[:4]), int(m[5:]) - k
    while mm < 1: y, mm = y - 1, mm + 12
    return f'{y}-{mm:02d}'


def block_bootstrap(diffs, reps=2000, block=3, seed=20261117):
    rng = random.Random(seed); n = len(diffs); means = []
    for _ in range(reps):
        s = []
        while len(s) < n:
            k = rng.randrange(0, n - block + 1); s.extend(diffs[k:k + block])
        means.append(sum(s[:n]) / n)
    means.sort(); return means[int(0.05 * reps)], means[int(0.95 * reps) - 1]


def rank(v):
    o = sorted(range(len(v)), key=lambda i: v[i]); r = [0.0] * len(v); i = 0
    while i < len(v):
        j = i
        while j + 1 < len(v) and v[o[j + 1]] == v[o[i]]: j += 1
        for k in range(i, j + 1): r[o[k]] = (i + j) / 2 + 1
        i = j + 1
    return r


def spearman(x, y):
    rx, ry = rank(x), rank(y); mx, my = sum(rx) / len(rx), sum(ry) / len(ry)
    num = sum((a - mx) * (b - my) for a, b in zip(rx, ry)); den = (sum((a - mx) ** 2 for a in rx) * sum((b - my) ** 2 for b in ry)) ** 0.5
    return num / den if den else 0.0


def fisher_one_sided(a, b, c, d):
    """P(X >= a) for the hypergeometric table [[a, b], [c, d]] (rows: publicly bought / not; cols: outcome yes / no)."""
    n1, n2, k = a + b, c + d, a + c; tot = n1 + n2
    comb = lambda n, r: math.comb(n, r) if 0 <= r <= n else 0
    return sum(comb(n1, x) * comb(n2, k - x) for x in range(a, min(n1, k) + 1)) / comb(tot, k)


def main():
    lines = list(csv.DictReader(open(HERE / 'quezon_medical_awards.csv', encoding='utf-8')))
    core = [r for r in lines if r['business_category'] in CORE]
    bids, awards = {}, {}
    for r in core:
        if r['bid_published_date']:
            key = r['bid_reference'] if r['bid_reference'] not in ('', '0') else r['award_reference'] if r['award_reference'] not in ('', '0') else (r['pe_code'], r['notice_title'], r['bid_published_date'])
            b = float(r['approved_budget_php'] or 0)
            if key not in bids or b > bids[key][1]: bids[key] = (r['bid_published_date'][:7], b)
        if r['award_date']:
            a = float(r['contract_amount_php'] or 0); key = r['award_reference']
            if key not in awards or a > awards[key][1]: awards[key] = (r['award_date'][:7], a)
    B, A = defaultdict(float), defaultdict(float)
    for m, v in bids.values(): B[m] += v
    for m, v in awards.values(): A[m] += v
    lines_c, tot = defaultdict(int), defaultdict(float)
    gen = {r['product_label']: r['generic_inn'] for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    inn_year = defaultdict(lambda: defaultdict(float))
    for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
        lines_c[r['period']] += int(r['lines']); tot[r['period']] += float(r['net_php'])
        g = gen.get(r['normalized_product'])
        if g: inn_year[g][r['period']] += float(r['net_php'])
    rec = [m for m in months('2017-01', '2026-09') if lines_c[m] >= 50]
    ref = lambda series, t: sum(series[m] for m in [x for x in rec if x < t][-6:]) / 6
    Dl, G = defaultdict(float), defaultdict(float)
    for r in csv.DictReader(open(HERE / 'medshield_monthly_by_buyer.csv', encoding='utf-8')):
        if r['buyer'] == 'government': Dl[r['period']] += float(r['large_php']); G[r['period']] += float(r['large_php']) + float(r['routine_php'])
    # T1
    def bid_term(t):
        m = prev(t); hist = [B[x] for x in months('2023-02', prev(m))][-12:]
        return None if len(hist) < 6 or m > '2026-06' else B[m] - sum(hist) / len(hist)
    def t1(series, refs):
        fc = {}
        for t in months('2024-09', '2026-07'):
            pts = [(series[s] - refs(s), bid_term(s)) for s in months('2023-09', prev(t)) if bid_term(s) is not None]
            bt = bid_term(t)
            if len(pts) < 12 or bt is None: continue
            beta = sum(r * x for r, x in pts) / max(sum(x * x for _, x in pts), 1e-9); fc[t] = (refs(t), refs(t) + beta * bt, beta)
        dev, test = [t for t in fc if t <= '2024-12'], [t for t in fc if t >= '2025-01']
        sc = lambda ts, i: {'wape_pct': 100 * sum(abs(fc[t][i] - series[t]) for t in ts) / sum(abs(series[t]) for t in ts), 'bias_pct': 100 * sum(fc[t][i] - series[t] for t in ts) / sum(abs(series[t]) for t in ts)}
        lo, hi = block_bootstrap([abs(fc[t][1] - series[t]) - abs(fc[t][0] - series[t]) for t in test]); h = len(test) // 2
        ae = lambda ts, i: sum(abs(fc[t][i] - series[t]) for t in ts); s = sc(test, 1)
        checks = {'bootstrap_below_zero': hi < 0, 'bias_within_5pct': abs(s['bias_pct']) <= 5, 'better_in_both_halves': ae(test[:h], 1) < ae(test[:h], 0) and ae(test[h:], 1) < ae(test[h:], 0)}
        return {'test_months': len(test), 'REF': {'development': sc(dev, 0), 'test': sc(test, 0)}, 'BID': {'development': sc(dev, 1), 'test': s},
                'beta_last': fc[test[-1]][2], 'bootstrap_90pct_php': [lo, hi], 'checks': checks, 'PASS': all(checks.values())}
    res_t1 = {'total': t1(tot, lambda t: ref(tot, t)), 'large_government': t1(Dl, lambda t: sum(Dl[m] for m in [x for x in rec if x < t][-6:]) / 6)}
    # T2
    P = [sum(A[f'{y}-{k:02d}'] for y in (2023, 2024, 2025)) / 3 for k in range(1, 13)]
    Gk = [sum(G[f'{y}-{k:02d}'] for y in (2023, 2024, 2025)) / 3 for k in range(1, 13)]
    obs = spearman(P, Gk); rng = random.Random(20261117); xs = list(P); hits = 0
    for _ in range(10000): rng.shuffle(xs); hits += spearman(xs, Gk) >= obs
    share = lambda v, ks: 100 * sum(v[k - 1] for k in ks) / sum(v)
    res_t2 = {'rho': obs, 'p_one_sided': (hits + 1) / 10001, 'PASS': obs > 0 and (hits + 1) / 10001 < 0.05,
              'public_awards_nov_dec_share_pct': share(P, (11, 12)), 'medshield_government_nov_dec_share_pct': share(Gk, (11, 12)),
              'public_awards_january_share_pct': share(P, (1,)), 'medshield_government_january_share_pct': share(Gk, (1,)),
              'monthly_profiles_php': {'public_awards': P, 'medshield_government': Gk}}
    # T3
    text = ' '.join((r['item_name'] + ' ' + r['item_description']).lower() for r in core
                    if (r['bid_published_date'][:4] in ('2023', '2024')) or (r['award_date'][:4] in ('2023', '2024')))
    words = set(re.findall(r'[a-z0-9]+', text))
    def bought(inn):
        parts = [p.strip() for p in inn.lower().split('+') if p.strip()]
        return all(all(w in words for w in re.findall(r'[a-z0-9]+', p)) for p in parts) if parts else False
    sold = lambda inn, a, b: sum(v for m, v in inn_year[inn].items() if a <= m <= b)
    universe = [inn for inn in inn_year if inn and sold(inn, '2023-01', '2024-12') == 0]
    grp = {True: [0, 0, 0.0], False: [0, 0, 0.0]}
    for inn in universe:
        g = bought(inn); later = sold(inn, '2025-01', '2026-09')
        grp[g][0 if later > 0 else 1] += 1; grp[g][2] += max(later, 0)
    a, b, c, d = grp[True][0], grp[True][1], grp[False][0], grp[False][1]
    p3 = fisher_one_sided(a, b, c, d)
    res_t3 = {'universe_ingredients': len(universe), 'publicly_bought': {'sold_later': a, 'not_sold': b, 'net_2025_2026_php': grp[True][2]},
              'not_publicly_bought': {'sold_later': c, 'not_sold': d, 'net_2025_2026_php': grp[False][2]},
              'share_sold_later_pct': {'publicly_bought': 100 * a / max(a + b, 1), 'not_publicly_bought': 100 * c / max(c + d, 1)},
              'fisher_p_one_sided': p3, 'PASS': (a / max(a + b, 1)) > (c / max(c + d, 1)) and p3 < 0.05}
    res = {'rules_sha256': RULES_SHA, 'T1_forecasting': res_t1, 'T2_calendar': res_t2, 'T3_opportunity_list': res_t3, 'forecast_approved': False}
    (HERE / 'results_value.json').write_text(json.dumps(res, indent=2) + '\n', encoding='utf-8')
    for k, v in res_t1.items():
        print(f"T1 {k}: REF test {v['REF']['test']['wape_pct']:.1f}% (bias {v['REF']['test']['bias_pct']:.1f}%) | BID test {v['BID']['test']['wape_pct']:.1f}% (bias {v['BID']['test']['bias_pct']:.1f}%) | {v['checks']} -> {'PASS' if v['PASS'] else 'fail'}")
    print(f"T2 calendar: rho {res_t2['rho']:+.3f} p {res_t2['p_one_sided']:.3f} -> {'PASS' if res_t2['PASS'] else 'fail'} | Nov-Dec share public {res_t2['public_awards_nov_dec_share_pct']:.1f}% vs MedShield gov {res_t2['medshield_government_nov_dec_share_pct']:.1f}% | Jan public {res_t2['public_awards_january_share_pct']:.1f}% vs {res_t2['medshield_government_january_share_pct']:.1f}%")
    print(f"T3 opportunity: universe {len(universe)} | publicly bought {a}/{a + b} sold later ({res_t3['share_sold_later_pct']['publicly_bought']:.1f}%) vs others {c}/{c + d} ({res_t3['share_sold_later_pct']['not_publicly_bought']:.1f}%) | Fisher p {p3:.3f} -> {'PASS' if res_t3['PASS'] else 'fail'}")


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    main()
