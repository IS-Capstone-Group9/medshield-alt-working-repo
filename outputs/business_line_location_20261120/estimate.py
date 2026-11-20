"""Estimated delivery province of the business-line labels (20 November 2026). ESTIMATE, not a confirmed location.
Evidence: product-mix similarity. For each business line and each province (decision 021/022 classification), in the
years the business line was active, cosine similarity of net-sales shares over products. Each business line's sales in a
year are assigned to the most similar province; a label's estimate is the province with most of its similarity-assigned
value. Strength: 'moderate' if the top province's cosine is >= 0.20 and >= 1.5x the runner-up, else 'weak'.
No shared delivery documents exist between business lines and province labels (checked: 0), so that evidence is absent.
"""
import json, math
from collections import defaultdict
from pathlib import Path
H = Path(__file__).parent
rows = json.load(open(H / 'mix.json', encoding='utf-8'))
BL = ['ADMIN', 'EQUIPMENT', 'SUPPLIES', 'SUPPLIES AND EQUIPMENT', 'PHARMA']
vec = defaultdict(lambda: defaultdict(float))
for r in rows:
    key = ('BL', r['area_label']) if r['area_label'] in BL else ('P', r['province']) if r['province'] else None
    if key: vec[(key, r['y'])][r['normalized_product']] += float(r['net'])
def cos(a, b):
    num = sum(v * b.get(k, 0) for k, v in a.items()); return num / (math.sqrt(sum(v * v for v in a.values())) * math.sqrt(sum(v * v for v in b.values())) or 1)
out = {}
for bl in BL:
    years = sorted({y for (k, y) in vec if k == ('BL', bl)}); assign = defaultdict(float); per_year = []
    for y in years:
        a = vec[(('BL', bl), y)]; sims = sorted(((cos(a, vec[(k, yy)]), k[1]) for (k, yy) in vec if k[0] == 'P' and yy == y), reverse=True)
        if not sims: continue
        assign[sims[0][1]] += sum(a.values())
        per_year.append({'year': y, 'value_php': round(sum(a.values())), 'top': [(p, round(s, 3)) for s, p in sims[:3]]})
    tot = sum(assign.values()); best = max(assign, key=assign.get)
    allsims = [py['top'] for py in per_year]
    top_c = [t[0][1] for t in allsims if t and t[0][0] == best]; run_c = [t[1][1] for t in allsims if len(t) > 1 and t[0][0] == best]
    mt = sum(top_c) / len(top_c) if top_c else 0; mr = sum(run_c) / len(run_c) if run_c else 0
    out[bl] = {'estimated_province': best, 'share_of_value_pct': round(100 * assign[best] / tot, 1), 'mean_cosine_top': round(mt, 3), 'mean_cosine_runner_up': round(mr, 3),
               'strength': 'moderate' if mt >= 0.20 and mt >= 1.5 * max(mr, 1e-9) else 'weak', 'by_year': per_year,
               'status': 'estimated from product mix; not a confirmed delivery place'}
json.dump(out, open(H / 'estimate.json', 'w', encoding='utf-8'), indent=1)
for bl, o in out.items(): print(f"{bl:24s} -> {o['estimated_province']:12s} {o['share_of_value_pct']:5.1f}% of value  cos {o['mean_cosine_top']} vs {o['mean_cosine_runner_up']}  {o['strength']}")
