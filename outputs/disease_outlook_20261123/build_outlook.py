"""Disease & Weather Medicine Outlook, Step 3: territory medicine-need outlook for the month after the data ends.
Decision 033. Offline. Uses only results that passed or the registered fallback (no new model search):
  Dengue: Stage 1 verdict CASE_FORECAST_WITHOUT_WEATHER_SKILL -> the no-weather model N (same specification as
    outputs/disease_outlook_stage1_20261123/run.py, refit on all months to the last data month), 80% NB range.
  Leptospirosis (FAIL) and typhoid (not adopted): "typical season" = mean of the same calendar month in earlier years,
    range = min..max of those years. Labelled RISK_CALENDAR_SCENARIO, not a forecast.
Need (units) per province x generic: low = cases_low x share_low x units_low; mid = cases_mid x share_mid x units_mid;
  high = cases_high x share_high x units_high. Protocol map v0.1 (source-checked, not clinically reviewed).
Proxy/scenario evidence: territory medicine need, never MedShield sales; authorizes no purchase.
Run from repo root:  python -X utf8 outputs/disease_outlook_20261123/build_outlook.py
"""
from pathlib import Path
import csv, hashlib, json, math
import numpy as np, pandas as pd
import statsmodels.api as sm
from scipy.stats import nbinom

ROOT = Path.cwd(); OUT = ROOT / 'outputs/disease_outlook_20261123'; SRC = ROOT / 'outputs/rain_disease_test_20261118'
STAGE1 = ROOT / 'outputs/disease_outlook_stage1_20261123/results.json'
PROTOCOL = OUT / 'protocol_map_v0_1.csv'
PROV = ['PH-PROVINCE-BATANGAS', 'PH-PROVINCE-CAMARINES-NORTE', 'PH-PROVINCE-CAMARINES-SUR', 'PH-PROVINCE-CAVITE',
        'PH-PROVINCE-LAGUNA', 'PH-PROVINCE-MARINDUQUE', 'PH-PROVINCE-QUEZON']
DIS = {'Dengue': ('Dengue', '2017-01'), 'Leptospirosis': ('Leptospirosis', '2018-01'), 'Typhoid': ('Typhoid Fever', '2018-01')}
mi = lambda ym: int(ym[:4]) * 12 + int(ym[5:]) - 1
ym_ = lambda i: f'{i // 12}-{i % 12 + 1:02d}'


def need_range(cases, row):
    """cases = (low, mid, high) expected cases; row = protocol row. Returns units (low, mid, high)."""
    return tuple(c * float(row[f'share_treated_{k}']) * float(row[f'units_per_case_{k}']) for c, k in zip(cases, ('low', 'mid', 'high')))


def calendar_scenario(series, target, start):
    """Same calendar month in earlier years: (min, mean, max)."""
    vals = [series[j] for j in range(start, target) if j % 12 == target % 12 and j in series]
    return (min(vals), sum(vals) / len(vals), max(vals))


def dengue_forecast(cases, pop, last):
    """No-weather NB model N from Stage 1, fit on all origins to `last`, forecast last+1 per province."""
    h = 1; start = mi('2021-01') + 1  # same training window start as Stage 1
    def row(p, s):
        x = {f'prov_{q}': float(p == q) for q in PROV[1:]}; x.update({f'mon_{k}': float((s + h) % 12 == k) for k in range(1, 12)})
        x['lag_cases'] = math.log1p(cases[(p, s)]); return x
    X, y, off = [], [], []
    for p in PROV:
        for s in range(start, last - h + 1):
            X.append(row(p, s)); y.append(cases[(p, s + h)]); off.append(math.log(pop(p, s + h)))
    X = sm.add_constant(pd.DataFrame(X), has_constant='add'); y = np.array(y)
    res = sm.GLM(y, X, family=sm.families.Poisson(), offset=np.array(off)).fit()
    mu_tr = res.fittedvalues; alpha = max(1e-6, float(np.mean(((y - mu_tr) ** 2 - mu_tr) / np.maximum(mu_tr, 1e-9) ** 2)))
    out = {}
    for p in PROV:
        xt = sm.add_constant(pd.DataFrame([row(p, last)]), has_constant='add').reindex(columns=X.columns, fill_value=0.0)
        mu = float(res.predict(xt, offset=np.array([math.log(pop(p, last + h))]))[0]); n = 1 / alpha; pr = n / (n + mu)
        out[p] = (float(nbinom.ppf(0.1, n, pr)), mu, float(nbinom.ppf(0.9, n, pr)))
    return out


def main():
    verdicts = {(r['disease'], r['horizon']): r['verdict'] for r in json.loads(STAGE1.read_text())['results']}
    assert verdicts[('Dengue', 1)] == 'CASE_FORECAST_WITHOUT_WEATHER_SKILL', verdicts[('Dengue', 1)]
    popdf = pd.read_csv(SRC / 'population.csv'); POP = {(r.territory_id, int(r.year)): r.population for r in popdf.itertuples()}
    def pop(p, i):
        y = i // 12
        while (p, y) not in POP: y -= 1
        return POP[(p, y)]
    dz = pd.read_csv(SRC / 'doh_cases.csv'); last = mi(dz.month.max()); target = last + 1
    protocol = list(csv.DictReader(PROTOCOL.open(encoding='utf-8')))
    rows, cases_out = [], []
    for key, (name, start) in DIS.items():
        got = {(r.territory_id, mi(r.month)): r.cases for r in dz[dz.disease == name].itertuples()}
        series = {(p, i): float(got.get((p, i), 0.0)) for p in PROV for i in range(mi(start), last + 1)}
        if key == 'Dengue':
            fc = dengue_forecast(series, pop, last); basis = 'CASE_FORECAST_NO_WEATHER (Stage 1: weather adds no skill)'
        else:
            fc = {p: calendar_scenario({i: series[(p, i)] for i in range(mi(start), last + 1)}, target, mi(start)) for p in PROV}
            basis = 'RISK_CALENDAR_SCENARIO (no adopted forecast)'
        for p in PROV:
            lo, mid, hi = fc[p]; per100k = mid / pop(p, target) * 1e5
            cases_out.append(dict(month=ym_(target), province=p, disease=key, basis=basis, cases_low=round(lo, 1), cases_mid=round(mid, 1),
                                  cases_high=round(hi, 1), cases_per_100k_mid=round(per100k, 2)))
            for pr in (r for r in protocol if r['disease'] == key):
                nl, nm, nh = need_range((lo, mid, hi), pr)
                rows.append(dict(month=ym_(target), province=p, disease=key, generic=pr['generic'], product=pr['product'], need=pr['need'],
                                 units_low=round(nl), units_mid=round(nm), units_high=round(nh), unit=pr['unit'], basis=basis,
                                 catalogue_status=pr['catalogue_status'], protocol_verification=pr['verification']))
    pd.DataFrame(cases_out).to_csv(OUT / 'outlook_cases.csv', index=False)
    need = pd.DataFrame(rows); need.to_csv(OUT / 'outlook_need.csv', index=False)
    terr = need.groupby(['disease', 'generic', 'product', 'unit'])[['units_low', 'units_mid', 'units_high']].sum().reset_index()
    terr.to_csv(OUT / 'outlook_need_territory.csv', index=False)
    payload = dict(month=ym_(target), label='Expected medicine need in the territory — not a MedShield sales forecast',
                   evidence='proxy/scenario; protocol source-checked, not clinically reviewed; authorizes no purchase',
                   stage1_sha256=hashlib.sha256(STAGE1.read_bytes()).hexdigest(), protocol_sha256=hashlib.sha256(PROTOCOL.read_bytes()).hexdigest(),
                   cases=cases_out, territory_need=terr.to_dict('records'))
    (OUT / 'outlook_payload.json').write_text(json.dumps(payload, indent=1, ensure_ascii=False))
    print('month', ym_(target)); print(pd.DataFrame(cases_out).groupby('disease')[['cases_low', 'cases_mid', 'cases_high']].sum()); print(terr.to_string(index=False))


if __name__ == '__main__':
    main()
