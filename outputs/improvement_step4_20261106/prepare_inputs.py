"""Read retained aggregates only; no pipeline, provider, fit or raw business rows."""
from collections import defaultdict
from decimal import Decimal
from pathlib import Path
import hashlib
import json
from services.analytics_service import rolling_accuracy as ra

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).parent
AREA = ROOT / 'outputs/local_data_model_validation_20261105/source-area.json'
GAPS = ROOT / 'outputs/analytical_improvement_plan_20261106/signal_profile_gaps.json'


def main():
    data = json.loads(AREA.read_text(encoding='utf-8-sig'))
    by, company, seen = defaultdict(dict), defaultdict(Decimal), set()
    for row in data['area_months']:
        key = row['area'], row['period']
        if key in seen:
            raise ValueError('Duplicate retained area/month')
        seen.add(key)
        if row['net_eligible_records'] > 0:
            amount = Decimal(str(row['net_sales_php']))
            by[row['area']][row['period']] = float(amount)
            company[row['period']] += amount
    series = {'company': ra.contiguous_run(dict(company), '2026-09'),
              **{name: ra.contiguous_run(by[name], '2026-09') for name in ('BATANGAS', 'QUEZON')}}
    if any(value is None for value in series.values()):
        raise ValueError('Required 60-month contiguous run unavailable')
    gaps = json.loads(GAPS.read_text(encoding='utf-8-sig'))
    result = {'evidence_class': 'retrospective itemized candidate; all outcomes inspected',
              'source_identity': data['regional']['source'],
              'input_file_sha256': {str(p.relative_to(ROOT)): hashlib.sha256(p.read_bytes()).hexdigest() for p in (AREA, GAPS)},
              'series': series,
              'inherited_target_sensitivity': gaps['series_consistency_sensitivity'],
              'sensitivity_limit': 'Inherited aggregate-only arithmetic sensitivity; overlap unverified. No all-recorded monthly cases supplied; no approved target change.'}
    with (OUT / 'inputs.json').open('x', encoding='utf-8') as handle:
        json.dump(result, handle, indent=2, allow_nan=False)
    print(json.dumps({'series_months': {name: len(rows) for name, rows in series.items()}, 'raw_rows_saved': 0}))


if __name__ == '__main__':
    main()
