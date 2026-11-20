"""Independent retained-prediction reconciliation; never import/fill models."""
from collections import Counter, defaultdict
import csv
from datetime import datetime
from fractions import Fraction
import hashlib
import json
import math
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT.parents[1]
CLASSES = 'ABC'
COHORTS = ('no_prior_observation', 'prior_ineligible_only',
           'low_history_1_to_6_observed_months', 'more_than_6_observed_months')
checks = 0


def require(condition, message):
    global checks
    checks += 1
    if not condition:
        raise ValueError(message)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def equal(observed, expected, label):
    require(observed is None if expected is None else observed is not None and
            math.isclose(float(observed), float(expected), rel_tol=0, abs_tol=1e-12), label)


def independently_score(rows):
    counts = Counter((row['actual'], row['predicted']) for row in rows)
    matrix = [[counts[actual, predicted] for predicted in CLASSES] for actual in CLASSES]
    detail = {}
    for label in CLASSES:
        tp = counts[label, label]
        support = sum(counts[label, other] for other in CLASSES)
        predicted = sum(counts[other, label] for other in CLASSES)
        detail[label] = dict(support=support, predicted=predicted,
            precision=Fraction(tp, predicted) if predicted else None,
            recall=Fraction(tp, support) if support else None,
            f1=Fraction(2 * tp, support + predicted) if support + predicted else None)
    f1 = [d['f1'] for d in detail.values() if d['f1'] is not None]
    recalls = [d['recall'] for d in detail.values() if d['recall'] is not None]
    return dict(confusion_matrix=matrix, per_class=detail, samples=len(rows),
        macro_f1=sum(f1) / len(f1) if f1 else None,
        balanced_accuracy=sum(recalls) / len(recalls) if recalls else None,
        accuracy=Fraction(sum(counts[c, c] for c in CLASSES), len(rows)) if rows else None)


def main():
    manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    for name, expected in manifest['files'].items():
        require(sha(ROOT / name) == expected, 'Packet artifact hash: ' + name)
    for name, expected in manifest['code'].items():
        require(sha(PROJECT / name) == expected, 'Checked implementation hash: ' + name)
    restoration = json.loads((ROOT / 'fixtures-restoration.json').read_text(encoding='utf-8'))
    for fixture in restoration['fixtures']:
        require(sha(PROJECT / fixture['target']) == fixture['sha256'], 'Restored migration fixture hash')
    unit = json.loads((ROOT / 'unit-test-verification.json').read_text(encoding='utf-8'))
    require(unit['final_status'] == 'PASS' and unit['tests_passed'] == 17, 'Unchanged ABC tests passed after exact fixture restoration')
    require(sha(ROOT / 'inherited/protocol.json') == '8a31987c3be5578c4570f65b80697a329332254e4e46ec71d5e3c4c91d1b972a', 'Frozen protocol')
    require(sha(ROOT / 'inherited/predictions.json') == '492ebc33956d1ed8abaf4db2f3b1e50f1df97b8ca7eaf990caf16cf900d5c222', 'Retained predictions')
    protocol = json.loads((ROOT / 'inherited/protocol.json').read_text(encoding='utf-8'))
    results = json.loads((ROOT / 'results.json').read_text(encoding='utf-8'))
    historical = json.loads((ROOT / 'inherited/results.json').read_text(encoding='utf-8'))
    cases = json.loads((ROOT / 'inherited/predictions.json').read_text(encoding='utf-8'))
    receipt = json.loads((ROOT / 'inherited/packet-verification.json').read_text(encoding='utf-8'))
    for filename in ('results.json', 'predictions.json', 'selection.json', 'registration.json'):
        require(sha(ROOT / 'inherited' / filename) == receipt['files'][filename], 'Historical receipt: ' + filename)
    require(results['publication_approved'] is False and results['model_fits_this_run'] == 0, 'No fit/publication claim')
    require(results['dataset_id'] == protocol['dataset_id'], 'Dataset identity')
    records = {(row['product_key'], row['target_year']): row for row in protocol['records']}
    seen, grouped = set(), defaultdict(list)
    for row in cases:
        identity = row['stage'], row['model_id'], row['product_key'], row['target_year']
        require(identity not in seen, 'Repeated prediction key')
        seen.add(identity)
        source = records[row['product_key'], row['target_year']]
        require(source['stage'] == row['stage'] and source['cohort'] == row['cohort']
                and source['target_abc'] == row['actual'], 'Prediction/protocol case binding')
        require(row['actual'] in CLASSES and row['predicted'] in CLASSES, 'Class identity')
        require(source['feature_year'] < source['target_year'], 'Prior-year feature contract')
        grouped[row['stage'], row['model_id']].append(row)
    require(len(cases) == 1032, 'Inherited case population')
    expected = {}
    for (stage, model), rows in grouped.items():
        for cohort in ('all', *COHORTS):
            subset = rows if cohort == 'all' else [r for r in rows if r['cohort'] == cohort]
            expected[stage, model, cohort] = independently_score(subset)
    require(len(expected) == 40, 'Forty stage/model/cohort groups')
    for summaries in (results['scores'], historical['scores']):
        require(len(summaries) == len(expected), 'Summary coverage')
        for summary in summaries:
            truth = expected[summary['stage'], summary['model_id'], summary['cohort']]
            require(summary['confusion_matrix'] == truth['confusion_matrix'], 'Independent confusion counts')
            require(summary['samples'] == truth['samples'], 'Independent support')
            for metric in ('accuracy', 'macro_f1', 'balanced_accuracy'):
                equal(summary[metric], truth[metric], 'Independent ' + metric)
            for label in CLASSES:
                for metric in ('support', 'predicted', 'precision', 'recall', 'f1'):
                    equal(summary['per_class'][label][metric], truth['per_class'][label][metric], 'Independent per-class ' + metric)
    for filename, per_class in (('T6.1_abc_classifier_per_class_metrics.csv', True),
                               ('T6.2_cohort_breakdown_metrics.csv', False)):
        with (ROOT / filename).open(encoding='utf-8', newline='') as handle:
            rows = list(csv.DictReader(handle))
        require(len(rows) == (120 if per_class else 40), 'CSV coverage')
        for row in rows:
            require(row['evidence_label'] == 'Derived' and row['dataset_id'] == protocol['dataset_id'], 'CSV provenance')
            require(row['policy_version'] == 'original_abc_label_v1' and row['assumption_ids'] == '[]', 'CSV policy')
            key = row['stage'], row['model_id'], row['cohort']
            truth = expected[key]
            require(int(row['samples']) == truth['samples'], 'CSV support')
            if per_class:
                for metric in ('support', 'predicted', 'precision', 'recall', 'f1'):
                    equal(None if row[metric] == '' else row[metric], truth['per_class'][row['actual_class']][metric], 'CSV ' + metric)
            else:
                for metric in ('accuracy', 'macro_f1', 'balanced_accuracy'):
                    equal(None if row[metric] == '' else row[metric], truth[metric], 'CSV ' + metric)
                equal(row['coverage_of_stage'], Fraction(truth['samples'], expected[key[0], key[1], 'all']['samples']), 'CSV cohort share')
    validation = {model: expected['development_validation', model, 'all'] for model in
                  ('majority', 'prior_abc', 'xgb_depth_2', 'xgb_depth_3')}
    baseline = max(('majority', 'prior_abc'), key=lambda m: validation[m]['macro_f1'])
    eligible = [m for m in ('xgb_depth_2', 'xgb_depth_3') if
                validation[m]['macro_f1'] >= validation[baseline]['macro_f1'] + Fraction(2, 100)
                and validation[m]['per_class']['A']['recall'] >= validation[baseline]['per_class']['A']['recall']]
    require(not eligible and results['selected_research_baseline'] == baseline == 'prior_abc', 'Frozen no-promotion validation rule')
    bins = defaultdict(list)
    probability_rows = 0
    for row in cases:
        values = row['raw_uncalibrated_probabilities']
        if values is None:
            continue
        probability_rows += 1
        require(row['stage'] == 'development_validation', 'Raw probability scope')
        require(len(values) == 3 and all(math.isfinite(v) and 0 <= v <= 1 for v in values)
                and abs(sum(values) - 1) < 1e-5, 'Raw probability validity')
        confidence = max(Fraction(str(value)) for value in values)
        index = min(9, confidence.numerator * 10 // confidence.denominator)
        bins[row['stage'], row['model_id'], index].append((confidence, int(row['actual'] == row['predicted'])))
    with (ROOT / 'T6.3_validation_uncalibrated_reliability.csv').open(encoding='utf-8', newline='') as handle:
        reliability = list(csv.DictReader(handle))
    require(len(reliability) == len(bins) and probability_rows == 166, 'Probability/reliability coverage')
    for row in reliability:
        values = bins[row['stage'], row['model_id'], round(float(row['bin_lower']) * 10)]
        require(len(values) == int(row['samples']), 'Reliability bin support')
        equal(row['mean_uncalibrated_confidence'], sum(v[0] for v in values) / len(values), 'Confidence mean')
        equal(row['observed_accuracy'], Fraction(sum(v[1] for v in values), len(values)), 'Bin accuracy')
    require(results['calibration_status'] == 'UNAVAILABLE_FOR_SELECTED_HELD_OUT_BASELINE', 'No fabricated baseline calibration')
    report = dict(status='PASS_INDEPENDENT_INHERITED_PREDICTION_RECONCILIATION',
        checked_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(), checks=checks,
        prediction_cases=len(cases), score_groups=len(expected), raw_probability_cases=probability_rows,
        model_fits_this_run=0, warehouse_queries_this_run=0, publication_approved=False,
        review='Separate Fraction/Counter arithmetic over inherited predictions; no model reload/refit',
        manifest_sha256=sha(ROOT / 'manifest.json'), verifier_sha256=sha(Path(__file__)))
    (ROOT / 'verification.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(report))


if __name__ == '__main__':
    main()
