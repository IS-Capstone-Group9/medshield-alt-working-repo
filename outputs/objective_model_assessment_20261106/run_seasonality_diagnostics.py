"""Apply services.analytics_service.seasonality_diagnostics to the retained 5 Nov area-month capture (read-only)."""
import json, collections
from decimal import Decimal
from pathlib import Path
from services.analytics_service import seasonality_diagnostics as sd
ROOT = Path(__file__).resolve().parents[2]
rows = json.loads((ROOT/'outputs/local_data_model_validation_20261105/source-area.json').read_text(encoding='utf-8'))['area_months']
def series(members):
    net, rec = collections.defaultdict(Decimal), collections.defaultdict(int)
    for r in rows:
        if members is None or r['area'] in members:
            rec[r['period']] += r['records']
            if r['net_sales_php'] is not None: net[r['period']] += Decimal(r['net_sales_php'])
    return {p: float(v) for p, v in net.items()}, dict(rec)
out = {}
net, rec = series(None)
audit = sd.thin_month_audit(rec, '2017-01', '2026-09', '2020-01')
out['company'] = {'thin_month_audit': audit, 'seasonality': sd.seasonality_evidence(net, '2020-01', '2026-09')}
pairs = audit['yoy_pairs_with_flagged_month']
out['company']['yoy_pairs_flagged_count'] = len(pairs)
out['company']['yoy_pairs_flagged_by_target_year'] = dict(collections.Counter(p['target'][:4] for p in pairs))
for name, members, start, end in [('QUEZON', ['QUEZON'], '2020-06', '2026-09'), ('BATANGAS', ['BATANGAS'], '2020-01', '2026-09'), ('CAVITE PROVINCE', ['CAVITE', 'LOWER CAVITE'], '2020-01', '2023-02')]:
    n, _ = series(members)
    out[name] = sd.seasonality_evidence(n, start, end)
print(json.dumps(out, indent=1))
