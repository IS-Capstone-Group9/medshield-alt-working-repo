"""Register and run the November 2026 offline assessment once."""

import argparse
import csv
from datetime import datetime, timedelta, timezone
from decimal import Decimal
import hashlib
import json
import math
from pathlib import Path
from statistics import mean
import subprocess
import sys

import numpy as np

from services.analytics_service import abc_rank_policy, model_assessment as assessment, rolling_accuracy as ra
from services.analytics_service.predictive import adaptive_ensemble


ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
INPUTS = ROOT / 'outputs/improvement_step4_20261106/inputs.json'
PRIOR_SCORES = ROOT / 'outputs/improvement_step4_20261106/results.json'
CASES = ROOT / 'outputs/model_error_comparison_20261105/cases.json'
UNIT = ROOT / 'outputs/local_data_model_validation_20261105/source-unit.json'
RANGES = ROOT / 'outputs/volatility_intervals_20261106'
OCTOBER_SELECTION = ROOT / 'outputs/accuracy_improvement_20261031/study/forecast-selection.json'
GOLD = OUT / 'live-gold.json'
FILES = (
    Path(__file__), OUT / 'PLAN.md', GOLD, INPUTS, PRIOR_SCORES, CASES, UNIT,
    RANGES / 'cases.json', RANGES / 'results.json', OCTOBER_SELECTION,
    ROOT / 'docs/MODEL_ACCURACY_ASSESSMENT_PLAN_20261107.md',
    ROOT / 'services/analytics_service/verify_model_assessment.py',
    *(Path(module.__file__) for module in (assessment, ra, abc_rank_policy, adaptive_ensemble)),
)
EVIDENCE = 'inspected retrospective'
SIMPLE = ('mean_6', 'mean_3', 'seasonal_naive_12', 'last_value')
ABC_MODELS = (
    'prior_abc', 'majority', 'hierarchical_transition_sqrt_balance_v1', 'three_year_class_memory',
    'three_year_balanced_logistic', 'xgb_depth_2', 'xgb_depth_3',
)
UNIT_MODELS = SIMPLE + ('median_four_baselines', 'recent_level_with_seasonal_effect', 'seasonal_drift')
COMPANY_REFERENCE = {1: 'mean_6', 3: 'seasonal_naive_12', 6: 'seasonal_naive_12'}
BIAS_RECIPES = {3: 'bias_w24', 6: 'bias_w12'}
BLEND_RECIPES = {1: ('mean_6', 'last_value'), 3: ('mean_6', 'seasonal_naive_12'),
                 6: ('mean_6', 'seasonal_naive_12')}
FIELDS = (
    'group', 'case_id', 'origin', 'issue_month', 'issued_at', 'feature_latest_at', 'target_start',
    'target', 'actual', 'forecast', 'reference', 'seasonal_scale', 'forecast_upper',
    'reference_upper', 'cold_start',
)
ATTEMPT_FILES = ('attempt.json', 'scorecard.json', 'paired_predictions.csv')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write(path, value):
    with path.open('x', encoding='utf-8', newline='\n') as handle:
        json.dump(value, handle, indent=2, allow_nan=False)
        handle.write('\n')


def now():
    return datetime.now(timezone(timedelta(hours=8))).isoformat()


def registration():
    source = load(INPUTS)
    return dict(
        registered_at=now(), timezone='Asia/Manila',
        base_revision=subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
        python=sys.version, numpy=np.__version__,
        source_identity=source['source_identity'],
        hashes={path.relative_to(ROOT).as_posix(): digest(path) for path in FILES},
        scope='original_itemized_sales_contracts_excluded',
        evidence_class=EVIDENCE, untouched_cases=0,
        folds=dict(
            T1=dict(full_history=dict(leads=[1, 3, 6], min_history=24),
                    forward_lead_analogue=dict(leads=[2, 4, 7], min_history=36),
                    historical_reference=COMPANY_REFERENCE, fixed_blends=BLEND_RECIPES,
                    re_frozen_bias=BIAS_RECIPES, simple_comparators=SIMPLE),
            T2=dict(series=['BATANGAS', 'QUEZON'], horizons=[3, 6, 12], min_history=24,
                    reference='trailing_sum', inherited_half_growth_horizons=[6, 12],
                    fixed_annual_blend='equal parts trailing 12-month total and 12 times mean of last 6 months'),
            T3=dict(scope='BUPIRIGHT_HOSPITAL_ampoules', leads=[1, 3], methods=UNIT_MODELS),
            T4=dict(series='company', leads=[1, 3, 6], nominal=.8, method='volatility_scaled',
                    reference='recent_24_conformal', levels_without_cases=[.95]),
            T5=dict(target_years=[2024, 2025, 2026], methods=ABC_MODELS, reference='prior_abc'),
        ),
        tuning_budget=8, fixed_candidate_configurations=5, fitted_estimators=0,
        thresholds=dict(minimum_cases=assessment.MIN_CASES,
                        minimum_relative_wape_reduction_percent=assessment.MIN_RELATIVE_WAPE_REDUCTION,
                        maximum_absolute_normalized_bias_percent=assessment.MAX_ABSOLUTE_BIAS,
                        paired_ci95_upper_bound_pp_strictly_below=0,
                        requested_absolute_wape_percent_strictly_below=assessment.ABSOLUTE_WAPE_TARGET,
                        interval_coverage_tolerance_pp=5, interval_width_increase_maximum=0,
                        abc_macro_f1_gain_minimum=.02, abc_class_a_recall_change_minimum=0),
        bootstrap=dict(draws=assessment.BOOTSTRAP_DRAWS, seed=assessment.BOOTSTRAP_SEED, point_block=3,
                       totals_block='horizon', abc_cluster='recorded product key'),
    )


def reconcile_gold(source):
    live = load(GOLD)
    require(all(source['source_identity'].get(k) == v for k, v in live['source_identity'].items()),
            'Live and retained source identities differ')
    amounts = {}
    eligible, records = 0, 0
    for series, label, count, included, value in live['rows']:
        require(label is not None and 0 <= included <= count and (included == 0) == (value is None),
                'Unusable monthly source row')
        key = series, label
        require(key not in amounts, 'Duplicate live series/month')
        amounts[key] = Decimal(value) if included else None
        if series == 'company':
            records += count
            eligible += included
    company = [value for (series, _), value in amounts.items() if series == 'company']
    require(all(value is not None for value in company), 'Company source month lacks eligible net sales')
    total = sum(company)
    require((len(company), records, eligible, total) == (107, 40171, 39286, Decimal('638015351.53')),
            'Pinned warehouse control total or counts differ')
    for series, history in source['series'].items():
        expected = ra.contiguous_run(
            {label: value for (name, label), value in amounts.items() if name == series and value is not None},
            source['source_identity']['calendar_end'],
        )
        require(expected is not None and [label for label, _ in expected] == [label for label, _ in history],
                f'Live and frozen calendars differ for {series}')
        for label, value in history:
            require(abs(amounts[series, label] - Decimal(str(value))) < Decimal('.005'),
                    f'Live and frozen PHP differs for {series} {label}')
    return dict(source_months=len(company), source_records=records, eligible_records=eligible,
                net_php=str(total), training_months={name: len(history) for name, history in source['series'].items()})


def forecast_cases(history, horizon, *, kind='point', minimum=24):
    cases = ra.measurement_cases(history, horizon, kind, min_history=minimum,
                                 include_growth=kind == 'total' and horizon in (6, 12))
    values = [value for _, value in history]
    first = ra.month_index(history[0][0])
    width = horizon if kind == 'total' else 1
    seasonal_errors = [
        abs(sum(values[i - width:i]) - sum(values[i - width - 12:i - 12]))
        for i in range(width + 12, len(values) + 1)
    ]
    for case in cases:
        n = ra.month_index(case['origin']) - first + 1
        past = seasonal_errors[:max(0, n - width - 11)]
        case['seasonal_scale'] = mean(past) if past else None
    return cases


def calendar_row(origin, start, end):
    return dict(origin=origin, issue_month=ra.month_label(ra.month_index(origin) + 1),
                target_start=start, target=end)


def paired_rows(rows, model_key, case_key):
    groups = {}
    for row in rows:
        group = groups.setdefault(row[model_key], {})
        key = row[case_key]
        require(key not in group, 'Duplicate retained case')
        group[key] = row
    return groups


class Scorecard:
    def __init__(self):
        self.groups = {}
        self.rows = []

    def add(self, track, series, horizon, cohort, model, reference, score, rows, **metadata):
        key = f'{track}|{series}|{horizon}|{cohort}|{model}'
        require(key not in self.groups, 'Duplicate assessment group')
        self.groups[key] = dict(track=track, series=series, horizon=horizon, cohort=cohort,
                                model=model, reference_model=reference, evidence_class=EVIDENCE,
                                **metadata, **score)
        self.rows.extend(dict(group=key, **row) for row in rows)

    def forecast(self, track, series, lead, cohort, cases, models, reference, kind='point'):
        block = lead if kind == 'total' else 3
        for model in models:
            score = assessment.forecast_comparison(cases, model, reference, block, EVIDENCE)
            rows = [
                dict(calendar_row(c['origin'], c['target_start'], c['target']),
                     actual=c['actual'], forecast=c['pred'][model], reference=c['pred'][reference],
                     seasonal_scale=c.get('seasonal_scale'))
                for c in cases
            ]
            self.add(track, series, lead, cohort, model, reference, score, rows,
                     target_kind=kind, lead_basis='source_relative',
                     calendar_lead=lead - 1, unit='ampoules' if track == 'T3' else 'PHP')


def company_scores(card, history):
    # Reproduce the full 24-month warm-up baseline before forecasting candidates.
    historical = {lead: forecast_cases(history, lead) for lead in COMPANY_REFERENCE}
    prior = load(PRIOR_SCORES)['pd0']
    for lead, cases in historical.items():
        control = ra.measurement_metrics(cases, 'mean_6')
        expected = prior[f'company_point_{lead}']
        require(control['n'] == expected['n'] and
                abs(control['wape_percent'] - expected['wape_percent']) < 1e-9, 'Frozen company baseline mismatch')
    require(len(historical[1]) == 57 and
            math.isclose(ra.measurement_metrics(historical[1], 'mean_6')['wape_percent'], 49.6729356,
                         rel_tol=0, abs_tol=1e-7),
            'The 57-case lead-1 control changed')
    selected = load(OCTOBER_SELECTION)
    require({r['lead_months']: r['selected_model'] for r in selected} == {1: 'mean_6', **BIAS_RECIPES},
            'The October recipe selection changed')
    for lead, cases in historical.items():
        card.forecast('T1', 'company', lead, 'historical_24_month_minimum', cases, SIMPLE, COMPANY_REFERENCE[lead])
    series = {ra.month_index(label): value for label, value in history}
    for calendar_lead, reference in COMPANY_REFERENCE.items():
        lead = calendar_lead + 1
        cases = forecast_cases(history, lead, minimum=36)
        methods = list(SIMPLE)
        left, right = BLEND_RECIPES[calendar_lead]
        blend = f'{left}_plus_{right}_half'
        methods.append(blend)
        bias = BIAS_RECIPES.get(calendar_lead)
        if bias:
            methods.append(bias)
            config = next(c for c in adaptive_ensemble.CONFIGS if c['model_id'] == bias)
        for case in cases:
            case['pred'][blend] = mean((case['pred'][left], case['pred'][right]))
            if bias:
                case['pred'][bias], trace = adaptive_ensemble.predict(series, ra.month_index(case['origin']), lead, config)
                require(trace['inner_target_end'] <= ra.month_index(case['origin']), 'Unmatured calibration target')
        card.forecast('T1', 'company', lead, 'forward_lead_analogue', cases, methods, reference)


def area_scores(card, series):
    for name in ('BATANGAS', 'QUEZON'):
        for horizon in (3, 6, 12):
            cases = forecast_cases(series[name], horizon, kind='total')
            models = ['trailing_sum']
            if horizon in (6, 12):
                models.append('half_growth')
            if horizon == 12:
                models.append('annual_trailing_recent_half')
                for case in cases:
                    case['pred'][models[-1]] = mean((case['pred']['trailing_sum'], case['pred']['mean_6']))
            card.forecast('T2', name, horizon, 'historical_window_totals', cases, models, 'trailing_sum', 'total')


def unit_scores(card, retained, source):
    unit = load(UNIT)
    require(unit['scope']['unit'] == 'ampoules' and unit['scope']['recorded_channel'] == 'HOSPITAL' and
            unit['scope']['contracts_excluded'] is True and
            unit['evidence']['unit_confirmation'] and unit['source']['dataset_id'] == source['dataset_id'] and
            unit['source']['fact_version'] == source['fact_version'] and
            unit['source']['receipt_sha256'] == source['receipt_sha256'], 'Unit scope/lineage mismatch')
    reference = 'seasonal_naive_12'
    for lead in (1, 3):
        models = paired_rows([row for row in retained if row['lead'] == lead], 'model', 'target')
        require(set(models) == set(UNIT_MODELS), 'Missing or unexpected unit method')
        matched = models[reference]
        published = {row['target_month']: row for row in unit['points'] if row['method'] == reference and row['lead'] == lead}
        require(set(published) == set(matched), 'Retained unit target support differs')
        require(all(set(group) == set(matched) for group in models.values()), 'Unmatched unit cases')
        cases = []
        for target, row in sorted(matched.items()):
            actual, origin = float(row['actual']), row['origin']
            require(actual == float(published[target]['actual']) and
                    float(row['prediction']) == float(published[target]['prediction']), 'Unit control differs')
            require(all(float(group[target]['actual']) == actual and group[target]['origin'] == origin
                        for group in models.values()), 'Unit target/origin disagreement')
            cases.append(dict(origin=origin, target=target, target_start=target, horizon=lead, target_kind='point',
                              actual=actual, pred={m: float(g[target]['prediction']) for m, g in models.items()},
                              growth_fallback=False))
        card.forecast('T3', 'BUPIRIGHT_HOSPITAL_ampoules', lead, 'confirmed_ampoule_pilot',
                      cases, UNIT_MODELS, reference)


def interval_scores(card):
    evidence = load(RANGES / 'cases.json')
    prior = load(RANGES / 'results.json')
    for lead in (1, 3, 6):
        cell = f'company_L{lead}'
        cases = evidence[cell]
        nominal = .8
        candidate = assessment.interval_metrics(cases, 'candidate', nominal)
        reference = assessment.interval_metrics(cases, 'comparator', nominal)
        for name, metrics in [('candidate', candidate), ('comparator', reference)]:
            retained = prior['cells'][cell][name]
            require(metrics['n'] == retained['cases'] and metrics['coverage'] == retained['coverage'],
                    'Retained interval coverage differs')
        rows = [
            dict(calendar_row(c['origin'], c['target'], c['target']), actual=c['actual'],
                 forecast=c['candidate'][0], forecast_upper=c['candidate'][1],
                 reference=c['comparator'][0], reference_upper=c['comparator'][1])
            for c in cases
        ]
        card.add('T4', 'company', lead, 'matched_PD3_ranges', 'volatility_scaled', 'recent_24_conformal',
                 dict(candidate=candidate, reference=reference, verdict='not yet verifiable',
                      within_nominal_band=abs(candidate['coverage'] - nominal) <= .05,
                      no_wider_than_reference=candidate['mean_width'] <= reference['mean_width']),
                 rows, nominal=nominal, unit='PHP', calendar_lead=lead - 1, point_reference=prior['cells'][cell]['reference'])


def abc_scores(card, retained):
    for year in (2024, 2025, 2026):
        models = paired_rows([r for r in retained if r['target_year'] == year], 'model_id', 'product_key')
        require(set(models) == set(ABC_MODELS), 'Missing or unexpected ABC method')
        matched = models['prior_abc']
        require(all(set(group) == set(matched) for group in models.values()), 'Unmatched ABC cases')
        for model in ABC_MODELS:
            cases = []
            for key, control in sorted(matched.items()):
                row = models[model][key]
                require((row['actual'], row['cohort'], row['stage']) == (control['actual'], control['cohort'], control['stage']),
                        'ABC class or cohort disagreement')
                cases.append(dict(case_id=hashlib.sha256(key.encode()).hexdigest(), actual=row['actual'],
                                  candidate=row['predicted'], reference=control['predicted'],
                                  cold_start=row['cohort'] == 'no_prior_observation'))
            candidate, reference = (assessment.abc_metrics(cases, method) for method in ('candidate', 'reference'))
            ci = (0., 0.) if model == 'prior_abc' else abc_rank_policy.cluster_bootstrap_f1_diff(
                [(c['case_id'], c['actual'], c) for c in cases], 'candidate', 'reference',
                draws=assessment.BOOTSTRAP_DRAWS, seed=assessment.BOOTSTRAP_SEED,
            )
            start = f'{year}-01'
            end = f'{year}-09' if year == 2026 else f'{year}-12'
            rows = [dict(calendar_row(f'{year - 1}-12', start, end), case_id=c['case_id'], actual=c['actual'],
                         forecast=c['candidate'], reference=c['reference'], cold_start=int(c['cold_start'])) for c in cases]
            card.add('T5', 'recorded_product_labels', year, next(iter(matched.values()))['stage'], model, 'prior_abc',
                     dict(candidate=candidate, reference=reference, macro_f1_delta=candidate['macro_f1'] - reference['macro_f1'],
                          ci95_macro_f1_delta=ci, verdict='not yet verifiable'),
                     rows, unit='class', complete_year=year != 2026)


def run():
    manifest = OUT / 'registration.json'
    identity = digest(manifest)
    require(identity == (OUT / 'registration.sha256').read_text(encoding='ascii').strip(), 'Registration hash mismatch')
    frozen = load(manifest)
    current = registration()
    current['registered_at'] = frozen['registered_at']
    require(json.loads(json.dumps(current)) == frozen, 'Registered code, inputs, folds or runtime changed')
    require(not any((OUT / name).exists() for name in ATTEMPT_FILES), 'This registered attempt already exists')
    write(OUT / 'attempt.json', dict(started_at=now(), registration_sha256=identity))
    data = load(INPUTS)
    control = reconcile_gold(data)
    card = Scorecard()
    company_scores(card, data['series']['company'])
    area_scores(card, data['series'])
    retained = load(CASES)
    unit_scores(card, retained['ampoules'], data['source_identity'])
    interval_scores(card)
    abc_scores(card, retained['ABC'])
    with (OUT / 'paired_predictions.csv').open('x', encoding='utf-8', newline='') as handle:
        writer = csv.DictWriter(handle, FIELDS, lineterminator='\n')
        writer.writeheader()
        writer.writerows(card.rows)
    write(OUT / 'scorecard.json', dict(
        completed_at=now(), registration_sha256=identity, source_identity=data['source_identity'],
        source_control=control, evidence_class=EVIDENCE, paired_case_rows=len(card.rows),
        groups=card.groups,
        unavailable=[
            dict(track='T3', scope='other product units and pooled categories', reason='Stable SKU/pack and comparable unit histories required', owner='Catalog owner and source steward'),
            dict(track='T4', scope='95% intervals and unit intervals', reason='No retained matched intervals at these levels/scopes', owner='Data Analyst and model owner'),
            dict(track='T6', scope='weather, disease, order/tender ablations', reason='Reviewed join and issue-time vintages or a dated linked order archive required', owner='Source steward and client'),
            dict(track='T7', scope='decision performance', reason='Verified operating inputs and measured outcomes required for performance assessment', owner='Client operations'),
        ],
    ))
    print(f'{len(card.groups)} model cells, {len(card.rows)} paired rows')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('register', 'run'))
    args = parser.parse_args()
    if args.action == 'register':
        path = OUT / 'registration.json'
        write(path, registration())
        with (OUT / 'registration.sha256').open('x', encoding='ascii') as handle:
            handle.write(digest(path) + '\n')
    else:
        run()


if __name__ == '__main__':
    main()
