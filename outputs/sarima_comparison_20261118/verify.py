"""Independent Decimal/input, origin, metric and paired-bootstrap reconciliation; no refitting."""
import csv
import hashlib
import json
import math
import random
from collections import Counter, defaultdict
from decimal import Decimal
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / 'forecast_second_chance_20261118'


def verify():
    p = json.loads((HERE / 'payload.json').read_text())
    registration = json.loads((HERE / 'registration.json').read_text())['identity']
    assert registration == p['identity']
    for key, file in [('script_sha256', HERE / 'run.py'), ('protocol_sha256', HERE / 'PROTOCOL.md'), ('loader_sha256', SOURCE / 'run.py')]:
        assert hashlib.sha256(file.read_bytes()).hexdigest() == registration[key]
    assert hashlib.sha256((SOURCE / 'cells.csv').read_bytes()).hexdigest() == registration['input_manifest']['cells_sha256']
    routine, lines, total = defaultdict(Decimal), defaultdict(int), Decimal(0)
    with (SOURCE / 'cells.csv').open(encoding='utf-8') as fh:
        for row in csv.DictReader(fh):
            total += Decimal(row['net_php'])
            lines[row['period']] += int(row['lines'])
            if row['large'] == '0':
                routine[row['period']] += Decimal(row['net_php'])
    assert abs(total - Decimal(str(registration['input_manifest']['total_net_php']))) < Decimal('0.01')
    for h in p['history']:
        assert h['recorded'] == (lines[h['period']] >= 50)
        assert (h['actual'] is None) == (not h['recorded'])
        if h['recorded']:
            assert abs(Decimal(str(h['actual'])) - routine[h['period']]) < Decimal('0.00001')
    for r in p['points']:
        earlier = [h for h in p['history'] if h['period'] <= r['origin_period']]
        known = [routine[h['period']] for h in earlier if h['recorded']][-6:]
        assert abs(Decimal(str(r['mean_6'])) - sum(known) / 6) < Decimal('0.00001')
        values = [h['actual'] for h in earlier]
        training_hash = hashlib.sha256(json.dumps(values).encode()).hexdigest()
        for fit in [r['safe_fit'], r['legacy_fit']]:
            assert fit['training_sha256'] == training_hash
            assert fit['training_calendar_months'] == len(earlier)
        assert r['sarima'] == r['safe_fit']['prediction']
        assert (r['sarima'] is not None) == (r['missing_reason'] is None)
        if r['sarima'] is not None:
            assert r['safe_fit']['converged'] and math.isfinite(r['sarima'])
    for stage, summary in p['summaries'].items():
        rows = [r for r in p['points'] if r['stage'] == stage]
        common = [r for r in rows if r['sarima'] is not None]
        for key, model, selected in [('sarima', 'sarima', common), ('mean_6_common', 'mean_6', common), ('mean_6_all', 'mean_6', rows)]:
            errors = [Decimal(str(r[model])) - Decimal(str(r['actual'])) for r in selected]
            den = sum(abs(Decimal(str(r['actual']))) for r in selected)
            n = len(errors)
            expected = {'wape_pct': float(sum(map(abs, errors)) / den * 100), 'bias_pct': float(sum(errors) / den * 100),
                        'mae_php': float(sum(map(abs, errors)) / n), 'mean_error_php': float(sum(errors) / n),
                        'rmse_php': math.sqrt(float(sum(e * e for e in errors) / n))}
            assert summary[key]['n'] == n
            for metric, value in expected.items():
                assert abs(summary[key][metric] - value) < 0.00001, (stage, metric)
        differences = [abs(r['sarima'] - r['actual']) - abs(r['mean_6'] - r['actual']) for r in common]
        rng = random.Random(20261117)
        means = []
        for _ in range(2000):
            draw = []
            while len(draw) < len(differences):
                start = rng.randrange(len(differences) - 2)
                draw += differences[start:start + 3]
            means.append(sum(draw[:len(differences)]) / len(differences))
        means.sort()
        assert all(abs(a - b) < 0.00001 for a, b in zip([means[100], means[1899]], summary['bootstrap_90pct_mean_abs_diff_php']))
    old = json.loads((SOURCE / 'results.json').read_text())['A_company_routine_php']['SAR']
    legacy = {}
    for stage, old_stage in [('development', 'development'), ('retrospective', 'test')]:
        rows = [r for r in p['points'] if r['stage'] == stage]
        value = 100 * sum(abs(r['legacy_fit']['raw_prediction'] - r['actual']) for r in rows) / sum(abs(r['actual']) for r in rows)
        legacy[stage] = value
        assert math.isclose(value, old[old_stage]['wape_pct'], rel_tol=1e-10, abs_tol=0.00001)
    receipt = {'result': 'PASS', 'checks': ['input SHA/Decimal conservation', 'protocol/code identity', 'missing periods preserved',
               'all origin-local training hashes and references', 'independent Decimal metrics', 'independent paired bootstrap', 'original score replay'],
               'points': len(p['points']), 'legacy_wape_pct': legacy, 'legacy_peak_prediction_php': max(abs(r['legacy_fit']['raw_prediction']) for r in p['points']),
               'safer_converged': sum(r['safe_fit']['converged'] for r in p['points']),
               'safer_warning_fits': sum(bool(r['safe_fit']['warnings']) for r in p['points']),
               'safer_warning_fits_by_stage': dict(Counter(r['stage'] for r in p['points'] if r['safe_fit']['warnings'])),
               'payload_sha256': hashlib.sha256((HERE / 'payload.json').read_bytes()).hexdigest()}
    (HERE / 'verification.json').write_text(json.dumps(receipt, indent=2) + '\n')
    print(json.dumps(receipt, indent=2))


if __name__ == '__main__':
    verify()
