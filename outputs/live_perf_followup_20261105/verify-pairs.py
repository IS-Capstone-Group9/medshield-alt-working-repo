from collections import Counter
from hashlib import sha256
from pathlib import Path
from statistics import median
import json
import sys


here = Path(__file__).resolve().parent
root = here.parents[1]
prior = root / 'outputs/optimization_steps_20261102'
run_path = here / (sys.argv[1] if len(sys.argv) > 1 else 'paired-run.json')
assert run_path.parent == here
run = json.loads(run_path.read_bytes())
manifest = json.loads((here / 'source-manifest.json').read_bytes())


def digest(file):
    return sha256(file.read_bytes()).hexdigest()


for name, expected in manifest['baseline_source'].items():
    assert digest(here / 'baseline' / name) == expected, name
for name, expected in manifest['current_source'].items():
    assert digest(root / name) == expected, name
    assert digest(prior / 'isolated-build' / name) == expected, name
for name, expected in manifest['current_compiled'].items():
    assert digest(prior / 'isolated-build/backend' / name) == expected, name

historical = json.loads((prior / 'before/live-profile.json').read_bytes())
expected = {entry['route']: {row['numerical_projection_sha256'] for row in entry['observations'] if row['status'] == 200}
            for entry in historical['endpoints']}


def provider_events(sample):
    return [event for event in run['providerEvents'][sample['variant']]
            if sample['started'] <= event['started'] < sample['ended']]


def submissions(events):
    return sum(event['provider'] == 'databricks' and event['operation'] == 'submit'
               and event['phase'] in {'headers', 'transport_error'} for event in events)


def failure(sample, events):
    count = submissions(events)
    failures = [event for event in events if event.get('error') or event.get('status', 200) >= 400
                or event.get('state') in {'FAILED', 'CANCELED', 'CLOSED'}]
    if sample.get('response_code') == 'AUTHENTICATION_UNAVAILABLE':
        stage = 'identity'
    elif any(event['provider'] == 'databricks' for event in failures):
        stage = 'warehouse_transport_or_statement'
    elif sample['route'].endswith('/abc-research') and 0 < count <= 2:
        stage = 'initial_source_history_checks'
    elif count:
        stage = 'analytical_read_or_validation'
    else:
        stage = 'unclassified_before_sql'
    return dict(variant=sample['variant'], route=sample['route'], pair=sample['pair'],
                phase=sample['phase'], status=sample['status'], response_code=sample.get('response_code'),
                stage=stage, sql_submissions=count, provider_failures=failures)


rows, failures = [], []
samples = [sample for sample in run['outcomes'] if sample['phase'] == 'pair']
for route in run['workloads']:
    name, n = route['route'], route['pairs']
    matching = [sample for sample in samples if sample['route'] == name]
    record = dict(route=name, planned_pairs=n, variants={}, successful_pairs=0, parity_pairs=0)
    paired_ratios = []
    for variant in ('baseline', 'current'):
        selected = [sample for sample in matching if sample['variant'] == variant]
        successes = [sample for sample in selected if sample['status'] == 200]
        assert len({sample['pair'] for sample in selected}) == len(selected) <= n
        for sample in selected:
            if sample['status'] != 200:
                failures.append(failure(sample, provider_events(sample)))
        record['variants'][variant] = dict(samples=len(selected), statuses=dict(Counter(sample['status'] for sample in selected)),
            successful_p50_ms=median(sample['elapsed_ms'] for sample in successes) if successes else None,
            successful_min_ms=min((sample['elapsed_ms'] for sample in successes), default=None),
            successful_max_ms=max((sample['elapsed_ms'] for sample in successes), default=None),
            sql_submissions_per_success=[submissions(provider_events(sample)) for sample in successes],
            matches_prior_numeric_fingerprint=bool(successes) and all(sample.get('fingerprint') in expected[name] for sample in successes))
    for pair in range(1, n + 1):
        successes = {sample['variant']: sample for sample in matching if sample['pair'] == pair and sample['status'] == 200}
        if len(successes) == 2:
            record['successful_pairs'] += 1
            if successes['baseline']['fingerprint'] == successes['current']['fingerprint']:
                record['parity_pairs'] += 1
            paired_ratios.append(successes['current']['elapsed_ms'] / successes['baseline']['elapsed_ms'])
    record['median_paired_current_over_baseline'] = median(paired_ratios) if paired_ratios else None
    rows.append(record)

for sample in run['outcomes']:
    if sample['phase'].startswith('readiness') and sample['status'] != 200:
        failures.append(failure(sample, provider_events(sample)))

result = dict(status='PARTIAL' if run.get('failure_stage') else 'COMPLETE',
              failure_stage=run.get('failure_stage'), checked_at=run['checked_at'],
              input_sha256=digest(run_path), verifier_sha256=digest(Path(__file__)),
              routes=rows, failures=failures, paired_read_count=len(samples),
              baseline_revision=manifest['git_head'], successful_numeric_pairs=sum(r['parity_pairs'] for r in rows),
              known_earlier_abc_failure_stage='Initial parallel Gold table-history checks, based on two SQL submissions. Exact cause unavailable in earlier capture.',
              scope='Small same-window authenticated gateway sample. Numeric projection includes numbers, booleans and nulls. Per-route timings describe observed service state.')
out = here / (run_path.stem + '-verification.json')
with out.open('x', encoding='utf-8') as stream:
    json.dump(result, stream, indent=2)
    stream.write('\n')
print(json.dumps(dict(status=result['status'], paired_reads=len(samples), matching_pairs=result['successful_numeric_pairs'], failures=failures)))
