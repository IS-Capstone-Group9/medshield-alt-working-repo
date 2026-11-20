import json,hashlib,datetime
from pathlib import Path
p=Path('outputs/final_qa_branches_20261031');results=json.loads((p/'details.json').read_text());chosen={}
for index,r in enumerate(results):chosen[r['page']+(' / '+r.get('subview','Sales Trend') if r['page']=='revenue' else '')]={'index':index,'record':r}
summary=[]
for key,value in chosen.items():
 r=value['record'];disabled=[];failures=[]
 for b in r['branches']:
  if key=='revenue / Quantities' and b['before']['text']=='Product: Unavailable':disabled.append(b['before']['text']);continue
  if not b['after']['open'] or not b['after']['focus'] or b['closed']['open'] or not b['closed']['focus']:failures.append(b['before']['text'])
 geo=r.get('expandedGeometry',r.get('finalGeometry',{}));summary.append({'scope':key,'source_record_index':value['index'],'branch_count':len(r['branches']),'expected_disabled':disabled,'failures':failures,'width':geo['width'],'height':geo['height'],'document_overflow':geo['documentWidth']>geo['width'],'pending_statuses':[s for s in geo.get('statuses',[]) if s.startswith('Loading') or s.startswith('Checking')]})
assert len(summary)==15 and not any(x['failures'] or x['document_overflow'] or x['pending_statuses'] for x in summary)
assert sum(x['branch_count'] for x in summary)==130
picker=json.loads((p/'disabled-quantity-picker.json').read_text());assert picker['ariaDisabled']=='true' and not picker['after']['open'] and picker['after']['focused']
tabs=json.loads((p/'sales-tab-keyboard.json').read_text());expected=['growth','quantities','seasonality','external','diagnostics','so1','trend','so1','trend','so1','trend'];assert len(tabs)==len(expected)
for row,key in zip(tabs,expected):
 tab='salesOutputTab-'+key;assert row['selected']==[tab] and row['focus']==tab and row['tabStops']==[tab] and row['visiblePanels']==[{'id':'salesOutputPanel-'+key,'labelledby':tab}]
planning=json.loads((p/'planning-all-source.json').read_text());assert planning['inputs']==90 and planning['filled']==0 and not planning['ack'] and planning['exportDisabled']
report={'status':'PASS_SCOPED_KEYBOARD_BRANCHES','scope':'Latest loaded native visible/nested summary records for nine desktop pages and seven analytical subviews at the per-case recorded desktop dimensions; not every option/device or spoken announcement.','cases':summary,'total_controls':130,'expected_disabled_controls':1,'enabled_open_close_cases':129,'analytical_tab_key_transitions':len(tabs),'planning_blank_source_bound_inputs':90,'raw_records_retained':len(results),'numeric_source_acceptance':False};(p/'branch-summary.json').write_text(json.dumps(report,indent=2),encoding='utf8')
start=json.loads((p/'startup.json').read_text());assert all(hashlib.sha256(Path(rel).read_bytes()).hexdigest()==digest for rel,digest in start['source_sha256'].items());assert all(hashlib.sha256(Path(rel).read_bytes()).hexdigest()==digest for rel,digest in start['protected_sha256'].items())
print('PASS:129 enabled branches +1 expected-disabled control,11 analytical-tab transitions,15 loaded scopes,90 blank Planning fields, unchanged application/protected hashes.')
