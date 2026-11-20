"""Separate Decimal reconstruction; does not import the experiment implementation."""
from decimal import Decimal, getcontext, ROUND_CEILING
from pathlib import Path
import hashlib
import json

getcontext().prec = 40
OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
D = lambda x: Decimal(str(x))
checks = 0


def equal(actual, expected, tolerance='0.0000000001'):
    global checks
    if isinstance(expected, (int, float, Decimal)) and not isinstance(expected, bool):
        assert abs(D(actual) - D(expected)) <= D(tolerance), (actual, str(expected))
    else:
        assert actual == expected, (actual, expected)
    checks += 1


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def stats(rows, method):
    if not rows:
        return None
    n = len(rows)
    widths = [r[method][1] - r[method][0] for r in rows]
    hits = sum(r[method][0] <= r['actual'] <= r[method][1] for r in rows)
    return {'cases': n, 'hits': hits, 'coverage': D(hits) / n,
            'mean_width_php': sum(widths) / n,
            'mean_relative_width': sum(w / r['prediction'] for w, r in zip(widths, rows)) / n}


def compare_stats(actual, expected):
    if expected is None:
        equal(actual, None)
    else:
        for k, v in expected.items():
            equal(actual[k], v, '0.000001' if k == 'mean_width_php' else '0.0000000001')


def main():
    manifest = json.loads((OUT / 'registration.json').read_text())
    equal(sha(OUT / 'registration.json'), (OUT / 'registration.sha256').read_text().strip())
    for name, value in manifest['files'].items():
        equal(sha(ROOT / name), value)
    completion = json.loads((OUT / 'completion.json').read_text())
    for n in ('results', 'cases'):
        equal(sha(OUT / (n + '.json')), completion[n + '_sha256'])
    result = json.loads((OUT / 'results.json').read_text())
    saved = json.loads((OUT / 'cases.json').read_text())
    source = json.loads((ROOT / 'outputs/local_data_model_validation_20261105/source-area.json').read_text())
    refs = json.loads((ROOT / 'outputs/model_accuracy_run_20261106/results.json').read_text())['series']
    controls = json.loads((ROOT / 'outputs/model_accuracy_run_20261106/intervals.json').read_text())['cells']
    areas, seen = {}, set()
    for r in source['area_months']:
        key = (r['area'], r['period'])
        assert key not in seen
        seen.add(key)
        if r['net_eligible_records'] > 0:
            areas.setdefault(key[0], {})[key[1]] = D(r['net_sales_php'])
    company = {}
    for records in areas.values():
        for p, value in records.items():
            company[p] = company.get(p, D(0)) + value
    raw = {'company': company, **{k: areas[k] for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}}
    common = set.intersection(*(set(areas[k]) for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')))
    raw['three_area_sum'] = {p: sum(areas[k][p] for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')) for p in common}
    aggregate = {}
    for name, observations in raw.items():
        year, month = 2026, 9
        history = []
        while f'{year:04}-{month:02}' in observations:
            p = f'{year:04}-{month:02}'
            history.insert(0, (p, observations[p]))
            month -= 1
            if month == 0:
                year, month = year - 1, 12
        assert len(history) >= 60
        equal(result['history_months'][name], len(history))
        for lead in (1, 3, 6):
            key = f'{name}_L{lead}'
            reference = refs[name]['leads'][str(lead)]['reference']
            window = {'mean_3': 3, 'mean_6': 6}[reference]
            points, scored, full = [], [], []
            for o in range(23, len(history) - lead):
                p = sum(v for _, v in history[o-window+1:o+1]) / window
                c = dict(origin=history[o][0], target=history[o+lead][0], actual=history[o+lead][1], prediction=p)
                known = [r for r in points if r['target'] <= c['origin'] and r['prediction'] > 0]
                c['scale'] = max(D(1), (sum((r['actual']-r['prediction'])**2 for r in known[-6:]) / 6).sqrt()) if len(known) >= 6 else None
                if p > 0 and len(known) >= 12:
                    errors = sorted(abs(r['actual']/r['prediction']-1) for r in known[-24:])
                    rank = min(len(errors), int((D(len(errors)+1)*D('.8')).to_integral_value(rounding=ROUND_CEILING)))
                    q = errors[rank-1]
                    c['comparator'] = [max(D(0), p*(1-q)), p*(1+q)]
                    full.append(c)
                    eligible = [r for r in known if r['scale'] is not None][-24:]
                    if c['scale'] is not None and len(eligible) >= 12:
                        errors = sorted(abs(r['actual']-r['prediction'])/r['scale'] for r in eligible)
                        rank = min(len(errors), int((D(len(errors)+1)*D('.8')).to_integral_value(rounding=ROUND_CEILING)))
                        q = errors[rank-1]
                        c.update(quantile=q, calibration_n=len(eligible), comparator_n=min(24,len(known)),
                                 candidate=[max(D(0),p-q*c['scale']),p+q*c['scale']])
                        scored.append(c)
                points.append(c)
            equal(len(saved[key]), len(scored))
            for actual, expected in zip(saved[key], scored):
                for k in ('origin','target','actual','prediction','scale','quantile','calibration_n','comparator_n'):
                    equal(actual[k], expected[k], '0.000001' if k in ('actual','prediction','scale') else '0.0000000001')
                for m in ('candidate','comparator'):
                    for a,b in zip(actual[m],expected[m]):
                        equal(a,b,'0.000001')
            cell = result['cells'][key]
            equal(cell['reference'],reference)
            equal(cell['point_cases'],len(points))
            equal(cell['warmup_or_ineligible_cases'],len(points)-len(scored))
            compare_stats(cell['comparator_full'],stats(full,'comparator'))
            old = controls[key]['C_conformal_last24']
            for k in ('cases','coverage','mean_relative_width'):
                equal(cell['comparator_full'][k],old[k])
            aggregate[key] = {}
            for m in ('candidate','comparator'):
                for suffix, rows in (('',scored),('_pre2026',[r for r in scored if r['target'] < '2026-01'])):
                    metric = stats(rows,m)
                    compare_stats(cell[m+suffix],metric)
                    aggregate[key][m+suffix] = metric
    for method, actual in result['summary'].items():
        vals = [c[method] for c in aggregate.values()]
        if any(v is None for v in vals):
            equal(actual['meets_rule'],False)
            continue
        cov = sum(v['coverage'] for v in vals)/15
        within = sum(D('.7') <= v['coverage'] <= D('.9') for v in vals)
        equal(actual['mean_coverage'],cov)
        equal(actual['cells_70_90'],within)
        equal(actual['meets_rule'],D('.75') <= cov <= D('.85') and within >= 12)
        for metric in ('mean_width_php','mean_relative_width'):
            equal(actual[metric],sum(v[metric] for v in vals)/15,'0.000001' if metric.endswith('php') else '0.0000000001')
    with (OUT/'verification.json').open('x',encoding='utf-8') as f:
        json.dump({'status':'PASS','checks':checks,'review':'separate Decimal implementation, same-agent self-review'},f,indent=2)
    print(f'PASS {checks} separate Decimal reconstruction checks')


if __name__ == '__main__':
    main()
