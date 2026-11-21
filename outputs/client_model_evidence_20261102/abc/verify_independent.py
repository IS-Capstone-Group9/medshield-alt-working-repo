"""Separate stdlib/Fraction reconstruction; no application metric/model imports."""
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from fractions import Fraction
import csv
import hashlib
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(__file__).resolve().parent
CLASSES = ('A', 'B', 'C')
MODEL = 'hierarchical_transition_sqrt_balance_v1'
STAGES = ['development_validation', 'retrospective_test_2025', 'partial_2026_extension']
checks = 0


def check(value):
    global checks
    assert value
    checks += 1


def read(path):
    return json.loads(path.read_bytes())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def close(actual, expected):
    check(actual is None if expected is None else actual is not None and abs(actual-float(expected)) <= 1e-12)


result = read(OUT/'results.json')
registration = read(OUT/'registration.json')
cases = read(OUT/'predictions.json')
models = read(OUT/'models.json')
protocol = read(ROOT/'outputs/original_abc_protocol_20261027/protocol.json')
for name, expected in registration['dependencies'].items():
    check(digest(ROOT/name) == expected)
check(digest(OUT/'registration.json') == result['registration_sha256'])
check((OUT/'registration.sha256').read_text().strip() == result['registration_sha256'])
for name, expected in result['artifacts'].items():
    check(digest(OUT/name) == expected)
check(result['models_trained'] == 2 and result['warehouse_writes'] == 0)
check(not result['runtime_changed'] and not result['activation_allowed'] and not result['model_publication_approved'])
check(result['original_selection']['model_id'] == 'prior_abc')
for label, cutoff in [('development', 2023), ('refit', 2024)]:
    rows = [r for r in protocol['records'] if r['partition'] == 'train' and 2021 <= r['target_year'] <= cutoff
            and r['eligible_for_three_class_evaluation']]
    global_counts, priors, cells = Counter(), defaultdict(Counter), defaultdict(Counter)
    for row in rows:
        check(row['feature_year'] < row['target_year'] <= cutoff)
        check(row['feature_cutoff'] == f"{row['target_year']-1}-12-31")
        bucket = int(hashlib.sha256(('medshield_original_abc_label_split_v1:'+row['product_key']).encode()).hexdigest(), 16) % 100
        check(bucket < 70)
        prior = row['prior_abc_baseline'] if row['prior_abc_baseline'] in CLASSES else 'unavailable'
        target = row['target_abc']
        global_counts[target] += 1
        priors[prior][target] += 1
        cells[prior+'|'+row['cohort']][target] += 1
    packed = lambda count: {c: count[c] for c in CLASSES}
    model = models[label]
    check(model['samples'] == len(rows))
    check(model['global_counts'] == packed(global_counts))
    check(model['prior_counts'] == {k: packed(v) for k, v in priors.items()})
    check(model['cell_counts'] == {k: packed(v) for k, v in cells.items()})
    for c in CLASSES:
        close(model['class_weights'][c], math.sqrt(Fraction(len(rows), 3*global_counts[c])))

members = {(r['product_key'], r['target_year']): r for r in protocol['records']}
inherited = read(ROOT/'outputs/wp6_abc_classifier_evaluation_20261030/inherited/predictions.json')
extension = read(ROOT/'outputs/so2_closeout_20261102/predictions.json')
references = {(r['stage'], r['model_id'], r['product_key'], r['target_year']): r for r in inherited+extension}
seen = set()
for case in cases:
    identity = case['stage'], case['model_id'], case['product_key'], case['target_year']
    check(identity not in seen)
    seen.add(identity)
    member = members[(case['product_key'], case['target_year'])]
    check(member['stage'] == case['stage'] and member['target_abc'] == case['actual'])
    check(member['cohort'] == case['cohort'] and member['eligible_for_three_class_evaluation'])
    check(member['partition'] == ('validation' if case['stage'] == STAGES[0] else 'test'))
    if case['model_id'] != MODEL:
        check(case == references[identity])
        continue
    model = models['development' if case['stage'] == STAGES[0] else 'refit']
    check(member['feature_year'] >= model['through_year'])
    prior = member['prior_abc_baseline']
    prior = prior if prior in CLASSES else 'unavailable'
    counts = model['prior_counts'].get(prior, model['global_counts'])
    parent = {c: Fraction(2*counts[c]+1, 2*sum(counts.values())+3) for c in CLASSES}
    cell = model['cell_counts'].get(prior+'|'+member['cohort'], dict.fromkeys(CLASSES, 0))
    posterior = {c: (cell[c]+10*parent[c])/(sum(cell.values())+10) for c in CLASSES}
    scores = {c: float(posterior[c])*model['class_weights'][c] for c in CLASSES}
    check(case['predicted'] == max(CLASSES, key=lambda c: scores[c]))
    for i, c in enumerate(CLASSES):
        close(case['raw_uncalibrated_probabilities'][i], posterior[c])
        close(case['decision_scores'][i], scores[c])

for score in result['scores']:
    subset = [r for r in cases if r['stage'] == score['stage'] and r['model_id'] == score['model_id']
              and (score['cohort'] == 'all' or r['cohort'] == score['cohort'])]
    matrix = [[sum(r['actual'] == a and r['predicted'] == b for r in subset) for b in CLASSES] for a in CLASSES]
    check(matrix == score['confusion_matrix'] and len(subset) == score['samples'])
    f1s, recalls = [], []
    for i, c in enumerate(CLASSES):
        true_positive, support, predicted = matrix[i][i], sum(matrix[i]), sum(row[i] for row in matrix)
        expected = dict(support=support, predicted=predicted,
            precision=Fraction(true_positive, predicted) if predicted else None,
            recall=Fraction(true_positive, support) if support else None,
            f1=Fraction(2*true_positive, support+predicted) if support+predicted else None)
        for key, value in expected.items(): close(score['per_class'][c][key], value)
        if expected['f1'] is not None: f1s.append(expected['f1'])
        if expected['recall'] is not None: recalls.append(expected['recall'])
    close(score['accuracy'], Fraction(sum(matrix[i][i] for i in range(3)), len(subset)) if subset else None)
    close(score['macro_f1'], sum(f1s)/len(f1s) if f1s else None)
    close(score['balanced_accuracy'], sum(recalls)/len(recalls) if recalls else None)
    # Independent Wilson implementation from the standard binomial score equation.
    n, hit, z = sum(matrix[0]), matrix[0][0], 1.959963984540054
    if n:
        center = (hit+z*z/2)/(n+z*z)
        half = z/(n+z*z)*math.sqrt(hit*(n-hit)/n+z*z/4)
        close(score['a_recall_wilson_95_interval'][0], max(0., center-half))
        close(score['a_recall_wilson_95_interval'][1], min(1., center+half))
    else: check(score['a_recall_wilson_95_interval'] is None)

identical = {}
for stage in STAGES:
    targets = {(r['product_key'], r['target_year']) for r in protocol['records']
               if r['stage'] == stage and r['eligible_for_three_class_evaluation']}
    for model in ('majority', 'prior_abc', 'xgb_depth_2', 'xgb_depth_3', MODEL):
        actual = {(r['product_key'], r['target_year']) for r in cases if r['stage'] == stage and r['model_id'] == model}
        check(actual == targets)
    a = {r['product_key']: r['predicted'] for r in cases if r['stage'] == stage and r['model_id'] == MODEL}
    b = {r['product_key']: r['predicted'] for r in cases if r['stage'] == stage and r['model_id'] == 'prior_abc'}
    identical[stage] = a == b
    check(a == b)
for uncertainty in read(OUT/'uncertainty.json'):
    check(uncertainty['replicates'] == 2000 and uncertainty['seed'] == 20261102+STAGES.index(uncertainty['stage']))
    for interval in uncertainty['intervals'].values():
        check(interval['percentile_95_interval'] in ([0., 0.], None))
        check(0 <= interval['defined_replicates'] <= 2000)
gate = read(OUT/'comparison-gate.json')
check(gate['stage'] == STAGES[0] and not gate['eligible_research_candidate'] and not gate['automatic_promotion'])
csv_rows = list(csv.DictReader((OUT/'model-comparison.csv').open(encoding='utf-8')))
check(len(csv_rows) == 15)
for row in csv_rows:
    score = next(s for s in result['scores'] if s['stage'] == row['stage'] and s['model_id'] == row['model_id'] and s['cohort'] == 'all')
    for key in ('samples', 'accuracy', 'macro_f1', 'balanced_accuracy'): close(float(row[key]), score[key])
    for key, source in [('a_support', 'support'), ('a_recall', 'recall'), ('a_precision', 'precision')]:
        close(float(row[key]) if row[key] else None, score['per_class']['A'][source])
receipt = dict(status='PASS_INDEPENDENT_FRACTION_AND_SOURCE_RECONSTRUCTION', checks=checks,
    cases=len(cases), new_transition_cases=sum(r['model_id'] == MODEL for r in cases), score_rows=len(result['scores']),
    trained_models_reconstructed=2, metric_tolerance=1e-12, unchanged_baseline_class_predictions=identical,
    checked_at=datetime.now(timezone(timedelta(hours=8))).isoformat(),
    result_sha256=digest(OUT/'results.json'), verifier_sha256=digest(Path(__file__)),
    scope='Offline retained source/protocol/model/metrics/conditional intervals; no fresh warehouse/browser or future-performance evidence')
path = OUT/'independent-verification.json'
if path.exists():
    prior = read(path)
    for field in ('result_sha256', 'verifier_sha256', 'checks'): check(prior[field] == receipt[field])
else:
    with path.open('x', encoding='utf-8') as stream: stream.write(json.dumps(receipt, indent=2)+'\n')
print(json.dumps(receipt))
