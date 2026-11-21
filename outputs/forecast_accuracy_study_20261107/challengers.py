"""Frozen challengers (registered before fitting). Origin-only history; inner tuning uses only cases whose target <= origin."""
import hashlib, json, sys
from pathlib import Path
import numpy as np
from services.analytics_service import rolling_accuracy as ra
OUT = Path(__file__).parent; ROOT = OUT.parents[1]
GRID = (0.0, 0.25, 0.5, 0.75, 1.0)  # tuning budget: 5 configurations per challenger

def seasonal_index(hist, target_moy, labels):
    """Mean ratio of value to its trailing-12 mean, same month-of-year, using only history."""
    r = []
    for i in range(12, len(hist)):
        base = np.mean(hist[i-12:i])
        if int(labels[i][5:]) == target_moy and base > 0:
            r.append(hist[i] / base)
    return float(np.mean(r)) if len(r) >= 2 else 1.0

def c1_raw(hist, labels, target_label, w):   # H1: seasonal under-forecast (Jun-Sep cluster)
    return float(np.mean(hist[-6:])) * (1 + w * (seasonal_index(hist, int(target_label[5:]), labels) - 1))

def c2_raw(hist, labels, target_label, w):   # H2: level lag after 2025 regime shift
    m6, m12, m3 = np.mean(hist[-6:]), np.mean(hist[-12:]), np.mean(hist[-3:])
    return float(m6 * (1 + w * (m3 / m12 - 1))) if m12 > 0 else float(m6)

def run(series, fn):
    labels = [m for m, _ in series]; vals = [v for _, v in series]
    cases = ra.measurement_cases(series, 1)
    out = []
    for c in cases:
        o = labels.index(c['origin'])
        # inner rolling: prior origins whose target <= current origin, min 24 history, >= 12 inner cases else w=0.5
        inner = [(j, vals[j+1]) for j in range(23, o)]
        if len(inner) >= 12:
            def err(w): return sum(abs(fn(vals[:j+1], labels[:j+1], labels[j+1], w) - a) for j, a in inner)
            w = min(GRID, key=err)
        else:
            w = 0.5
        out.append(dict(target=c['target'], origin=c['origin'], actual=c['actual'], reference=c['pred']['mean_6'],
                        forecast=fn(vals[:o+1], labels[:o+1], c['target'], w), w=w))
    return out

if __name__ == '__main__':
    reg = OUT/'registration.json'
    if hashlib.sha256(reg.read_bytes()).hexdigest() != (OUT/'registration.sha256').read_text().strip():
        sys.exit('registration changed after freeze')
    for rel, h in json.loads(reg.read_text())['files'].items():
        if hashlib.sha256((ROOT/rel).read_bytes()).hexdigest() != h: sys.exit('frozen file changed: ' + rel)
    if (OUT/'results.json').exists(): sys.exit('registered attempt exists; no rerun/retune')
    series = [tuple(x) for x in json.loads((ROOT/'outputs/improvement_step4_20261106/inputs.json').read_text(encoding='utf-8'))['series']['company']]
    res, pairs = {}, []
    for name, fn in (('C1_seasonal_index_mean6', c1_raw), ('C2_damped_level_mean6', c2_raw)):
        rows = run(series, fn)
        a = [r['actual'] for r in rows]; f = [r['forecast'] for r in rows]; ref = [r['reference'] for r in rows]
        wc, wr = ra.wape(a, f), ra.wape(a, ref)
        lo, hi = ra.block_bootstrap_diff(a, f, ref)
        sel = lambda p: [r for r in rows if p(r)]
        def sub(rs): 
            aa=[r['actual'] for r in rs]; return dict(n=len(rs), cand_wape=ra.wape(aa,[r['forecast'] for r in rs]), ref_wape=ra.wape(aa,[r['reference'] for r in rs]))
        res[name] = dict(evidence_class='retrospective_development_previously_inspected_cases', n=len(rows),
            candidate=dict(wape=wc, mae=float(np.mean(np.abs(np.subtract(f, a)))), norm_bias=ra.norm_bias(a, f)),
            reference=dict(name='mean_6', wape=wr, mae=float(np.mean(np.abs(np.subtract(ref, a)))), norm_bias=ra.norm_bias(a, ref)),
            relative_wape_reduction_percent=100*(wr-wc)/wr, diff_wape_ci95=[lo, hi],
            development_rule_pass=bool(100*(wr-wc)/wr >= 15 and abs(ra.norm_bias(a, f)) <= .05 and hi < 0),
            surge_jun_sep=sub(sel(lambda r: int(r['target'][5:]) in (6,7,8,9))),
            high_value_top_quartile=sub(sorted(rows, key=lambda r: -r['actual'])[:len(rows)//4]),
            targets_2025_2026=sub(sel(lambda r: r['target'] >= '2025-01')), chosen_w=sorted({r['w'] for r in rows}))
        pairs += [dict(model=name, **r) for r in rows]
    (OUT/'results.json').write_text(json.dumps(res, indent=1), encoding='utf-8')
    import csv
    with open(OUT/'paired_predictions.csv', 'w', newline='') as h:
        wtr = csv.DictWriter(h, fieldnames=list(pairs[0])); wtr.writeheader(); wtr.writerows(pairs)
    print(json.dumps(res, indent=1))
