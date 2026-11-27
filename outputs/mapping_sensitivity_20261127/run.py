"""G07 mapping sensitivity: do product rankings and ABC classes change when candidate alias links are applied?

Rules fixed before running (27 November 2026):
- Input: outputs/whole_catalog_alias_review_20261122/product-crosswalk.csv (5,623 Gold v0 labels, whole history
  Jan 2017-Sep 2026, signed net sales) and review-queue.csv. Hashes are recorded in results.json.
- View R (raw): one row per original normalized label. View K (candidate): labels summed by analysis_key.
- ABC per reporting category and company-wide, using the dashboard rule (frontend/services/api/descriptive-products.ts):
  rank positive net sales descending; share_before = cumulative share before the item; A < 0.80, B < 0.95, else C;
  nonpositive net is Unclassified.
- A label's class under K is its key's class. Rank changes are reported for the company top 50 under either view.
- Value in unresolved review sets is reported per class as an uncertainty share; it is not resolved here.
- Totals must reconcile between views to the centavo; otherwise the run fails. No result changes a dashboard figure.
"""
import csv, hashlib, json, sys
from collections import defaultdict
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'outputs/whole_catalog_alias_review_20261122'
OUT = Path(__file__).resolve().parent

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def rows(p):
    with p.open(encoding='utf-8', newline='') as f: return list(csv.DictReader(f))

cross = rows(SRC / 'product-crosswalk.csv')
queue = rows(SRC / 'review-queue.csv')

def abc(values):
    """values: {id: Decimal net}. Returns {id: (class, rank)} using the dashboard share_before rule."""
    pos = sorted(((k, v) for k, v in values.items() if v > 0), key=lambda kv: (-kv[1], kv[0]))
    total = sum(v for _, v in pos)
    out, cum = {}, Decimal(0)
    for i, (k, v) in enumerate(pos, 1):
        before = cum / total if total else Decimal(1)
        out[k] = ('A' if before < Decimal('0.8') - Decimal('1e-10') else 'B' if before < Decimal('0.95') - Decimal('1e-10') else 'C', i)
        cum += v
    for k, v in values.items():
        if v <= 0: out[k] = ('Unclassified', None)
    return out

label_net = {r['original_label']: Decimal(r['net_php']) for r in cross}
label_key = {r['original_label']: r['analysis_key'] for r in cross}
label_cat = {r['original_label']: r['category'] for r in cross}
linked = {r['original_label'] for r in cross if int(r['group_size']) > 1}
key_net = defaultdict(Decimal)
for l, v in label_net.items(): key_net[label_key[l]] += v
if sum(label_net.values()) != sum(key_net.values()): sys.exit('Views do not reconcile')
queued = {r['original_label'] for r in queue}

def compare(labels):
    r = abc({l: label_net[l] for l in labels})
    keys = {label_key[l] for l in labels}
    k = abc({key: key_net[key] for key in keys})
    changes = []
    for l in labels:
        cr, ck = r[l][0], k[label_key[l]][0]
        if cr != ck: changes.append({'label': l, 'category': label_cat[l], 'key': label_key[l], 'raw_class': cr, 'candidate_class': ck,
                                    'label_net_php': str(label_net[l]), 'key_net_php': str(key_net[label_key[l]]), 'linked': l in linked})
    counts = lambda m, ids: {c: sum(1 for i in ids if m[i][0] == c) for c in ['A', 'B', 'C', 'Unclassified']}
    value_by = lambda cls: sum((label_net[l] for l in labels if r[l][0] == cls and label_net[l] > 0), Decimal(0))
    uncertain = {c: (float(sum((label_net[l] for l in labels if r[l][0] == c and l in queued and label_net[l] > 0), Decimal(0)) / value_by(c) * 100) if value_by(c) else None)
                 for c in ['A', 'B', 'C']}
    return r, k, changes, {'raw_items': len(labels), 'candidate_items': len(keys), 'raw_counts': counts(r, labels), 'candidate_counts': counts(k, keys),
                           'labels_changing_class': len(changes), 'value_changing_class_php': str(sum((label_net[c['label']] for c in changes), Decimal(0))),
                           'queued_value_share_pct_by_raw_class': uncertain}

result = {'study': 'mapping_sensitivity_20261127', 'gap': 'G07', 'rules': 'run.py docstring',
          'inputs': {'crosswalk_sha256': sha(SRC / 'product-crosswalk.csv'), 'review_queue_sha256': sha(SRC / 'review-queue.csv'),
                     'alias_results': json.loads((SRC / 'results.json').read_text(encoding='utf-8'))['source']},
          'total_net_php': str(sum(label_net.values())), 'reconciles': True, 'scopes': {}}
all_changes = []
r_all, k_all, ch, summary = compare(list(label_net))
result['scopes']['company'] = summary; all_changes += [{**c, 'scope': 'company'} for c in ch]
for cat in sorted(set(label_cat.values())):
    _, _, ch, s = compare([l for l in label_net if label_cat[l] == cat])
    result['scopes'][cat] = s; all_changes += [{**c, 'scope': cat} for c in ch]

# Top-50 rank movement (company): a linked key takes the best rank of its labels' key.
top = sorted({l for l in label_net if r_all[l][1] and r_all[l][1] <= 50} | {l for l in label_net if k_all[label_key[l]][1] and k_all[label_key[l]][1] <= 50},
             key=lambda l: r_all[l][1] or 10**9)
moves = [{'label': l, 'raw_rank': r_all[l][1], 'candidate_rank': k_all[label_key[l]][1], 'linked': l in linked, 'in_review_queue': l in queued} for l in top]
result['top50'] = {'labels_considered': len(moves), 'rank_changed': sum(1 for m in moves if m['raw_rank'] != m['candidate_rank']),
                   'max_abs_rank_change': max((abs(m['raw_rank'] - m['candidate_rank']) for m in moves if m['raw_rank'] and m['candidate_rank']), default=0),
                   'in_review_queue': sum(1 for m in moves if m['in_review_queue'])}
import statistics
for flag, name in [(True, 'linked'), (False, 'unlinked')]:
    d = [abs(m['raw_rank'] - m['candidate_rank']) for m in moves if m['linked'] == flag and m['raw_rank'] and m['candidate_rank']]
    result['top50'][name] = {'labels': len(d), 'median_abs_rank_change': statistics.median(d) if d else None, 'max_abs_rank_change': max(d, default=0)}
result['interpretation'] = ('Candidate links are unreviewed. A class change shows sensitivity to identity, not which view is correct. '
                            'Queued value share is the part of each raw class whose identity is still open in the review queue.')

(OUT / 'results.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
with (OUT / 'class-changes.csv').open('w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['scope', 'label', 'category', 'key', 'raw_class', 'candidate_class', 'label_net_php', 'key_net_php', 'linked']); w.writeheader(); w.writerows(all_changes)
with (OUT / 'top50-ranks.csv').open('w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['label', 'raw_rank', 'candidate_rank', 'linked', 'in_review_queue']); w.writeheader(); w.writerows(moves)
print(json.dumps({k: result[k] for k in ['scopes', 'top50']}, indent=1))
