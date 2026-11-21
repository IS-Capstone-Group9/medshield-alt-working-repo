"""Independent normalization, power-iteration AHP and rank-correlation checks."""
import csv,hashlib,json,math
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
p=json.loads((HERE/'synthetic-input.json').read_bytes());r=json.loads((HERE/'fixture/results.json').read_bytes())
assert hashlib.sha256((HERE/'synthetic-input.json').read_bytes()).hexdigest()==r['input_sha256']
assert hashlib.sha256((ROOT/'services/analytics_service/jobs/run_ahp_mcda_sensitivity.py').read_bytes()).hexdigest()==r['job_sha256']
assert hashlib.sha256((ROOT/'services/analytics_service/planning_research.py').read_bytes()).hexdigest()==r['method_sha256']
matrix=p['pairwise_matrix'];w=[1/3]*3
for _ in range(200):
    nextw=[sum(matrix[i][j]*w[j] for j in range(3)) for i in range(3)];total=sum(nextw);w=[v/total for v in nextw]
lam=sum(sum(matrix[i][j]*w[j] for j in range(3))/w[i] for i in range(3))/3
cr=max(0,(lam-3)/2)/.58
assert cr<.1 and abs(cr-r['ahp']['consistency_ratio'])<1e-10
assert all(abs(a-b)<1e-10 for a,b in zip(w,r['ahp']['weights']))
rows=sorted(p['items'],key=lambda x:x['product_key']);checks=5
def quantile(values,q):
    values=sorted(values);position=(len(values)-1)*q;lo=math.floor(position);hi=math.ceil(position)
    return values[lo]+(values[hi]-values[lo])*(position-lo)
def normalize(values):
    lo,hi=min(values),max(values)
    return [0 if hi==lo else (v-lo)/(hi-lo)*100 for v in values]
growth=[(x['matched_target_net']-x['matched_base_net'])/x['matched_base_net']*100 for x in rows]
p5,p95=quantile(growth,.05),quantile(growth,.95)
c1=normalize([math.log(x['revenue_12m']) for x in rows]);clipped=[max(p5,min(p95,g)) for g in growth];c2=normalize(clipped)
data=[[c1[i],c2[i],min(x['dii']/p['dii_scale_ceiling'],1)*100] for i,x in enumerate(rows)]
assert abs(p5-r['normalization']['winsor_p5'])<1e-9 and abs(p95-r['normalization']['winsor_p95'])<1e-9
def scoring(weights):return [sum(v*t for v,t in zip(row,weights)) for row in data]
def ranks(values):
    ordered=sorted(range(len(values)),key=lambda i:-values[i]);result=[None]*len(values);i=0
    while i<len(values):
        j=i+1
        while j<len(values) and values[ordered[j]]==values[ordered[i]]:j+=1
        for pos in ordered[i:j]:result[pos]=(i+1+j)/2
        i=j
    return result
def pearson(a,b):
    am=sum(a)/len(a);bm=sum(b)/len(b)
    denominator=math.sqrt(sum((v-am)**2 for v in a)*sum((v-bm)**2 for v in b))
    return None if not denominator else sum((x-am)*(y-bm) for x,y in zip(a,b))/denominator
base=scoring(w);base_ranks=ranks(base);top=set(sorted(range(len(base)),key=lambda i:(-base[i],rows[i]['product_key']))[:10])
for i,row in enumerate(rows):
    saved=next(x for x in r['rankings'] if x['product_key']==row['product_key'])
    for key,value in zip(('revenue_score','growth_score','outbreak_score'),data[i]):assert abs(saved[key]-value)<1e-9;checks+=1
    assert abs(saved['mcda_score']-base[i])<1e-9;checks+=1
    assert saved['score_rank']==base_ranks[i];checks+=1
factors=[]
for i in range(3):
    for multiplier in (.8,1.2):
        v=[1.,1.,1.];v[i]=multiplier;factors.append((f'criterion_{i}_{multiplier}',v))
for first in (.8,.9,1.,1.1,1.2):
    for second in (.8,.9,1.,1.1,1.2):factors.append((f'grid_{first}_{second}',[first,second,1.]))
assert len(r['probes'])==len(factors)==31
independent=[]
for (name,factor),saved in zip(factors,r['probes']):
    changed=[v*f for v,f in zip(w,factor)];changed=[v/sum(changed) for v in changed]
    scores=scoring(changed);rho=pearson(base_ranks,ranks(scores));independent.append(rho)
    selected=set(sorted(range(len(scores)),key=lambda i:(-scores[i],rows[i]['product_key']))[:10])
    overlap=len(top&selected)/10*100
    assert saved['probe']==name and all(abs(a-b)<1e-10 for a,b in zip(changed,saved['weights']));checks+=1
    assert abs(saved['spearman_rho']-rho)<1e-10;checks+=1
    assert saved['top_k_overlap_pct']==overlap;checks+=1
assert r['sensitivity_gate_passed']==all(v is not None and v>=.85 for v in independent)
for filename,key in [('T10.2_mcda_priority_ranking.csv','rankings'),('T10.3_weight_perturbation_spearman.csv','probes')]:
    with (HERE/'fixture'/filename).open(encoding='utf-8-sig',newline='') as f:saved=list(csv.DictReader(f))
    assert len(saved)==len(r[key]);checks+=1
    assert all(x['dataset_id']==r['dataset_id'] and x['input_sha256']==r['input_sha256'] and x['evidence_label']=='Simulated' and x['business_publication_approved']=='False' for x in saved);checks+=1
readiness=json.loads((HERE/'real-readiness/results.json').read_bytes());raw=ROOT/'outputs/original_so2_20261027/source.json'
assert hashlib.sha256(raw.read_bytes()).hexdigest()==readiness['source_sha256']==readiness['input_sha256']
source=json.loads(raw.read_bytes());assert readiness['recorded_labels']==len({x['product_key'] for x in source['queries']['products']['rows']})==5693
assert readiness['rankings'] is None and readiness['disease_score'] is None and readiness['stability_measured'] is False
assert not r['business_publication_approved'] and not r['full_wp10_complete'] and not readiness['full_wp10_complete']
receipt=dict(status='PASS_WP10_SYNTHETIC_METHOD_AND_REAL_UNAVAILABILITY',checks=checks,probes=31,
             synthetic_minimum_rho=min(independent),company_rankings_verified=False,whole_wp10_complete=False)
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
