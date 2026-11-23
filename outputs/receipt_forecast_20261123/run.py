"""Receipt forecast and decomposed peso range (23 Nov 2026): pipeline steps 2b and 3b.

Why: the count-target and model-redirect studies found routine delivery receipts the most predictable target (mean_6
14.0% monthly, MEAN2 10.0% quarterly; no model beat them). Peso error comes from value per receipt. This adds a receipt
forecast with a range and tests whether pesos = receipts x a value-per-receipt range gives a better quarterly peso range
than the registered 3 x mean_6 range (coverage 72.7%, WAPE 32.0%, 2024Q1-2026Q3).
Input: ../count_target_20261123/monthly_counts.csv (approved sales view, decision 030), routine (receipts under
PHP 500,000 in the month), 2020-01..2026-09. R = routine receipts, P = routine pesos, V = P / R per month.
A. Receipts next month (2026-10) = mean_6 of R. 80% range = forecast x (1 + 10th / 90th percentile of the ratio errors
   (actual / forecast - 1) of all earlier months from 2021-01 on, at least 8). Backtest 2024-01..2026-09: WAPE, bias,
   coverage, each month's range built only from earlier months.
B. Receipts next quarter (2026Q4) = MEAN2 (mean of the last two full quarters of R). 80% range from ratio errors of all
   earlier quarters from 2021Q1 on (at least 8). Backtest 2024Q1..2026Q3 the same way.
C. Decomposed quarterly peso range: low / mid / high = (B forecast) x (10th / 50th / 90th percentile of monthly V over the
   last 12 months before the quarter). Backtest 2024Q1..2026Q3 (11 quarters): coverage of actual quarterly P, WAPE and
   bias of the mid value, mean width (high - low) / actual.
   Adoption rule: C replaces the registered routine quarterly peso range only if its coverage >= 72.7% AND its mid WAPE
   < 31.9637% AND its mean relative width is not larger than the registered range's over the same quarters (recomputed
   here as 3 x mean_6 with ratio-error ranges from all earlier quarters with a full 6-month history, at least 8).
   Otherwise the registered range stays and C is reported only.
Retrospective (the test window was used before); planning figures, not purchase quantities; forecast_approved false.
"""
import csv
import hashlib
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); MI = {m: i for i, m in enumerate(M)}
qof = lambda m: f"{m[:4]}Q{(int(m[5:]) - 1) // 3 + 1}"
QS = sorted({qof(m) for m in M}); QM = {q: [MI[m] for m in M if qof(m) == q] for q in QS}
ALLQ = QS + ['2026Q4']
qstart = lambda q: QM[q][0] if q in QM else len(M)


def wape(a, p): return float(100 * np.abs(np.array(p) - np.array(a)).sum() / np.abs(np.array(a)).sum())
def bias(a, p): return float(100 * (np.array(p) - np.array(a)).sum() / np.abs(np.array(a)).sum())
def pct(x, q): return float(np.percentile(np.array(x), q))


def monthly_receipts(R):
    fc = {t: float(R[t - 6:t].mean()) for t in range(6, len(M) + 1)}
    first = MI['2021-01']; out = {}
    for t in range(first, len(M) + 1):
        errs = [R[s] / fc[s] - 1 for s in range(first, t)]
        lo = hi = None
        if len(errs) >= 8: lo, hi = fc[t] * (1 + pct(errs, 10)), fc[t] * (1 + pct(errs, 90))
        out[t] = (fc[t], lo, hi)
    return out


def quarter_ranges(qtot, fc, first_q):
    out = {}
    eval_q = [q for q in QS if q >= first_q and q in fc]
    for q in ALLQ:
        if q not in fc: continue
        errs = [qtot[e] / fc[e] - 1 for e in eval_q if e < q]
        lo, hi = (fc[q] * (1 + pct(errs, 10)), fc[q] * (1 + pct(errs, 90))) if len(errs) >= 8 else (None, None)
        out[q] = (fc[q], lo, hi)
    return out


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    if (HERE / 'results.json').exists(): sys.exit('results.json exists; one execution only')
    rows = {r['period']: r for r in csv.DictReader(open(HERE.parent / 'count_target_20261123' / 'monthly_counts.csv', encoding='utf-8'))}
    R = np.array([float(rows[m]['routine_receipts']) for m in M]); P = np.array([float(rows[m]['routine_php']) for m in M]); V = P / R
    res = {'rules_sha256': RULES_SHA}
    # A
    A = monthly_receipts(R); T = [MI[m] for m in months('2024-01', '2026-09')]
    a = R[T]; p = [A[t][0] for t in T]
    res['A_receipts_next_month'] = {'month': '2026-10', 'forecast': A[len(M)][0], 'low': A[len(M)][1], 'high': A[len(M)][2],
        'backtest': {'wape_pct': wape(a, p), 'bias_pct': bias(a, p),
                     'coverage_pct': 100 * float(np.mean([A[t][1] <= R[t] <= A[t][2] for t in T]))}}
    # B
    RQ = {q: float(R[QM[q]].sum()) for q in QS}; PQ = {q: float(P[QM[q]].sum()) for q in QS}
    fcB = {q: (RQ[ALLQ[i - 1]] + RQ[ALLQ[i - 2]]) / 2 for i, q in enumerate(ALLQ) if i >= 2}
    B = quarter_ranges(RQ, fcB, '2021Q1'); TQ = [q for q in QS if q >= '2024Q1']
    a = [RQ[q] for q in TQ]; p = [B[q][0] for q in TQ]
    res['B_receipts_next_quarter'] = {'quarter': '2026Q4', 'forecast': B['2026Q4'][0], 'low': B['2026Q4'][1], 'high': B['2026Q4'][2],
        'backtest': {'wape_pct': wape(a, p), 'bias_pct': bias(a, p),
                     'coverage_pct': 100 * float(np.mean([B[q][1] <= RQ[q] <= B[q][2] for q in TQ]))}}
    # C
    cq = {q: tuple(B[q][0] * pct(V[qstart(q) - 12:qstart(q)], k) for k in (10, 50, 90)) for q in TQ + ['2026Q4']}
    a = [PQ[q] for q in TQ]; mid = [cq[q][1] for q in TQ]
    cov_c = 100 * float(np.mean([cq[q][0] <= PQ[q] <= cq[q][2] for q in TQ]))
    w_c = float(np.mean([(cq[q][2] - cq[q][0]) / PQ[q] for q in TQ]))
    fcR = {q: 3 * float(P[qstart(q) - 6:qstart(q)].mean()) for q in ALLQ if qstart(q) >= 6}
    REG = quarter_ranges(PQ, fcR, QS[0])
    reg_w = float(np.mean([(REG[q][2] - REG[q][1]) / PQ[q] for q in TQ]))
    reg_cov = 100 * float(np.mean([REG[q][1] <= PQ[q] <= REG[q][2] for q in TQ]))
    reg_wape = wape(a, [REG[q][0] for q in TQ])
    adopt = cov_c >= 72.7 and wape(a, mid) < 31.9637 and w_c <= reg_w
    res['C_decomposed_peso_range'] = {'quarter': '2026Q4', 'low': cq['2026Q4'][0], 'mid': cq['2026Q4'][1], 'high': cq['2026Q4'][2],
        'value_per_receipt_p10_p50_p90_last12': [pct(V[len(M) - 12:], k) for k in (10, 50, 90)],
        'backtest': {'coverage_pct': cov_c, 'mid_wape_pct': wape(a, mid), 'mid_bias_pct': bias(a, mid), 'mean_rel_width': w_c},
        'registered_recomputed': {'coverage_pct': reg_cov, 'wape_pct': reg_wape, 'mean_rel_width': reg_w, 'q4_2026': REG['2026Q4']},
        'ADOPTED': bool(adopt)}
    res['quarters'] = [{'quarter': q, 'receipts': RQ[q], 'receipts_fc': B[q][0], 'pesos': PQ[q], 'C': cq[q],
                        'registered': REG[q]} for q in TQ]
    res['forecast_approved'] = False
    (HERE / 'results.json').write_text(json.dumps(res, indent=1, default=float), encoding='utf-8')
    print(json.dumps({k: v for k, v in res.items() if k != 'quarters'}, indent=1, default=float))
