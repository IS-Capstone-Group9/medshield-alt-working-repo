"""Reconcile saved research only. Never fit, publish, or supply runtime analytics."""
import csv
import hashlib
import json
from collections import Counter
from datetime import datetime, timezone, timedelta
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(__file__).resolve().parent
sources = {}
checks = 0


def read(relative):
    raw = (ROOT / relative).read_bytes()
    sources[relative] = hashlib.sha256(raw).hexdigest()
    return json.loads(raw)


def check(ok, message):
    global checks
    if not ok:
        raise AssertionError(message)
    checks += 1


def near(actual, expected, label):
    check(actual is None if expected is None else actual is not None and
          abs(float(actual) - float(expected)) <= max(1e-7, abs(float(expected)) * 1e-10), label)


def month(value):
    return int(value[:4]) * 12 + int(value[5:7])


def score(points, actual_key='actual', prediction_key='prediction'):
    valid = [p for p in points if p[prediction_key] is not None]
    errors = [Decimal(str(p[prediction_key])) - Decimal(str(p[actual_key])) for p in valid]
    n, absolute = len(valid), sum(map(abs, errors), Decimal(0))
    denominator = sum((abs(Decimal(str(p[actual_key]))) for p in valid), Decimal(0))
    signed = sum(errors, Decimal(0))
    return dict(n=n, mae=float(absolute/n) if n else None,
                rmse=float((sum((e*e for e in errors), Decimal(0))/n).sqrt()) if n else None,
                wape=float(100*absolute/denominator) if denominator else None,
                bias=float(signed/n) if n else None,
                normalized_bias=float(100*signed/denominator) if denominator else None)


def write_csv(name, rows):
    with (OUT/name).open('w', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


forecast = []


def tournament(series, data):
    points = data['predictions']
    check(len({(p['stage'], p['model_id'], p['origin_period'], p['lead_months']) for p in points}) == len(points), 'unique forecast cases')
    for p in points:
        check(month(p['target_period'])-month(p['origin_period']) == p['lead_months'], 'calendar lead')
        check(p['prediction'] is not None or bool(p['missing_reason']), 'missing reason')
    for stage in ['development', 'retrospective_audit', 'inspected_extension']:
        for lead in [1, 3, 6]:
            selection = next(s for s in data['selections'] if s['lead_months'] == lead)
            for model in sorted({p['model_id'] for p in points}):
                group = [p for p in points if (p['stage'], p['lead_months'], p['model_id']) == (stage, lead, model)]
                metrics = score(group)
                report = next((r for r in data['reports'] if (r['stage'], r['lead_months'], r['model_id']) == (stage, lead, model)), None)
                if metrics['n']:
                    check(report is not None, 'supported group report exists')
                    for metric, value in metrics.items():
                        near(value, report['scored'][metric], 'retained '+metric)
                    mase = sum((abs(Decimal(str(p['prediction']))-Decimal(str(p['actual'])))/Decimal(str(p['mase_scale'])) for p in group if p['prediction'] is not None), Decimal(0))/metrics['n']
                    near(mase, report['common_scaled_error']['mase'], 'origin-local MASE arithmetic')
                else:
                    mase = None
                forecast.append(dict(series=series, unit='PHP', stage=stage, lead_months=lead, model=model,
                                     expected_n=len(group), **metrics, mase=float(mase) if mase is not None else None,
                                     availability='complete' if metrics['n']==len(group) else 'unavailable_or_partial',
                                     missing_reasons='; '.join(sorted({p['missing_reason'] for p in group if p['prediction'] is None})),
                                     development_reference=selection['model_id'], selection_status=selection['status'],
                                     publication_approved=False, operational_approval=False))


company = read('outputs/wp4_new_tournament_20261030/results.json')
regional = read('outputs/wp4_territorial_research_20261031/run/results.json')
eligibility = read('outputs/wp4_territorial_research_20261031/run/eligibility.json')
tournament('Company itemized all buyers', company)
for region in regional['regions']:
    tournament(region['region']+' confirmed delivery', region)
for region in eligibility:
    check(region['expected_months'] - region['observed_eligible_months'] == len(region['missing_months']), 'regional missing calendar')
    if region['status'] != 'eligible_financial_research':
        for lead in [1, 3, 6]:
            forecast.append(dict(series=region['region']+' confirmed delivery', unit='PHP', stage='registered_history', lead_months=lead,
                                 model='all_registered_recipes', expected_n=None, n=0, mae=None, rmse=None, wape=None, bias=None,
                                 normalized_bias=None, mase=None, availability=region['status'],
                                 missing_reasons=f"{region['observed_eligible_months']}/{region['expected_months']} observed eligible months; missing months are unavailable, not zero",
                                 development_reference=None, selection_status='not_evaluated', publication_approved=False, operational_approval=False))

pilot = read('outputs/bupiright_research_connection_20261027/artifact.json')
for report in pilot['results']['metrics']:
    cases = [p for p in pilot['results']['cases'] if (p['lead'],p['method']) == (report['lead'],report['method'])]
    for p in cases:
        check(month(p['target_month'])-month(p['origin']) == p['lead'], 'unit pilot calendar lead')
    metrics = score(cases, 'actual_ampoules', 'predicted_ampoules')
    for key, saved in [('n','cases'),('mae','MAE_ampoules'),('rmse','RMSE_ampoules'),('wape','WAPE_percent'),('bias','mean_signed_error_ampoules')]:
        near(metrics[key], report[saved], 'pilot '+key)
    forecast.append(dict(series='BUPIRIGHT two exact 4 mL labels; HOSPITAL', unit='recorded ampoules', stage='retrospective_18_month_window',
                         lead_months=report['lead'], model=report['method'], expected_n=len(cases), **metrics, mase=None,
                         availability='complete_bounded_pilot', missing_reasons='', development_reference=None,
                         selection_status='no_method_selected', publication_approved=False, operational_approval=False))

abc = read('outputs/wp6_abc_ui_20261031/artifact.json')
abc_rows = []
for group in abc['scores']:
    cases = [p for p in abc['cases'] if p['stage']==group['stage'] and p['model_id']==group['model_id'] and
             (group['cohort']=='all' or p['cohort']==group['cohort'])]
    check(len(cases)==group['samples'], 'ABC cohort support')
    counts = Counter((p['actual'],p['predicted']) for p in cases)
    matrix = [[counts[a,b] for b in 'ABC'] for a in 'ABC']
    check(matrix==group['confusion_matrix'], 'ABC confusion')
    f1, recalls = [], []
    for label in 'ABC':
        actual = sum(counts[label,b] for b in 'ABC')
        predicted = sum(counts[a,label] for a in 'ABC')
        true = counts[label,label]
        precision = true/predicted if predicted else None
        recall = true/actual if actual else None
        value = 2*true/(actual+predicted) if actual+predicted else None
        for key, result in [('support',actual),('predicted',predicted),('precision',precision),('recall',recall),('f1',value)]:
            near(result, group['per_class'][label][key], 'ABC '+key)
        if value is not None:f1.append(value)
        if recall is not None:recalls.append(recall)
    near(sum(f1)/len(f1) if f1 else None, group['macro_f1'], 'macro F1')
    near(sum(recalls)/len(recalls) if recalls else None, group['balanced_accuracy'], 'balanced accuracy')
    near(sum(counts[a,a] for a in 'ABC')/len(cases) if cases else None, group['accuracy'], 'accuracy')
    per_class = {label+'_'+key:group['per_class'][label][key] for label in 'ABC' for key in ['support','predicted','precision','recall','f1']}
    abc_rows.append(dict(stage=group['stage'], model=group['model_id'], cohort=group['cohort'], n=len(cases),
                         macro_f1=group['macro_f1'], balanced_accuracy=group['balanced_accuracy'], accuracy=group['accuracy'],
                         **per_class,
                         confusion_matrix=json.dumps(matrix), availability='evaluated' if cases else 'empty_evaluated_cohort',
                         selected_baseline=abc['selection']['model_id'], publication_approved=False))
for stage in ['retrospective_test_2025','partial_2026_extension']:
    for model in ['xgb_depth_2','xgb_depth_3']:
        check(not any(p['stage']==stage and p['model_id']==model for p in abc['cases']), 'no invented held-out challenger')
        abc_rows.append(dict(stage=stage,model=model,cohort='all',n=None,macro_f1=None,balanced_accuracy=None,accuracy=None,
                             **{label+'_'+key:None for label in 'ABC' for key in ['support','predicted','precision','recall','f1']},
                             confusion_matrix='',availability='not_evaluated_validation_only_challenger',
                             selected_baseline=abc['selection']['model_id'],publication_approved=False))

write_csv('forecast_series_model_lead_matrix.csv', forecast)
write_csv('abc_comparative_matrix.csv', abc_rows)
receipt = dict(checked_at=datetime.now(timezone(timedelta(hours=8))).isoformat(), status='PASS_RETAINED_ARITHMETIC',
               checks=checks, forecast_rows=len(forecast), abc_rows=len(abc_rows), inputs_sha256=sources,
               verification='Independent stdlib Decimal/confusion/calendar recomputation; no application scoring imports.',
               model_fits=0, warehouse_queries=0, publication_changes=0,
               limitations=['Saved predictions are inherited, arithmetic checks are fresh.',
                            'Does not establish live Databricks parity, historical issue-time inputs, prospective validity, or operational approval.',
                            'ABC comparison finalized as validation-only for XGBoost; later baseline windows are not challenger tests.',
                            'Financial PHP and scoped HOSPITAL ampoules are separate targets; external real-data benefits remain unsupported.'])
(OUT/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:receipt[k] for k in ['status','checks','forecast_rows','abc_rows']}))
