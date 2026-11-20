"""Reconstruct exact sparse product financial partitions for explicit offline research."""
from collections import defaultdict
from datetime import datetime,timezone
from decimal import Decimal
import hashlib
import importlib.util
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent


def main():
    previous=ROOT/'outputs/forecast_alternatives_20261101/source/categories-offline.json'
    receipt=json.loads(previous.read_bytes())
    for path,digest in receipt['input_sha256'].items():
        assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest()==digest,'Reconstruction input changed'
    parser=ROOT/'databricks_updated_2/medshield_project/original_source_20261026/01_original_sales_bronze_20261026.py'
    spec=importlib.util.spec_from_file_location('product_original_reconstruction',parser)
    module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
    bundle=module.original_bundle(ROOT/'databricks_updated_2/medshield_project_csv')
    assessed=module.assess_bundle(bundle['raw'])
    acceptance=ROOT/'databricks_updated_2/category_releases/category_b160d6aad4376d64/category_acceptance.json'
    gold=module.gold_candidates(assessed,json.loads(acceptance.read_bytes()),bundle['files'])['itemized']
    company_path=ROOT/'outputs/wp4_forecast_tournament_20261030/source.json'
    so2_path=ROOT/'outputs/original_so2_20261027/source.json'
    source=json.loads(company_path.read_bytes());so2=json.loads(so2_path.read_bytes())
    expected={r['month'][:7]:r for r in source['monthly'] if r['month'][:7]>='2020-01'}
    components={r['month'][:7]:r for r in so2['queries']['company_months']['rows']}
    control=defaultdict(lambda:dict(records=0,eligible=0,positive=Decimal(0),negative=Decimal(0)))
    products=defaultdict(lambda:defaultdict(lambda:Decimal(0)))
    for row in gold:
        period=str(row['date_delivered'])[:7]
        if period not in expected:continue
        c=control[period];c['records']+=1
        if not row['is_net_sales_technically_eligible']:continue
        c['eligible']+=1
        value=Decimal(str(row['net_sales']))
        key=row['product_key']
        if value>0:
            c['positive']+=value;products[key][period]+=value
        elif value<0:c['negative']+=value
        else:products[key][period]+=Decimal(0)
    checks=0
    for period,row in expected.items():
        c=control[period]
        assert c['records']==int(row['source_records'])
        assert c['eligible']==int(row['net_eligible_records'])
        assert c['positive']+c['negative']==Decimal(str(row['net_sales_php']))
        assert c['positive']==Decimal(components[period]['positive_revenue'])
        assert c['negative']==Decimal(components[period]['negative_revenue'])
        checks+=5
    assert len(control)==81
    paths=[previous,company_path,so2_path,Path(__file__)]
    hashes={**receipt['input_sha256'],**{p.relative_to(ROOT).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}}
    result=dict(source_identity=source['source_identity'],source='offline_original_reconstruction_reconciled_to_retained_gold',
        generated_at=datetime.now(timezone.utc).isoformat(),input_sha256=hashes,
        company_controls=[dict(month=p,records=c['records'],eligible_records=c['eligible'],positive_php=str(c['positive']),negative_php=str(c['negative'])) for p,c in sorted(control.items())],
        products={key:{p:str(value) for p,value in sorted(series.items())} for key,series in sorted(products.items())},
        checks=checks,months=81,contracts_excluded=True,fresh_warehouse_query=False,
        source_completeness=False,historical_vintage_verified=False,physical_units_approved=False,model_publication_approved=False)
    with (HERE/'source.json').open('x',encoding='utf-8') as h:json.dump(result,h,indent=2,ensure_ascii=False,allow_nan=False);h.write('\n')
    print(json.dumps(dict(status='PRODUCT_FINANCIAL_SOURCE_PASS',months=81,products=len(products),controls=checks)))


if __name__=='__main__':main()
