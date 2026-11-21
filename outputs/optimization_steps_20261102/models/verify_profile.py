"""Independent profile artifact/quantile arithmetic;no application imports."""
from datetime import datetime
import hashlib
import json
import math
from pathlib import Path
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
STUDY = HERE / 'profile'
checks = 0


def check(ok, message):
    global checks
    checks += 1
    if not ok:
        raise AssertionError(message)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load(path):
    return json.loads(path.read_bytes())


protocol = load(STUDY / 'protocol.json')
spec = protocol['specification']
result = load(STUDY / 'results.json')
check(sha(STUDY / 'protocol.json') == load(STUDY / 'protocol-hash.json')['sha256'] == result['protocol_sha256'], 'Protocol/result binding')
for path, expected in spec['checked_paths'].items():
    check(sha(ROOT / path) == expected, 'Read-only dependency/code/test drift')
check(sha(STUDY / 'prior-evidence-check.json') == result['prior_evidence_check_sha256'], 'Prior-check binding')
check(protocol['registered_at'] <= load(STUDY / 'started.json')['started_at'] <= result['executed_at'], 'Time ordering')
check(result['exact_parity'] is True and result['no_accuracy_gain'] is True and result['no_runtime_integration'] is True, 'Claim boundaries')
check(result['repeats'] == spec['repeats'] == 21 and result['batch_size'] == spec['batch_size'] == 50, 'Fixed timing workload')
for method, samples in result['samples'].items():
    check(len(samples) == 21, 'Repeat count')
    for i, row in enumerate(samples):
        check(row['repeat'] == i, 'Repeat identity')
        check(row['first_in_pair'] == (i % 2 == 0 if method == 'original' else i % 2 == 1), 'Alternating paired order')
        check(row['wall_ms_per_evaluation'] > 0 and row['cpu_ms_per_evaluation'] >= 0, 'Finite timing domain')
    for kind in ('wall', 'cpu'):
        values = sorted(row[kind + '_ms_per_evaluation'] for row in samples)
        for label, probability in (('p50', .5), ('p95', .95)):
            expected = values[math.ceil(len(values) * probability) - 1]
            check(result['summary'][method][kind + '_' + label + '_ms'] == expected, 'Nearest-rank timing quantile')
    peaks = result['memory_peak_samples_bytes'][method]
    check(len(peaks) == 5 and all(isinstance(v, int) and v > 0 for v in peaks), 'Allocation peak population')
    check(result['summary'][method]['traced_peak_bytes_p50'] == sorted(peaks)[2], 'Memory median')
    check(result['summary'][method]['traced_peak_bytes_max'] == max(peaks), 'Memory max')
old, new = (result['summary'][name] for name in ('original', 'reuse_once_per_origin'))
for label in ('p50', 'p95'):
    expected = old['wall_' + label + '_ms'] / new['wall_' + label + '_ms']
    check(abs(expected - result['observed_' + label + '_speedup']) <= 1e-12, 'Speed ratio')
expected_pass = all(new['wall_' + label + '_ms'] < old['wall_' + label + '_ms'] for label in ('p50', 'p95'))
check(result['measured_improvement'] == expected_pass, 'Improvement rule')
check(result['memory_is_python_traced_allocations_not_process_rss'] is True, 'Memory scope')
unit = load(ROOT / 'outputs/client_model_evidence_20261102/unit/study/results.json')
keys = ('status', 'points', 'metrics', 'paired_comparisons', 'selected_method', 'operational_forecasting_approved',
        'runtime_changed', 'warehouse_writes', 'point_accuracy_promotion_allowed', 'limitations')
canonical = json.dumps({key: unit[key] for key in keys}, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()
check(hashlib.sha256(canonical).hexdigest() == result['evaluation_result_sha256'], 'Exact full retained unit contract')
audit = load(STUDY / 'prior-evidence-check.json')
check(audit['status'] == 'PASS_FRESH_PRIOR_BINDINGS_AND_METRICS' and audit['checks'] == 612, 'Fresh prior-study check')
check(audit['inherited_checks_not_rerun'] is True and audit['warehouse_queried'] is False, 'Evidence limits')
receipt = dict(status='PASS_INDEPENDENT_PROFILE_ARITHMETIC_AND_BINDINGS', checks=checks,
               protocol_sha256=sha(STUDY / 'protocol.json'), result_sha256=sha(STUDY / 'results.json'),
               verifier_sha256=sha(Path(__file__)), executed_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),
               timing_ratio_tolerance=1e-12, parity='Exact full canonical retained unit JSON SHA256',
               limitation='Recomputes saved samples/bindings;does not independently measure wall clock or prove production performance')
with (HERE / 'verification.json').open('x', encoding='utf-8') as handle:
    json.dump(receipt, handle, indent=2)
    handle.write('\n')
print(json.dumps(receipt))
