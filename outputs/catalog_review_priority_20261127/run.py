"""Catalog review priority (recommendation 10), 27 November 2026.

Ranks the open review sets from outputs/whole_catalog_alias_review_20261122/review-queue.csv by the net sales of their
labels, and reports how much raw-label A-class value (mapping_sensitivity_20261127 rule: dashboard ABC, whole history)
each prefix of the ranking would put through review. Descriptive ordering for the catalog owner; it resolves nothing.
Run from repo root: python -B -X utf8 outputs/catalog_review_priority_20261127/run.py
"""
import csv, hashlib, json
from collections import defaultdict
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]; OUT = Path(__file__).resolve().parent
SRC = ROOT / 'outputs/whole_catalog_alias_review_20261122'
cross = list(csv.DictReader((SRC / 'product-crosswalk.csv').open(encoding='utf-8')))
queue = list(csv.DictReader((SRC / 'review-queue.csv').open(encoding='utf-8')))
net = {r['original_label']: Decimal(r['net_php']) for r in cross}
pos = sorted(((l, v) for l, v in net.items() if v > 0), key=lambda kv: (-kv[1], kv[0]))
total, cum, a_class = sum(v for _, v in pos), Decimal(0), set()
for l, v in pos:
    if cum / total < Decimal('0.8') - Decimal('1e-10'): a_class.add(l)
    cum += v
a_value = sum(net[l] for l in a_class)
sets = defaultdict(lambda: {'labels': set(), 'category': '', 'reason': ''})
for r in queue:
    s = sets[r['review_id']]; s['labels'].add(r['original_label']); s['category'] = r['category']; s['reason'] = r['reason']
ranked = sorted(sets.items(), key=lambda kv: (-sum(max(net.get(l, 0), 0) for l in kv[1]['labels']), kv[0]))
covered, rows, seen = Decimal(0), [], set()
for i, (rid, s) in enumerate(ranked, 1):
    new_a = {l for l in s['labels'] if l in a_class} - seen; seen |= s['labels']; covered += sum(net[l] for l in new_a)
    value = sum(max(net.get(l, 0), 0) for l in s['labels'])
    rows.append({'rank': i, 'review_id': rid, 'category': s['category'], 'reason': s['reason'], 'labels': len(s['labels']),
                 'positive_net_php': f'{value:.2f}', 'a_class_labels': len({l for l in s['labels'] if l in a_class}),
                 'cumulative_a_value_reviewed_pct': f'{100 * covered / a_value:.1f}', 'example_labels': '; '.join(sorted(s['labels'])[:4])})
with (OUT / 'review-priority.csv').open('w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
queued_a = sum(net[l] for l in a_class if any(l in s['labels'] for s in sets.values()))
pick = lambda n: float(rows[min(n, len(rows)) - 1]['cumulative_a_value_reviewed_pct'])
summary = {'review_sets': len(rows), 'a_class_labels': len(a_class), 'a_class_value_php': str(a_value),
           'a_class_value_in_queue_pct': round(float(100 * queued_a / a_value), 1),
           'a_value_reviewed_by_top_n_pct': {n: pick(n) for n in (10, 20, 50, 100)},
           'inputs_sha256': {p: hashlib.sha256((SRC / p).read_bytes()).hexdigest() for p in ('product-crosswalk.csv', 'review-queue.csv')}}
(OUT / 'summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
print(json.dumps(summary, indent=1)); print([(r['rank'], r['example_labels'][:60], r['positive_net_php'], r['cumulative_a_value_reviewed_pct']) for r in rows[:8]])
