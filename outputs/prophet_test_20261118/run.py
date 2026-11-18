"""Prophet and Prophet with external regressors vs the 6-month mean — rules fixed before the first run (18 November 2026).

Why: Prophet was the model the paper first planned. It was evaluated once (24 Oct 2026 tournament, different target and
metric) and left unscored on 6 Nov (package missing). This scores it on the same footing as every other model.

Inputs (all committed): monthly company net PHP split into routine and big-order lines (../forecast_second_chance_20261118
/cells.csv, pinned Gold v0, 2017-01..2026-09; a month is recorded when it has >= 50 eligible lines, others are missing and
skipped, never zero); Quezon DII for dengue and leptospirosis (../rain_disease_test_20261118, decision-020 mapping);
Quezon NASA POWER monthly rainfall (../climate_disease_test_20261118/nasa_power.csv); NOAA ONI
(../external_sources_20261118/clean/enso_oni_monthly.csv).

Targets: (T) company TOTAL net PHP; (R) company ROUTINE net PHP (big-order lines excluded).
Evaluation: lead-1, expanding window: the forecast for month m uses only recorded months before m. Development target
months 2022-01..2023-12 (reported only), test target months 2024-01..2026-09. Missing target months are skipped.

Models (fixed; prophet 1.1.6, monthly data):
  REF  mean_6: mean of the last 6 recorded values before m.
  PRO  Prophet(yearly_seasonality=True, weekly_seasonality=False, daily_seasonality=False, seasonality_mode='additive',
       changepoint_prior_scale=0.05, uncertainty_samples=0) fit on recorded months before m (ds = first of month).
  PRX  the same Prophet plus four regressors, each LAGGED ONE MONTH so it is known when the forecast is made: Quezon rainfall
       (mm), Quezon dengue DII, Quezon leptospirosis DII, ONI anomaly. Training rows lacking a lagged regressor are dropped.
       If the regressor for the target month (its value at m-1) is missing, PRX falls back to REF for that case.
  A Prophet fit failure falls back to REF; fallbacks are reported.

PASS (per model and target, on test, against REF), the standard win rule: (i) the 90% moving-block bootstrap interval
(blocks of 3 consecutive target months, 2,000 resamples, seed 20261117) of the mean |error model| - |error REF| lies
entirely below 0; (ii) |normalized bias| = |sum(pred - actual)| / sum|actual| <= 5%; (iii) total absolute error below REF
in both halves of the test months. A pass is retrospective (these months were inspected before) and makes a model
eligible for the forward test only; decision 017 stands for external signals unless PRX passes.
"""
import csv
import hashlib
import importlib.util
import json
import logging
import sys
import warnings
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
spec = importlib.util.spec_from_file_location('sc', O / 'forecast_second_chance_20261118' / 'run.py')
sc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sc)
spec2 = importlib.util.spec_from_file_location('rain', O / 'rain_disease_test_20261118' / 'run.py')
rain = importlib.util.module_from_spec(spec2)
spec2.loader.exec_module(rain)
Q = 'PH-PROVINCE-QUEZON'


def series():
    lines, routine, total = {}, {}, {}
    for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
        m = r['period']
        lines[m] = lines.get(m, 0) + int(r['lines'])
        total[m] = total.get(m, 0.0) + float(r['net_php'])
        if r['large'] == '0':
            routine[m] = routine.get(m, 0.0) + float(r['net_php'])
    rec = sorted(m for m in sc.MONTHS if lines.get(m, 0) >= 50)
    return rec, {m: total[m] for m in rec}, {m: routine.get(m, 0.0) for m in rec}


def regressors():
    dii, _, _ = rain.load()
    rainq = {r['month']: float(r['rain_mm']) for r in csv.DictReader(open(O / 'climate_disease_test_20261118' / 'nasa_power.csv', encoding='utf-8')) if r['territory_id'] == Q}
    oni = {r['month']: float(r['oni_anomaly_c']) for r in csv.DictReader(open(O / 'external_sources_20261118' / 'clean' / 'enso_oni_monthly.csv', encoding='utf-8'))}
    reg = {}
    for m in sc.MONTHS:
        prev = rain.shift(m, -1)
        vals = [rainq.get(prev), dii.get((Q, 'Dengue', prev)), dii.get((Q, 'Leptospirosis', prev)), oni.get(prev)]
        reg[m] = None if any(v is None for v in vals) else vals
    return reg


REG_NAMES = ['rain_prev', 'dengue_prev', 'lepto_prev', 'oni_prev']


def prophet_predict(hist, target_month, reg=None):
    from prophet import Prophet
    rows = [(m, v, (reg or {}).get(m)) for m, v in hist]
    if reg is not None:
        rows = [r for r in rows if r[2] is not None]
        if reg.get(target_month) is None:
            return None
    if len(rows) < 24:
        return None
    df = pd.DataFrame({'ds': pd.to_datetime([r[0] + '-01' for r in rows]), 'y': [r[1] for r in rows]})
    fut = pd.DataFrame({'ds': [pd.to_datetime(target_month + '-01')]})
    model = Prophet(yearly_seasonality=True, weekly_seasonality=False, daily_seasonality=False, seasonality_mode='additive',
                    changepoint_prior_scale=0.05, uncertainty_samples=0)
    if reg is not None:
        for i, n in enumerate(REG_NAMES):
            df[n] = [r[2][i] for r in rows]
            fut[n] = [reg[target_month][i]]
            model.add_regressor(n)
    try:
        with warnings.catch_warnings():
            warnings.simplefilter('ignore')
            model.fit(df)
            v = float(model.predict(fut)['yhat'].iloc[0])
        return v if np.isfinite(v) else None
    except Exception:
        return None


def evaluate(rec, y, reg):
    cases = []
    for m in sc.months('2022-01', '2026-09'):
        if m not in y:
            continue
        hist = [(k, y[k]) for k in rec if k < m]
        if len(hist) < 6:
            continue
        ref = float(np.mean([v for _, v in hist[-6:]]))
        pro = prophet_predict(hist, m)
        prx = prophet_predict(hist, m, reg)
        cases.append({'month': m, 'actual': y[m], 'REF': ref, 'PRO': ref if pro is None else pro, 'PRX': ref if prx is None else prx,
                      'fb_PRO': pro is None, 'fb_PRX': prx is None})
    def score(cs, k):
        den = sum(abs(c['actual']) for c in cs)
        return {'wape_pct': 100 * sum(abs(c[k] - c['actual']) for c in cs) / den, 'bias_pct': 100 * sum(c[k] - c['actual'] for c in cs) / den}
    dev = [c for c in cases if c['month'] <= '2023-12']
    test = [c for c in cases if c['month'] >= '2024-01']
    half = len(test) // 2
    out = {'test_months': len(test), 'REF': {'development': score(dev, 'REF'), 'test': score(test, 'REF')}}
    for k in ('PRO', 'PRX'):
        lo, hi = sc.block_bootstrap([abs(c[k] - c['actual']) - abs(c['REF'] - c['actual']) for c in test])
        ae = lambda cs, kk: sum(abs(c[kk] - c['actual']) for c in cs)
        t = score(test, k)
        checks = {'bootstrap_below_zero': hi < 0, 'bias_within_5pct': abs(t['bias_pct']) <= 5,
                  'better_in_both_halves': ae(test[:half], k) < ae(test[:half], 'REF') and ae(test[half:], k) < ae(test[half:], 'REF')}
        out[k] = {'development': score(dev, k), 'test': t, 'bootstrap_90pct_mean_abs_diff_php': [lo, hi],
                  'fallbacks_test': sum(c['fb_' + k] for c in test), 'checks': checks, 'passed': all(checks.values())}
    out['cases'] = cases
    return out


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    logging.getLogger('cmdstanpy').setLevel(logging.WARNING)
    logging.getLogger('prophet').setLevel(logging.WARNING)
    rec, total, routine = series()
    reg = regressors()
    res = {'rules_sha256': RULES_SHA, 'recorded_months': len(rec), 'T_total': evaluate(rec, total, reg), 'R_routine': evaluate(rec, routine, reg),
           'forecast_approved': False}
    (HERE / 'results.json').write_text(json.dumps(res, indent=2, default=float) + '\n', encoding='utf-8')
    for t in ('T_total', 'R_routine'):
        r = res[t]
        print(t, 'REF', {k: round(v, 1) for k, v in r['REF']['test'].items()})
        for k in ('PRO', 'PRX'):
            print('  ', k, {kk: round(v, 1) for kk, v in r[k]['test'].items()}, 'fallbacks', r[k]['fallbacks_test'], r[k]['checks'], 'PASS' if r[k]['passed'] else 'fail')
