"""Standard-library source/lineage verification, independent of the compiler."""
import csv,hashlib,json,math
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
p=json.loads((HERE/'payload.json').read_text(encoding='utf8'))
checks=0
def check(v):
    global checks
    checks+=1;assert v,checks
def pointer(d,path):
    if path:
        for part in path.lstrip('/').split('/'):
            part=part.replace('~1','/').replace('~0','~');d=d[int(part)] if isinstance(d,list) else d[part]
    return d
sources={}
for s in p['sources']:
    f=ROOT/s['path'];check(hashlib.sha256(f.read_bytes()).hexdigest()==s['sha256'])
    if f.suffix=='.json':sources[s['path']]=json.loads(f.read_text(encoding='utf8'))
    elif f.suffix=='.csv':sources[s['path']]=list(csv.DictReader(f.open(encoding='utf-8-sig')))
register=json.loads((HERE/'register.json').read_text())
check(len(p['methods'])==36);check(p['register_counts']==register['counts'])
check({m['name'] for m in p['methods']}=={m['name'] for m in register['models']})
check(p['new_model_specifications']==0 and not p['activation_allowed'])
byid={m['id']:m for m in p['methods']}
old=json.loads((ROOT/'outputs/research_outcomes_20261118/payload.json').read_text(encoding='utf8'))
for method in old['methods']:
    fresh=byid[method['id']]
    for key in ['scope','finding','metrics','views','detail','limitations']:check(fresh[key]==method[key])
for m in p['methods']:
    check(bool(m['reproduction']['detail']) and bool(m['improvement']['next_action']))
    if m['detail']['columns']==['Source JSON pointer','Retained value']:
        for location,value in m['detail']['rows']:
            source,ptr=location.split('#',1);wanted=pointer(sources[source],ptr)
            check(type(wanted)==type(value) and wanted==value)
for line in p['comparison_lineage']:
    value=byid[line['method']]['views'][line['view']][line['side']][line['index']]
    wanted=line['constant'] if 'constant' in line else float(pointer(sources[line['path']],line['pointer']))*line['scale']
    check(math.isclose(value,wanted,rel_tol=1e-12,abs_tol=1e-10))
repro=json.loads((HERE/'reproduction-verification.json').read_text())
check(repro['status']=='PASS' and len(repro['methods'])==36 and not repro['differences'])
queue=json.loads((HERE/'queue-status.json').read_text());check(queue['new_months']==0 and queue['latest_month']=='2026-09')
check(byid['signals']['reproduction']['status']=='raw_reconstruction_unavailable')
check(byid['registered_ets_blend_growth']['views']==[])
out={'status':'PASS','source_and_lineage_assertions':checks,'fresh_reproduction_field_assertions':repro['field_assertions'],'methods':36,'sources':len(p['sources']),'exact_evidence_rows':sum(len(m['detail']['rows']) for m in p['methods']),'comparison_views':sum(len(m['views']) for m in p['methods']),'payload_sha256':hashlib.sha256((HERE/'payload.json').read_bytes()).hexdigest(),'scope':'Historical field lineage and fresh-result reproduction; no new-month or operational acceptance.'}
(HERE/'verification.json').write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(out))
