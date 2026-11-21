"""Independent retained-forecast arithmetic verification; no project model imports."""
import csv
import hashlib
import json
import math
from pathlib import Path
from scipy.stats import t

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def index(period):
    year, number = map(int, period.split('-'))
    return 12 * year + number - 1


def verify():
    result = json.loads((HERE / 'results.json').read_text())
    for name, digest in result['input_sha256'].items():
        assert sha(HERE / name) == digest, name
    for name, digest in result['report_code_sha256'].items():
        assert sha(ROOT / name) == digest, name
    source = json.loads((HERE / 'source.json').read_text())
    evaluation = json.loads((HERE / 'evaluation.json').read_text())
    registration = json.loads((HERE / 'registration.json').read_text())
    assert evaluation['live_confirmation_sha256'] == sha(HERE / 'source.json')
    assert evaluation['execution_registration_sha256'] == sha(HERE / 'registration.json')
    assert result['original_selection'] == evaluation['selection']
    assert result['selection_changed'] is False and result['new_model_fits'] == 0
    assert result['publication_approved'] is False and result['operational_approval'] is False
    assert result['source_identity'] == source['source_identity'] == evaluation['source_identity']
    observed = {index(r['month']): float(r['net_sales_php']) for r in source['monthly']}
    first = index(registration['protocol']['training_start'])
    predictions = evaluation['predictions']
    for p in predictions:
        assert observed[index(p['target_period'])] == p['actual']
        assert index(p['target_period']) - index(p['origin_period']) == p['lead_months']
    checks = 0
    for row in result['leaderboard']:
        points = [p for p in predictions if p['stage'] == row['stage'] and p['model_id'] == row['model_id']
                  and p['lead_months'] == row['lead_months'] and p['prediction'] is not None]
        assert len(points) == row['common_n']
        if not points:
            assert row['lead_months'] == 6 and row['mae'] is None and row['mase'] is None
            continue
        errors = [p['prediction'] - p['actual'] for p in points]
        expected = sum(abs(e) for e in errors) / len(errors)
        assert math.isclose(row['mae'], expected, rel_tol=1e-12, abs_tol=1e-8)
        assert math.isclose(row['rmse'], math.sqrt(sum(e*e for e in errors)/len(errors)), rel_tol=1e-12)
        denominator = sum(abs(p['actual']) for p in points)
        assert math.isclose(row['wape'], 100*sum(abs(e) for e in errors)/denominator, rel_tol=1e-12)
        assert math.isclose(row['normalized_bias'], 100*sum(errors)/denominator, rel_tol=1e-12)
        scaled = []
        for p in points:
            end = index(p['origin_period'])
            train = [observed[k] for k in range(first, end+1)]
            lag = 12 if len(train) >= 13 else 1
            scale = sum(abs(train[j]-train[j-lag]) for j in range(lag,len(train))) / (len(train)-lag)
            assert scale > 0
            scaled.append(abs(p['prediction']-p['actual'])/scale)
        assert math.isclose(row['mase'], sum(scaled)/len(scaled), rel_tol=1e-12)
        assert row['interval_80_coverage'] is None and row['interval_95_coverage'] is None
        checks += 6
    for row in result['dm_tests']:
        lead = row['lead_months']
        candidates = {p['origin_period']: p for p in predictions if p['stage'] == row['stage']
                      and p['model_id'] == row['model_id'] and p['lead_months'] == lead}
        references = {p['origin_period']: p for p in predictions if p['stage'] == row['stage']
                      and p['model_id'] == 'seasonal_naive' and p['lead_months'] == lead}
        origins = sorted(set(candidates) & set(references))
        assert len(origins) == row['n']
        if not origins:
            assert lead == 6 and row['statistic'] is None and row['p_value'] is None
            continue
        assert [index(o) for o in origins] == list(range(index(origins[0]), index(origins[-1])+1))
        differences = [abs(candidates[o]['actual']-candidates[o]['prediction']) -
                       abs(references[o]['actual']-references[o]['prediction']) for o in origins]
        n = len(differences)
        average = sum(differences)/n
        variance = sum((d-average)**2 for d in differences)/n
        for lag in range(1,lead):
            covariance = sum((differences[j]-average)*(differences[j-lag]-average) for j in range(lag,n))/n
            variance += 2*(1-lag/lead)*covariance
        variance /= n
        if variance <= 0:
            assert row['statistic'] is None and row['p_value'] is None
        else:
            statistic = average/math.sqrt(variance)*math.sqrt((n+1-2*lead+lead*(lead-1)/n)/n)
            assert math.isclose(statistic,row['statistic'],rel_tol=1e-10,abs_tol=1e-10)
            assert math.isclose(float(2*t.sf(abs(statistic),n-1)),row['p_value'],rel_tol=1e-10,abs_tol=1e-12)
        checks += 2
    for key, name in [('leaderboard','T4.1_rolling_tournament_leaderboard.csv'),
                      ('dm_tests','T4.2_diebold_mariano_vs_seasonal_naive.csv'),
                      ('consequences','T4.3_error_consequence_translation.csv')]:
        with (HERE/name).open(newline='',encoding='utf-8') as handle:
            rows=list(csv.DictReader(handle))
        assert len(rows)==len(result[key])
        for actual, expected in zip(rows,result[key]):
            for field,value in expected.items():
                assert actual[field]==('' if value is None else str(value)), (name,field)
            assert actual['dataset_id']==source['source_identity']['dataset_id']
        checks += len(rows)
    assert all(row['days_of_unit_demand'] is None and row['acquisition_cost_exposure_php'] is None for row in result['consequences'])
    if (HERE/'artifact-hashes.json').exists():
        for name,digest in json.loads((HERE/'artifact-hashes.json').read_text()).items():
            assert sha(HERE/name)==digest,name
    return dict(status='pass', arithmetic_and_parity_checks=checks,
                scope='retained aggregates/predictions; no fresh Gold query, fitting, UI, or publication',
                source_sha256=sha(HERE/'source.json'), evaluation_sha256=sha(HERE/'evaluation.json'))


if __name__ == '__main__':
    print(json.dumps(verify(),indent=2))
