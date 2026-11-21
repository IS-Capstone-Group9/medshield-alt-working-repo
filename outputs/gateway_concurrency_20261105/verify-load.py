from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
from statistics import median
import json
import re
import sys


here = Path(__file__).resolve().parent
root = here.parents[1]
previous = root / 'outputs/live_perf_followup_20261105'
optimization = root / 'outputs/optimization_steps_20261102'
run_file = here / (sys.argv[1] if len(sys.argv) > 1 else 'load-run.json')
assert run_file.parent == here
run = json.loads(run_file.read_bytes())
plan_file = here / ('plan.json' if run_file.stem == 'load-run' else f'{run_file.stem}-plan.json')
plan = json.loads(plan_file.read_bytes())


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


assert digest(previous / 'source-manifest.json') == plan['base_source_manifest_sha256']
assert digest(previous / 'provider-probe.cjs') == plan['probe_sha256']
assert digest(here / plan.get('harness', 'paired-load.cjs')) == plan['harness_sha256']
for field, directory in plan.get('builds', {}).items():
    for name, expected in directory['files'].items():
        assert digest(root / directory['directory'] / name) == expected, (field, name)
if 'baseline_compiled' in plan:
    for name, expected in plan['baseline_compiled'].items():
        assert digest(previous / 'baseline/backend' / name) == expected, name
    saved = json.loads((previous / 'source-manifest.json').read_bytes())
    for name, expected in saved['current_compiled'].items():
        assert digest(optimization / 'isolated-build/backend' / name) == expected, name


historical = json.loads((optimization / 'before/live-profile.json').read_bytes())
expected = {item['route']: {row['numerical_projection_sha256'] for row in item['observations'] if row['status'] == 200}
            for item in historical['endpoints']}


def peak_exchanges(events):
    changes = []
    for event in events:
        if event['elapsed_ms'] <= 0:
            continue
        changes.append((event['started'], 1))
        changes.append((event['started'] + event['elapsed_ms'], -1))
    active = peak = 0
    for _, change in sorted(changes):
        active += change
        peak = max(peak, active)
    return peak


def queue_ms(sample):
    match = re.search(r'queue;dur=([\d.]+)', sample.get('timing') or '')
    return float(match.group(1)) if match else None


samples = [sample for sample in run['outcomes'] if 'route' in sample]
by_pair = defaultdict(dict)
for sample in samples:
    key = sample['phase'], sample['round'], sample['slot'], sample['route']
    assert sample['variant'] not in by_pair[key]
    by_pair[key][sample['variant']] = sample
successful = [sample for sample in samples if sample['status'] == 200 and sample.get('fingerprint')]
prior_matches = sum(sample['fingerprint'] in expected[sample['route']] for sample in successful)
matched = sum(len(pair) == 2 and all(s.get('fingerprint') for s in pair.values())
              and pair['baseline']['fingerprint'] == pair['current']['fingerprint'] for pair in by_pair.values())
records = []
for burst in run['bursts']:
    variant, workload, round_number = (burst[key] for key in ('variant', 'workload', 'round'))
    responses = [s for s in samples if (s['variant'], s['phase'], s['round']) == (variant, workload, round_number)]
    events = [e for e in run['providerEvents'][variant] if burst['started'] <= e['started'] < burst['ended']]
    submit = [e for e in events if e['provider'] == 'databricks' and e['operation'] == 'submit'
              and e['phase'] in {'headers', 'transport_error'}]
    queues = [q for s in responses if (q := queue_ms(s)) is not None]
    records.append(dict(variant=variant, workload=workload, round=round_number, elapsed_ms=burst['elapsed_ms'],
                        statuses=dict(Counter(s['status'] for s in responses)), sql_submissions=len(submit),
                        peak_submission_header_exchanges=peak_exchanges(submit),
                        max_cumulative_queue_ms=max(queues, default=None),
                        identity_http_calls=sum(e['provider'] == 'supabase' and e['phase'] in {'headers', 'transport_error'} for e in events),
                        provider_errors=[e for e in events if e.get('error') or e.get('status', 200) >= 400 or e.get('state') == 'FAILED']))

summary = {}
for workload in run['workloads']:
    name = workload['name']
    summary[name] = {}
    for variant in ('baseline', 'current'):
        chosen = [b for b in records if b['workload'] == name and b['variant'] == variant]
        if not chosen:
            continue
        summary[name][variant] = dict(bursts=len(chosen), median_wall_ms=median(b['elapsed_ms'] for b in chosen),
            sql_submissions=[b['sql_submissions'] for b in chosen], peak_submission_header_exchanges=max(b['peak_submission_header_exchanges'] for b in chosen),
            max_cumulative_queue_ms=max((b['max_cumulative_queue_ms'] for b in chosen if b['max_cumulative_queue_ms'] is not None), default=None))

result = dict(checked_at=run['checked_at'], input_sha256=digest(run_file), plan_sha256=digest(plan_file),
              verifier_sha256=digest(Path(__file__)), observed=len(samples), expected=plan['expected_samples'], successful=len(successful),
              matched_numeric_pairs=matched, successes_matching_prior=prior_matches, failure_stage=run.get('failure_stage'),
              failures=[s for s in samples if s not in successful], workloads=summary, bursts=records,
              scope='Peak overlapping client HTTP submissions to the warehouse, measured to response headers. Serial burst pairs on one machine with live upstream variability.')
out = here / f'{run_file.stem}-verification.json'
with out.open('x', encoding='utf-8') as stream:
    json.dump(result, stream, indent=2)
    stream.write('\n')
print(json.dumps({k: result[k] for k in ('observed', 'successful', 'matched_numeric_pairs', 'successes_matching_prior', 'failure_stage', 'workloads')}))
