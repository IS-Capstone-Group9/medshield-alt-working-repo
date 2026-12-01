"""Pull NASA POWER monthly rainfall (PRECTOTCORR) and temperature (T2M) for all 16 provinces
in Region IV-A (CALABARZON), Region IV-B (MIMAROPA), and Region V (Bicol) (2018-2026),
compute each province's observed wettest 3-month season (exact decision-012/earlyWarning.ts rule),
and join with province_disease_seasonal_calendar_16prov.csv.

Governance (docs/DECISIONS.md decisions 012, 017, 033):
- Weather & disease data inform seasonal planning ONLY — never MedShield sales forecasts.

Usage:
    python -I outputs/regional_disease_patterns_20261129/pull_nasa_power_16prov.py
"""
import csv
import json
import ssl
import time
import urllib.request
from pathlib import Path

ctx = ssl.create_default_context()
OUT = Path('outputs/regional_disease_patterns_20261129')
OUT.mkdir(parents=True, exist_ok=True)

# Provincial capital / centroid coordinates (lat, lon)
PROVINCES = [
    ('IV-A', 'Batangas', 13.7565, 121.0583, True),
    ('IV-A', 'Cavite', 14.2456, 120.8786, True),
    ('IV-A', 'Laguna', 14.2691, 121.4113, True),
    ('IV-A', 'Quezon', 13.9372, 121.6172, True),
    ('IV-A', 'Rizal', 14.6037, 121.3084, False),
    ('IV-B', 'Marinduque', 13.4767, 121.9032, True),
    ('IV-B', 'Occidental Mindoro', 13.2225, 120.7510, False),
    ('IV-B', 'Oriental Mindoro', 13.4117, 121.1803, False),
    ('IV-B', 'Palawan', 9.7392, 118.7353, False),
    ('IV-B', 'Romblon', 12.5778, 122.2691, False),
    ('V', 'Albay', 13.1391, 123.7438, False),
    ('V', 'Camarines Norte', 14.1122, 122.9553, True),
    ('V', 'Camarines Sur', 13.6218, 123.1948, True),
    ('V', 'Catanduanes', 13.5848, 124.2374, False),
    ('V', 'Masbate', 12.3717, 123.6249, False),
    ('V', 'Sorsogon', 12.9742, 124.0058, False),
]

MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
DAYS_IN_MO = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]


def fetch_nasa_power(lat: float, lon: float) -> dict:
    url = (
        'https://power.larc.nasa.gov/api/temporal/monthly/point'
        f'?parameters=PRECTOTCORR,T2M&community=AG&longitude={lon}&latitude={lat}'
        '&start=2018&end=2026&format=JSON'
    )
    req = urllib.request.Request(url, headers={'User-Agent': 'MedShield-DataAnalyst/1.0'})
    with urllib.request.urlopen(req, timeout=30, context=ctx) as r:
        return json.loads(r.read().decode('utf-8'))


def median(xs):
    s = sorted(xs)
    if not s:
        return None
    mid = len(s) // 2
    return (s[mid - 1] + s[mid]) / 2.0 if len(s) % 2 == 0 else s[mid]


def main():
    # Load disease peaks for joining
    dis_peaks = {}
    with open(OUT / 'province_disease_seasonal_calendar_16prov.csv', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            dis_peaks[(r['province'], r['disease'])] = (r['peak_3mo_window'], r['prepare_by_month'])

    monthly_rows = []
    summary_rows = []

    for reg, prov, lat, lon, already_in_ew in PROVINCES:
        payload = fetch_nasa_power(lat, lon)
        params = payload['properties']['parameter']
        rain_daily = params['PRECTOTCORR']  # mm/day
        temp_c = params['T2M']

        # Complete years 2018..2025 for observed wet season (exact earlyWarning.ts rule)
        by_mo = [[] for _ in range(12)]
        temp_by_mo = [[] for _ in range(12)]
        latest_ym = ''
        latest_rain_mm = None
        latest_temp = None

        for ym_key in sorted(rain_daily.keys()):
            if len(ym_key) != 6 or ym_key.endswith('13'):
                continue
            yr = int(ym_key[:4])
            mo = int(ym_key[4:6])
            r_day = rain_daily.get(ym_key, -999)
            t_val = temp_c.get(ym_key, -999)
            if r_day is None or r_day < -900 or t_val is None or t_val < -900:
                continue
            rain_mm = round(r_day * DAYS_IN_MO[mo - 1], 1)
            ym_iso = f'{yr:04d}-{mo:02d}'
            monthly_rows.append({
                'region_code': reg,
                'province': prov,
                'year_month': ym_iso,
                'rainfall_mm': rain_mm,
                'avg_temperature_c': round(t_val, 2),
                'lat': lat,
                'lon': lon,
            })
            if 2018 <= yr <= 2025:
                by_mo[mo - 1].append(rain_mm)
                temp_by_mo[mo - 1].append(t_val)
            if ym_iso > latest_ym:
                latest_ym = ym_iso
                latest_rain_mm = rain_mm
                latest_temp = t_val

        means = [sum(xs) / len(xs) if xs else 0.0 for xs in by_mo]
        tot_mean = sum(means) or 1.0
        best_start = 0
        best3 = -1.0
        for i in range(12):
            s3 = means[i] + means[(i + 1) % 12] + means[(i + 2) % 12]
            if s3 > best3:
                best3 = s3
                best_start = i
        peak_end = (best_start + 2) % 12
        prep_idx = (best_start + 9) % 12

        # Latest temperature anomaly vs 2018-2025 median for same calendar month
        lat_mo = int(latest_ym[5:7]) if latest_ym else 1
        t_norm = median(temp_by_mo[lat_mo - 1])
        t_anom = round(latest_temp - t_norm, 2) if (latest_temp is not None and t_norm is not None) else None
        dengue_watch = 'Watch (+0.5°C+)' if (t_anom is not None and t_anom >= 0.5) else 'Normal'

        deng_pk = dis_peaks.get((prov, 'Dengue'), ('–', '–'))[0]
        lept_pk = dis_peaks.get((prov, 'Leptospirosis'), ('–', '–'))[0]
        ili_pk = dis_peaks.get((prov, 'Influenza-like Illness'), ('–', '–'))[0]

        summary_rows.append({
            'region_code': reg,
            'province': prov,
            'in_live_early_warning_7': 'true' if already_in_ew else 'false',
            'wettest_3mo_window': f'{MONTHS[best_start]}–{MONTHS[peak_end]}',
            'wet_peak_share_pct': round(best3 / tot_mean * 100, 1),
            'rain_prepare_by': MONTHS[prep_idx],
            'annual_mean_rain_mm': round(tot_mean, 0),
            'latest_month': latest_ym,
            'latest_rain_mm': latest_rain_mm,
            'latest_temp_c': round(latest_temp, 2) if latest_temp is not None else '',
            'temp_anomaly_c': t_anom if t_anom is not None else '',
            'temp_dengue_watch': dengue_watch,
            'dengue_peak_window': deng_pk,
            'leptospirosis_peak_window': lept_pk,
            'ili_peak_window': ili_pk,
        })
        time.sleep(0.35)

    # Save monthly & summary CSVs
    with open(OUT / 'nasa_power_monthly_16prov_2018_2026.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(monthly_rows[0].keys()))
        w.writeheader()
        w.writerows(monthly_rows)

    with open(OUT / 'province_weather_disease_calendar_16prov.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(summary_rows[0].keys()))
        w.writeheader()
        w.writerows(summary_rows)

    print(f'[NASA POWER] Saved {len(monthly_rows)} monthly rows across {len(summary_rows)} provinces')
    for r in summary_rows:
        print(f"  {r['province']:18s} ({r['region_code']:4s}) | Wet: {r['wettest_3mo_window']:7s} (prep {r['rain_prepare_by']}) | Temp {r['latest_month']}: {r['temp_anomaly_c']:+}°C [{r['temp_dengue_watch']}] | Dengue: {r['dengue_peak_window']} | Lepto: {r['leptospirosis_peak_window']}")


if __name__ == '__main__':
    main()
