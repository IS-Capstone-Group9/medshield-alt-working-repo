"""Re-execute the fixed PD3 functions; no new recipe, refit, selection or publication."""
import json
from pathlib import Path
from services.analytics_service import volatility_intervals as vi

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
source=json.loads((ROOT/'outputs/local_data_model_validation_20261105/source-area.json').read_text(encoding='utf8'))
old=json.loads((ROOT/'outputs/model_accuracy_run_20261106/results.json').read_text())
cells={};cases={}
for name,history in vi.histories(source).items():
    for lead in [1,3,6]:
        key=f'{name}_L{lead}';ref=old['series'][name]['leads'][str(lead)]['reference']
        points=vi.point_cases(history,lead,ref);rows,full=vi.intervals(points)
        cell={'reference':ref,'point_cases':len(points),'nonpositive_prediction_cases':sum(r['prediction']<=0 for r in points),'warmup_or_ineligible_cases':len(points)-len(rows),'comparator_full':vi.metrics(full,'comparator')}
        for method in ['candidate','comparator']:
            cell[method]=vi.metrics(rows,method)
            cell[method+'_pre2026']=vi.metrics([r for r in rows if r['target']<'2026-01'],method)
        cell['paired_difference_candidate_minus_comparator']={m:cell['candidate'][m]-cell['comparator'][m] for m in ['coverage','mean_width_php','mean_relative_width']} if rows else None
        cells[key]=cell;cases[key]=rows
out={'cells':cells,'summary':{m:vi.summary(cells,m) for m in ['candidate','comparator','candidate_pre2026','comparator_pre2026']},'scope':'Fresh historical reproduction; fixed functions and original reference per cell','activation_allowed':False}
(HERE/'interval-replay.json').write_text(json.dumps(out,indent=2,allow_nan=False)+'\n')
(HERE/'interval-replay-cases.json').write_text(json.dumps(cases,indent=2,allow_nan=False)+'\n')
assert out['summary']==json.loads((ROOT/'outputs/volatility_intervals_20261106/results.json').read_text())['summary']
print('All 15 PD3 cell summaries reproduce; original pre-2026 failure retained.')
