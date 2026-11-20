"""Independent source-to-result reconciliation, without importing the diagnosis code."""
import hashlib
import json
from collections import defaultdict
from decimal import Decimal as D
from pathlib import Path

HERE=Path(__file__).resolve().parent


def main():
    capture=json.loads((HERE/'capture.json').read_text())
    result=json.loads((HERE/'results.json').read_text())
    rows=capture['rows'];monthly={r['period']:r for r in rows['monthly']}
    reference=json.loads((HERE.parent/'seasonal_naive_comparison_20261118/live-evidence.json').read_text())
    checks=0
    for relative,digest in result['input_hashes'].items():
        assert hashlib.sha256((HERE.parent.parent/relative).read_bytes()).hexdigest()==digest;checks+=1
    for group in ['cells','days','provenance','documents','null_references']:
        assert len(rows[group])<50000;checks+=1
    eligible=sorted(p for p,r in monthly.items() if int(r['lines'])>=50)
    errors={}
    for p in [p for p in eligible if '2024-01'<=p<='2026-09']:
        prior=[q for q in eligible if q<p][-6:]
        pred=sum(D(monthly[q]['routine_php']) for q in prior)/6
        errors[p]=D(monthly[p]['routine_php'])-pred;checks+=1
    selected=sorted(errors,key=lambda p:-abs(errors[p]))[:5]
    assert selected==[f['period'] for f in result['findings']];checks+=1
    total_error=sum(map(abs,errors.values()))
    share=100*sum(abs(errors[p]) for p in selected)/total_error
    assert abs(share-D(result['top_five_absolute_error_share_pct']))<D('0.00000001');checks+=1
    for f in result['findings']:
        p=f['period'];prior=[q for q in eligible if q<p][-6:]
        assert abs(errors[p]-D(f['underforecast_php']))<D('0.00001');checks+=1
        now=[r for r in rows['cells'] if r['period']==p and r['large']=='0']
        prior_cells=[r for r in rows['cells'] if r['period'] in prior and r['large']=='0']
        assert sum(D(r['net_php']) for r in now)==D(f['actual_php']);checks+=1
        for dimension,name in [('buyer_label','buyer_contributions'),('product_label','all_label_contributions')]:
            observed=defaultdict(D)
            for r in now:observed[r[dimension]]+=D(r['net_php'])
            for r in prior_cells:observed[r[dimension]]-=D(r['net_php'])/6
            actual={r['label']:D(r['contribution_to_underforecast_php']) for r in f[name]}
            assert observed.keys()==actual.keys()
            for k,v in observed.items():assert abs(actual[k]-v)<D('0.00001');checks+=1
            assert abs(sum(observed.values())-errors[p])<D('0.00001');checks+=1
        count0=D(sum(int(r['lines']) for r in prior_cells))/6;count1=D(sum(int(r['lines']) for r in now))
        mean0=sum(D(r['net_php']) for r in prior_cells)/(6*count0);mean1=D(f['actual_php'])/count1
        assert abs((count1-count0)*(mean0+mean1)/2-D(f['count_effect_php']))<D('0.00001');checks+=1
        assert abs((mean1-mean0)*(count0+count1)/2-D(f['mean_line_value_effect_php']))<D('0.00001');checks+=1
        provenance=[r for r in rows['provenance'] if r['period']==p and r['large']=='0']
        assert sum(int(r['lines']) for r in provenance)==int(count1);checks+=1
        assert sum(int(r['lines']) for r in provenance if r['source_data_status']=='UNREVIEWED_SOURCE_EXPORT')==f['unreviewed_routine_lines'];checks+=1
        days=[D(r['routine_php']) for r in rows['days'] if r['period']==p]
        assert sum(days)==D(f['actual_php']);checks+=1
        assert abs(100*max(days)/sum(days)-D(f['top_day_share_of_routine_pct']))<D('0.00001');checks+=1
    latest=max(monthly)
    assert latest=='2026-09';checks+=1
    receipt={'status':'PASS','independent_assertions':checks,'latest_source_period':latest,'new_months_after_202609':0,
      'top_five_error_share_pct':str(share),'checks':['input identity','33 exact errors and rank','same-case concentration',
      'all signed label/buyer contributions','count/value decomposition','day/provenance controls'],
      'limitations':['Technical equality is not source completeness or approval.','No model experiment or WAPE reduction achieved.']}
    (HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n');print(json.dumps(receipt,indent=2))


if __name__=='__main__':main()
