from pathlib import Path
import csv,json,hashlib
from decimal import Decimal
out=Path('outputs/final_qa_panels_20261031');rows=list(csv.DictReader((out/'planning-actual.csv').open(encoding='utf-8-sig',newline='')))
assert len(rows)==5
for row in rows:
 for field,value in {'demand':10,'stock':0,'reserve':0,'units_per_pack':1,'supplier_max_packs':20,'buy_packs':10,'buy_units':10,'fulfilled':10,'unmet':0,'horizon_months':3}.items():assert Decimal(row[field])==value,(field,row[field])
 assert Decimal(row['cost_per_pack_pesos'])==Decimal('.50');assert Decimal(row['spend_pesos'])==Decimal('5.00')
 for field in ['operational_inputs_verified','procurement_execution_approved','expiry_outcome_measured']:assert row[field]=='false'
assert sum(Decimal(row['spend_pesos']) for row in rows)==25
old=Path('outputs/final_qa_continuation_20261031/native/regional-recovered.csv');new=out/'regional-actual.csv';assert old.read_bytes()==new.read_bytes()
report={'status':'PASS','planning':{'rows':len(rows),'expected_total_units':50,'observed_total_units':sum(int(row['buy_units']) for row in rows),'expected_spend_php':'25.00','observed_spend_php':str(sum(Decimal(row['spend_pesos']) for row in rows)),'assumptions':'explicit synthetic QA inputs only; independently hand-solvable 5 x 10 x 0.50; no operational facts or optimality claim'},'regional':{'byte_identical_to':str(old),'sha256':hashlib.sha256(new.read_bytes()).hexdigest()},'files':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in [out/'planning-actual.csv',new]}}
(out/'download-verification.json').write_text(json.dumps(report,indent=2),encoding='utf8');print(json.dumps(report))
