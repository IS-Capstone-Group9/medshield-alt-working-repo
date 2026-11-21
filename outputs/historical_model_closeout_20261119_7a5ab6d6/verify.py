"""Independent standard-library reconciliation of assembled evidence; no model fit."""
from decimal import Decimal as D
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
p = json.loads((HERE / 'payload.json').read_bytes())
identity = json.loads((HERE / 'identity.json').read_bytes())
checks = 0


def check(condition):
    global checks
    checks += 1
    assert condition, checks


def close(a, b, tolerance='0.000001'):
    check(abs(D(str(a)) - D(str(b))) <= D(tolerance))


check(hashlib.sha256((HERE / 'payload.json').read_bytes()).hexdigest() == identity['sha256'])
sources = {}
for source in p['sources']:
    data = (ROOT / source['path']).read_bytes()
    check(hashlib.sha256(data).hexdigest() == source['sha256'])
    sources[source['path']] = json.loads(data)
a = sources['outputs/sales_only_improvement_20261118_2f24b69e/results.json']
d = sources['outputs/routine_error_diagnosis_20261118/results.json']
check(p['overall_development_choice'] == a['selection']['overall_development_choice'] == 'recent_weighted_6')
check(a['selection']['assessment_not_generated_yet'] is True)
check(p['source'] == sources['outputs/all_models_20261118/payload.json']['source'])
check(len(p['methods']) == 9 and len(p['adaptation_grid']) == 10)
for m in p['methods']:
    source = sources[m['source_path']]
    if m['id'] in a['assessment']:
        original = a['assessment'][m['id']]
        check(m['guard'] == (None if m['id'] == 'mean_6' else next(x['numerical_guard'] for x in a['selected_results'].values() if x['configuration'] == m['id'])))
    else:
        original = [dict(period=r['period'], origin_period=r['origin_period'], actual=r['actual'], reference=r['mean_6'], prediction=r[m['id']])
                    for r in source['points'] if r['stage'] == 'retrospective']
    check(len(original) == len(m['points']) == 33)
    denominator = absolute = signed = D(0)
    for actual, retained in zip(m['points'], original):
        check(actual == {key: retained[key] for key in actual})
        check(actual['origin_period'] < actual['period'] <= '2026-09')
        denominator += abs(D(str(actual['actual'])))
        error = D(str(actual['prediction'])) - D(str(actual['actual']))
        absolute += abs(error)
        signed += error
    close(100 * absolute / denominator, m['wape_pct'], '0.00000001')
    close(100 * signed / denominator, m['bias_pct'], '0.00000001')
    close(absolute / 33, m['mae_php'])
for setting, original in zip(p['adaptation_grid'], a['configs']):
    check(setting['id'] == original['id'])
    for key in ('wape_pct', 'bias_pct', 'n'):
        check(setting[key] == a['assessment_metrics'][setting['id']][key])
    check(setting['family_selected'] == (setting['id'] in {'mean_6', *a['selection']['selected_by_family'].values()}))
    check(setting['development_wape_pct'] == a['development_metrics'][setting['id']]['wape_pct'])
for miss, finding in zip(p['diagnosis']['misses'], d['findings']):
    check(miss['period'] == finding['period'])
    for field, source_field in [('actual_php', 'actual_php'), ('reference_php', 'prediction_php'), ('underforecast_php', 'underforecast_php'), ('share_of_absolute_error_pct', 'share_of_all_absolute_error_pct')]:
        close(miss[field], finding[source_field])
    for contribution, source_row in zip(miss['buyer_contributions'], finding['buyer_contributions']):
        check(contribution['label'] == source_row['label'])
        close(contribution['contribution_php'], source_row['contribution_to_underforecast_php'])
    for contribution, source_row in zip(miss['product_contributions'][:-1], finding['top_label_contributions']):
        check(contribution['label'] == source_row['label'])
        close(contribution['contribution_php'], source_row['contribution_to_underforecast_php'])
    for dimension in ('buyer_contributions', 'product_contributions'):
        close(sum(D(str(r['contribution_php'])) for r in miss[dimension]), miss['underforecast_php'])
    check(miss['leading_day'] == finding['top_routine_delivery_days'][0]['delivery_day'])
    close(miss['leading_day_share_pct'], finding['top_day_share_of_routine_pct'])
    check(miss['routine_lines'] == finding['routine_lines'] and miss['unreviewed_lines'] == finding['unreviewed_routine_lines'])
close(sum(D(str(r['share_of_absolute_error_pct'])) for r in p['diagnosis']['misses']), d['top_five_absolute_error_share_pct'])
for field in ('activation_allowed', 'forecast_approved', 'procurement_approved'):
    check(p[field] is False)
check(p['new_models_fitted'] == 0 and p['availability']['new_accepted_months'] == 0)
check(p['availability']['october_2026'] == 'unavailable_user_report')
receipt = dict(status='PASS', assertions=checks, methods=9, monthly_values=297, misses=5, source_hashes_unchanged=True,
               new_fitting=False, scope='Retained source transcription and independent Decimal metrics/contributions; not a refit or fresh accuracy validation')
(HERE / 'verification.json').write_text(json.dumps(receipt, indent=2) + '\n')
print(json.dumps(receipt))
