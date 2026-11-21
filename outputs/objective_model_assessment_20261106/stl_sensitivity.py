"""SO1 STL sensitivity on the retained company monthly series (read-only; DESCRIPTIVE, not forecasting)."""
import json, math, collections
from decimal import Decimal
from pathlib import Path
import numpy as np
from statsmodels.tsa.seasonal import STL
from scipy import stats
ROOT = Path(__file__).resolve().parents[2]
d = json.loads((ROOT/'outputs/local_data_model_validation_20261105/source-area.json').read_text(encoding='utf-8'))
tot = collections.defaultdict(Decimal)
for r in d['area_months']:
    if r['net_sales_php'] is not None: tot[r['period']] += Decimal(r['net_sales_php'])  # None = no eligible net, never zero-filled
grand = sum(tot.values())
months = sorted(tot)
def mid(p): y, m = map(int, p.split('-')); return y*12+m-1
def label(i): return f'{i//12}-{i%12+1:02d}'
all_ids = range(mid('2017-01'), mid('2026-09')+1)
missing = [label(i) for i in all_ids if label(i) not in tot]
start = mid('2020-01'); ids = list(range(start, mid('2026-09')+1))
assert all(label(i) in tot for i in ids), 'gap inside 2020-01..2026-09'
y = np.array([float(tot[label(i)]) for i in ids])
def strengths(fit):
    r, s, t = fit.resid, fit.seasonal, fit.trend
    return round(max(0, 1-np.var(r)/np.var(s+r)), 3), round(max(0, 1-np.var(r)/np.var(t+r)), 3)
out = {'total_php': str(grand), 'observed_months': len(tot), 'missing_months': missing, 'window': [label(ids[0]), label(ids[-1]), len(ids)],
       'negative_months': [label(i) for i, v in zip(ids, y) if v < 0], 'variants': {}}
# add_one: shift so log is defined if needed
def run(name, series, **kw):
    fit = STL(series, period=12, **kw).fit()
    s, t = strengths(fit); out['variants'][name] = {'seasonal_strength': s, 'trend_strength': t}
    return fit
run('raw_robust_seasonal13 (project protocol)', y, seasonal=13, robust=True)
run('raw_robust_seasonal7', y, seasonal=7, robust=True)
run('raw_robust_periodic_seasonal_large', y, seasonal=35, robust=True)
run('raw_nonrobust_seasonal13', y, seasonal=13, robust=False)
if (y > 0).all():
    run('log_robust_seasonal13', np.log(y), seasonal=13, robust=True)
    run('log_robust_seasonal35', np.log(y), seasonal=35, robust=True)
# Independent seasonality tests on detrended values: month-of-year profile
yy = {}
for i, v in zip(ids, y): yy.setdefault(i//12, {})[i % 12] = v
full_years = [yr for yr in yy if len(yy[yr]) == 12]
share = np.array([[yy[yr][m]/np.mean(list(yy[yr].values())) for m in range(12)] for yr in full_years])  # month share of own-year mean
kw = stats.kruskal(*[share[:, m] for m in range(12)])
# year-to-year consistency of month profile: mean pairwise Spearman between years
rs = [stats.spearmanr(share[a], share[b])[0] for a in range(len(share)) for b in range(a+1, len(share))]
out['month_profile'] = {'full_years': full_years, 'kruskal_p': round(float(kw.pvalue), 3), 'mean_pairwise_spearman_between_years': round(float(np.mean(rs)), 2),
    'month_mean_index': [round(float(x), 2) for x in share.mean(axis=0)], 'month_cv_across_years': [round(float(x), 2) for x in share.std(axis=0)/share.mean(axis=0)]}
# lumpiness
out['lumpiness'] = {'top3_month_share_pct': round(100*float(np.sort(y)[-3:].sum()/y.sum()), 1), 'max_over_median': round(float(y.max()/np.median(y)), 1)}
print(json.dumps(out, indent=1))
