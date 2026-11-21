"""Independent Decimal/calendar reconciliation of live Gold-derived benchmark output."""
import csv
import hashlib
import json
import math
from collections import defaultdict
from decimal import Decimal
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / 'forecast_second_chance_20261118'


def verify():
    live = json.loads((HERE / 'live-evidence.json').read_text())
    manifest = json.loads((SOURCE / 'input_manifest.json').read_text())
    assert hashlib.sha256((SOURCE / 'cells.csv').read_bytes()).hexdigest() == manifest['cells_sha256']
    assert live['source']['dataset_id'] == manifest['dataset_id'] and live['source']['fact_version'] == manifest['fact_version']
    assert live['forecast_approved'] is False and live['activation_allowed'] is False and live['procurement_approved'] is False
    history, counts = defaultdict(Decimal), defaultdict(int)
    with (SOURCE / 'cells.csv').open(encoding='utf-8') as fh:
        for r in csv.DictReader(fh):
            counts[r['period']] += int(r['lines'])
            if r['large'] == '0':
                history[r['period']] += Decimal(r['net_php'])
    for h in live['history']:
        assert h['recorded'] == (counts[h['period']] >= 50)
        assert h['eligible_lines'] == counts[h['period']]
        if h['recorded']:
            assert abs(Decimal(str(h['actual'])) - history[h['period']]) < Decimal('0.00001')
        else:
            assert h['actual'] is None
    for p in live['points']:
        year, month = map(int, p['period'].split('-'))
        assert p['lag_period'] == f'{year-1}-{month:02d}'
        assert p['lead_months'] == 1
        earlier = [history[h['period']] for h in live['history'] if h['period'] <= p['origin_period'] and h['recorded']][-6:]
        assert abs(sum(earlier) / 6 - Decimal(str(p['mean_6']))) < Decimal('0.00001')
        assert abs(history[p['lag_period']] - Decimal(str(p['seasonal_naive']))) < Decimal('0.00001')
    old = json.loads((SOURCE / 'results.json').read_text())['A_company_routine_php']
    for stage, summary in live['summaries'].items():
        rows = [p for p in live['points'] if p['stage'] == stage]
        common = [p for p in rows if p['common_case']]
        assert summary['expected_cases'] == len(rows) and summary['common_cases'] == len(common)
        for key, field, selected in [('seasonal_naive', 'seasonal_naive', common), ('mean_6_common', 'mean_6', common), ('mean_6_all', 'mean_6', [p for p in rows if p['actual'] is not None and p['mean_6'] is not None])]:
            errors = [Decimal(str(p[field])) - Decimal(str(p['actual'])) for p in selected]
            total = sum(abs(Decimal(str(p['actual']))) for p in selected)
            n = len(errors)
            expected = {'mae': float(sum(map(abs, errors))/n), 'rmse': math.sqrt(float(sum(e*e for e in errors)/n)),
                        'bias': float(sum(errors)/n), 'wape': float(100*sum(map(abs, errors))/total), 'normalized_bias': float(100*sum(errors)/total)}
            for name, v in expected.items():
                assert abs(summary[key][name]-v) < 0.00001,(stage,key,name)
            assert summary[key]['n'] == n
        old_stage = 'test' if stage == 'retrospective' else 'development'
        assert abs(summary['seasonal_naive']['wape']-old['SN'][old_stage]['wape_pct']) < 0.00001
        assert abs(summary['mean_6_common']['wape']-old['REF'][old_stage]['wape_pct']) < 0.00001
        wins = sum(abs(p['seasonal_naive']-p['actual']) < abs(p['mean_6']-p['actual']) for p in common)
        assert summary['months_seasonal_better'] == wins
    browser = json.loads((HERE / 'browser-live-verification.json').read_text())
    assert browser['status'] == 'PASS' and browser['source'] == live['source']
    for stage in ['development', 'retrospective']:
        with (HERE / f'{stage}-predictions.csv').open(encoding='utf-8-sig', newline='') as fh:
            exported = list(csv.DictReader(fh))
        points = [p for p in live['points'] if p['stage'] == stage]
        assert len(exported) == len(points)
        for r,p in zip(exported,points):
            assert r['target_month'] == p['period'] and r['same_month_last_year'] == p['lag_period']
            for key,field in [('actual_routine_php','actual'),('seasonal_naive_php','seasonal_naive'),('mean_6_php','mean_6')]:
                assert Decimal(r[key]) == Decimal(str(p[field]))
            assert r['history_sha256'] == live['source']['history_sha256']
            assert r['forecast_approved'] == r['activation_allowed'] == r['procurement_approved'] == 'false'
    receipt = {'status': 'PASS', 'checks': ['frozen input SHA-256', 'live Gold/history Decimal reconciliation', 'calendar 12-month lag',
               'origin-known six-recorded-month reference', 'independent errors/bias/coverage', 'prior study reproduction', 'approval flags', 'signed-in live export/source parity for both windows'],
               'live_source': live['source'], 'summary': live['summaries']['retrospective']}
    (HERE / 'verification.json').write_text(json.dumps(receipt, indent=2)+'\n', encoding='utf-8')
    print(json.dumps(receipt, indent=2))


if __name__ == '__main__':
    verify()
