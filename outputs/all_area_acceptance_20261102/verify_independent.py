from pathlib import Path
from decimal import Decimal
import csv,json,hashlib
root=Path('outputs/all_area_acceptance_20261102')
areas=['QUEZON','BATANGAS','CAVITE','LOWER CAVITE','LAGUNA','MARINDUQUE','ALBAY','CAM NORTE','CAM SUR']
expected=json.loads(Path('outputs/delivery_area_20261102/live-source.json').read_text(encoding='utf-8-sig'))
checks=0;downloads=0;summaries=[]
for directory in root.glob('all-nine-final-browser/*'):
    if not directory.is_dir() or not (directory/'validated-api.json').exists():continue
    data=json.loads((directory/'validated-api.json').read_text(encoding='utf-8'))
    assert data['regional']['source']==expected['regional']['source'];assert data['area_months']==expected['area_months'];checks+=2
    coverage=list(csv.DictReader((directory/'coverage.csv').open(encoding='utf-8-sig',newline='')))
    assert [r['area'] for r in coverage]==areas;checks+=1
    for area in areas:
        raw={r['period']:r for r in data['area_months'] if r['area']==area}
        observed=sorted(p for p,r in raw.items() if r['net_sales_php'] is not None)
        indices=[int(p[:4])*12+int(p[5:])-1 for p in observed]
        run=longest=0;previous=None
        for index in indices:run=run+1 if previous is not None and index==previous+1 else 1;longest=max(longest,run);previous=index
        r=next(r for r in coverage if r['area']==area)
        for key,value in {'first_eligible_month':observed[0],'latest_eligible_month':observed[-1],'observed_history_months':str(len(observed)),'longest_contiguous_months':str(longest),'stl_history_eligible':str(longest>=36).lower()}.items():assert r[key]==value;checks+=1
        selected=[p for p in observed if '2026-01'<=p<='2026-09'];matched=[p for p in selected if '2025'+p[4:] in observed]
        assert r['selected_observed_months']==str(len(selected));assert r['own_matched_yoy_months']==str(len(matched));checks+=2
        path=directory/(area.replace(' ','_')+'.csv');exported=list(csv.DictReader(path.open(encoding='utf-8-sig',newline='')));downloads+=1
        assert len(exported)==117;checks+=1
        for row in exported:
            source=raw.get(row['period'])
            for target,key in [('net_sales_php','net_sales_php'),('supported_gross_profit_php','gross_profit_php'),('paired_margin_revenue_php','margin_revenue_basis_php'),('records','records'),('net_eligible_records','net_eligible_records'),('margin_eligible_records','margin_eligible_records')]:
                value=source[key] if source else None
                assert row[target]==('' if value is None else str(value));checks+=1
            assert row['area']==area and row['display_year']=='history';assert row['included_common_period']==str(row['period'] in observed).lower();checks+=2
        for column in ['net_sales_php','supported_gross_profit_php','paired_margin_revenue_php']:
            key={'supported_gross_profit_php':'gross_profit_php','paired_margin_revenue_php':'margin_revenue_basis_php'}.get(column,column)
            actual=sum((Decimal(r[column]) for r in exported if r[column]),Decimal(0));wanted=sum((Decimal(r[key]) for r in raw.values() if r[key] is not None),Decimal(0));assert actual==wanted;checks+=1
        if len(summaries)<9:summaries.append(dict(area=area,observed_months=len(observed),latest=observed[-1],longest_continuous_months=longest,unavailable_2026_months=9-len(selected),missing_history_months=117-len(observed),current_delivery_status='unknown',source_completeness='unknown'))
assert downloads==18,downloads
result=dict(status='PASS',checks=checks,historical_downloads=downloads,coverage_downloads=2,area_count=9,source_identity=expected['regional']['source'],areas=summaries)
(root/'independent-checks.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
queue=[]
for row in summaries:queue.append(dict(label=row['area'],issue='Observation gaps / latest coverage',evidence=f"{row['missing_history_months']} unavailable historical months; {row['unavailable_2026_months']}/9 unavailable Jan-Sep2026; latest {row['latest']}",owner='Sales source owner / data steward',required_action='Review dated submissions and permitted delivery records; establish missing submission versus observed no delivery before any coverage change',status='PENDING_SOURCE_EVIDENCE'))
for label in expected['regional']['unallocated_labels']:
    ambiguous=label in ['BICOL','MINDORO','EAST','EASTERN']
    queue.append(dict(label=label,issue='Unresolved geography' if ambiguous else 'Separate nongeographic/accounting source bucket',evidence='Unallocated in the validated nine-label mapping',owner='Sales source owner / data steward',required_action='Obtain dated delivery-location evidence and reviewed mapping; retain unallocated meanwhile' if ambiguous else 'Retain separate; do not infer delivery geography from channel/accounting category',status='PENDING_SOURCE_EVIDENCE' if ambiguous else 'RETAIN_SEPARATE'))
with (root/'source-review-queue.csv').open('w',encoding='utf-8',newline='') as file:
    writer=csv.DictWriter(file,fieldnames=list(queue[0]));writer.writeheader();writer.writerows(queue)
print(json.dumps(dict(status='PASS',checks=checks,historical_downloads=downloads,coverage_downloads=2,review_queue_rows=len(queue))))


# Separate expected calculations for each area versus Quezon in every supported year.
grid=json.loads((root/'comparison-grid.json').read_text(encoding='utf-8-sig'))
assert len(grid)==90
grid_checks=0
all_rows=expected['area_months']
for case in grid:
    selected=list(dict.fromkeys([case['area'],'QUEZON']));year=case['year']
    eligible={area:{r['period']:r for r in all_rows if r['area']==area and r['net_sales_php'] is not None} for area in selected}
    common=sorted(set.intersection(*[{p for p in eligible[area] if p.startswith(str(year)+'-')} for area in selected]))
    matched=[p for p in common if all(str(year-1)+p[4:] in eligible[area] for area in selected)]
    assert case['common']==common;assert case['matched']==matched;grid_checks+=2
    for a in case['areas']:
        source=[r for r in all_rows if r['area']==a['area'] and r['period'] in common]
        for key in ['net_sales_php','gross_profit_php','margin_revenue_basis_php']:
            values=[Decimal(r[key]) for r in source if r[key] is not None];want=sum(values) if values else None
            got=Decimal(a['summary'][key]) if a['summary'][key] is not None else None;assert got==want;grid_checks+=1
        target=sum((Decimal(eligible[a['area']][p]['net_sales_php']) for p in matched),Decimal(0)) if matched else None
        previous=sum((Decimal(eligible[a['area']][str(year-1)+p[4:]]['net_sales_php']) for p in matched),Decimal(0)) if matched else None
        for key,want in [('current',target),('previous',previous),('change',target-previous if target is not None else None)]:
            got=Decimal(a[key]) if a[key] is not None else None;assert got==want;grid_checks+=1
result['comparison_grid_cases']=len(grid);result['comparison_grid_checks']=grid_checks
(root/'independent-checks.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(json.dumps(dict(comparison_grid_cases=len(grid),comparison_grid_checks=grid_checks)))

