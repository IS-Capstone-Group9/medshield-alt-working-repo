"""Exact signed attribution of five routine-PHP forecast misses; no model search."""
import csv
import hashlib
import json
from collections import defaultdict
from decimal import Decimal as D
from pathlib import Path

HERE = Path(__file__).resolve().parent
REFERENCE = HERE.parent / 'seasonal_naive_comparison_20261118/live-evidence.json'


def total(rows, field):
    return sum((D(r[field]) for r in rows), D(0))


def contributions(current, prior, key, mapping=None):
    current_values, prior_values = defaultdict(D), defaultdict(D)
    for row in current:
        label = row[key]
        if mapping is not None:
            label = mapping.get(label, 'UNMAPPED: ' + label)
        current_values[label] += D(row['net_php'])
    for rows in prior:
        for row in rows:
            label = row[key]
            if mapping is not None:
                label = mapping.get(label, 'UNMAPPED: ' + label)
            prior_values[label] += D(row['net_php'])
    prior_values = {k: v / D(6) for k, v in prior_values.items()}
    values = [{'label': k or '(blank recorded label)', 'actual_php': current_values.get(k,D(0)), 'reference_php': prior_values.get(k,D(0)),
               'contribution_to_underforecast_php': current_values.get(k,D(0)) - prior_values.get(k,D(0)),
               'absent_from_prior_six_recorded': k not in prior_values}
              for k in current_values.keys() | prior_values.keys()]
    return sorted(values, key=lambda r: -r['contribution_to_underforecast_php'])


def diagnose(capture, reference):
    rows = capture['rows']
    assert capture['source']['dataset_id'] == reference['source']['dataset_id']
    assert capture['source']['fact_version'] == reference['source']['fact_version']
    monthly = {r['period']: r for r in rows['monthly']}
    assert len(monthly) == len(rows['monthly'])
    for h in reference['history']:
        current = monthly.get(h['period'])
        assert h['recorded'] == (current is not None and int(current['lines']) >= 50)
        if h['recorded']:
            assert abs(D(str(h['actual'])) - D(current['routine_php'])) < D('0.00001')
    periods = sorted(p for p, r in monthly.items() if int(r['lines']) >= 50)
    cases = []
    for point in reference['points']:
        if point['stage'] != 'retrospective':
            continue
        p = point['period']
        training = [q for q in periods if q < p][-6:]
        predicted = sum((D(monthly[q]['routine_php']) for q in training), D(0)) / 6
        actual = D(monthly[p]['routine_php'])
        assert abs(predicted-D(str(point['mean_6']))) < D('0.00001')
        cases.append({'period': p, 'prior_periods': training, 'actual_php': actual, 'prediction_php': predicted,
                      'underforecast_php': actual-predicted, 'absolute_error_php': abs(actual-predicted)})
    denominator = sum(abs(r['actual_php']) for r in cases)
    ae = sum(r['absolute_error_php'] for r in cases)
    selected = sorted(cases, key=lambda r: -r['absolute_error_php'])[:5]
    families = capture['family_mapping']['families']
    routine = defaultdict(list)
    for row in rows['cells']:
        if row['large'] == '0':
            routine[row['period']].append(row)
    for p in [q for q in periods if q >= '2024-01']:
        assert abs(total(routine[p], 'net_php')-D(monthly[p]['routine_php'])) < D('0.00001'), p
        all_cells = [r for r in rows['cells'] if r['period'] == p]
        source = [r for r in rows['provenance'] if r['period'] == p]
        day = [r for r in rows['days'] if r['period'] == p]
        assert total(source, 'net_php') == total(all_cells, 'net_php'), p
        assert sum(int(r['lines']) for r in all_cells) == int(monthly[p]['lines'])
        assert sum(int(r['lines']) for r in source) == int(monthly[p]['lines'])
        assert total(day, 'routine_php') == total(routine[p], 'net_php')
    findings = []
    for c in selected:
        p = c['period']; current = routine[p]; prior = [routine[q] for q in c['prior_periods']]
        by_label = contributions(current, prior, 'product_label')
        by_family = contributions(current, prior, 'product_label', families)
        by_buyer = contributions(current, prior, 'buyer_label')
        for breakdown in [by_label, by_family, by_buyer]:
            assert abs(sum(r['contribution_to_underforecast_php'] for r in breakdown) - c['underforecast_php']) < D('0.00001')
        n1 = D(sum(int(r['lines']) for r in current))
        n0 = D(sum(sum(int(r['lines']) for r in rs) for rs in prior))/6
        a1, a0 = c['actual_php']/n1, c['prediction_php']/n0
        count_effect, value_effect = (n1-n0)*(a1+a0)/2, (a1-a0)*(n1+n0)/2
        assert abs(count_effect+value_effect-c['underforecast_php']) < D('0.00001')
        dates = sorted([r for r in rows['days'] if r['period'] == p], key=lambda r: -D(r['routine_php']))
        source = [r for r in rows['provenance'] if r['period'] == p and r['large'] == '0']
        unreviewed = sum(int(r['lines']) for r in source if r['source_data_status'] == 'UNREVIEWED_SOURCE_EXPORT')
        docs = next((r for r in rows['documents'] if r['period'] == p and r['large'] == '0'), None)
        prior_documents = [r for r in rows['documents'] if r['period'] in c['prior_periods'] and r['large'] == '0']
        mean_prior_documents = D(sum(int(r['documents']) for r in prior_documents))/6
        null_docs = next((r for r in rows['null_references'] if r['period'] == p), None)
        known_doc_net = D(docs['net_php']) if docs else D(0)
        null_net = D(null_docs['routine_php']) if null_docs else D(0)
        assert abs(known_doc_net+null_net-c['actual_php']) < D('0.00001')
        large_net = total([r for r in rows['cells'] if r['period']==p and r['large']=='1'],'net_php')
        findings.append({**c, 'share_of_all_absolute_error_pct':100*c['absolute_error_php']/ae,
          'routine_lines': int(n1), 'reference_mean_routine_lines': n0,
          'mean_net_per_routine_line_php': a1, 'reference_mean_net_per_line_php': a0,
          'count_effect_php': count_effect, 'mean_line_value_effect_php':value_effect,
          'first_in_six_month_window_label_php': sum(r['actual_php'] for r in by_label if r['absent_from_prior_six_recorded']),
          'first_in_six_month_window_family_php': sum(r['actual_php'] for r in by_family if r['absent_from_prior_six_recorded']),
          'unmapped_labels': sorted({r['product_label'] for r in current if r['product_label'] not in families}),
          'top_label_contributions': by_label[:5], 'top_family_contributions': by_family[:5],
          'buyer_contributions': by_buyer, 'all_label_contributions': by_label,
          'top_routine_delivery_days': dates[:3], 'top_day_share_of_routine_pct':100*D(dates[0]['routine_php'])/c['actual_php'],
          'routine_document_summary':docs,'null_reference_lines':int(null_docs['lines']) if null_docs else 0,
          'reference_mean_routine_documents':mean_prior_documents,
          'mean_routine_document_php':known_doc_net/D(docs['documents']) if docs else None,
          'reference_mean_routine_document_php':sum((D(r['net_php']) for r in prior_documents),D(0))/(mean_prior_documents*6) if mean_prior_documents else None,
          'null_reference_routine_php':null_net,'excluded_large_php':large_net,
          'unreviewed_routine_lines':unreviewed,'unreviewed_routine_line_pct':100*D(unreviewed)/n1,
          'source_file_count':len({r['source_file_sha256'] for r in source}),
          'source_statuses': sorted({r['source_data_status'] for r in source})})
    return {'status':'diagnosed_retrospective_only', 'source':capture['source'], 'reference_cases':33,
      'wape_pct':100*ae/denominator,'normalized_bias_pct':100*sum(c['prediction_php']-c['actual_php'] for c in cases)/denominator,
      'top_five_absolute_error_share_pct':100*sum(c['absolute_error_php'] for c in selected)/ae,
      'family_mapping':{k:v for k,v in capture['family_mapping'].items() if k!='families'},'all_case_errors':cases,'findings':findings,
      'forecast_approved':False,'procurement_approved':False,'source_mutated':False,'challenger_fitted':False}


def main():
    capture=json.loads((HERE/'capture.json').read_text(encoding='utf-8'))
    reference=json.loads(REFERENCE.read_text(encoding='utf-8'))
    result=diagnose(capture,reference)
    result['input_hashes']={str(p.relative_to(HERE.parent.parent)):hashlib.sha256(p.read_bytes()).hexdigest()
      for p in [HERE/'capture.json',REFERENCE,HERE/'PROTOCOL.md',Path(__file__)]}
    (HERE/'results.json').write_text(json.dumps(result,indent=2,default=str)+'\n',encoding='utf-8')
    fields=['period','actual_php','prediction_php','underforecast_php','share_of_all_absolute_error_pct','routine_lines',
      'reference_mean_routine_lines','count_effect_php','mean_line_value_effect_php','first_in_six_month_window_label_php',
      'first_in_six_month_window_family_php','unreviewed_routine_line_pct','top_day_share_of_routine_pct']
    with (HERE/'five_misses.csv').open('w',encoding='utf-8',newline='') as fh:
        writer=csv.DictWriter(fh,fieldnames=fields,extrasaction='ignore');writer.writeheader();writer.writerows(result['findings'])
    print(json.dumps({'wape_pct':result['wape_pct'],'top_five_error_share_pct':result['top_five_absolute_error_share_pct'],
      'findings':[{k:v for k,v in f.items() if k not in ['all_label_contributions','top_label_contributions','top_family_contributions','top_routine_delivery_days','buyer_contributions']}
        | {'top_buyers':[(r['label'],r['contribution_to_underforecast_php']) for r in f['buyer_contributions'][:3]],
           'top_families':[(r['label'],r['contribution_to_underforecast_php']) for r in f['top_family_contributions'][:3]]} for f in result['findings']]},indent=2,default=str))


if __name__=='__main__':main()
