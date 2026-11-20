"""Derive an inspected historical benchmark without fitting or selecting models."""
from collections import defaultdict
import csv
from datetime import datetime
from hashlib import sha256
import json
import math
from pathlib import Path

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
STUDY = ROOT / 'outputs/model_error_comparison_20261105'
BASELINES = ('last_value', 'mean_3', 'mean_6', 'seasonal_naive')
STAGES = ('development', 'retrospective_audit', 'inspected_extension')
INPUTS = {}


def read(path):
    INPUTS[path.relative_to(ROOT).as_posix()] = sha256(path.read_bytes()).hexdigest()
    return json.loads(path.read_bytes())


def save(name, data):
    with (OUT / name).open('x', encoding='utf-8') as stream:
        json.dump(data, stream, indent=2)
        stream.write('\n')


def csv_file(name, rows):
    fields = list(dict.fromkeys(k for row in rows for k in row))
    with (OUT / name).open('x', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=fields)
        writer.writeheader()
        for row in rows:
            writer.writerow({k: json.dumps(v, sort_keys=True) if isinstance(v, (list, dict)) else v for k, v in row.items()})


def numeric(points):
    pairs = [(float(p['actual']), float(p['prediction'])) for p in points if p['prediction'] is not None]
    errors = [prediction-actual for actual, prediction in pairs]
    absolute = math.fsum(map(abs, errors))
    volume = math.fsum(abs(actual) for actual, _ in pairs)
    n = len(pairs)
    return dict(n=n, mae=absolute/n if n else None,
                rmse=math.sqrt(math.fsum(e*e for e in errors)/n) if n else None,
                bias=math.fsum(errors)/n if n else None,
                wape_percent=100*absolute/volume if volume else None,
                normalized_bias_percent=100*math.fsum(errors)/volume if volume else None)


def categorical(points):
    matrix = [[sum(p['actual'] == actual and p['predicted'] == predicted for p in points)
               for predicted in 'ABC'] for actual in 'ABC']
    details = {}
    for i, label in enumerate('ABC'):
        support, predicted, tp = sum(matrix[i]), sum(row[i] for row in matrix), matrix[i][i]
        details[label] = dict(support=support, detected=tp, missed=support-tp,
            recall=tp/support if support else None, precision=tp/predicted if predicted else None,
            f1=2*tp/(support+predicted) if support+predicted else None)
    f1 = [d['f1'] for d in details.values() if d['f1'] is not None]
    recall = [d['recall'] for d in details.values() if d['recall'] is not None]
    return dict(n=len(points), accuracy=sum(matrix[i][i] for i in range(3))/len(points) if points else None,
        macro_f1=math.fsum(f1)/len(f1) if f1 else None,
        balanced_accuracy=math.fsum(recall)/len(recall) if recall else None,
        A_recall=details['A']['recall'], A_support=details['A']['support'],
        A_detected=details['A']['detected'], A_missed=details['A']['missed'], confusion_matrix=matrix)


def case_key(point):
    return (point['product_key'], point['target_year']) if 'product_key' in point else (point['origin'], point['target'])


def pairs(current, reference, categorical_case=False):
    expected = {case_key(p): p for p in reference}
    assert len(expected) == len(reference) == len(current)
    outcomes = []
    for point in current:
        other = expected[case_key(point)]
        assert point['actual'] == other['actual']
        if categorical_case:
            difference = int(point['predicted'] != point['actual']) - int(other['predicted'] != other['actual'])
        else:
            difference = abs(float(point['prediction'])-float(point['actual'])) - abs(float(other['prediction'])-float(other['actual']))
        outcomes.append(0 if abs(difference) <= 1e-6 else (1 if difference > 0 else -1))
    return dict(paired_wins=outcomes.count(-1), paired_losses=outcomes.count(1), paired_ties=outcomes.count(0))


def main():
    assert not (OUT / 'benchmark.json').exists(), 'Use a new output folder; retain the original review'
    plan = read(OUT / 'plan.json')
    summary = read(STUDY / 'summary.json')
    cases = read(STUDY / 'cases.json')
    receipt = read(STUDY / 'verification.json')
    for name, checksum in receipt['files'].items():
        path = STUDY / name
        assert sha256(path.read_bytes()).hexdigest() == checksum, name
        INPUTS[path.relative_to(ROOT).as_posix()] = checksum
    registration = read(STUDY / 'registration.json')['specification']
    for name, path in registration['source_paths'].items():
        assert sha256((ROOT / path).read_bytes()).hexdigest() == registration['source_hashes'][name], name
        INPUTS[path] = registration['source_hashes'][name]
    company = read(ROOT / registration['source_paths']['company_reference'])
    regional = read(ROOT / registration['source_paths']['regional_reference'])
    frozen = {'company_PHP': {s['lead_months']: s['model_id'] for s in company['selections']},
              'CALABARZON_PHP': {s['lead_months']: s['model_id'] for s in regional['regions'][0]['selections']}}
    php = defaultdict(list)
    abc = defaultdict(list)
    unit = defaultdict(list)
    for p in cases['PHP']:
        php[p['scope'], p['stage'], p['lead'], p['model']].append(p)
    for p in cases['ABC']:
        abc[p['stage'], p['model_id'], 'all'].append(p)
        abc[p['stage'], p['model_id'], p['cohort']].append(p)
    for p in cases['ampoules']:
        unit[p['lead'], p['model']].append(p)
    comparators = {}
    for scope in frozen:
        for lead in [1, 3, 6]:
            allowed = set(BASELINES) | {frozen[scope][lead]}
            candidates = [(numeric(php[scope, 'development', lead, model])['mae'], model) for model in allowed]
            comparators[scope, lead] = min(candidates)[1]
    rows = []
    row_cases = {}
    for saved in summary['PHP']:
        scope, stage, lead, model = (saved[k] for k in ('scope', 'stage', 'lead', 'model'))
        points = php[scope, stage, lead, model]
        data = dict(family='PHP', scope=scope, stage=stage, lead=lead, model=model, cohort='all', unit='PHP',
            expected=saved['expected_n'], evidence=saved['evidence'], **numeric(points))
        data.update(complete=data['n'] == data['expected'] and data['n'] > 0,
            status='COMPLETE' if data['n'] == data['expected'] and data['n'] else 'UNAVAILABLE_OR_INCOMPLETE',
            missing_reasons=saved['missing_reasons'], fixed_comparator=comparators[scope, lead],
            frozen_original_choice=frozen[scope][lead], current_deployment_selection_changed=False)
        if data['complete']:
            base = php[scope, stage, lead, data['fixed_comparator']]
            data.update(pairs(points, base))
            base_mae = numeric(base)['mae']
            data['mae_gain_percent_vs_comparator'] = 100*(base_mae-data['mae'])/base_mae if base_mae else None
        rows.append(data)
        row_cases['PHP', scope, stage, lead, model, 'all'] = points
    for saved in summary['ABC']:
        stage, model, cohort = (saved[k] for k in ('stage', 'model_id', 'cohort'))
        points = abc[stage, model, cohort]
        data = dict(family='ABC', scope='exact_recorded_financial_labels', stage=stage, lead=None,
            model=model, cohort=cohort, unit='class', expected=saved['samples'], **categorical(points))
        data.update(complete=bool(points), status='COMPLETE' if points else 'EMPTY_COHORT', fixed_comparator='prior_abc',
            frozen_original_choice='prior_abc', current_deployment_selection_changed=False)
        base = categorical(abc[stage, 'prior_abc', cohort])
        data.update(pairs(points, abc[stage, 'prior_abc', cohort], True))
        for field in ['accuracy', 'macro_f1', 'A_recall']:
            data[field+'_delta_vs_comparator'] = data[field]-base[field] if data[field] is not None and base[field] is not None else None
        rows.append(data)
        row_cases['ABC', data['scope'], stage, None, model, cohort] = points
    for saved in summary['ampoules']:
        lead, model = saved['lead'], saved['model']
        points = unit[lead, model]
        data = dict(family='ampoules', scope='BUPIRIGHT_HOSPITAL_ampoules', stage=saved['stage'], lead=lead,
            model=model, cohort='all', unit='ampoules', expected=saved['cases'], evidence=saved['evidence'], **numeric(points))
        data.update(complete=data['n'] == data['expected'] and bool(points), status='COMPLETE',
            fixed_comparator='mean_6', frozen_original_choice=None, current_deployment_selection_changed=False)
        data.update(pairs(points, unit[lead, 'mean_6']))
        base_mae = numeric(unit[lead, 'mean_6'])['mae']
        data['mae_gain_percent_vs_comparator'] = 100*(base_mae-data['mae'])/base_mae if base_mae else None
        rows.append(data)
        row_cases['ampoules', data['scope'], data['stage'], lead, model, 'all'] = points
    groups = defaultdict(list)
    for row in rows:
        groups[row['family'], row['scope'], row['stage'], row['lead'], row['cohort']].append(row)
    for group in groups.values():
        field = 'macro_f1' if group[0]['family'] == 'ABC' else 'mae'
        eligible = [r for r in group if r['complete'] and r[field] is not None]
        for row in group:
            row['descriptive_rank_metric'] = field
            row['descriptive_rank'] = None
            if row in eligible:
                value = row[field] if field == 'mae' else -row[field]
                row['descriptive_rank'] = 1 + sum((r[field] if field == 'mae' else -r[field]) < value-1e-7 for r in eligible)
    def get(scope, lead, stage, model):
        return next(r for r in rows if (r['scope'], r['lead'], r['stage'], r['model']) == (scope, lead, stage, model))
    references, error_cases, concentration = [], [], []
    for (scope, lead), comparator in comparators.items():
        reference = dict(scope=scope, lead=lead, comparator=comparator, frozen_original_choice=frozen[scope][lead])
        development = [r for r in rows if r['family'] == 'PHP' and r['scope'] == scope and r['lead'] == lead
                       and r['stage'] == 'development' and r['complete']]
        best = min(development, key=lambda r: (r['mae'], r['model']))
        reference.update(lowest_inspected_development_mae_model=best['model'],
            lowest_inspected_development_wape=best['wape_percent'],
            lowest_inspected_development_normalized_bias=best['normalized_bias_percent'],
            recommendation='RETAIN_REGISTERED_COMPARISON_REFERENCE_NO_PROMOTION')
        all_errors = []
        for stage in STAGES:
            current = get(scope, lead, stage, comparator)
            original = get(scope, lead, stage, frozen[scope][lead])
            for field in ['n', 'mae', 'rmse', 'wape_percent', 'normalized_bias_percent']:
                reference[stage+'_'+field] = current[field]
            reference[stage+'_frozen_original_wape_percent'] = original['wape_percent']
            records = []
            for p in php[scope, stage, lead, comparator]:
                error = float(p['prediction'])-float(p['actual'])
                records.append(dict(scope=scope, lead=lead, model=comparator, stage=stage, origin=p['origin'],
                    target=p['target'], actual=float(p['actual']), prediction=float(p['prediction']),
                    signed_error=error, absolute_error=abs(error)))
            all_errors.extend(records)
            for label, values in [(stage, records)]:
                ordered = sorted(values, key=lambda p: (-p['absolute_error'], p['target'], p['origin']))
                total = math.fsum(p['absolute_error'] for p in values)
                concentration.append(dict(scope=scope, lead=lead, model=comparator, window=label, cases=len(values),
                    total_absolute_error=total, underforecast_cases=sum(p['signed_error'] < -1e-6 for p in values),
                    overforecast_cases=sum(p['signed_error'] > 1e-6 for p in values),
                    top5_error_share_percent=100*math.fsum(p['absolute_error'] for p in ordered[:5])/total if total else None,
                    top5_target_months=[p['target'] for p in ordered[:5]]))
        ordered = sorted(all_errors, key=lambda p: (-p['absolute_error'], p['target'], p['origin']))
        total = math.fsum(p['absolute_error'] for p in all_errors)
        concentration.append(dict(scope=scope, lead=lead, model=comparator, window='all_inspected_windows_diagnostic_only',
            cases=len(all_errors), total_absolute_error=total,
            underforecast_cases=sum(p['signed_error'] < -1e-6 for p in all_errors),
            overforecast_cases=sum(p['signed_error'] > 1e-6 for p in all_errors),
            top5_error_share_percent=100*math.fsum(p['absolute_error'] for p in ordered[:5])/total if total else None,
            top5_target_months=[p['target'] for p in ordered[:5]]))
        error_cases.extend(dict(rank_within_all_inspected_windows=i+1, **p) for i, p in enumerate(ordered))
        references.append(reference)
    misses = [{k: r[k] for k in ['stage', 'model', 'cohort', 'n', 'accuracy', 'macro_f1', 'A_support', 'A_detected', 'A_missed', 'A_recall']}
              for r in rows if r['family'] == 'ABC']
    decisions = read(STUDY / 'development-gates.json')
    save('benchmark.json', rows)
    csv_file('benchmark.csv', rows)
    csv_file('reference-summary.csv', references)
    csv_file('error-cases.csv', error_cases)
    csv_file('error-concentration.csv', concentration)
    csv_file('abc-misses.csv', misses)
    result = dict(status='INSPECTED_HISTORICAL_BENCHMARK', produced_at=datetime.now().astimezone().isoformat(),
        model_fits=0, new_predictions=0, score_rows=len(rows), source_identity=company['source_identity'],
        fixed_references=references, original_frozen_selections=frozen, inherited_candidate_decisions=decisions,
        complete_rows=sum(r['complete'] for r in rows), unavailable_or_empty_rows=sum(not r['complete'] for r in rows),
        family_rows={family: sum(r['family'] == family for r in rows) for family in ['PHP', 'ABC', 'ampoules']},
        concentration=concentration, input_hashes=INPUTS, publication_approved=False, operational_approval=False,
        label='All outcomes already inspected. Descriptive ranking does not change a registered model selection.')
    save('decision-summary.json', result)
    report = ['# Historical model benchmark and error review — 5 November 2026', '',
        'Accountable role is Data Analyst, with QA and documentation self-review. This is the current historical-only comparison requested by the user.', '',
        '## What was completed', '',
        f'Recomputed all {len(rows)} retained score rows from the existing predictions: 432 PHP, 105 ABC and 14 ampoule summaries. '
        f'{result["complete_rows"]} rows have complete nonempty cases; {result["unavailable_or_empty_rows"]} remain unavailable/incomplete/empty. '
        'No model was fitted and no new prediction was generated. ABC cohort rows overlap the all-label group, so score rows and cohort totals must not be added as independent samples.', '',
        '[All-model table](benchmark.csv) · [Reference summary](reference-summary.csv) · [Error cases](error-cases.csv) · '
        '[Concentration](error-concentration.csv) · [ABC A-label misses](abc-misses.csv) · [Decisions and identities](decision-summary.json)', '',
        '## Fixed historical reference table', '',
        'The comparator column is the strongest transparent baseline or incumbent on the existing development cases under the latest registered comparison. '
        'The original frozen research choice is shown separately. Neither descriptive ranking nor this report changes that original choice or grants publication. '
        'The three WAPE columns use 19, 7 and 4 cases per lead. All these outcomes had already been inspected.', '',
        '| Recorded target | Lead | Fixed comparison reference | Original frozen research choice | Development WAPE | Audit WAPE | Inspected extension WAPE |',
        '|---|---:|---|---|---:|---:|---:|']
    for r in references:
        report.append('| '+r['scope']+' | '+str(r['lead'])+' | '+r['comparator']+' | '+r['frozen_original_choice']+' | '+
                      ' | '.join(f'{r[s+"_wape_percent"]:.2f}%' for s in STAGES)+' |')
    report += ['', 'The original choice at company leads 3/6 is seasonal naive; the newer comparison uses mean3/mean6 as stronger transparent comparators. '
        'The original CALABARZON lead-6 choice is ridge_direct_a10; the newer comparison uses mean3. The detailed CSV retains both sets of scores.', '',
        '## Lowest development error versus bias', '',
        'These are descriptive rankings across complete cases, not a new model selection. The frozen development guard and original choices remain unchanged.', '',
        '| Target | Lead | Lowest inspected development MAE model | Its development WAPE | Its normalized bias |', '|---|---:|---|---:|---:|']
    for r in references:
        report.append(f'| {r["scope"]} | {r["lead"]} | {r["lowest_inspected_development_mae_model"]} | '
                      f'{r["lowest_inspected_development_wape"]:.2f}% | {r["lowest_inspected_development_normalized_bias"]:+.2f}% |')
    report += ['', 'Error is prediction minus actual, so negative bias means underforecasting. Lower WAPE alone is insufficient when bias, gain or completeness rules fail. '
        'All 12 new PHP candidate checks and both new ABC candidate checks retain their rejected outcomes. '
        'Prophet recipes retain their frozen unavailable reasons and receive no numerical rank.', '',
        '## Confirmed ampoule pilot', '', '| Lead | Lowest observed MAE method | MAE in ampoules | Cases |', '|---:|---|---:|---:|']
    for lead in [1, 3]:
        best = min((r for r in rows if r['family'] == 'ampoules' and r['lead'] == lead), key=lambda r: (r['mae'], r['model']))
        report.append(f'| {lead} | {best["model"]} | {best["mae"]:.2f} | {best["n"]} |')
    report += ['', 'This is the user-confirmed BUPIRIGHT/HOSPITAL scope. Small inspected pilot cohorts support a comparison, with no selected operational method. '
        'Mean6 is only the fixed pairing comparator in the full table.', '',
        '## ABC consequences', '', '| Stage | Prior-year comparator accuracy | A detected / actual A | A missed |', '|---|---:|---:|---:|']
    for stage in ['development_validation', 'retrospective_test_2025', 'partial_2026_extension']:
        r = next(r for r in rows if r['family'] == 'ABC' and r['stage'] == stage and r['model'] == 'prior_abc' and r['cohort'] == 'all')
        report.append(f'| {stage} | {100*r["accuracy"]:.2f}% | {r["A_detected"]}/{r["A_support"]} | {r["A_missed"]} |')
    report += ['', 'The partial-2026 prior-year comparator and XGBoost depth-2/depth-3 classifiers have identical confusion matrices. '
        'The three-year logistic candidate catches one extra A label there, while lowering overall accuracy and failing its development guard. '
        'Descriptive ABC remains a separate calculation of observed positive financial contribution. Predicted classes and financial contribution do not establish clinical priority.', '',
        '## Where the fixed-reference errors concentrate', '',
        'The following combines the already-inspected windows only to locate errors. It is not a new assessment or a reason to delete difficult months. '
        'The source ledger preserves each stage, target and origin.', '',
        '| Target | Lead | Underforecast cases / all cases | Top-five share of absolute error | Largest-error target months |',
        '|---|---:|---:|---:|---|']
    for r in concentration:
        if r['window'] == 'all_inspected_windows_diagnostic_only':
            report.append(f'| {r["scope"]} | {r["lead"]} | {r["underforecast_cases"]}/{r["cases"]} | '
                          f'{r["top5_error_share_percent"]:.2f}% | '+', '.join(r['top5_target_months'])+' |')
    report += ['', 'These are observed financial misses, not established disease, stockout, order or tender causes. Source-linked events with actual availability dates '
        'would be needed for those explanations. Keep returns, negative adjustments and missing-history boundaries intact.', '',
        '## What the benchmark does not score', '',
        '- MIMAROPA/Bicol financial forecasts retain the existing incomplete-history exclusion.',
        '- Real external-signal models retain timing/mapping/join gates; synthetic method fixtures do not supply real accuracy.',
        '- STL is retrospective decomposition, with source/component and eligible-window checks rather than forecast accuracy.',
        '- Observed ABC, MCDA and procurement scenarios retain calculation, sensitivity and feasibility evidence. Real inventory/expiry/turnover outcomes are not measured here.', '',
        '## Reproducibility and next action', '',
        'The plan fixes scope and tolerances. Source/version and policy identities, registered input hashes, exact cases, '
        'original choices and inherited decisions are retained in the JSON records. Forecast metrics use only complete same-case groups for ranking. '
        'ABC ranks use macro-F1 within the same stage/cohort. Pilot ranks use MAE within each lead. Paired wins/losses count lower/higher absolute error '
        'for numeric forecasts and correct/incorrect decisions for ABC; ties include cases where both ABC predictions are wrong.', '',
        'A separate Decimal/Fraction verification checks these outputs against saved cases and guards. '
        '[Verification](verification.json) records actual results and limitations. Reproduce in a fresh sibling folder under outputs with this review.py and plan.json, '
        'then run review.py followed by verify.py from the complete packet. Existing output files are never overwritten.', '',
        'Model owner uses the fixed-reference comparison and error diagnosis for the current proposed study. '
        'The guide and Current State link this report; main manuscript and client review remain deferred. '
        'Source/operations/model owners retain identity, completeness, operational and publication gates. '
        'Future outcome validation remains separate future work; no future accuracy improvement is claimed.', '',
        'Applied repository analytics-frameworks (same cases, units, bias, inspected-outcome labels), database-standards (source hashes and grain), '
        'coding/testing standards (small offline review, independent arithmetic and edge cases), technology-stack (offline-only boundary) '
        'and documentation-standards (dated evidence and owners).']
    with (OUT / 'README.md').open('x', encoding='utf-8') as stream:
        stream.write('\n'.join(report)+'\n')
    print(json.dumps({k: result[k] for k in ['status', 'score_rows', 'complete_rows', 'unavailable_or_empty_rows', 'model_fits']}))


if __name__ == '__main__':
    main()
