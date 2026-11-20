"""Extended test: do Quezon government medicine awards precede MedShield's large government deliveries? Rules fixed before
the first run (21 November 2026). Same rules as run.py (SHA in PREREGISTRATION.md), wider window.

Why: the first test (2024-02..2025-08, 18 paired differences) failed with low power. Adrian then downloaded 2023 and 2026,
which were never compared with MedShield sales. The 2026 export leaves award fields empty (4,417 of 4,431 Quezon rows have
no award date, including rows marked Awarded), so award timing is usable for 2023-2025 only.
Months: 2023-02..2025-08 (31). 2023-01 is excluded as the first month of coverage (same logic as before); 2025-09 onward
is excluded (posting lag; empty 2026 award dates). Disclosure: 2024-02..2025-08 was already tested; 12 months are new.
A_m, D_m, D2_m, lags 0-3, first differences, one-sided permutation p (10,000 shuffles, seed 20261117), Holm across lags,
PASS rule: exactly as in run.py (extract rebuilt from 15 quarterly files with the same filters).
Reported only: (a) the 12 new months alone are too few to test and are not tested separately; (b) BID SIGNAL: the same
primary test with A_m = total approved budget of distinct bid notices (key: bid reference if not 0, else award reference
if not 0 or blank, else procuring entity code + notice title + published date) in the same categories by bid published date, months 2023-02..2026-06 (the latest month whose three-month
lead stays within MedShield sales through 2026-09); (c) levels and D2 versions.
A pass makes awards or bids a candidate readiness signal, not a forecast input, until confirmed on new months.
"""
import csv
import hashlib
import importlib.util
import json
import sys
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
spec = importlib.util.spec_from_file_location('base', HERE / 'run.py'); base = importlib.util.module_from_spec(spec); spec.loader.exec_module(base)
CORE = base.CORE


def series_tests(M, A, dser, diff):
    out = []
    for k in range(4):
        if diff:
            xs = [A[M[i]] - A[M[i - 1]] for i in range(1, len(M))]
            ys = [dser[base.months(M[i], '2030-12')[k]] - dser[base.months(M[i - 1], '2030-12')[k]] for i in range(1, len(M))]
        else:
            xs = [A[m] for m in M]; ys = [dser[base.months(m, '2030-12')[k]] for m in M]
        rho, p = base.perm_p(xs, ys); out.append({'lag_months': k, 'n': len(xs), 'rho': rho, 'p_one_sided': p})
    for o, a in zip(out, base.holm([o['p_one_sided'] for o in out])): o['p_holm'] = a
    return out


def main():
    rows = list(csv.DictReader(open(HERE / 'quezon_medical_awards.csv', encoding='utf-8')))
    amt, bids = {}, {}
    for r in rows:
        if r['business_category'] not in CORE: continue
        if r['award_date']:
            a = float(r['contract_amount_php'] or 0); key = r['award_reference']
            if key not in amt or a > amt[key][1]: amt[key] = (r['award_date'][:7], a)
        if r['bid_published_date']:
            key = r['bid_reference'] if r['bid_reference'] not in ('', '0') else r['award_reference'] if r['award_reference'] not in ('', '0') else (r['pe_code'], r['notice_title'], r['bid_published_date'])
            b = float(r['approved_budget_php'] or 0)
            if key not in bids or b > bids[key][1]: bids[key] = (r['bid_published_date'][:7], b)
    A, B = defaultdict(float), defaultdict(float)
    for m, a in amt.values(): A[m] += a
    for m, b in bids.values(): B[m] += b
    D, D2 = defaultdict(float), defaultdict(float)
    for r in csv.DictReader(open(HERE / 'medshield_monthly_by_buyer.csv', encoding='utf-8')):
        v = float(r['large_php'])
        if r['buyer'] == 'government': D[r['period']] += v
        if r['buyer'] in ('government', 'hospital'): D2[r['period']] += v
    M = base.months('2023-02', '2025-08'); MB = base.months('2023-02', '2026-06')
    primary = series_tests(M, A, D, True)
    res = {'rules_sha256': RULES_SHA, 'months': [M[0], M[-1]], 'awards_used': len(amt), 'bid_notices_used': len(bids),
           'months_with_large_government_delivery': sum(D[m] > 0 for m in M), 'primary_differences_government': primary,
           'PASS': any(o['rho'] > 0 and o['p_holm'] < 0.05 for o in primary),
           'levels_government': series_tests(M, A, D, False), 'differences_government_hospital': series_tests(M, A, D2, True),
           'bid_signal_differences_government': series_tests(MB, B, D, True),
           'monthly': {m: {'awards_php': A[m], 'bids_php': B[m], 'medshield_large_government_php': D[m]} for m in MB}, 'forecast_input_approved': False}
    (HERE / 'results_extended.json').write_text(json.dumps(res, indent=2) + '\n', encoding='utf-8')
    print('months', M[0], M[-1], '| awards', len(amt), '| bid notices', len(bids), '| months with large government delivery', res['months_with_large_government_delivery'], 'of', len(M))
    for name in ('primary_differences_government', 'levels_government', 'differences_government_hospital', 'bid_signal_differences_government'):
        print(name); [print(f"  lag {o['lag_months']}  n {o['n']}  rho {o['rho']:+.3f}  p {o['p_one_sided']:.3f}  holm {o['p_holm']:.3f}") for o in res[name]]
    print('PASS' if res['PASS'] else 'FAIL')


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    main()
