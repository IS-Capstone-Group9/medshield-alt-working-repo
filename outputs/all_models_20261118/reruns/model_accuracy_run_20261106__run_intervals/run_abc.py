import hashlib, json, sys
from collections import defaultdict
from decimal import Decimal
from pathlib import Path
from services.analytics_service import abc_rank_policy as ar
OUT = Path(__file__).parent
raw = Path(sys.argv[1])
body = json.loads(raw.read_text(encoding='utf-8'))
rows = body['rows']
assert len(rows) == 40171
net = sum(Decimal(str(r['revenue'])) for r in rows if r['revenue'] is not None)
assert abs(net - Decimal('638015351.53')) <= Decimal('0.01'), f'control total failed {net}'
annual = defaultdict(lambda: defaultdict(Decimal))
for r in rows:
    annual[int(r['period'][:4])][r['product_key']] += Decimal(str(r['positive_sales'] or 0))
annual = {y: dict(v) for y, v in annual.items()}
agg = {str(y): {k: str(v) for k, v in d.items()} for y, d in annual.items()}
(OUT / 'abc_product_year_aggregates.json').write_text(json.dumps(agg), encoding='utf-8')
POL = ('B0', 'R1', 'R2', 'R3')
res = {'prereg_sha256': hashlib.sha256((OUT / 'PREREGISTRATION_PHASE3_ABC.md').read_bytes()).hexdigest(),
       'net_control': str(net), 'aggregates_sha256': hashlib.sha256((OUT / 'abc_product_year_aggregates.json').read_bytes()).hexdigest(),
       'years': {}, 'pooled_2022_2024': {}, 'bootstrap': {}}
pool = []
for year in (2022, 2023, 2024, 2025):
    actual = ar.abc_labels(annual[year])
    pop = [k for k, v in actual.items() if v in ar.CLASSES]
    preds = {p: ar.predict(p, annual, year, pop) for p in POL}
    a = [actual[k] for k in pop]
    res['years'][str(year)] = {'n': len(pop), 'actual_A': sum(x == 'A' for x in a),
        'policies': {p: {'macro_f1': ar.macro_f1(a, [preds[p][k] for k in pop]), 'accuracy': ar.accuracy(a, [preds[p][k] for k in pop]),
                         'a_recall': ar.a_recall(a, [preds[p][k] for k in pop]),
                         'a_detected': sum(x == 'A' and preds[p][k] == 'A' for x, k in zip(a, pop))} for p in POL}}
    if year <= 2024:
        pool += [(f'{k}', actual[k], {p: preds[p][k] for p in POL}) for k in pop]
a = [r[1] for r in pool]
for p in POL:
    pr = [r[2][p] for r in pool]
    res['pooled_2022_2024'][p] = {'n': len(pool), 'macro_f1': ar.macro_f1(a, pr), 'accuracy': ar.accuracy(a, pr), 'a_recall': ar.a_recall(a, pr)}
for p in POL[1:]:
    lo, hi = ar.cluster_bootstrap_f1_diff(pool, p, 'B0')
    y = res['years']
    gain = res['pooled_2022_2024'][p]['macro_f1'] - res['pooled_2022_2024']['B0']['macro_f1']
    rec_ok = (res['pooled_2022_2024'][p]['a_recall'] >= res['pooled_2022_2024']['B0']['a_recall'] and
              all(y[s]['policies'][p]['a_recall'] >= y[s]['policies']['B0']['a_recall'] for s in ('2022', '2023', '2024')))
    conf = (y['2025']['policies'][p]['macro_f1'] - y['2025']['policies']['B0']['macro_f1'] >= 0 and
            y['2025']['policies'][p]['a_recall'] >= y['2025']['policies']['B0']['a_recall'])
    res['bootstrap'][p] = {'gain': gain, 'ci95': [lo, hi], 'a_recall_ok': rec_ok, 'confirm_2025_ok': conf,
                           'wins': bool(gain >= 0.02 and lo > 0 and rec_ok and conf)}
(OUT / 'abc_results.json').write_text(json.dumps(res, indent=1), encoding='utf-8')
for y, v in res['years'].items():
    print(y, v['n'], 'A', v['actual_A'], {p: (round(m['macro_f1'], 3), round(m['a_recall'], 3)) for p, m in v['policies'].items()})
print('pooled', {p: (round(m['macro_f1'], 3), round(m['accuracy'], 3), round(m['a_recall'], 3)) for p, m in res['pooled_2022_2024'].items()})
print(json.dumps(res['bootstrap']))
