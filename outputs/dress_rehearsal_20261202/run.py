"""PRE-REGISTERED (2 Dec 2026, written and committed before the single run): dress-rehearsal forecast test.

Why: decision 070 says no October 2026+ data will arrive, so the frozen September 2026 forecasts can never be scored.
This rehearsal applies the same forecast rules from an earlier cutoff, September 2025, freezes them, and scores
them once on the 12 months that follow (Oct 2025 - Sep 2026). Unlike the registered rolling tests (re-forecast every
month, lead 1), these forecasts are NOT updated: months 2-12 are forecast 2-12 months ahead.

Input: ../count_target_20261123/monthly_counts.csv (routine receipts and routine pesos per month, large orders
removed; Gold v0 extract, 23 Nov 2026). Only months up to 2025-09 are used to forecast.
Forecasts frozen at 2025-09:
  F1 monthly routine receipts = mean of Apr-Sep 2025 (mean_6, decision 031), flat for Oct 2025 - Sep 2026.
  F2 quarterly routine receipts = mean of 2025Q2 and 2025Q3 (mean_2, decision 032), flat for 2025Q4 - 2026Q3.
  F3 monthly routine pesos = mean_6 of routine pesos, flat. F4 quarterly routine pesos = 3 x F3.
80% ranges: for each series and horizon h, the 10th and 90th percentiles of actual / forecast from the same rule
issued at each of the 24 earlier origins whose h-ahead target is <= 2025-09; range = forecast x those percentiles.
Scored: WAPE over the 12 months (F1, F3) and over the 4 quarters (F2, F4); signed bias; share of actuals inside the
80% range. Benchmarks (from the registered tests): F1 rolling lead-1 WAPE 14.0%, F2 9.99%; ranges aim for about 80%.
Reading rule (stated before the run): accuracy "holds" if F2 WAPE <= 15% and F1 WAPE <= 20%; ranges "hold" if
coverage >= 65% (F1, F3: at least 8 of 12 months). Otherwise reported as a degradation. Not a new model; no rule is
re-judged; forecast and procurement approval stay false.
Output: results.json
"""
import csv, hashlib, json
from pathlib import Path
H = Path(__file__).parent; SRC = H.parent / 'count_target_20261123' / 'monthly_counts.csv'
rows = list(csv.DictReader(open(SRC, encoding='utf-8')))
mi = lambda ym: int(ym[:4]) * 12 + int(ym[5:7]) - 1
REC = {mi(r['period']): float(r['routine_receipts']) for r in rows}; PHP = {mi(r['period']): float(r['routine_php']) for r in rows}
ORIGIN = mi('2025-09'); TARGET = list(range(ORIGIN + 1, ORIGIN + 13))

def mean6(s, o): return sum(s[o - k] for k in range(6)) / 6
def q(s, qi): return sum(s[qi * 3 + k] for k in range(3))   # quarter index qi = month_index // 3
def mean2q(s, o): qo = (o + 1) // 3 - 1; return (q(s, qo) + q(s, qo - 1)) / 2   # o must be a quarter-end month

def pct(v, p):
    v = sorted(v); k = (len(v) - 1) * p; f = int(k); return v[f] + (v[min(f + 1, len(v) - 1)] - v[f]) * (k - f)

def monthly(s):
    f = mean6(s, ORIGIN); res = []
    for h, t in enumerate(TARGET, 1):
        past = [s[o + h] / mean6(s, o) for o in range(ORIGIN - h - 23, ORIGIN - h + 1)]
        lo, hi = f * pct(past, .1), f * pct(past, .9); a = s[t]
        res.append({'h': h, 'actual': a, 'forecast': round(f, 1), 'low': round(lo, 1), 'high': round(hi, 1), 'inside': lo <= a <= hi})
    return res

n_origins = {}
def quarterly(s, rule):
    qo = (ORIGIN + 1) // 3 - 1; f = rule(s, ORIGIN); res = []
    for h in range(1, 5):
        # Code fix after first attempt (KeyError): skip origins whose inputs or target touch a month with no recorded
        # sales (2017-05..08, 2017-10, 2018-01..02, 2019-10..12). Rules text above is unchanged.
        ok = lambda o: all((o + 1) // 3 * 3 - 6 + k in s for k in range(6)) and all(((o + 1) // 3 + h - 1) * 3 + k in s for k in range(3)) and all(o - k in s for k in range(6))
        origins = [o for o in range(ORIGIN - 3 * h - 69, ORIGIN - 3 * h + 1, 3) if ok(o)][-24:]
        past = [q(s, (o + 1) // 3 - 1 + h) / rule(s, o) for o in origins]
        n_origins[h] = len(origins)
        lo, hi = f * pct(past, .1), f * pct(past, .9); a = q(s, qo + h)
        res.append({'h': h, 'actual': a, 'forecast': round(f, 1), 'low': round(lo, 1), 'high': round(hi, 1), 'inside': lo <= a <= hi})
    return res

def score(res):
    A = sum(r['actual'] for r in res); E = sum(abs(r['actual'] - r['forecast']) for r in res); S = sum(r['forecast'] - r['actual'] for r in res)
    return {'wape_pct': round(100 * E / A, 1), 'bias_pct': round(100 * S / A, 1), 'range_coverage': f"{sum(r['inside'] for r in res)}/{len(res)}"}

out = {'preregistered': True, 'rules_sha256': hashlib.sha256(__doc__.encode('utf-8')).hexdigest(),
       'input_sha256': hashlib.sha256(SRC.read_bytes()).hexdigest(), 'origin': '2025-09', 'targets': 'Oct 2025 - Sep 2026', 'series': {}}
for name, res in (('F1_monthly_receipts', monthly(REC)), ('F2_quarterly_receipts', quarterly(REC, mean2q)),
                  ('F3_monthly_pesos', monthly(PHP)), ('F4_quarterly_pesos', quarterly(PHP, lambda s, o: 3 * mean6(s, o)))):
    out['series'][name] = {**score(res), 'detail': res}
s = out['series']; cov = lambda k: int(s[k]['range_coverage'].split('/')[0]) / int(s[k]['range_coverage'].split('/')[1])
out['quarterly_origins_used_per_horizon'] = n_origins
out['reading'] = {'accuracy_holds': s['F2_quarterly_receipts']['wape_pct'] <= 15 and s['F1_monthly_receipts']['wape_pct'] <= 20,
                  'ranges_hold': all(cov(k) >= .65 for k in ('F1_monthly_receipts', 'F3_monthly_pesos'))}
json.dump(out, open(H / 'results.json', 'w'), indent=2)
for k, v in s.items(): print(k, {x: v[x] for x in ('wape_pct', 'bias_pct', 'range_coverage')})
print(out['reading'])
