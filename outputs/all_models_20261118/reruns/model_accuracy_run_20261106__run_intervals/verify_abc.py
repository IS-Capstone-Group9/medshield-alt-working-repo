"""Independent float re-implementation (no module import) of labels, B0 and R3 and their macro-F1 / A recall."""
import json
from pathlib import Path
OUT = Path(__file__).parent
agg = {int(y): {k: float(v) for k, v in d.items()} for y, d in json.loads((OUT / 'abc_product_year_aggregates.json').read_text()).items()}
res = json.loads((OUT / 'abc_results.json').read_text())
def lab(d):
    items = sorted(((k, v) for k, v in d.items() if v > 0), key=lambda kv: (-kv[1], kv[0]))
    tot = sum(v for _, v in items); before = 0.0; out = {}
    for k, v in items:
        out[k] = 'A' if before < 0.8 * tot - 1e-9 else 'B' if before < 0.95 * tot - 1e-9 else 'C'
        before += v
    return out
def f1(a, p):
    s = 0
    for c in 'ABC':
        tp = sum(x == c == y for x, y in zip(a, p)); fp = sum(x != c and y == c for x, y in zip(a, p)); fn = sum(x == c and y != c for x, y in zip(a, p))
        s += 0 if tp == 0 else 2 * tp / (2 * tp + fp + fn)
    return s / 3
bad = 0; n = 0
for y in (2022, 2023, 2024, 2025):
    act = lab(agg[y]); pop = sorted(act); a = [act[k] for k in pop]
    prior = lab(agg[y - 1]); b0 = [prior.get(k, 'C') for k in pop]
    sc = {k: .5 * agg.get(y - 1, {}).get(k, 0) + .25 * agg.get(y - 2, {}).get(k, 0) + .125 * agg.get(y - 3, {}).get(k, 0) for k in set().union(*[agg.get(y - i, {}) for i in (1, 2, 3)])}
    pl = lab(sc); r3 = [pl.get(k, 'C') for k in pop]
    for name, p in (('B0', b0), ('R3', r3)):
        m = res['years'][str(y)]['policies'][name]
        rec = sum(x == 'A' == z for x, z in zip(a, p)) / sum(x == 'A' for x in a)
        n += 2
        if abs(f1(a, p) - m['macro_f1']) > 1e-9 or abs(rec - m['a_recall']) > 1e-9: bad += 1; print('MISMATCH', y, name)
print('checks', n, 'mismatches', bad)
json.dump({'checks': n, 'mismatches': bad}, open(OUT / 'verification_abc.json', 'w'))
