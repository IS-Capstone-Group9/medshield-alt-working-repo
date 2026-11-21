"""Case-level uncertainty for retained model cases (read-only; seeded; prints JSON). Pooled windows are DESCRIPTIVE only."""
import json, random, math, collections
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
C = json.loads((ROOT/'outputs/model_error_comparison_20261105/cases.json').read_text(encoding='utf-8'))
rng = random.Random(20261106); B = 4000
def wape(p): return 100*sum(abs(a-b) for a,b in p)/sum(abs(a) for a,_ in p)
def ci(vals): v=sorted(vals); return [round(v[int(.025*len(v))],1), round(v[int(.975*len(v))-1],1)]
def boot(fn, n): 
    return [fn([rng.randrange(n) for _ in range(n)]) for _ in range(B)]
out = {'php': {}, 'abc': {}, 'ampoules': {}}
# --- PHP: pool dev+audit+extension by (scope, lead), pair models on (origin,target)
d = collections.defaultdict(lambda: collections.defaultdict(dict))
for x in C['PHP']:
    if x['prediction'] is None: continue
    d[(x['scope'], x['lead'])][x['model']][(x['stage'], x['origin'], x['target'])] = (x['actual'], x['prediction'])
for (sc, lead), models in sorted(d.items()):
    keys = sorted(set.intersection(*[set(m) for m in models.values() if m]))
    n = len(keys)
    dev = [k for k in keys if k[0] == 'development']
    dev_w = {m: wape([models[m][k] for k in dev]) for m in models}
    best = min(dev_w, key=dev_w.get)
    res = {'n_cases': n}
    pairs = lambda m: [models[m][k] for k in keys]
    for m in ('seasonal_naive', 'mean_6', 'mean_3', 'last_value', best):
        p = pairs(m); w = wape(p); b = boot(lambda idx: wape([p[i] for i in idx]), n)
        ape = [abs(a-b_)/abs(a)*100 for a, b_ in p if a]
        res[m] = {'wape': round(w,1), 'ci95': ci(b), 'ape_le_10_pct_cases': sum(e <= 10 for e in ape), 'ape_le_25_pct_cases': sum(e <= 25 for e in ape), 'ape_gt_50_pct_cases': sum(e > 50 for e in ape), 'n': len(ape)}
    res['dev_selected'] = best
    for ref in ('seasonal_naive', 'mean_6'):
        if best == ref: continue
        pb, pr = pairs(best), pairs(ref)
        diff = lambda idx: wape([pb[i] for i in idx]) - wape([pr[i] for i in idx])
        bd = boot(diff, n)
        res[f'dev_selected_minus_{ref}'] = {'wape_diff_pp': round(diff(range(n)),1), 'ci95': ci(bd), 'share_boot_below_0': round(sum(v < 0 for v in bd)/B, 2)}
    out['php'][f'{sc}|lead{lead}'] = res
# --- ABC: Wilson CI + exact McNemar
def wilson(k, n, z=1.96):
    p = k/n; den = 1+z*z/n; c = (p+z*z/(2*n))/den; h = z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den
    return [round(100*(c-h),1), round(100*(c+h),1)]
by = collections.defaultdict(list)
for x in C['ABC']: by[(x['stage'], x['model_id'])].append(x)
for (st, m), rows in sorted(by.items()):
    if m not in ('prior_abc', 'xgb_depth_2', 'majority'): continue
    n = len(rows); k = sum(r['actual'] == r['predicted'] for r in rows)
    a = [r for r in rows if r['actual'] == 'A']; ka = sum(r['predicted'] == 'A' for r in a)
    out['abc'][f'{st}|{m}'] = {'n': n, 'accuracy': round(100*k/n,1), 'acc_ci95': wilson(k, n), 'A_recall': f'{ka}/{len(a)}', 'A_recall_pct': round(100*ka/len(a),1), 'A_recall_ci95': wilson(ka, len(a))}
def mcnemar(st, m1, m2):
    r1 = {x['product_key']: x for x in by[(st, m1)]}; r2 = {x['product_key']: x for x in by[(st, m2)]}
    b = sum(r1[k]['actual'] == r1[k]['predicted'] and r2[k]['actual'] != r2[k]['predicted'] for k in r1)
    c = sum(r1[k]['actual'] != r1[k]['predicted'] and r2[k]['actual'] == r2[k]['predicted'] for k in r1)
    nn = b+c; kk = min(b, c)
    p = min(1, 2*sum(math.comb(nn, i) for i in range(kk+1))/2**nn) if nn else 1.0
    return {'first_only_correct': b, 'second_only_correct': c, 'exact_p': round(p,3)}
out['abc']['mcnemar_2025_prior_vs_xgb2'] = mcnemar('retrospective_test_2025', 'prior_abc', 'xgb_depth_2')
# --- ampoules
am = collections.defaultdict(lambda: collections.defaultdict(list))
for x in C['ampoules']:
    am[x['lead']][x['model']].append(abs(float(x['actual'])-float(x['prediction'])))
for lead, ms in sorted(am.items()):
    out['ampoules'][f'lead{lead}'] = {m: {'n': len(v), 'mae': round(sum(v)/len(v),2), 'max_abs_err': round(max(v),1)} for m, v in ms.items()}
print(json.dumps(out, indent=1))
