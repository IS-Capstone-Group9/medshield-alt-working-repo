"""Rerun archived neural and foundation point forecasts at both comparison grains."""

import csv
import importlib.util
import json
import math
import os

import numpy as np

import run as main

METHODS = ('GBM_L1', 'NBEATS', 'DEEPAR', 'CHRONOS', 'TIMESFM', 'MEDIAN_ENSEMBLE')


def train_archived(frames, names, points, status):
    url = main.HERE.parent / 'forecast_untested_models_20261120/run.py'
    spec = importlib.util.spec_from_file_location('deep_bench', url)
    archive = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(archive)
    archive.ALL, archive.IDX = main.B.M, main.B.IX
    data = np.asarray([frames[name][0] for name in names])
    months = np.ones(len(main.B.M), dtype=bool)
    for key, archive_key in [('GBM_L1', 'GBM'), ('NBEATS', 'NBEATS'), ('DEEPAR', 'DEEPAR')]:
        for year in (2024, 2025, 2026):
            try:
                fitted = archive.fit_predict_year(data, months, year, archive_key)
                for t in main.TARGETS:
                    if t in fitted:
                        for i, name in enumerate(names):
                            points[key][name][t] = float(fitted[t][2][i])
            except Exception as exc:
                status.setdefault(key, []).append(f'{year}: {type(exc).__name__}: {str(exc)[:180]}')
        print(f'{key}: {len(names)} series attempted', flush=True)


def foundation(frames, points, status):
    import torch
    torch.set_num_threads(3)
    jobs = [(name, t, frames[name][0][:t]) for t in main.TARGETS for name in frames]
    try:
        from chronos import BaseChronosPipeline
        engine = BaseChronosPipeline.from_pretrained('amazon/chronos-bolt-small', device_map='cpu', torch_dtype=torch.float32)
        for i in range(0, len(jobs), 32):
            batch = jobs[i:i + 32]
            quantiles, _ = engine.predict_quantiles([torch.tensor(h, dtype=torch.float32) for _, _, h in batch],
                                                   prediction_length=1, quantile_levels=[.1, .5, .9])
            for j, (name, t, _) in enumerate(batch):
                points['CHRONOS'][name][t] = float(quantiles[j, 0, 1])
        print('CHRONOS completed', flush=True)
    except Exception as exc:
        status['CHRONOS'] = [f'{type(exc).__name__}: {str(exc)[:200]}']
    try:
        import timesfm
        engine = timesfm.TimesFM_2p5_200M_torch.from_pretrained('google/timesfm-2.5-200m-pytorch')
        engine.compile(timesfm.ForecastConfig(max_context=512, max_horizon=128, normalize_inputs=True,
                       use_continuous_quantile_head=True, fix_quantile_crossing=True))
        for i in range(0, len(jobs), 32):
            batch = jobs[i:i + 32]
            forecast, _ = engine.forecast(horizon=1, inputs=[h for _, _, h in batch])
            for j, (name, t, _) in enumerate(batch):
                points['TIMESFM'][name][t] = float(np.asarray(forecast[j]).flat[0])
        print('TIMESFM completed', flush=True)
    except Exception as exc:
        status['TIMESFM'] = [f'{type(exc).__name__}: {str(exc)[:200]}']


def run():
    os.environ.setdefault('HF_HUB_OFFLINE', '1')
    source, frames, groups, strict, exact = main.load_inputs()
    points = {m: {s: {} for s in frames} for m in METHODS}
    status = {}
    train_archived(frames, list(groups), points, status)
    train_archived(frames, [name for name in frames if name not in groups], points, status)
    foundation(frames, points, status)
    for name in frames:
        for t in main.TARGETS:
            mean6 = float(np.mean(frames[name][0][t-6:t]))
            components = [points[k][name].get(t) for k in ('GBM_L1', 'NBEATS', 'DEEPAR', 'CHRONOS')]
            if all(p is not None and math.isfinite(p) for p in components):
                points['MEDIAN_ENSEMBLE'][name][t] = float(np.median([mean6, *components]))
    rows, result = [], {}
    for method in METHODS:
        cases = []
        for family, members in groups.items():
            for t in main.TARGETS:
                parts = [points[method][f'{family} [{i+1}]'].get(t) for i in range(len(members))]
                entries = [points[method][family].get(t), *parts]
                entries = [x if x is not None and math.isfinite(x) else None for x in entries]
                cases.append(dict(model=method, family=family, month=main.B.M[t], actual_php=float(exact[family][main.B.M[t]]),
                    direct_php=entries[0], rollup_php=sum(entries[1:]) if None not in entries[1:] else None,
                    mean6_php=float(np.mean(frames[family][0][t-6:t])), strict_history=t in strict[family]))
        result[method] = main.summarize(cases)
        rows.extend(cases)
    with (main.HERE / 'supplement-cases.csv').open('w', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    import json
    (main.HERE / 'supplement-results.json').write_text(json.dumps(dict(source=source, models=result,
        execution_notes=status, forecast_approved=False), indent=2, allow_nan=False) + '\n', encoding='utf-8')
    print('Supplement written', flush=True)


if __name__ == '__main__':
    run()
