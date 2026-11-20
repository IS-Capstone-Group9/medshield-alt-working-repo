"""Separate verification for the per-model accuracy table.

Standard library only: it imports neither build.py nor rolling_accuracy. It uses
exact fractions from retained inputs, reconciles against two retained score
records computed by earlier runs, and checks hand-solvable edge cases.

    python -X utf8 outputs/model_accuracy_table_20261106/verify.py
"""
import csv
import hashlib
import json
import statistics
from collections import defaultdict
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).parent
CASES = ROOT / 'outputs/model_error_comparison_20261105/cases.json'
METRICS = ROOT / 'outputs/model_error_comparison_20261105/model-metrics.csv'
RETAINED_V = ROOT / 'outputs/model_error_comparison_20261105/verification.json'
AREA = ROOT / 'outputs/local_data_model_validation_20261105/source-area.json'
ROLLING = ROOT / 'outputs/model_accuracy_run_20261106/results.json'
TOL = 1e-3  # published CSV values are rounded to 4 decimals of a percent
failures, checks = [], 0


def near(name, got, expected, tol=TOL):
    global checks
    checks += 1
    if got is None or expected is None:
        if got is not expected:
            failures.append((name, got, expected))
    elif abs(float(got) - float(expected)) > tol:
        failures.append((name, float(got), float(expected)))


def exact(value):
    # Fraction(str(float)) keeps the retained decimal text without binary noise.
    return Fraction(str(value))


def within(actual, prediction, numerator, denominator=100):
    return abs(prediction - actual) * denominator <= numerator * abs(actual)


def rate(pairs, numerator):
    return 100 * Fraction(sum(within(a, p, numerator) for a, p in pairs), len(pairs))


def wape(pairs):
    total = sum(abs(a) for a, _ in pairs)
    return 100 * sum(abs(p - a) for a, p in pairs) / total if total else None


def bias(pairs):
    total = sum(abs(a) for a, _ in pairs)
    return 100 * sum(p - a for a, p in pairs) / total if total else None


def number(text):
    return float(text) if text != '' else None


# Hand-solvable edge cases, including the inclusive boundary, a negative actual
# and a zero actual (hit only when the prediction is exactly zero).
assert within(Fraction(100), Fraction(115), 15) is True
assert within(Fraction(100), Fraction(116), 15) is False
assert within(Fraction(-100), Fraction(-85), 15) is True
assert within(Fraction(0), Fraction(0), 15) is True
assert within(Fraction(0), Fraction(1), 15) is False
hand = [(Fraction(100), Fraction(90)), (Fraction(200), Fraction(300))]
assert rate(hand, 15) == 50 and wape(hand) == 110 * Fraction(100, 300) and bias(hand) == 30
checks += 7

# Input integrity against the hashes the earlier run recorded for itself.
retained = json.loads(RETAINED_V.read_text(encoding='utf-8'))['files']
for path, key in ((CASES, 'cases.json'), (METRICS, 'model-metrics.csv')):
    checks += 1
    if hashlib.sha256(path.read_bytes()).hexdigest() != retained[key]:
        failures.append(('input hash', key, retained[key]))

cases = json.loads(CASES.read_text(encoding='utf-8'))
table = list(csv.DictReader(open(OUT / 'forecast-accuracy.csv', encoding='utf-8')))
abc_table = list(csv.DictReader(open(OUT / 'abc-accuracy.csv', encoding='utf-8')))
metrics = list(csv.DictReader(open(METRICS, encoding='utf-8')))

groups = defaultdict(list)
for family, rows in (('tournament', cases['PHP']), ('ampoule_pilot', cases['ampoules'])):
    for c in rows:
        if c['prediction'] is None:
            continue
        pair = (exact(c['actual']), exact(c['prediction']))
        groups[(family, c['scope'], c['model'], str(c['lead']), c['stage'])].append(pair)
        groups[(family, c['scope'], c['model'], str(c['lead']), 'pooled_windows')].append(pair)
        groups[(family, c['scope'], c['model'], 'all', 'pooled_windows')].append(pair)

# A. Every published tournament/ampoule row against exact-fraction recomputation.
published = {(r['evidence'], r['scope'], r['model'], r['lead'], r['window']): r for r in table
             if r['evidence'] != 'rolling_origin'}
checks += 1
if set(published) != set(groups):
    failures.append(('row sets differ', len(published), len(groups)))
for key, pairs in groups.items():
    row = published.get(key)
    if row is None:
        continue
    near(f'{key} n', row['cases'], len(pairs))
    near(f'{key} wape', number(row['wape_percent']), wape(pairs))
    near(f'{key} bias', number(row['normalized_bias_percent']), bias(pairs))
    for numerator, field in ((10, 'within_10_pct'), (15, 'within_15_pct'), (25, 'within_25_pct')):
        near(f'{key} {field}', number(row[field]), rate(pairs, numerator))

# B. WAPE and bias reconcile to the retained 551-row score table.
reconciled = 0
for m in metrics:
    if m['cohort'] != 'all' or m['family'] == 'exact_label_ABC' or m['wape_percent'] == '':
        continue
    evidence = 'ampoule_pilot' if 'ampoules' in m['family'] else 'tournament'
    row = published.get((evidence, m['family'], m['model'], m['lead_months'], m['stage']))
    near(f"551 {m['family']} {m['model']}", row and number(row['wape_percent']), m['wape_percent'])
    near(f"551 bias {m['family']} {m['model']}", row and number(row['normalized_bias_percent']),
         m['normalized_bias_percent'])
    reconciled += 1

# C. ABC metrics reconcile to the retained table (which stores fractions).
abc_by = {(r['model'], r['window']): r for r in abc_table}
abc_reconciled = 0
for m in metrics:
    if m['family'] != 'exact_label_ABC' or m['cohort'] != 'all' or m['accuracy'] == '':
        continue
    row = abc_by.get((m['model'], m['stage']))
    near(f"abc accuracy {m['model']}", row and number(row['accuracy_percent']), 100 * float(m['accuracy']))
    near(f"abc macro {m['model']}", row and number(row['macro_f1_percent']), 100 * float(m['macro_f1']))
    near(f"abc a_detected {m['model']}", row and row['a_detected'], m['a_detected'])
    near(f"abc a_support {m['model']}", row and row['a_support'], m['a_support'])
    abc_reconciled += 1

# D. Pooled ABC accuracy from raw classes, not from the per-stage rows.
pooled = defaultdict(list)
for r in cases['ABC']:
    pooled[r['model_id']].append(r['actual'] == r['predicted'])
for model, hits in pooled.items():
    near(f'abc pooled {model}', number(abc_by[(model, 'pooled_windows')]['accuracy_percent']),
         100 * Fraction(sum(hits), len(hits)))

# E. Rolling baselines rebuilt independently; WAPE reconciles to the retained study.
area = json.loads(AREA.read_text(encoding='utf-8'))
by = defaultdict(dict)
for r in area['area_months']:
    if r['net_eligible_records'] > 0:
        by[r['area']][r['period']] = exact(r['net_sales_php'])
company = defaultdict(Fraction)
for values in by.values():
    for period, value in values.items():
        company[period] += value


def month(label):
    year, mon = label.split('-')
    return int(year) * 12 + int(mon)


def run(values, end='2026-09'):
    out, current = [], month(end)
    labels = {month(k): k for k in values}
    while current in labels:
        out.append((labels[current], values[labels[current]]))
        current -= 1
    return out[::-1]


series = {'company': run(company), **{k: run(by[k]) for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}}
three = {k: dict(series[k]) for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}
series['three_area_sum'] = [(p, sum(three[k][p] for k in three)) for p, _ in series['HOSPITAL']
                            if all(p in three[k] for k in three)]
rolling = json.loads(ROLLING.read_text(encoding='utf-8'))
rolled = {(r['scope'], r['model'], r['lead']): r for r in table if r['evidence'] == 'rolling_origin'}


def preds(history, lead):
    return {'mean_3': sum(history[-3:]) / 3 if len(history) >= 3 else None,
            'mean_6': sum(history[-6:]) / 6 if len(history) >= 6 else None,
            'median_6': Fraction(statistics.median(history[-6:])) if len(history) >= 6 else None,
            'seasonal_naive_12': (history[len(history) + lead - 13]
                                  if 0 <= len(history) + lead - 13 < len(history) else None)}


for name, s in series.items():
    values = [v for _, v in s]
    for lead in (1, 3, 6):
        retained_models = rolling['series'][name]['leads'][str(lead)]
        rows = []
        for origin in range(23, len(values) - lead):
            history = values[:origin + 1]
            row = preds(history, lead)
            # The retained study keeps only cases where every method exists; the
            # 12-month winsor and bias recipes need no more history than these.
            if all(v is not None for v in row.values()):
                rows.append((values[origin + lead], row))
        near(f'rolling {name} L{lead} n', len(rows), retained_models['cases'], 0)
        for method in ('mean_3', 'mean_6', 'median_6', 'seasonal_naive_12'):
            pairs = [(a, p[method]) for a, p in rows]
            published_row = rolled[(name, method, str(lead))]
            near(f'rolling {name} {method} L{lead} wape-vs-retained', wape(pairs),
                 100 * retained_models['models'][method]['wape'], 1e-7)
            near(f'rolling {name} {method} L{lead} wape', number(published_row['wape_percent']), wape(pairs))
            for numerator, field in ((10, 'within_10_pct'), (15, 'within_15_pct'), (25, 'within_25_pct')):
                near(f'rolling {name} {method} L{lead} {field}', number(published_row[field]), rate(pairs, numerator))
        for method, retained_row in retained_models['models'].items():
            near(f'rolling {name} {method} L{lead} all-method wape', number(rolled[(name, method, str(lead))]['wape_percent']),
                 100 * retained_row['wape'])

# F. Both studies score the same series: actuals and mean_6 predictions agree on
#    every target the tournament and the rolling study share.
values = dict(series['company'])
labels = [p for p, _ in series['company']]
for c in cases['PHP']:
    if c['scope'] != 'company_PHP' or c['model'] != 'mean_6':
        continue
    near(f"same actual {c['target']}", exact(c['actual']), values[c['target']], 0.01)
    origin = labels.index(c['origin'])
    near(f"same mean_6 {c['origin']} L{c['lead']}", exact(c['prediction']),
         sum(values[p] for p in labels[origin - 5:origin + 1]) / 6, 0.01)

report = {'status': 'PASS' if not failures else 'FAIL', 'checks': checks, 'failures': len(failures),
          'failure_examples': [[str(x) for x in f] for f in failures[:10]],
          'rows_reconciled_to_551_table': {'forecast': reconciled, 'abc': abc_reconciled},
          'implementation': 'standard library, exact fractions; no import of build.py or rolling_accuracy',
          'review_mode': 'same-agent self-review'}
(OUT / 'verification.json').write_text(json.dumps(report, indent=1), encoding='utf-8')
print(json.dumps(report, indent=1))
raise SystemExit(0 if not failures else 1)
