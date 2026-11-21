"""Per-model accuracy table, 6 November 2026.

Read-only on retained case evidence. Fits nothing, selects nothing and changes
no source, model, score, runtime or approval. Run from the repository root:

    PYTHONPATH=. python -X utf8 outputs/model_accuracy_table_20261106/build.py

Metric contract (fixed before any hit rate was computed; see README.md):
  WAPE      = 100 * sum(|pred - actual|) / sum(|actual|)   (canonical error)
  bias      = 100 * sum(pred - actual) / sum(|actual|)     (negative = underforecast)
  hit(T)    = 100 * share of cases with |pred - actual| <= T * |actual|, inclusive,
              T in {10%, 15%, 25%}. Primary band is 15%, the upper end of the
              retained, unmet 10-15% error target.
  ABC       = 100 * share of correct classes, A recall, macro-F1.
"""
import csv
import hashlib
import json
from collections import defaultdict
from pathlib import Path

from services.analytics_service import rolling_accuracy as ra

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).parent
CASES = ROOT / 'outputs/model_error_comparison_20261105/cases.json'
METRICS = ROOT / 'outputs/model_error_comparison_20261105/model-metrics.csv'
AREA = ROOT / 'outputs/local_data_model_validation_20261105/source-area.json'
ROLLING = ROOT / 'outputs/model_accuracy_run_20261106/results.json'
BANDS = (0.10, 0.15, 0.25)
STAGES = ('development', 'retrospective_audit', 'inspected_extension')
ABC_STAGES = ('development_validation', 'retrospective_test_2025', 'partial_2026_extension')
FIELDS = ['evidence', 'scope', 'model', 'lead', 'window', 'cases', 'within_10_pct', 'within_15_pct',
          'within_25_pct', 'wape_percent', 'normalized_bias_percent']


def score(pairs):
    """pairs: (actual, prediction). Returns None-safe forecast metrics."""
    denominator = sum(abs(a) for a, _ in pairs)
    row = {'cases': len(pairs), 'wape_percent': None, 'normalized_bias_percent': None}
    for band, name in zip(BANDS, ('within_10_pct', 'within_15_pct', 'within_25_pct')):
        row[name] = 100 * sum(abs(p - a) <= band * abs(a) for a, p in pairs) / len(pairs) if pairs else None
    if denominator:
        row['wape_percent'] = 100 * sum(abs(p - a) for a, p in pairs) / denominator
        row['normalized_bias_percent'] = 100 * sum(p - a for a, p in pairs) / denominator
    return row


def classifier(rows):
    labels = ('A', 'B', 'C')
    f1 = []
    for label in labels:
        tp = sum(r['actual'] == label and r['predicted'] == label for r in rows)
        fp = sum(r['actual'] != label and r['predicted'] == label for r in rows)
        fn = sum(r['actual'] == label and r['predicted'] != label for r in rows)
        f1.append(2 * tp / (2 * tp + fp + fn) if 2 * tp + fp + fn else None)
    known = [v for v in f1 if v is not None]
    support = sum(r['actual'] == 'A' for r in rows)
    detected = sum(r['actual'] == 'A' and r['predicted'] == 'A' for r in rows)
    return {'labels': len(rows), 'accuracy_percent': 100 * sum(r['actual'] == r['predicted'] for r in rows) / len(rows),
            'macro_f1_percent': 100 * sum(known) / len(known), 'a_detected': detected, 'a_support': support,
            'a_recall_percent': 100 * detected / support if support else None}


def write(path, fields, rows):
    with open(path, 'w', newline='', encoding='utf-8') as handle:
        writer = csv.DictWriter(handle, fields, lineterminator='\n')
        writer.writeheader()
        for row in rows:
            writer.writerow({k: (round(v, 4) if isinstance(v, float) else ('' if v is None else v))
                             for k, v in ((f, row.get(f)) for f in fields)})


cases = json.loads(CASES.read_text(encoding='utf-8'))

# 1. Tournament recipes and ampoule methods: every lead/window plus pooled views.
forecast_rows, unavailable = [], defaultdict(int)
groups = defaultdict(list)
for family, rows in (('tournament', cases['PHP']), ('ampoule_pilot', cases['ampoules'])):
    for c in rows:
        if c['prediction'] is None:
            unavailable[(c['scope'], c['model'])] += 1
            continue
        pair = (float(c['actual']), float(c['prediction']))
        groups[(family, c['scope'], c['model'], c['lead'], c['stage'])].append(pair)
        groups[(family, c['scope'], c['model'], c['lead'], 'pooled_windows')].append(pair)
        groups[(family, c['scope'], c['model'], 'all', 'pooled_windows')].append(pair)
for (family, scope, model, lead, window), pairs in sorted(groups.items(), key=str):
    forecast_rows.append({'evidence': family, 'scope': scope, 'model': model, 'lead': lead, 'window': window,
                          **score(pairs)})

# 2. Rolling-origin study: regenerate cases from the same retained input.
area = json.loads(AREA.read_text(encoding='utf-8'))
by = defaultdict(dict)
for r in area['area_months']:
    if r['net_eligible_records'] > 0:
        by[r['area']][r['period']] = float(r['net_sales_php'])
company = defaultdict(float)
for values in by.values():
    for period, value in values.items():
        company[period] += value
END = '2026-09'
series = {'company': ra.contiguous_run(dict(company), END),
          **{k: ra.contiguous_run(by[k], END) for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}}
three = {k: dict(series[k]) for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}
common = [p for p, _ in series['HOSPITAL'] if all(p in three[k] for k in three)]
series['three_area_sum'] = [(p, sum(three[k][p] for k in three)) for p in common]
METHODS = ra.COMPARATORS + ra.CANDIDATES
rolling_rows = []
for name, s in series.items():
    for lead in (1, 3, 6):
        complete = [c for c in ra.rolling_cases(s, lead) if all(c['pred'][m] is not None for m in METHODS)]
        for method in METHODS:
            rolling_rows.append({'evidence': 'rolling_origin', 'scope': name, 'model': method, 'lead': lead,
                                 'window': f"{complete[0]['target']}..{complete[-1]['target']}",
                                 **score([(c['actual'], c['pred'][method]) for c in complete])})

# 3. ABC classifiers: per stage and pooled across the three stages.
abc_groups = defaultdict(list)
for r in cases['ABC']:
    abc_groups[(r['model_id'], r['stage'])].append(r)
    abc_groups[(r['model_id'], 'pooled_windows')].append(r)
abc_rows = [{'model': m, 'window': w, **classifier(rows)} for (m, w), rows in sorted(abc_groups.items())]

write(OUT / 'forecast-accuracy.csv', FIELDS, forecast_rows + rolling_rows)
write(OUT / 'abc-accuracy.csv', ['model', 'window', 'labels', 'accuracy_percent', 'macro_f1_percent', 'a_detected',
                                 'a_support', 'a_recall_percent'], abc_rows)
summary = {
    'status': 'RETROSPECTIVE_DESCRIPTIVE_NOT_PROSPECTIVE_ACCURACY',
    'inputs_sha256': {str(p.relative_to(ROOT)).replace('\\', '/'): hashlib.sha256(p.read_bytes()).hexdigest()
                      for p in (CASES, METRICS, AREA, ROLLING)},
    'unavailable_cases': {f'{s}|{m}': n for (s, m), n in sorted(unavailable.items())},
    'row_counts': {'forecast': len(forecast_rows), 'rolling': len(rolling_rows), 'abc': len(abc_rows)},
}
(OUT / 'summary.json').write_text(json.dumps(summary, indent=1), encoding='utf-8')
print(summary['row_counts'])
