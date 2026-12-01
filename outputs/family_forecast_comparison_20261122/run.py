"""Reconcile direct and component forecasts to identical medicine-family actuals."""

from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
import csv
from decimal import Decimal
import importlib.util
import json
import math
from pathlib import Path
import sys
import warnings

import numpy as np

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / 'forecast_second_chance_20261118/cells.csv'
CROSSWALK = HERE.parent / 'whole_catalog_alias_review_20261122/product-crosswalk.csv'
spec = importlib.util.spec_from_file_location('prior', HERE.parent / 'pharma_retest_20261121/run.py')
prior = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prior)
B = prior.benchmark
TARGETS = B.TEST_M
SINGLE = B.MONTHLY_STAT + B.SERIES_ML + prior.EXTRA
METHODS = SINGLE + B.POOLED_ML


def load_inputs():
    pilot = prior.pilot
    manifest = json.loads((SOURCE.parent / 'input_manifest.json').read_text(encoding='utf-8'))
    assert pilot.sha256(SOURCE) == manifest['cells_sha256'] and pilot.sha256(pilot.CATALOG) == pilot.CATALOG_SHA
    catalog_rows = pilot.read_csv(pilot.CATALOG)
    catalog = {x['product_label'].strip().upper(): x for x in catalog_rows}
    crosswalk = pilot.read_csv(CROSSWALK)
    aliases = {x['original_label']: x['analysis_key'] for x in crosswalk}
    assert len(catalog_rows) == len(catalog) and len(aliases) == len(crosswalk)
    joined = defaultdict(lambda: defaultdict(Decimal))
    months, total = set(), Decimal(0)
    rows = pilot.read_csv(SOURCE)
    assert len(rows) == manifest['rows']
    for row in rows:
        label = row['normalized_product'].strip().upper()
        item = catalog[label]
        period, flag, value = row['period'], row['large'], Decimal(row['net_php'])
        total += value
        months.add(period)
        generic = item['generic_inn'].strip().casefold()
        if generic and item['reporting_category'] == 'medicine' and period in B.IX:
            joined[generic, aliases[label]][period, flag] += value
    assert set(B.M) <= months and total == Decimal(str(manifest['total_net_php']))

    ranked = defaultdict(list)
    for (family, component), sales in joined.items():
        dev = sum(v for (month, flag), v in sales.items() if month < '2024-01' and flag == '0')
        ranked[family].append((component, dev))
    eligible = [f for f, c in ranked.items() if sum(v > 0 for _, v in c) >= 2]
    eligible.sort(key=lambda f: (-sum(v for _, v in ranked[f]), f))
    selected = list(dict.fromkeys(eligible[:4] + ['rabies vaccine']))
    assert len(ranked['rabies vaccine']) >= 2
    frames, mapping, strict, source_exact = {}, {}, {}, {}
    for family in selected:
        order = sorted(ranked[family], key=lambda c: (-c[1], c[0]))
        first, second = [component for component, _ in order[:2]]
        parts = [[first], [second], [component for component, _ in order[2:]]]
        parts = [group for group in parts if group]
        mapping[family] = parts
        component_ids = []
        flags = []
        for j, group in enumerate(parts):
            component_id = f'{family} [{j + 1}]'
            combined = defaultdict(Decimal)
            for member in group:
                for month_flag, value in joined[family, member].items():
                    combined[month_flag] += value
            frames[component_id] = tuple(np.asarray([float(combined[m, flag]) for m in B.M]) for flag in ('0', '1'))
            component_ids.append(component_id)
            observed = {B.IX[m] for member in group for m, flag in joined[family, member] if flag == '0'}
            flags.append(observed)
        frames[family] = tuple(np.sum([frames[c][i] for c in component_ids], axis=0) for i in range(2))
        source_exact[family] = {m: str(sum(joined[family, c].get((m, '0'), Decimal(0)) for c, _ in order)) for m in B.M}
        assert all(abs(float(v) - frames[family][0][B.IX[m]]) < 1e-8 for m, v in source_exact[family].items())
        strict[family] = [t for t in TARGETS if all(set(range(t - 6, t)) <= group for group in flags)]
    return manifest, frames, mapping, strict, source_exact


def fit_series(job):
    name, actual = job
    prices = prior.prep.load_index()
    forecasts = {method: {} for method in SINGLE}
    failures, warning_counts = defaultdict(dict), defaultdict(int)
    for t in TARGETS:
        points = {}
        for method in SINGLE:
            with warnings.catch_warnings(record=True) as seen:
                warnings.simplefilter('always')
                try:
                    point = float(prior.predict(method, actual, t, prices, points))
                    if not math.isfinite(point) or abs(point) > 10 * max(np.max(np.abs(actual[:t])), 1):
                        raise ValueError('nonfinite or exceeds benchmark plausibility guard')
                except Exception as exc:
                    point = None
                    failures[method][B.M[t]] = f'{type(exc).__name__}: {exc}'
                warning_counts[method] += bool(seen)
            points[method] = point
            forecasts[method][t] = point
    print(f'Completed {name}', flush=True)
    return name, forecasts, dict(failures), dict(warning_counts)


def fit_pool(frames, names, predictions, failures):
    for model in B.POOLED_ML:
        for name in names:
            predictions[name][model] = {t: None for t in TARGETS}
        for cut in B.CUTOFFS:
            next_cut = next((x for x in B.CUTOFFS if x > cut), len(B.M) - 1)
            targets = [t for t in TARGETS if cut < t <= next_cut]
            if not targets:
                continue
            x, y = [], []
            for name in names:
                raw, large = frames[name]
                series = np.maximum(raw, 0)
                for origin in range(B.IX['2020-12'], cut):
                    features, scale = B.features(series, large, origin)
                    if features is not None:
                        x.append(features)
                        y.append(series[origin + 1] / scale)
            try:
                estimator = B.ml_model(model).fit(np.asarray(x), np.asarray(y))
            except Exception as exc:
                for name in names:
                    failures[name].setdefault(model, {}).update({B.M[t]: f'{type(exc).__name__}: {exc}' for t in targets})
                continue
            for name in names:
                raw, large = frames[name]
                for t in targets:
                    features, scale = B.features(np.maximum(raw, 0), large, t - 1)
                    if features is None:
                        failures[name].setdefault(model, {})[B.M[t]] = 'No positive training scale in preceding 12 calendar months'
                        continue
                    point = float(scale * max(0., estimator.predict(np.asarray([features]))[0]))
                    if math.isfinite(point):
                        predictions[name][model][t] = point


def agg_errors(rows, field):
    errors = [r[field] - r['actual_php'] for r in rows]
    denom = sum(abs(r['actual_php']) for r in rows)
    return dict(wape=100 * sum(map(abs, errors)) / denom if denom else None,
                bias=100 * sum(errors) / denom if denom else None,
                mae=sum(map(abs, errors)) / len(errors) if errors else None)


def summarize(rows):
    paired = [r for r in rows if r['direct_php'] is not None and r['rollup_php'] is not None]
    result = dict(expected=len(rows), paired=len(paired), strict_paired=sum(r['strict_history'] for r in paired),
                  direct_available=sum(r['direct_php'] is not None for r in rows),
                  rollup_available=sum(r['rollup_php'] is not None for r in rows),
                  direct=agg_errors(paired, 'direct_php'), rollup=agg_errors(paired, 'rollup_php'),
                  mean6=agg_errors(paired, 'mean6_php'),
                  recent_2026={field: agg_errors([r for r in paired if r['month'] >= '2026-01'], field)
                               for field in ('direct_php', 'rollup_php', 'mean6_php')})
    if len(paired) == len(rows):
        diffs = defaultdict(float)
        for row in paired:
            diffs[row['month']] += abs(row['direct_php'] - row['actual_php']) - abs(row['rollup_php'] - row['actual_php'])
        sequence = [diffs[B.M[t]] for t in TARGETS]
        lo, hi = B.block_bootstrap(sequence, len(METHODS), 3)
        halves = (sum(sequence[:16]), sum(sequence[16:]))
        result.update(interval_direct_minus_rollup_php=[lo, hi], paired_error_halves=halves,
                      stable_grain=('direct' if hi < 0 and max(halves) < 0 and abs(result['direct']['bias']) <= 5 else
                                    'rollup' if lo > 0 and min(halves) > 0 and abs(result['rollup']['bias']) <= 5 else None))
    return result


def run():
    manifest, frames, layout, strict, exact = load_inputs()
    print(f'{len(layout)} families; {len(frames) - len(layout)} component series; {len(METHODS)} settings', flush=True)
    with ProcessPoolExecutor(max_workers=5) as pool:
        fits = list(pool.map(fit_series, [(name, series[0]) for name, series in frames.items()]))
    forecasts = {name: pts for name, pts, _, _ in fits}
    failures = {name: errors for name, _, errors, _ in fits}
    notices = {name: count for name, _, _, count in fits}
    top = list(layout)
    fit_pool(frames, top, forecasts, failures)
    fit_pool(frames, [name for name in frames if name not in layout], forecasts, failures)
    cases = []
    summary = {}
    for model in METHODS:
        records = []
        for family, groups in layout.items():
            for t in TARGETS:
                components = [forecasts[f'{family} [{i + 1}]'][model][t] for i in range(len(groups))]
                direct = forecasts[family][model][t]
                rollup = sum(components) if None not in components else None
                if model.startswith('MEAN') and model[4:].isdigit():
                    assert abs(direct - rollup) < 1e-7
                records.append(dict(model=model, family=family, month=B.M[t], actual_php=float(exact[family][B.M[t]]),
                                    direct_php=direct, rollup_php=rollup, mean6_php=forecasts[family]['MEAN6'][t],
                                    strict_history=t in strict[family]))
        summary[model] = summarize(records)
        cases.extend(records)
    with (HERE / 'forecast-cases.csv').open('w', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(cases[0]))
        writer.writeheader()
        writer.writerows(cases)
    result = dict(source=manifest, crosswalk_sha256=prior.pilot.sha256(CROSSWALK), protocol_sha256=prior.pilot.sha256(HERE / 'PROTOCOL.md'),
                  families=layout, family_actual_peso=exact, fitting_failures=failures, warnings_by_series=notices,
                  strict_history_cases=sum(len(v) for v in strict.values()), models=summary, forecast_approved=False)
    (HERE / 'results.json').write_text(json.dumps(result, indent=2, allow_nan=False) + '\n', encoding='utf-8')
    print(len(cases), 'cases written', flush=True)


if __name__ == '__main__':
    run()
