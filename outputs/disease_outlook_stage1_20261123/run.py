"""Disease & Weather Medicine Outlook, Stage 1: weather-informed disease case forecast (decision 033). 23 Nov 2026.
Offline, read-only. Rules fixed before the first run. Target is reported DISEASE CASES, never MedShield sales (decision 017).

Inputs (frozen copies from outputs/rain_disease_test_20261118, decision-020 territory mapping): rsi.csv (NASA POWER rainfall
severity index, 7 provinces, 2021-01..2025-12); doh_cases.csv (DOH monthly reported cases per province; a missing month =
0 cases within coverage: dengue from 2017-01, leptospirosis and typhoid from 2018-01, to 2026-09); population.csv (PSA).
Provinces: Batangas, Camarines Norte, Camarines Sur, Cavite, Laguna, Marinduque, Quezon. SHA-256 of each input recorded.

Diseases: dengue, leptospirosis (PRIMARY: rain -> disease link passed in rain_disease_test_20261118); typhoid (SECONDARY:
rain -> typhoid not previously tested). Horizons h = 1 and 2 months ahead.
Target months: 2024-01..2025-12 (24 months x 7 provinces). Rolling origin: for target month T and horizon h, origin
t = T - h; every model uses only data with month <= t.

CHALLENGER W (weather): negative binomial GLM, pooled over provinces, one per disease x horizon:
  log E[cases(T)] = log(population(T year)) [offset] + province effect + calendar-month-of-T effect
                    + b1 * log(1 + cases(t)) + b2 * RSI(t) + b3 * RSI(t - 1)
  Training rows: all (province, origin s) with s - 1 >= 2021-01 and s + h <= t (targets already observed at origin t).
  Fit: Poisson GLM (statsmodels, IRLS); dispersion alpha = max(1e-6, mean(((y - mu)^2 - mu) / mu^2)) on training rows;
  point forecast = mu; 80% range = NB(n = 1/alpha, p = n / (n + mu)) 10th and 90th percentiles.
ABLATION N (no weather): the same model without b2, b3 (tells whether weather adds anything).
BASELINES: B1 same month last year: cases(T - 12). B2 calendar-month mean: mean of cases in the same calendar month of
  all earlier years in coverage with month <= t, per province.

Metric: WAPE = sum |actual - forecast| / sum actual, over all province-months of the target window, per disease x horizon.
PRIMARY RULE (dengue and leptospirosis, h = 1; Holm not applied: each disease is reported on its own rule):
  W is ADOPTED for a disease only if all hold:
  (a) WAPE(W) < min(WAPE(B1), WAPE(B2));
  (b) both years: WAPE(W) < min(B1, B2) separately in 2024 and in 2025;
  (c) weather adds value: WAPE(W) < WAPE(N), and the paired one-sided sign test on province-month absolute errors
      (W smaller vs N smaller, ties dropped) has p < 0.05.
  If (a) and (b) pass but (c) fails: verdict CASE_FORECAST_WITHOUT_WEATHER_SKILL (N may be used; outlook must not claim
  weather improves the forecast). If (a) or (b) fails: verdict FAIL; the outlook uses the risk calendar (decision 033).
SECONDARY (reported, same rules, no adoption): h = 2 for dengue and leptospirosis; typhoid h = 1 and 2.
DESCRIPTIVE: 80% range coverage of W and N; WAPE per province.
Governed by decisions 017 and 033: a pass makes the case forecast an input to the territory medicine-need outlook only. It is
never a sales forecast input and authorizes no purchase.
Run from repo root:  python -X utf8 outputs/disease_outlook_stage1_20261123/run.py
"""
from pathlib import Path
import hashlib, json, math, sys
import numpy as np, pandas as pd
import statsmodels.api as sm
from scipy.stats import nbinom, binomtest

ROOT = Path.cwd(); OUT = ROOT / 'outputs/disease_outlook_stage1_20261123'; SRC = ROOT / 'outputs/rain_disease_test_20261118'
RULES_SHA256 = '38f78f2f05e4af0e6c544dcb891b2203396f04a6f64119b4ef6034b4f1d84c41'
rules_hash = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
if rules_hash != RULES_SHA256:
    sys.exit(f'rules hash {rules_hash} does not match registered {RULES_SHA256}; refusing to run')

inputs = {f: hashlib.sha256((SRC / f).read_bytes()).hexdigest() for f in ('rsi.csv', 'doh_cases.csv', 'population.csv')}
PROV = ['PH-PROVINCE-BATANGAS', 'PH-PROVINCE-CAMARINES-NORTE', 'PH-PROVINCE-CAMARINES-SUR', 'PH-PROVINCE-CAVITE',
        'PH-PROVINCE-LAGUNA', 'PH-PROVINCE-MARINDUQUE', 'PH-PROVINCE-QUEZON']
DIS = {'Dengue': '2017-01', 'Leptospirosis': '2018-01', 'Typhoid Fever': '2018-01'}
mi = lambda ym: int(ym[:4]) * 12 + int(ym[5:]) - 1          # month index
ym_ = lambda i: f'{i // 12}-{i % 12 + 1:02d}'

rsi = pd.read_csv(SRC / 'rsi.csv'); RSI = {(r.territory_id, mi(r.month)): r.value for r in rsi.itertuples()}
pop = pd.read_csv(SRC / 'population.csv'); POP = {(r.territory_id, int(r.year)): r.population for r in pop.itertuples()}
def popf(p, i):
    y = i // 12
    while (p, y) not in POP and y > 2000: y -= 1
    return POP[(p, y)]
dz = pd.read_csv(SRC / 'doh_cases.csv')
END = mi('2026-09')
CASES = {}
for d, start in DIS.items():
    sub = dz[dz.disease == d]; got = {(r.territory_id, mi(r.month)): r.cases for r in sub.itertuples()}
    for p in PROV:
        for i in range(mi(start), END + 1): CASES[(d, p, i)] = float(got.get((p, i), 0.0))

TARGETS = list(range(mi('2024-01'), mi('2025-12') + 1)); RSI0 = mi('2021-01')

def row(d, p, s, h, weather):
    T = s + h; x = {f'prov_{q}': float(p == q) for q in PROV[1:]}
    x.update({f'mon_{k}': float(T % 12 == k) for k in range(1, 12)})
    x['lag_cases'] = math.log1p(CASES[(d, p, s)])
    if weather: x['rsi'] = RSI[(p, s)]; x['rsi_l1'] = RSI[(p, s - 1)]
    return x

def fit_predict(d, h, t, weather):
    X, y, off = [], [], []
    for p in PROV:
        for s in range(max(RSI0 + 1, mi(DIS[d])), t - h + 1):
            if (d, p, s + h) not in CASES or (p, s) not in RSI or (p, s - 1) not in RSI: continue
            X.append(row(d, p, s, h, weather)); y.append(CASES[(d, p, s + h)]); off.append(math.log(popf(p, s + h)))
    X = sm.add_constant(pd.DataFrame(X), has_constant='add'); y = np.array(y); off = np.array(off)
    res = sm.GLM(y, X, family=sm.families.Poisson(), offset=off).fit()
    mu_tr = res.fittedvalues; alpha = max(1e-6, float(np.mean(((y - mu_tr) ** 2 - mu_tr) / np.maximum(mu_tr, 1e-9) ** 2)))
    out = {}
    for p in PROV:
        xt = sm.add_constant(pd.DataFrame([row(d, p, t, h, weather)]), has_constant='add').reindex(columns=X.columns, fill_value=0.0)
        mu = float(res.predict(xt, offset=np.array([math.log(popf(p, t + h))]))[0]); n = 1 / alpha; pr = n / (n + mu)
        out[p] = (mu, float(nbinom.ppf(0.1, n, pr)), float(nbinom.ppf(0.9, n, pr)))
    return out

def wape(a, f): return sum(abs(x - y) for x, y in zip(a, f)) / sum(a) if sum(a) else float('nan')

results = []
for d in DIS:
    for h in (1, 2):
        recs = []
        for T in TARGETS:
            t = T - h; W = fit_predict(d, h, t, True); N = fit_predict(d, h, t, False)
            for p in PROV:
                prior = [CASES[(d, p, j)] for j in range(mi(DIS[d]), t + 1) if j % 12 == T % 12]
                recs.append(dict(p=p, T=ym_(T), year=ym_(T)[:4], actual=CASES[(d, p, T)], W=W[p][0], W_lo=W[p][1], W_hi=W[p][2],
                                 N=N[p][0], N_lo=N[p][1], N_hi=N[p][2], B1=CASES[(d, p, T - 12)], B2=sum(prior) / len(prior)))
        r = pd.DataFrame(recs); a = r.actual.tolist()
        m = {k: wape(a, r[k].tolist()) for k in ('W', 'N', 'B1', 'B2')}
        yrs = {y: {k: wape(g.actual.tolist(), g[k].tolist()) for k in ('W', 'N', 'B1', 'B2')} for y, g in r.groupby('year')}
        eW, eN = (r.W - r.actual).abs(), (r.N - r.actual).abs(); wins, losses = int((eW < eN).sum()), int((eW > eN).sum())
        p_sign = binomtest(wins, wins + losses, 0.5, alternative='greater').pvalue if wins + losses else 1.0
        a_ok = m['W'] < min(m['B1'], m['B2']); b_ok = all(v['W'] < min(v['B1'], v['B2']) for v in yrs.values())
        c_ok = m['W'] < m['N'] and p_sign < 0.05
        verdict = 'ADOPTED' if a_ok and b_ok and c_ok else ('CASE_FORECAST_WITHOUT_WEATHER_SKILL' if a_ok and b_ok else 'FAIL')
        role = 'PRIMARY' if d in ('Dengue', 'Leptospirosis') and h == 1 else 'SECONDARY'
        results.append(dict(disease=d, horizon=h, role=role, wape={k: round(v, 4) for k, v in m.items()},
                            wape_by_year={y: {k: round(v, 4) for k, v in vv.items()} for y, vv in yrs.items()},
                            sign_test=dict(W_better=wins, N_better=losses, p=round(p_sign, 4)),
                            coverage80=dict(W=round(float(((r.actual >= r.W_lo) & (r.actual <= r.W_hi)).mean()), 3),
                                            N=round(float(((r.actual >= r.N_lo) & (r.actual <= r.N_hi)).mean()), 3)),
                            wape_by_province={p: round(wape(g.actual.tolist(), g.W.tolist()), 3) for p, g in r.groupby('p')},
                            a=bool(a_ok), b=bool(b_ok), c=bool(c_ok), verdict=verdict if role == 'PRIMARY' else f'REPORTED_{verdict}',
                            actual_cases=round(sum(a))))
        r.to_csv(OUT / f'forecasts_{d.split()[0].lower()}_h{h}.csv', index=False, float_format='%.2f')

res = dict(rules_sha256=rules_hash, inputs_sha256=inputs, target_window='2024-01..2025-12', results=results)
(OUT / 'results.json').write_text(json.dumps(res, indent=1, ensure_ascii=False))
print('rules', rules_hash[:12])
for x in results:
    print(f"{x['role']:9} {x['disease']:13} h{x['horizon']} WAPE W {x['wape']['W']:.3f} N {x['wape']['N']:.3f} B1 {x['wape']['B1']:.3f} "
          f"B2 {x['wape']['B2']:.3f} | sign {x['sign_test']} | cov80 {x['coverage80']} | {x['verdict']}")
