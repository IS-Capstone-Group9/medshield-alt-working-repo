"""Do Quezon government medicine awards (PhilGEPS) precede MedShield's large government deliveries? Rules fixed before the
first run (20 November 2026).

Inputs: quezon_medical_awards.csv (extract.py; PhilGEPS 2024-2025 quarterly exports) and medshield_monthly_by_buyer.csv
(extract_medshield.ts; pinned Gold v0 with area classification v2).
Months: 2024-02..2025-08 (19). Excluded on coverage grounds known before this test: 2024-01 (first file starts mid-month
coverage) and 2025-09 onward (awards still being posted). No MedShield relationship was inspected before fixing this.
A_m = total contract amount of distinct awards (award reference; amount = largest contract amount among its lines) in
Business Category 'Drugs and Medicines' or 'Medical Supplies and Laboratory Instrument' with award date in month m.
D_m = MedShield large-document net (delivery document month x DR >= PHP 500,000) for buyer type 'government'
(decision 021: Quezon government accounts) in month m. Secondary D2_m = government + hospital.
Lags k = 0, 1, 2, 3 (awards in month m vs deliveries in month m + k).
PRIMARY: Spearman rho between first differences dA_m and dD_{m+k} over the months where both exist; one-sided permutation
p-value (rho > 0) from 10,000 shuffles of dA (seed 20261117); Holm correction across the four lags. PASS if any lag has
rho > 0 and Holm-adjusted p < 0.05.
Reported only: the same on levels; the same with D2; a warning hit rate (months with D in its top third that had A in its
top third in the same or previous two months, against the share of all months with such an A).
Low power (about 18 points): a fail does not show the absence of a link. A pass makes awards a candidate readiness signal,
not a forecast input, until confirmed on new months.
"""
import csv
import hashlib
import json
import random
import sys
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
CORE = {'Drugs and Medicines', 'Medical Supplies and Laboratory Instrument'}


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


def rank(v):
    o = sorted(range(len(v)), key=lambda i: v[i]); r = [0.0] * len(v); i = 0
    while i < len(v):
        j = i
        while j + 1 < len(v) and v[o[j + 1]] == v[o[i]]: j += 1
        for k in range(i, j + 1): r[o[k]] = (i + j) / 2 + 1
        i = j + 1
    return r


def spearman(x, y):
    rx, ry = rank(x), rank(y); n = len(x); mx, my = sum(rx) / n, sum(ry) / n
    num = sum((a - mx) * (b - my) for a, b in zip(rx, ry)); den = (sum((a - mx) ** 2 for a in rx) * sum((b - my) ** 2 for b in ry)) ** 0.5
    return num / den if den else 0.0


def perm_p(x, y, reps=10000, seed=20261117):
    obs = spearman(x, y); rng = random.Random(seed); xs = list(x); hits = 0
    for _ in range(reps):
        rng.shuffle(xs); hits += spearman(xs, y) >= obs
    return obs, (hits + 1) / (reps + 1)


def holm(ps):
    order = sorted(range(len(ps)), key=lambda i: ps[i]); adj = [0.0] * len(ps); run = 0.0
    for r, i in enumerate(order): run = max(run, min(1.0, (len(ps) - r) * ps[i])); adj[i] = run
    return adj


def main():
    M = months('2024-02', '2025-08')
    amt = {}
    for r in csv.DictReader(open(HERE / 'quezon_medical_awards.csv', encoding='utf-8')):
        if r['business_category'] in CORE and r['award_date']:
            a = float(r['contract_amount_php'] or 0); key = r['award_reference']
            if key not in amt or a > amt[key][1]: amt[key] = (r['award_date'][:7], a)
    A = defaultdict(float)
    for m, a in amt.values(): A[m] += a
    D, D2 = defaultdict(float), defaultdict(float)
    for r in csv.DictReader(open(HERE / 'medshield_monthly_by_buyer.csv', encoding='utf-8')):
        v = float(r['large_php'])
        if r['buyer'] == 'government': D[r['period']] += v
        if r['buyer'] in ('government', 'hospital'): D2[r['period']] += v
    def test(dser, diff):
        out = []
        for k in range(4):
            if diff:
                xs = [A[M[i]] - A[M[i - 1]] for i in range(1, len(M))]
                ys = [dser[months(M[i], '2030-12')[k]] - dser[months(M[i - 1], '2030-12')[k]] for i in range(1, len(M))]
            else:
                xs = [A[m] for m in M]; ys = [dser[months(m, '2030-12')[k]] for m in M]
            rho, p = perm_p(xs, ys); out.append({'lag_months': k, 'n': len(xs), 'rho': rho, 'p_one_sided': p})
        for o, a in zip(out, holm([o['p_one_sided'] for o in out])): o['p_holm'] = a
        return out
    primary = test(D, True)
    third = lambda s: sorted(s)[2 * len(s) // 3]
    ta, td = third([A[m] for m in M]), third([D[m] for m in M])
    hiD = [i for i, m in enumerate(M) if D[m] >= td]; hiA = {i for i, m in enumerate(M) if A[m] >= ta}
    hits = sum(any(j in hiA for j in (i, i - 1, i - 2)) for i in hiD)
    base = sum(any(j in hiA for j in (i, i - 1, i - 2)) for i in range(len(M)))
    res = {'rules_sha256': RULES_SHA, 'months': [M[0], M[-1]], 'awards_used': len(amt),
           'monthly': {m: {'awards_php': A[m], 'medshield_large_government_php': D[m]} for m in M},
           'primary_differences_government': primary, 'PASS': any(o['rho'] > 0 and o['p_holm'] < 0.05 for o in primary),
           'levels_government': test(D, False), 'differences_government_hospital': test(D2, True),
           'warning_hit_rate': {'large_delivery_months': len(hiD), 'preceded_by_high_award_months': hits, 'share_pct': 100 * hits / max(len(hiD), 1),
                                'base_share_all_months_pct': 100 * base / len(M)}, 'forecast_input_approved': False}
    (HERE / 'results.json').write_text(json.dumps(res, indent=2) + '\n', encoding='utf-8')
    for name in ('primary_differences_government', 'levels_government', 'differences_government_hospital'):
        print(name); [print(f"  lag {o['lag_months']}  n {o['n']}  rho {o['rho']:+.3f}  p {o['p_one_sided']:.3f}  holm {o['p_holm']:.3f}") for o in res[name]]
    print('PASS' if res['PASS'] else 'FAIL', '| warning hit rate', res['warning_hit_rate'])


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    main()
