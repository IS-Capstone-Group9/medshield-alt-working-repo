"""Model redirect study (23 Nov 2026): every model family on the activity targets, to find the decision each fits best.

Why: the count-target study found routine delivery receipts far more predictable than pesos (14.0% vs 32.7% with mean_6).
The 23 model families of the multi-scale benchmark (21 Nov), including those that failed on pesos, are re-run unchanged
on the new targets. Each model is then assigned to the target where it does best relative to the reference.

Models and harness: imported unchanged from ../multiscale_benchmark_20261121/run.py (stat_forecast, series_ml, safe,
evaluate, run_scale; same settings, failure handling, win rule and Bonferroni coverage 1 - 0.10/k, blocks of 3 monthly,
1 quarterly). Monthly model list MONTHLY_STAT + SERIES_ML (23); quarterly Q_MODELS (12). Lead 1.
Data: ../count_target_20261123/monthly_counts.csv (approved sales view, decision 030), routine (receipts under
PHP 500,000 in the month), 2020-01..2026-09. Monthly development 2022-01..2023-12, test 2024-01..2026-09 (33); quarterly
development 2022Q1..2023Q4, test 2024Q1..2026Q3 (11).
Targets: R_M routine delivery receipts per month; L_M routine lines per month; P_M routine pesos per month;
R_Q routine delivery receipts per quarter (sum of the quarter's months). References: MEAN6 monthly, MEAN2 quarterly.
Self-check before reporting: P_M must reproduce the benchmark's stored LR test WAPE for all 23 models (to 1e-6 points);
otherwise the run stops. P_M is built exactly as the benchmark built LR (routine net summed from
../forecast_second_chance_20261118/cells.csv in file order). The first execution (rules 091bcda9) used the pesos column of
monthly_counts.csv, which differs by at most 4e-9 PHP from summation order alone; that moved the optimized models (SES,
HOLT_DAMPED, HW_DAMPED, COMBO, RF) by up to 0.28 points, failed the self-check and stopped before scoring any new target.
Redirect table: for each model, test WAPE on each monthly target and its ratio to the reference on that target; the
model's best use = the target with the lowest ratio (ties to the lower WAPE). A model "earns" a target only if it passes
the win rule there; otherwise the reference is used for that target.
Retrospective (the test window was used before); no approval; disease and weather not used.
"""
import csv
import hashlib
import importlib.util
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
spec = importlib.util.spec_from_file_location('ms', O / 'multiscale_benchmark_20261121' / 'run.py')
ms = importlib.util.module_from_spec(spec); spec.loader.exec_module(ms)

M = ms.M; IX = ms.IX
DEV_M = [IX[m] for m in M if '2022-01' <= m <= '2023-12']; TEST_M = [IX[m] for m in M if m >= '2024-01']
QL = ms.QL; DEV_Q = [i for i, q in enumerate(QL) if '2022Q1' <= q <= '2023Q4']; TEST_Q = [i for i, q in enumerate(QL) if q >= '2024Q1']
mlabels = [m + '-01' for m in M] + ['2026-10-01']
qlabels = [f'{l[:4]}-{3 * (int(l[5]) - 1) + 1:02d}-01' for l in QL] + ['2026-10-01']


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    if (HERE / 'results.json').exists():
        sys.exit('results.json exists; one execution only')
    rows = {r['period']: r for r in csv.DictReader(open(O / 'count_target_20261123' / 'monthly_counts.csv', encoding='utf-8'))}
    col = lambda c: np.array([float(rows[m][c]) for m in M])
    R, L = col('routine_receipts'), col('routine_lines')
    acc = {m: 0.0 for m in M}
    for x in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
        if x['large'] == '0' and x['period'] in acc: acc[x['period']] += float(x['net_php'])
    P = np.array([acc[m] for m in M])
    RQ = np.array([sum(R[IX[m]] for m in M if f"{m[:4]}Q{(int(m[5:]) - 1) // 3 + 1}" == q) for q in QL])
    monthly = ms.MONTHLY_STAT + ms.SERIES_ML
    res = {'rules_sha256': RULES_SHA, 'targets': {}}
    res['targets']['P_M'] = ms.run_scale('LR', {'company': P}, None, mlabels, 12, DEV_M, TEST_M, monthly)
    stored = json.loads((O / 'multiscale_benchmark_20261121' / 'results.json').read_text(encoding='utf-8'))['LR']['models']
    diff = max(abs(res['targets']['P_M']['models'][m]['test_wape'] - stored[m]['test_wape']) for m in monthly)
    if diff > 1e-6: sys.exit(f'Self-check failed: pesos differ from the benchmark by {diff}')
    res['self_check_max_diff_points'] = diff
    res['targets']['R_M'] = ms.run_scale('LR', {'company': R}, None, mlabels, 12, DEV_M, TEST_M, monthly)
    res['targets']['L_M'] = ms.run_scale('LR', {'company': L}, None, mlabels, 12, DEV_M, TEST_M, monthly)
    res['targets']['R_Q'] = ms.run_scale('Q', {'company': RQ}, None, qlabels, 4, DEV_Q, TEST_Q, ms.Q_MODELS)
    table = []
    for m in monthly:
        row = {'model': m}
        for t in ('P_M', 'L_M', 'R_M'):
            mo = res['targets'][t]['models']; row[t] = {'test_wape': mo[m]['test_wape'], 'bias': mo[m]['test_bias'],
                                                       'ratio_to_ref': mo[m]['test_wape'] / mo['MEAN6']['test_wape'], 'PASS': mo[m].get('PASS')}
        best = min(('P_M', 'L_M', 'R_M'), key=lambda t: (round(row[t]['ratio_to_ref'], 9), row[t]['test_wape']))
        row['best_use'] = best; row['earns_best_use'] = bool(row[best]['PASS']) if m != 'MEAN6' else None
        table.append(row)
    res['redirect_table'] = table
    res['forecast_approved'] = False
    (HERE / 'results.json').write_text(json.dumps(res, indent=1, default=float), encoding='utf-8')
    print('self-check diff', diff)
