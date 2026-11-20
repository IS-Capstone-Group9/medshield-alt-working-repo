"""Recompute old/new objective completion figures from retained records (read-only; prints JSON)."""
import csv, json, collections
from fractions import Fraction
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
rd = lambda p: json.loads((ROOT / p).read_text(encoding='utf-8'))

# OLD: 33 original clauses, rubric 1 / .5 / 0 (30 Oct assessment)
old = rd('outputs/objective_progress_20261030/assessment.json')
sc = {c['id']: Fraction(str(c['score'])) for c in old['clauses']}
pct = lambda n, d: round(float(n / d * 100), 1)
out = {'old': {'objectives': {}, 'analytics': {}}, 'new': {'objectives': {}, 'analytics': {}}}
for k, g in old['objectives'].items():
    s = sum(sc[i] for i in g['clauses']); out['old']['objectives'][k] = [float(s), len(g['clauses']), pct(s, len(g['clauses']))]
for k, g in old['analytics'].items():
    s = sum(sc[i] for i in g['clauses']); out['old']['analytics'][k] = [float(s), len(g['clauses']), pct(s, len(g['clauses']))]
tot = sum(sc.values()); out['old']['aggregate'] = [float(tot), 33, pct(tot, 33)]

# NEW: 25 proposed deliverables (2 Nov scorecard). Layer mapping is the analyst's, documented in README.
new = rd('outputs/so5_acceptance_20261102/updated-proposed-scorecard.json')
cr = {}
for o in new['objectives']:
    for n, c in enumerate(o['criteria'], 1): cr[f"{o['objective']}.{n}"] = Fraction(str(c['credit']))
layers = {
 'descriptive': ['SO1.1','SO1.2','SO1.3','SO1.4','SO1.5','SO2.1','SO2.2','SO2.3'],
 'diagnostic': ['SO1.2','SO1.4','SO1.5','SO2.2'],
 'predictive': ['SO2.4','SO2.5','SO3.1','SO3.2','SO3.3','SO3.4','SO3.5'],
 'prescriptive': ['SO4.1','SO4.2','SO4.3','SO4.4','SO4.5']}
for o in new['objectives']:
    ids = [i for i in cr if i.startswith(o['objective'] + '.')]
    s = sum(cr[i] for i in ids); out['new']['objectives'][o['objective']] = [float(s), len(ids), pct(s, len(ids))]
for k, ids in layers.items():
    s = sum(cr[i] for i in ids); out['new']['analytics'][k] = [float(s), len(ids), pct(s, len(ids))]
t = sum(cr.values()); out['new']['aggregate'] = [float(t), len(cr), pct(t, len(cr))]
assert len(cr) == 25 and new['earned'] == 25

# MODELS: independent summary of the retained 551-row score table
rows = list(csv.DictReader((ROOT / 'outputs/model_error_comparison_20261105/model-metrics.csv').open(encoding='utf-8')))
W = lambda x: float(x['wape_percent'])
f = [x for x in rows if x['family'] in ('company_PHP', 'CALABARZON_PHP') and x['cohort'] == 'all' and not x['unavailable_reason']]
out['models'] = {'rows': len(rows),
  'prophet_unavailable_rows': sum(1 for x in rows if x['unavailable_reason'].startswith('ModuleNotFoundError') and x['model'].startswith('prophet')),
  'unavailable_rows': sum(1 for x in rows if x['unavailable_reason']),
  'php_rows_scored': len(f), 'company_min_wape': round(min(W(x) for x in f if x['family']=='company_PHP'), 1),
  'calabarzon_min_wape': round(min(W(x) for x in f if x['family']=='CALABARZON_PHP'), 1),
  'php_rows_wape_le_10': sum(W(x) <= 10 for x in f)}
g = collections.defaultdict(dict)
for x in f: g[(x['family'], x['lead_months'])].setdefault(x['stage'], {})[x['model']] = x
holds = []
for k in sorted(g):
    dev = g[k]['development']; best = min(dev, key=lambda m: W(dev[m]))
    for st in ('retrospective_audit', 'inspected_extension'):
        s = g[k][st]; holds.append(sorted(s, key=lambda m: W(s[m])).index(best) == 0)
out['models']['dev_winner_still_best_later'] = [sum(holds), len(holds)]
print(json.dumps(out, indent=1))
