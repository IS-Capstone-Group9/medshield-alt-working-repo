"""Assemble retained evidence only. No extraction, fitting or assessment selection."""
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SOURCES = {}


def read(relative):
    raw = (ROOT / relative).read_bytes()
    SOURCES[relative] = hashlib.sha256(raw).hexdigest()
    return json.loads(raw)


def close(a, b, tolerance=0.000001):
    assert abs(float(a) - float(b)) <= tolerance, (a, b)


adapt_path = 'outputs/sales_only_improvement_20261118_2f24b69e/results.json'
diag_path = 'outputs/routine_error_diagnosis_20261118/results.json'
a, d = read(adapt_path), read(diag_path)
controls = read('outputs/all_models_20261118/payload.json')['source']
assert a['source']['dataset_id'] == d['source']['dataset_id'] == controls['dataset_id']
base = a['assessment']['mean_6']
assert len(base) == 33 and base[0]['period'] == '2024-01' and base[-1]['period'] == '2026-09'
methods = []


def add(identifier, name, points, metrics, dev_wape, selection, source, guard=None):
    assert len(points) == 33
    for p, b in zip(points, base):
        assert p['period'] == b['period'] and p['origin_period'] == b['origin_period']
        close(p['actual'], b['actual'])
        close(p['reference'], b['reference'])
    denominator = sum(abs(p['actual']) for p in points)
    close(100 * sum(abs(p['prediction'] - p['actual']) for p in points) / denominator, metrics['wape_pct'], 1e-9)
    close(100 * sum(p['prediction'] - p['actual'] for p in points) / denominator, metrics['bias_pct'], 1e-9)
    methods.append(dict(id=identifier, name=name, wape_pct=metrics['wape_pct'], bias_pct=metrics['bias_pct'],
                        mae_php=metrics['mae_php'], development_wape_pct=dev_wape, selection=selection,
                        role='reference' if identifier == 'mean_6' else 'research_only', source_path=source,
                        guard=guard, points=[{k: p[k] for k in ('period', 'origin_period', 'actual', 'reference', 'prediction')} for p in points]))


add('mean_6', 'Six-month mean (mean_6)', base, a['assessment_metrics']['mean_6'], a['development_metrics']['mean_6']['wape_pct'], 'Retained reference', adapt_path)
for family, selected in a['selected_results'].items():
    identifier = selected['configuration']
    add(identifier, family + (' (alpha 100)' if identifier == 'local_ridge_100' else ''), a['assessment'][identifier], selected['metrics'],
        a['development_metrics'][identifier]['wape_pct'], 'Chosen within family using 2022–2023 development WAPE', adapt_path, selected['numerical_guard'])
for folder, identifier, name, metric_key in [
    ('sarima_comparison_20261118', 'sarima', 'SARIMA (safer specification)', 'sarima'),
    ('theta_challenger_20261118', 'theta', 'Nonseasonal Theta', 'theta'),
    ('sarimax_challenger_20261118', 'sarimax', 'SARIMAX (calendar weekdays)', 'sarimax'),
    ('seasonal_naive_comparison_20261118', 'seasonal_naive', 'Seasonal naive', 'seasonal_naive'),
]:
    relative = f'outputs/{folder}/' + ('payload.json' if identifier == 'sarima' else 'live-evidence.json' if identifier == 'seasonal_naive' else 'results.json')
    old = read(relative)
    summary = old['summaries']['retrospective']
    points = [dict(period=p['period'], origin_period=p['origin_period'], actual=p['actual'], reference=p['mean_6'], prediction=p[identifier])
              for p in old['points'] if p['stage'] == 'retrospective']
    guard = None if identifier == 'seasonal_naive' else dict(passes=False,
        paired_difference_90_pct_interval_php=summary['bootstrap_90pct_mean_abs_diff_php'],
        bias_guard=summary['checks']['bias_within_5pct'], paired_guard=summary['checks']['bootstrap_below_zero'],
        both_halves_guard=summary['checks']['better_in_both_halves'])
    metrics = summary[metric_key]
    dev_metrics = old['summaries']['development'][metric_key]
    if identifier == 'seasonal_naive':
        metrics = dict(wape_pct=metrics['wape'], bias_pct=metrics['normalized_bias'], mae_php=metrics['mae'])
        dev_metrics = dict(wape_pct=dev_metrics['wape'])
    add(identifier, name, points, metrics, dev_metrics['wape_pct'],
        'Earlier fixed benchmark; separate retained specification', relative, guard)

grid = [dict(id=c['id'], family=c['family'], family_selected=c['id'] in {'mean_6', *a['selection']['selected_by_family'].values()},
             development_wape_pct=a['development_metrics'][c['id']]['wape_pct'], **a['assessment_metrics'][c['id']]) for c in a['configs']]
misses = []
for finding in d['findings']:
    f = finding
    p = next(p for p in base if p['period'] == f['period'])
    close(f['actual_php'], p['actual'])
    close(f['prediction_php'], p['reference'])
    buyers = [dict(label=b['label'], contribution_php=float(b['contribution_to_underforecast_php'])) for b in f['buyer_contributions']]
    products = [dict(label=b['label'], contribution_php=float(b['contribution_to_underforecast_php'])) for b in f['top_label_contributions']]
    products.append(dict(label='Other product labels (net)', contribution_php=float(f['underforecast_php']) - sum(p['contribution_php'] for p in products)))
    close(sum(b['contribution_php'] for b in buyers), f['underforecast_php'])
    close(sum(b['contribution_php'] for b in products), f['underforecast_php'])
    misses.append(dict(period=f['period'], actual_php=float(f['actual_php']), reference_php=float(f['prediction_php']),
        underforecast_php=float(f['underforecast_php']), share_of_absolute_error_pct=float(f['share_of_all_absolute_error_pct']),
        buyer_contributions=buyers, product_contributions=products, leading_day=f['top_routine_delivery_days'][0]['delivery_day'],
        leading_day_share_pct=float(f['top_day_share_of_routine_pct']), routine_lines=f['routine_lines'], unreviewed_lines=f['unreviewed_routine_lines']))

payload = dict(schema_version='historical_model_closeout_v1', status='exploratory_historical_review',
    forecast_approved=False, activation_allowed=False, procurement_approved=False, new_models_fitted=0,
    source=controls, sources=[dict(path=k, sha256=v) for k, v in sorted(SOURCES.items())],
    scope=dict(target='Company routine itemized net sales (PHP)', start='2024-01', end='2026-09', cases=33, lead_months=1,
        definition='Eligible monthly delivery documents below ₱500,000; standalone contracts excluded; months below 50 eligible source lines remain missing.'),
    availability=dict(october_2026='unavailable_user_report', reported_date='2026-11-19', new_accepted_months=0),
    overall_development_choice=a['selection']['overall_development_choice'], methods=methods, adaptation_grid=grid,
    diagnosis=dict(reference_wape_pct=float(d['wape_pct']), reference_bias_pct=float(d['normalized_bias_pct']),
        top_five_absolute_error_share_pct=float(d['top_five_absolute_error_share_pct']), misses=misses, source_path=diag_path),
    limitations=[
        'All 33 assessment outcomes were previously inspected. These comparisons are exploratory, not untouched confirmation.',
        'Weighted averaging was the overall development choice. Lower assessment WAPE does not select Ridge as the overall winner.',
        'Ridge fails paired-error, absolute-bias and both-halves guards. Mean_6 remains the reference.',
        'Historical source-entry vintages are unverified. User confirms genuine sales, correct months and consistent coverage in general; this is not an independent source audit.',
        'Routine is a document-size rule, not proof of regular demand. Buyer/product contributions describe accounting differences, not causes or forecast-time knowledge.',
        'October 2026 sales are unavailable per Adrian. Missing observations are not zero; no new-month validation or approval is supplied.',
        'The old SARIMA and fresh SARIMAX no-X control differ slightly through optimizer sensitivity. Retain their distinct specifications.',
        'Disease and weather remain planning context; PHP sales are not verified medicine quantities or procurement instructions.'
    ])
raw = json.dumps(payload, ensure_ascii=False, indent=2, allow_nan=False) + '\n'
(HERE / 'payload.json').write_bytes(raw.encode('utf-8'))
digest = hashlib.sha256(raw.encode()).hexdigest()
(HERE / 'identity.json').write_text(json.dumps(dict(sha256=digest, table=f'workspace.medshield_warehouse.reference_historical_closeout_{digest[:16]}_candidate'), indent=2) + '\n')
print(json.dumps(dict(methods=len(methods), cases=33, misses=len(misses), settings=len(grid), sha256=digest)))
