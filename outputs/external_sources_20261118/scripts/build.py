"""Builds clean monthly tables and MedShield RSI v1 from the raw downloads (outputs/external_sources_20261118/raw).
Run from the repo root:  python -I outputs/external_sources_20261118/scripts/build.py

MedShield RSI v1 (fixed 18 Nov 2026, before any comparison with disease data):
  Source: NASA POWER daily corrected precipitation (PRECTOTCORR) per territory point. Base (normal) years 2001-2020.
  For each territory, month m and calendar month c:
    A = percentile of the month's total rainfall among base-year totals for calendar month c
    B = percentile of the month's maximum 3-consecutive-day rainfall among base-year values for c
    C = percentile of the month's count of heavy-rain days among base-year counts for c, where a heavy-rain day has
        rainfall above the territory's 95th percentile of base-period wet days (>= 1 mm)
    percentile p(x) = (number of base values < x + 0.5 x number equal to x) / number of base values
  RSI v1 = (A + B + C) / 3, 0-1. Bands: >= 0.90 very heavy, >= 0.75 heavy, <= 0.25 dry, otherwise normal.
  The same construction on ERA5 (Open-Meteo archive) gives an independent cross-check.
"""
import csv
import json
from collections import defaultdict
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'raw'
OUT = ROOT / 'clean'
OUT.mkdir(exist_ok=True)
TERR = ['Batangas', 'Cavite', 'Laguna', 'Quezon', 'Camarines Norte', 'Camarines Sur', 'Marinduque', 'Albay']
BASE = (2001, 2020)


def tid(t):
    return 'PH-PROVINCE-' + t.upper().replace(' ', '-')


def daily_nasa(t):
    d = json.load(open(RAW / f"nasa_daily_{t.replace(' ', '_')}.json", encoding='utf-8'))['properties']['parameter']
    return {k: (d['PRECTOTCORR'][k], d['T2M'][k], d['RH2M'][k]) for k in d['PRECTOTCORR'] if d['PRECTOTCORR'][k] > -900}


def daily_era5(t):
    d = json.load(open(RAW / f"era5_daily_{t.replace(' ', '_')}.json", encoding='utf-8'))['daily']
    return {k.replace('-', ''): p for k, p in zip(d['time'], d['precipitation_sum']) if p is not None}


def monthly_features(rain):
    by = defaultdict(list)
    for k in sorted(rain):
        by[f'{k[:4]}-{k[4:6]}'].append(rain[k])
    feats = {}
    for m, v in by.items():
        if len(v) < 28:
            continue
        a = np.array(v)
        m3 = max(a[i:i + 3].sum() for i in range(len(a) - 2))
        feats[m] = (float(a.sum()), float(m3), a)
    return feats


def pct(base, x):
    base = np.asarray(base)
    return float(((base < x).sum() + 0.5 * (base == x).sum()) / len(base))


def rsi(feats):
    base_wet = np.concatenate([f[2][f[2] >= 1] for m, f in feats.items() if BASE[0] <= int(m[:4]) <= BASE[1]])
    heavy = float(np.percentile(base_wet, 95))
    out = {}
    for m, (tot, m3, days) in feats.items():
        base = [f for mm, f in feats.items() if mm[5:] == m[5:] and BASE[0] <= int(mm[:4]) <= BASE[1]]
        a = pct([b[0] for b in base], tot)
        b3 = pct([b[1] for b in base], m3)
        c = pct([(b[2] > heavy).sum() for b in base], (days > heavy).sum())
        v = (a + b3 + c) / 3
        out[m] = {'rain_mm': tot, 'max3day_mm': m3, 'heavy_days': int((days > heavy).sum()), 'A_amount': a, 'B_max3day': b3, 'C_heavy_days': c,
                  'rsi_v1': v, 'band': 'very heavy' if v >= .9 else 'heavy' if v >= .75 else 'dry' if v <= .25 else 'normal', 'heavy_threshold_mm': heavy}
    return out


def write(name, rs):
    with open(OUT / name, 'w', newline='', encoding='utf-8') as fh:
        w = csv.DictWriter(fh, fieldnames=list(rs[0]))
        w.writeheader()
        w.writerows(rs)


rows, era_rows, check = [], [], {}
for t in TERR:
    nd = daily_nasa(t)
    r = rsi(monthly_features({k: v[0] for k, v in nd.items()}))
    tm, rh = defaultdict(list), defaultdict(list)
    for k, (_, a, h) in nd.items():
        tm[f'{k[:4]}-{k[4:6]}'].append(a)
        rh[f'{k[:4]}-{k[4:6]}'].append(h)
    e = rsi(monthly_features(daily_era5(t)))
    for m, v in sorted(r.items()):
        rows.append({'territory_id': tid(t), 'territory': t, 'month': m, **{k: (round(x, 4) if isinstance(x, float) else x) for k, x in v.items()},
                     'temp_c': round(float(np.mean(tm[m])), 2), 'rh_pct': round(float(np.mean(rh[m])), 2), 'source': 'NASA POWER daily PRECTOTCORR'})
    for m, v in sorted(e.items()):
        era_rows.append({'territory_id': tid(t), 'month': m, 'rain_mm': round(v['rain_mm'], 2), 'rsi_v1_era5': round(v['rsi_v1'], 4)})
    common = sorted(set(r) & set(e))
    check[t] = {'months': len(common),
                'corr_rsi_nasa_vs_era5': round(float(np.corrcoef([r[m]['rsi_v1'] for m in common], [e[m]['rsi_v1'] for m in common])[0, 1]), 3),
                'corr_monthly_rain': round(float(np.corrcoef([r[m]['rain_mm'] for m in common], [e[m]['rain_mm'] for m in common])[0, 1]), 3)}
write('rsi_v1_monthly.csv', rows)
write('era5_monthly.csv', era_rows)

centre = {'DJF': '01', 'JFM': '02', 'FMA': '03', 'MAM': '04', 'AMJ': '05', 'MJJ': '06', 'JJA': '07', 'JAS': '08', 'ASO': '09', 'SON': '10', 'OND': '11', 'NDJ': '12'}
oni = []
for line in open(RAW / 'oni.ascii.txt', encoding='utf-8').read().splitlines()[1:]:
    s, y, _, an = line.split()
    a = float(an)
    oni.append({'month': f'{y}-{centre[s]}', 'season': s, 'oni_anomaly_c': a, 'phase': 'El Nino' if a >= .5 else 'La Nina' if a <= -.5 else 'Neutral',
                'strength': 'strong' if abs(a) >= 1.5 else 'moderate' if abs(a) >= 1.0 else 'weak' if abs(a) >= .5 else ''})
write('enso_oni_monthly.csv', oni)

cpi = []
months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
with open(RAW / 'psa_cpi_health.csv', encoding='utf-8-sig') as fh:
    rd = csv.reader(fh)
    head = next(rd)
    for r in rd:
        for h, v in zip(head[2:], r[2:]):
            y, p = h.split(' ')
            if p in months and v not in ('', '..', '...'):
                cpi.append({'geography': r[0].strip('. '), 'commodity': r[1], 'month': f'{y}-{months.index(p) + 1:02d}', 'cpi_2018_100': float(v)})
write('psa_cpi_health_monthly.csv', cpi)

summary = {'rsi_crosscheck_nasa_vs_era5': check, 'rows': {'rsi_v1': len(rows), 'era5': len(era_rows), 'oni': len(oni), 'cpi': len(cpi)},
           'rsi_period': [min(r['month'] for r in rows), max(r['month'] for r in rows)], 'oni_latest': oni[-1]}
json.dump(summary, open(OUT / 'build_summary.json', 'w'), indent=2)
print(json.dumps(summary, indent=1))
