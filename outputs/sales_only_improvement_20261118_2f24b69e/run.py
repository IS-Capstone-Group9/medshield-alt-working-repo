"""One bounded, sealed retrospective comparison; never publishes a model."""
import argparse
import csv
from datetime import datetime, timezone
from decimal import Decimal
import hashlib
import json
import math
from pathlib import Path
import platform
import random
import subprocess

import numpy as np
from models import CONFIGS, REFERENCE, choose, forecast_at

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CAPTURE = ROOT / 'outputs/theta_challenger_20261118/capture.json'
PROTECTED = ['outputs/retest_queue_20261112/run.py', 'outputs/retest_queue_20261112/addendum_r4_r5.py', 'outputs/theta_challenger_20261118/results.json', 'outputs/forecast_second_chance_20261118/results.json']


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write(name, content):
    with (HERE / name).open('x', encoding='utf-8', newline='\n') as f:
        json.dump(content, f, indent=2, allow_nan=False)
        f.write('\n')


def identity():
    files = {name: digest(HERE / name) for name in ['PROTOCOL.md', 'models.py', 'run.py', 'test_models.py', 'verify.py']}
    return dict(files=files, capture_sha256=digest(CAPTURE), protected={p: digest(ROOT / p) for p in PROTECTED}, python=platform.python_version(), numpy=np.__version__, configs=CONFIGS)


def load_capture():
    c = json.loads(CAPTURE.read_text())
    assert c['source']['dataset_id'] == 'e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10'
    assert c['source']['fact_version'] == 0
    rows = {r['period']: r for r in c['rows']}
    assert len(rows) == len(c['rows']) == 107
    periods = [f'{index // 12:04d}-{index % 12 + 1:02d}' for index in range(2017 * 12, 2026 * 12 + 9)]
    values = [float(Decimal(rows[p]['routine_php'])) if p in rows and int(rows[p]['lines']) >= 50 else None for p in periods]
    assert len(values) == 117 and sum(v is not None for v in values) == 104
    return c, periods, values


def score(points):
    good = [r for r in points if r['prediction'] is not None]
    result = dict(n=len(good), expected=len(points), complete=len(good) == len(points))
    if not result['complete'] or not points:
        return dict(result, wape_pct=None, bias_pct=None, mae_php=None, rmse_php=None)
    errors = [r['prediction'] - r['actual'] for r in points]
    denominator = sum(abs(r['actual']) for r in points)
    return dict(result, wape_pct=100 * sum(map(abs, errors)) / denominator if denominator else None,
                bias_pct=100 * sum(errors) / denominator if denominator else None,
                mae_php=sum(map(abs, errors)) / len(errors), rmse_php=math.sqrt(sum(e * e for e in errors) / len(errors)))


def percentile(values, q):
    a = sorted(values)
    index = (len(a) - 1) * q
    lo = int(index)
    hi = min(lo + 1, len(a) - 1)
    return a[lo] + (a[hi] - a[lo]) * (index - lo)


def guard(points):
    metrics = score(points)
    if not metrics['complete'] or metrics['bias_pct'] is None:
        return dict(passes=False, reason='Incomplete coverage or zero denominator')
    differences = [abs(r['prediction'] - r['actual']) - abs(r['reference'] - r['actual']) for r in points]
    rng = random.Random(20261118)
    means = []
    for _ in range(2000):
        sampled = []
        while len(sampled) < len(points):
            start = rng.randrange(len(points))
            sampled.extend(differences[start:start + 6])
        means.append(sum(sampled[:len(points)]) / len(points))
    interval = [percentile(means, .05), percentile(means, .95)]
    split = len(points) // 2
    half_differences = [sum(differences[:split]), sum(differences[split:])]
    return dict(passes=interval[1] < 0 and abs(metrics['bias_pct']) <= 5 and all(v < 0 for v in half_differences),
                paired_difference_90_pct_interval_php=interval, half_absolute_error_differences_php=half_differences,
                bias_guard=abs(metrics['bias_pct']) <= 5, paired_guard=interval[1] < 0,
                both_halves_guard=all(v < 0 for v in half_differences), monthly_wins=sum(v < 0 for v in differences))


def claim_run(path):
    with path.open('x') as f:
        f.write(datetime.now(timezone.utc).isoformat() + '\n')


def points_for(periods, values, targets, config):
    rows = []
    for t in targets:
        reference = forecast_at(values, t, REFERENCE)['prediction']
        result = forecast_at(values, t, config)
        rows.append(dict(period=periods[t], origin_period=periods[t - 1], lead_months=1, target_index=t,
                         actual=values[t], reference=reference, **result))
    return rows


def execute():
    registered = json.loads((HERE / 'registration.json').read_text())
    assert registered['identity'] == identity(), 'Registered source/code/environment differs'
    claim_run(HERE / 'attempt.txt')
    capture, periods, values = load_capture()
    configs = [REFERENCE, *CONFIGS]
    dev_targets = [i for i, p in enumerate(periods) if '2022-01' <= p <= '2023-12' and values[i] is not None]
    assessment_targets = [i for i, p in enumerate(periods) if '2024-01' <= p <= '2026-09' and values[i] is not None]
    assert len(dev_targets) == 24 and len(assessment_targets) == 33
    development = {c['id']: points_for(periods, values, dev_targets, c) for c in configs}
    dev_metrics = {key: score(rows) for key, rows in development.items()}
    families = list(dict.fromkeys(c['family'] for c in CONFIGS))
    selected = {family: choose(dev_metrics, [c for c in CONFIGS if c['family'] == family]) for family in families}
    selection = dict(selected_by_family=selected, overall_development_choice=choose(dev_metrics, configs), development_metrics=dev_metrics,
                     selection_basis='2022-01–2023-12 development WAPE only; listed order breaks ties',
                     selected_at=datetime.now(timezone.utc).isoformat(), assessment_not_generated_yet=True)
    write('selection.json', selection)
    assessment = {c['id']: points_for(periods, values, assessment_targets, c) for c in configs}
    assessment_metrics = {key: score(rows) for key, rows in assessment.items()}
    reference_wape = assessment_metrics['mean_6']['wape_pct']
    assert abs(reference_wape - 32.67322154460353) < 1e-8
    selected_results = {family: dict(configuration=key, metrics=assessment_metrics[key], lower_wape_than_reference=assessment_metrics[key]['wape_pct'] < reference_wape if assessment_metrics[key]['wape_pct'] is not None else False, numerical_guard=guard(assessment[key])) for family, key in selected.items() if key is not None}
    old = json.loads((ROOT / 'outputs/forecast_second_chance_20261118/results.json').read_text())
    result = dict(status='completed_retrospective_exploratory', source=capture['source'], inherited_captured_at=capture['captured_at'],
                  source_reused_not_fresh_extraction=True, target='company_routine_itemized_net_sales_php_lead1_fixed_all_buyers',
                  calendar=[dict(period=p, actual=v) for p, v in zip(periods, values)], configs=configs,
                  development=development, assessment=assessment, development_metrics=dev_metrics, assessment_metrics=assessment_metrics,
                  selected_results=selected_results, selection=selection,
                  prior_ridge_same_target_metrics=old['A_company_routine_php']['RID']['test'],
                  forecast_approved=False, activation_allowed=False, new_accepted_months=0,
                  source_vintages_verified=False, independent_human_review=False, frozen_queue_changed=False)
    assert registered['identity'] == identity(), 'Inputs/code changed during execution'
    write('results.json', result)
    with (HERE / 'predictions.csv').open('x', encoding='utf-8', newline='') as f:
        fields = ['stage', 'configuration', 'period', 'origin_period', 'actual_php', 'prediction_php', 'mean_6_php', 'failure_reason']
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        for stage, group in [('development', development), ('assessment', assessment)]:
            for key, rows in group.items():
                for row in rows:
                    writer.writerow(dict(stage=stage, configuration=key, period=row['period'], origin_period=row['origin_period'], actual_php=repr(row['actual']), prediction_php='' if row['prediction'] is None else repr(row['prediction']), mean_6_php=repr(row['reference']), failure_reason=row.get('reason', '')))
    print(json.dumps(dict(reference=assessment_metrics['mean_6'], selection=selection['overall_development_choice'], selected_results=selected_results), indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('mode', choices=['freeze', 'run'])
    args = parser.parse_args()
    if args.mode == 'freeze':
        write('registration.json', dict(frozen_at=datetime.now(timezone.utc).isoformat(), revision=subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(), identity=identity(), historical_outcomes_already_inspected=True, new_candidate_settings=9, future_validation_performed=False))
        print('Frozen nine settings; no forecasts generated')
    else:
        execute()
