"""Phase 1: Build verified, hash-bound regional open-data marts for Regions IV-A, IV-B, and V.

Inputs (from outputs/regional_open_data_20261128/):
- philgeps_regions_4a_4b_5_awards.csv
- psa_population_regions_4a_4b_5.csv
- psa_medicines_health_cpi_regions_4a_4b_5_2021_2026.csv
- hdx_adm2_facilities_regions_4a_4b_5_2026.csv
- hdx_doh_health_facilities_by_municipality_regions_4a_4b_5.csv

Outputs (to outputs/regional_open_data_20261128/):
- province_market_scorecard_v1.csv (16 rows)
- procurement_fiscal_calendar_v1.csv (48 rows: 3 regions + All x 12 calendar months, 2022-2025 full years)
- regional_medicines_cpi_v1.csv (monthly Jan 2021 - Oct 2026 for IV-A, IV-B, V)
- manifest.json (SHA-256 hashes, row counts, reconciliations, caveats)
- CHAPTER_4_5_OPEN_DATA_NOTE.md (ready-to-cite manuscript summary)

Usage:
    python -I outputs/regional_open_data_20261128/build_regional_marts.py
"""
import csv
import hashlib
import json
import re
from collections import defaultdict
from datetime import datetime, timezone, timedelta
from pathlib import Path

OUT = Path('outputs/regional_open_data_20261128')
STRICT_CATS = {'Drugs and Medicines', 'Medical Supplies and Laboratory Instrument'}
MEDSHIELD_MAPPED_7 = {
    'Batangas', 'Cavite', 'Laguna', 'Quezon',
    'Camarines Norte', 'Camarines Sur', 'Marinduque',
}
PROVINCE_LIST = [
    ('Region IV-A (CALABARZON)', 'IV-A', 'Batangas'),
    ('Region IV-A (CALABARZON)', 'IV-A', 'Cavite'),
    ('Region IV-A (CALABARZON)', 'IV-A', 'Laguna'),
    ('Region IV-A (CALABARZON)', 'IV-A', 'Quezon'),
    ('Region IV-A (CALABARZON)', 'IV-A', 'Rizal'),
    ('Region IV-B (MIMAROPA)', 'IV-B', 'Marinduque'),
    ('Region IV-B (MIMAROPA)', 'IV-B', 'Occidental Mindoro'),
    ('Region IV-B (MIMAROPA)', 'IV-B', 'Oriental Mindoro'),
    ('Region IV-B (MIMAROPA)', 'IV-B', 'Palawan'),
    ('Region IV-B (MIMAROPA)', 'IV-B', 'Romblon'),
    ('Region V (Bicol)', 'V', 'Albay'),
    ('Region V (Bicol)', 'V', 'Camarines Norte'),
    ('Region V (Bicol)', 'V', 'Camarines Sur'),
    ('Region V (Bicol)', 'V', 'Catanduanes'),
    ('Region V (Bicol)', 'V', 'Masbate'),
    ('Region V (Bicol)', 'V', 'Sorsogon'),
]
MONTH_NUM = {'Jan': 1, 'Feb': 2, 'Mar': 3, 'Apr': 4, 'May': 5, 'Jun': 6,
             'Jul': 7, 'Aug': 8, 'Sep': 9, 'Oct': 10, 'Nov': 11, 'Dec': 12}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(65536), b''):
            h.update(chunk)
    return h.hexdigest()


def parse_float(v) -> float:
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0.0


def load_psa_population():
    """Parse exact province-level ('....Name') and HUC rows from psa_population_regions_4a_4b_5.csv."""
    pop = {}
    hucs = {}
    with open(OUT / 'psa_population_regions_4a_4b_5.csv', encoding='utf-8') as f:
        r = csv.reader(f)
        next(r)
        for row in r:
            if not row:
                continue
            raw = row[0]
            # Province & HUC rows in PSA PXWeb have exactly 4 leading dots ('....')
            if not (raw.startswith('....') and not raw.startswith('......')):
                continue
            name = re.sub(r'\s*\*\s*$', '', raw[4:]).strip()
            p2020 = int(round(parse_float(row[3])))
            p2024 = int(round(parse_float(row[4])))
            if name == 'City of Lucena':
                hucs['Quezon'] = (p2020, p2024)
            elif name == 'City of Puerto Princesa':
                hucs['Palawan'] = (p2020, p2024)
            else:
                pop[name] = (p2020, p2024)
    # Merge HUCs into their geographic provinces
    for prov, (hp20, hp24) in hucs.items():
        if prov in pop:
            pop[prov] = (pop[prov][0] + hp20, pop[prov][1] + hp24)
    return pop


def load_hdx_facilities():
    fac = {}
    with open(OUT / 'hdx_adm2_facilities_regions_4a_4b_5_2026.csv', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            fac[r['province']] = {
                'hospitals_2026': int(r['hospitals_count']),
                'primary_hc_2026': int(r['primary_healthcare_count']),
            }
    # Also aggregate DOH municipality breakdown (ABTCs, RHUs, BHS, Birthing Homes)
    doh = defaultdict(lambda: {'doh_abtc': 0, 'doh_rhu': 0, 'doh_bhs': 0, 'doh_birthing': 0, 'doh_hospitals': 0})
    prov_norm_map = {p.lower(): p for _, _, p in PROVINCE_LIST}
    with open(OUT / 'hdx_doh_health_facilities_by_municipality_regions_4a_4b_5.csv', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            p = prov_norm_map.get((r.get('Province Name') or '').strip().lower())
            if not p:
                continue
            doh[p]['doh_abtc'] += int(round(parse_float(r.get('Animal Bite Treatment Center'))))
            doh[p]['doh_rhu'] += int(round(parse_float(r.get('Rural Health Unit'))))
            doh[p]['doh_bhs'] += int(round(parse_float(r.get('Barangay Health Station'))))
            doh[p]['doh_birthing'] += int(round(parse_float(r.get('Birthing Home'))))
            for k, v in r.items():
                if 'hospital' in (k or '').lower():
                    doh[p]['doh_hospitals'] += int(round(parse_float(v)))
    return fac, doh


def build_scorecard_and_calendar(pop, fac, doh):
    # Single pass over philgeps_regions_4a_4b_5_awards.csv
    broad = defaultdict(lambda: {'lines': 0, 'awards': set(), 'drugs': 0, 'supplies': 0, 'budget': 0.0, 'pes': set()})
    strict = defaultdict(lambda: {'lines': 0, 'awards': set(), 'drugs': 0, 'supplies': 0, 'budget': 0.0, 'pes': set()})
    # Fiscal calendar (2022-2025 complete full years, strict & broad)
    cal = defaultdict(lambda: {'strict_awards': set(), 'strict_budget': 0.0, 'broad_awards': set(), 'broad_budget': 0.0})

    with open(OUT / 'philgeps_regions_4a_4b_5_awards.csv', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            prov = r['province']
            reg = r['region']
            cat = r['business_category']
            unspsc = r['unspsc_code']
            awd = r['award_reference']
            pe = r['pe_code']
            bud = parse_float(r['item_budget_php'])
            is_strict = cat in STRICT_CATS
            is_drug = (cat == 'Drugs and Medicines') or (unspsc[:2] == '51')

            b = broad[prov]
            b['lines'] += 1
            if awd: b['awards'].add(awd)
            if pe: b['pes'].add(pe)
            b['budget'] += bud
            if is_drug: b['drugs'] += 1
            else: b['supplies'] += 1

            if is_strict:
                s = strict[prov]
                s['lines'] += 1
                if awd: s['awards'].add(awd)
                if pe: s['pes'].add(pe)
                s['budget'] += bud
                if cat == 'Drugs and Medicines': s['drugs'] += 1
                else: s['supplies'] += 1

            dt = r['award_date'] or r['bid_published_date']
            if re.match(r'^202[2-5]-\d{2}', dt):
                mo = int(dt[5:7])
                for scope_reg in (reg, 'All Regions (IV-A, IV-B, V)'):
                    c = cal[(scope_reg, mo)]
                    if awd: c['broad_awards'].add(awd)
                    c['broad_budget'] += bud
                    if is_strict:
                        if awd: c['strict_awards'].add(awd)
                        c['strict_budget'] += bud

    # Build province scorecard rows (16 provinces)
    scorecard_rows = []
    # Compute strict budgets for tiering (top 5 non-Quezon = Tier 1, rest = Tier 2, Quezon = Core)
    non_qz_strict = sorted(
        [(strict[p]['budget'], p) for _, _, p in PROVINCE_LIST if p != 'Quezon'],
        reverse=True,
    )
    tier1_provs = {p for _, p in non_qz_strict[:5]}

    for reg, reg_code, prov in PROVINCE_LIST:
        p20, p24 = pop[prov]
        f_info = fac[prov]
        d_info = doh[prov]
        s = strict[prov]
        b = broad[prov]
        s_tot = max(s['lines'], 1)
        b_tot = max(b['lines'], 1)
        # 4.75 years (2022 Q1 - 2026 Q3)
        ann_strict = s['budget'] / 4.75
        ann_broad = b['budget'] / 4.75
        tier = 'Core Territory' if prov == 'Quezon' else ('Tier 1 High-Value Expansion' if prov in tier1_provs else 'Tier 2 Targeted Expansion')
        scorecard_rows.append({
            'region': reg,
            'region_code': reg_code,
            'province': prov,
            'medshield_mapped': 'true' if prov in MEDSHIELD_MAPPED_7 else 'false',
            'expansion_tier': tier,
            'pop_2020': p20,
            'pop_2024': p24,
            'pop_growth_2020_2024_pct': round((p24 / p20 - 1) * 100, 2) if p20 else 0.0,
            'hospitals_2026': f_info['hospitals_2026'],
            'primary_hc_2026': f_info['primary_hc_2026'],
            'doh_abtc_count': d_info['doh_abtc'],
            'doh_rhu_count': d_info['doh_rhu'],
            'doh_bhs_count': d_info['doh_bhs'],
            'strict_line_items': s['lines'],
            'strict_unique_awards': len(s['awards']),
            'strict_coded_pes': len(s['pes']),
            'strict_item_budget_php': round(s['budget'], 2),
            'strict_drugs_pct': round(s['drugs'] / s_tot * 100, 1),
            'strict_supplies_pct': round(s['supplies'] / s_tot * 100, 1),
            'strict_php_per_capita_yr': round(ann_strict / p24, 2) if p24 else 0.0,
            'strict_php_m_per_hospital': round((s['budget'] / 1e6) / f_info['hospitals_2026'], 2) if f_info['hospitals_2026'] else 0.0,
            'broad_line_items': b['lines'],
            'broad_unique_awards': len(b['awards']),
            'broad_item_budget_php': round(b['budget'], 2),
            'broad_drugs_pct': round(b['drugs'] / b_tot * 100, 1),
            'broad_supplies_pct': round(b['supplies'] / b_tot * 100, 1),
            'broad_php_per_capita_yr': round(ann_broad / p24, 2) if p24 else 0.0,
        })

    sc_path = OUT / 'province_market_scorecard_v1.csv'
    with open(sc_path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(scorecard_rows[0].keys()))
        w.writeheader()
        w.writerows(scorecard_rows)

    # Build fiscal calendar (4 scopes x 12 months = 48 rows)
    cal_rows = []
    month_names = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    scopes = [
        ('All Regions (IV-A, IV-B, V)', 'ALL'),
        ('Region IV-A (CALABARZON)', 'IV-A'),
        ('Region IV-B (MIMAROPA)', 'IV-B'),
        ('Region V (Bicol)', 'V'),
    ]
    for scope_reg, scope_code in scopes:
        tot_s = sum(cal[(scope_reg, m)]['strict_budget'] for m in range(1, 13)) or 1.0
        tot_b = sum(cal[(scope_reg, m)]['broad_budget'] for m in range(1, 13)) or 1.0
        # Top 2 strict months = fiscal peaks
        ranked = sorted([(cal[(scope_reg, m)]['strict_budget'], m) for m in range(1, 13)], reverse=True)
        peak_months = {m for _, m in ranked[:2]}
        for m in range(1, 13):
            c = cal[(scope_reg, m)]
            cal_rows.append({
                'region': scope_reg,
                'region_code': scope_code,
                'calendar_month': m,
                'month_label': month_names[m],
                'years_included': '2022-2025',
                'strict_total_awards_4yr': len(c['strict_awards']),
                'strict_avg_monthly_awards': round(len(c['strict_awards']) / 4.0, 1),
                'strict_total_budget_php_4yr': round(c['strict_budget'], 2),
                'strict_avg_monthly_budget_php': round(c['strict_budget'] / 4.0, 2),
                'strict_share_pct': round(c['strict_budget'] / tot_s * 100, 2),
                'broad_total_awards_4yr': len(c['broad_awards']),
                'broad_total_budget_php_4yr': round(c['broad_budget'], 2),
                'broad_share_pct': round(c['broad_budget'] / tot_b * 100, 2),
                'fiscal_peak_flag': 'true' if m in peak_months else 'false',
            })

    cal_path = OUT / 'procurement_fiscal_calendar_v1.csv'
    with open(cal_path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(cal_rows[0].keys()))
        w.writeheader()
        w.writerows(cal_rows)

    return scorecard_rows, cal_rows, sc_path, cal_path


def build_cpi_mart():
    # Pivot monthly PSA CPI for the 3 regions (Jan 2021 - Oct 2026)
    reg_map = {
        'Region IV-A (CALABARZON)': ('Region IV-A (CALABARZON)', 'IV-A'),
        'MIMAROPA Region': ('Region IV-B (MIMAROPA)', 'IV-B'),
        'Region V (Bicol Region)': ('Region V (Bicol)', 'V'),
    }
    grid = defaultdict(dict)
    with open(OUT / 'psa_medicines_health_cpi_regions_4a_4b_5_2021_2026.csv', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            geo = r['geolocation']
            if geo not in reg_map:
                continue
            yr = int(r['year'])
            mo = MONTH_NUM.get(r['month'])
            if not mo:
                continue
            ym = f'{yr:04d}-{mo:02d}'
            comm = r['commodity_group']
            val = parse_float(r['cpi_2018_100'])
            if comm.startswith('0 - ALL'):
                grid[(geo, ym)]['all_items_cpi'] = val
            elif comm.startswith('06 - HEALTH'):
                grid[(geo, ym)]['health_cpi'] = val
            elif comm.startswith('06.1.1 -'):
                grid[(geo, ym)]['medicines_cpi'] = val
            elif comm.startswith('06.1.1.1 -'):
                grid[(geo, ym)]['pharma_vaccines_cpi'] = val
            elif comm.startswith('06.1.2 -'):
                grid[(geo, ym)]['medical_products_cpi'] = val

    # Compute base (2021-01) and YoY inflation per region
    rows = []
    for raw_geo, (reg, reg_code) in reg_map.items():
        base_med = grid[(raw_geo, '2021-01')].get('medicines_cpi', 0.0)
        base_all = grid[(raw_geo, '2021-01')].get('all_items_cpi', 0.0)
        yms = sorted(ym for (g, ym) in grid if g == raw_geo)
        for ym in yms:
            d = grid[(raw_geo, ym)]
            med = d.get('medicines_cpi', 0.0)
            all_i = d.get('all_items_cpi', 0.0)
            prev_ym = f'{int(ym[:4]) - 1:04d}-{ym[5:7]}'
            prev_med = grid.get((raw_geo, prev_ym), {}).get('medicines_cpi', 0.0)
            rows.append({
                'region': reg,
                'region_code': reg_code,
                'year_month': ym,
                'all_items_cpi': all_i,
                'health_cpi': d.get('health_cpi', 0.0),
                'medicines_cpi': med,
                'pharma_vaccines_cpi': d.get('pharma_vaccines_cpi', 0.0),
                'medical_products_cpi': d.get('medical_products_cpi', 0.0),
                'medicines_cum_change_vs_2021_01_pct': round((med / base_med - 1) * 100, 2) if base_med and med else '',
                'all_items_cum_change_vs_2021_01_pct': round((all_i / base_all - 1) * 100, 2) if base_all and all_i else '',
                'medicines_yoy_pct': round((med / prev_med - 1) * 100, 2) if prev_med and med else '',
                'medicines_deflator_2021_01_eq_1': round(med / base_med, 4) if base_med and med else '',
            })

    cpi_path = OUT / 'regional_medicines_cpi_v1.csv'
    with open(cpi_path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    return rows, cpi_path


def main():
    pop = load_psa_population()
    fac, doh = load_hdx_facilities()
    sc_rows, cal_rows, sc_path, cal_path = build_scorecard_and_calendar(pop, fac, doh)
    cpi_rows, cpi_path = build_cpi_mart()

    # Reconciliation checks
    pg_summary = json.loads((OUT / 'philgeps_extract_summary.json').read_text(encoding='utf-8'))
    assert len(sc_rows) == 16, f'Expected 16 provinces, got {len(sc_rows)}'
    assert all(r['pop_2024'] > 100000 for r in sc_rows), 'Province population join error'
    assert all(r['hospitals_2026'] > 0 for r in sc_rows), 'Hospital count join error'
    broad_sum = round(sum(r['broad_item_budget_php'] for r in sc_rows), 2)
    assert abs(broad_sum - pg_summary['total_item_budget_php']) < 1.0, f'Budget mismatch: {broad_sum} vs {pg_summary["total_item_budget_php"]}'
    strict_sum = round(sum(r['strict_item_budget_php'] for r in sc_rows), 2)

    manila_now = datetime.now(timezone(timedelta(hours=8))).isoformat(timespec='seconds')
    manifest = {
        'generated_at_manila': manila_now,
        'evidence_type': 'external_public_proxy',
        'approval_status': 'candidate_planning_context',
        'scope': 'Region IV-A (CALABARZON), Region IV-B (MIMAROPA), Region V (Bicol) — 16 provinces',
        'privacy_controls': {
            'supplier_names_included': False,
            'raw_pe_names_included': False,
            'buyer_matching_performed': False,
        },
        'reconciliation': {
            'provinces_count': len(sc_rows),
            'broad_total_item_budget_php': broad_sum,
            'philgeps_extract_summary_total_php': pg_summary['total_item_budget_php'],
            'reconciliation_diff_php': round(broad_sum - pg_summary['total_item_budget_php'], 2),
            'strict_medical_total_item_budget_php': strict_sum,
            'strict_share_of_broad_pct': round(strict_sum / broad_sum * 100, 2),
        },
        'tables': {
            'province_market_scorecard_v1.csv': {
                'rows': len(sc_rows),
                'sha256': sha256_file(sc_path),
                'target_databricks_table': 'workspace.medshield_warehouse.reference_regional_market_scorecard_v1_candidate',
            },
            'procurement_fiscal_calendar_v1.csv': {
                'rows': len(cal_rows),
                'sha256': sha256_file(cal_path),
                'target_databricks_table': 'workspace.medshield_warehouse.reference_regional_procurement_calendar_v1_candidate',
            },
            'regional_medicines_cpi_v1.csv': {
                'rows': len(cpi_rows),
                'sha256': sha256_file(cpi_path),
                'target_databricks_table': 'workspace.medshield_warehouse.reference_regional_medicines_cpi_v1_candidate',
            },
        },
        'known_caveats': [
            'PhilGEPS 2021 Q1-Q4 official Google Drive links currently serve 2024 Q4 data (deduplicated); verified procurement coverage is 2022 Q1-2026 Q3.',
            'PhilGEPS 2026 modernized exports have incomplete award-date fields; fiscal calendar uses complete full years 2022-2025 only.',
            'DOH DPRI portal (dpri.doh.gov.ph) returned HTTP 521 (Web server is down) on 28 November 2026.',
            'Public procurement totals reflect all suppliers, not MedShield share, and do not authorize forecast or procurement changes (decisions 017, 019, 032).',
        ],
    }
    (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(manifest['reconciliation'], indent=2))
    for k, v in manifest['tables'].items():
        print(f"  {k}: {v['rows']} rows | sha256={v['sha256'][:16]}...")


if __name__ == '__main__':
    main()
