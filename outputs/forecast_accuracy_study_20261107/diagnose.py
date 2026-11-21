"""Step 1-3: reproduce mean_6 control, compare simple benchmarks, diagnose misses. No challenger fitting."""
import json, math
from pathlib import Path
from services.analytics_service import rolling_accuracy as ra
OUT = Path(__file__).parent
ROOT = OUT.parents[1]
inp = json.loads((ROOT/'outputs/improvement_step4_20261106/inputs.json').read_text(encoding='utf-8'))
series = [tuple(x) for x in inp['series']['company']]
live = {r['month']: r for r in json.loads((OUT/'live_monthly.json').read_text())['rows']}
docs = {r['month']: r for r in json.loads((OUT/'live_docs.json').read_text())['rows']}
f = lambda v: float(v) if v not in (None, '') else 0.0

# series vs live monthly fact
recon = [(m, v, f(live[m]['net']) if m in live else None) for m, v in series]
max_diff = max(abs(v - l) for _, v, l in recon if l is not None)
absent_in_window = [m for m, _, l in recon if l is None]

cases = ra.measurement_cases(series, 1)
assert len(cases) == 57
models = ['last_value', 'mean_3', 'mean_6', 'seasonal_naive_12']
metrics = {m: ra.measurement_metrics([c for c in cases if c['pred'][m] is not None], m) for m in models}
metrics['mean_6_n_check'] = len([c for c in cases if c['pred']['seasonal_naive_12'] is not None])
expected = inp['inherited_target_sensitivity']['all_cases']['itemized']['wape'] * 100
assert abs(metrics['mean_6']['wape_percent'] - expected) < 1e-8, 'PD0 mismatch'

# case ledger with lead semantics: origin = last observable month; issue in month after origin (source-relative lead 1 => calendar lead 0 at issue? record both)
def nxt(m, k=1): i = ra.month_index(m) + k; return ra.month_label(i)
rows = []
tot_abs = sum(abs(c['pred']['mean_6'] - c['actual']) for c in cases)
for c in cases:
    t = c['target']; e = c['pred']['mean_6'] - c['actual']; L = live[t]
    rows.append(dict(last_observable=c['origin'], issue_month=nxt(c['origin']), target=t,
        calendar_lead_from_issue=ra.month_index(t) - ra.month_index(nxt(c['origin'])), source_lead=1,
        actual=c['actual'], forecast=c['pred']['mean_6'], signed_error=e, abs_share=abs(e)/tot_abs,
        top_doc_share=f(docs[t]['top_doc_net'])/c['actual'], top3_doc_share=f(docs[t]['top3_doc_net'])/c['actual'],
        returns_php=f(L['neg_net']), gov_share=f(L['gov'])/c['actual'], hosp_share=f(L['hosp'])/c['actual'],
        docs=int(L['docs']), first_day=L['first_day'], last_day=L['last_day'], month_of_year=int(t[5:])))
ranked = sorted(rows, key=lambda r: -abs(r['signed_error']))
top5 = ranked[:5]; top10 = ranked[:10]
def agg(sel, name):
    n = len(sel); return {name: dict(n=n, abs_error_share=sum(r['abs_share'] for r in sel),
        signed_error_sum=sum(r['signed_error'] for r in sel))}
groups = {}
med_top3 = sorted(r['top3_doc_share'] for r in rows)[len(rows)//2]
groups.update(agg([r for r in rows if r['top3_doc_share'] > med_top3], 'top3_doc_share_above_median'))
groups.update(agg([r for r in rows if r['returns_php'] < 0], 'months_with_returns'))
groups.update(agg([r for r in rows if r['month_of_year'] in (6,7,8,9)], 'rainy_season_jun_sep'))
groups.update(agg([r for r in rows if r['target'] >= '2025-01'], 'targets_2025_2026'))
groups.update(agg([r for r in rows if r['signed_error'] < 0], 'underforecasts'))
# coverage changes: months right after an absent month in the source calendar
src_months = sorted(live)
gap_after = [m for m in src_months if nxt(m, -1) not in live and m != src_months[0]]
# error correlation with top-doc share
import numpy as np
ae = np.array([abs(r['signed_error']) for r in rows]); td = np.array([r['top3_doc_share'] for r in rows])
yr = {}
for r in rows:
    y = r['target'][:4]; yr.setdefault(y, [0, 0, 0, 0]); yr[y][0] += 1; yr[y][1] += abs(r['signed_error']); yr[y][2] += r['signed_error']; yr[y][3] += abs(r['actual'])
by_year = {y: dict(n=v[0], wape=v[1]/v[3], norm_bias=v[2]/v[3], abs_error_share=v[1]/tot_abs) for y, v in yr.items()}
# autocorrelation of mean_6 errors (persistence => level lag)
es = np.array([r['signed_error'] for r in rows]); ac1 = float(np.corrcoef(es[:-1], es[1:])[0, 1])
res = dict(series_vs_live_max_abs_diff_php=max_diff, months_absent_in_eval_window=absent_in_window,
    source_months_after_gap=gap_after, baseline_metrics=metrics, top5_abs_error_share=sum(r['abs_share'] for r in top5),
    top10_abs_error_share=sum(r['abs_share'] for r in top10), groups=groups, by_target_year=by_year,
    corr_abs_error_vs_top3_doc_share=float(np.corrcoef(ae, td)[0, 1]), error_lag1_autocorr=ac1,
    largest_misses=[{k: (round(v, 4) if isinstance(v, float) else v) for k, v in r.items()} for r in top10])
(OUT/'baseline_and_diagnosis.json').write_text(json.dumps(res, indent=1), encoding='utf-8')
(OUT/'case_ledger.json').write_text(json.dumps(rows, indent=1), encoding='utf-8')
print(json.dumps({k: res[k] for k in res if k != 'largest_misses'}, indent=1)[:4000])
for r in top10: print(r['target'], round(r['signed_error']/1e6, 2), round(r['abs_share'], 3), round(r['top3_doc_share'], 2), round(r['gov_share'], 2), r['returns_php'])
