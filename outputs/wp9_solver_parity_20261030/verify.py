"""Separate enumeration over the five proof domains; no solver imports."""
from datetime import date,timedelta
from fractions import Fraction
from itertools import product
import argparse,hashlib,json
from math import ceil
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--execution',type=Path,default=HERE/'verified',help='Explicit versioned run; original evidence is never replaced')
args=parser.parse_args()
result=json.loads((args.execution/'results.json').read_bytes())
for name,expected in result['code_sha256'].items():assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==expected,name
fixtures=json.loads((ROOT/'config/solver_proof_cases.json').read_bytes())
checks=0
for case,observed in zip(fixtures['cases'],result['rows']):
    feasible=[]
    for counts in product(*(range(item['max_packs']+1) for item in case['items'])):
        if sum(n*i['pack_cost_cents'] for n,i in zip(counts,case['items']))>case['budget_cents']:continue
        fulfilled=[];valid=True
        for n,item in zip(counts,case['items']):
            if case['kind']=='dated':
                remaining=n*item['pack'];taken=0;expired=0
                for d,demand in enumerate(case['daily_demand']):
                    day=date.fromisoformat(case['as_of'])+timedelta(days=d)
                    if day>=date.fromisoformat(case['expiry']):expired+=remaining;remaining=0
                    if date.fromisoformat(case['arrival'])<=day<date.fromisoformat(case['expiry']):
                        amount=min(demand,remaining);taken+=amount;remaining-=amount
                valid &= expired<=case['maximum_expired_units']
            else:taken=min(item['demand'],item['available']+n*item['pack'])
            valid &= taken>=ceil(Fraction(item['demand'])*Fraction(str(case['minimum_pct']))/100)
            fulfilled.append(taken)
        if valid:
            objective=sum(Fraction(i['score']*f,i['demand']) for i,f in zip(case['items'],fulfilled))/sum(i['score'] for i in case['items'])
            feasible.append((objective,list(counts)))
    if not feasible:expected=dict(status='infeasible',packs=None,objective=None)
    else:
        best=max(x[0] for x in feasible);optima=[n for value,n in feasible if value==best];assert len(optima)==1
        expected=dict(status='optimal',packs=optima[0],objective=str(best))
    for engine in ('typescript','scipy','pulp'):
        for key,value in expected.items():assert observed[engine][key]==value,(case['id'],engine,key);checks+=1
assert len(result['rows'])==5 and result['operational_approval'] is False
receipt=dict(status='PASS_INDEPENDENT_FIVE_CASE_ENUMERATION',checks=checks,cases=5,company_data=False,execution_path=str(args.execution.resolve().relative_to(ROOT)))
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
