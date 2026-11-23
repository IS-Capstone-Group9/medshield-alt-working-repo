"""Weather, disease and sales: descriptive charts and merged monthly dataset, 23 Nov 2026.
EXPLORATORY, NOT PRE-REGISTERED. No result here is a test; registered results stay in the earlier studies.
Inputs: original itemized sales (pinned total PHP 638,015,351.53 asserted), family mapping v1.1, category mapping v0.1
(H/M confidence; other families -> OTHER). Rain and disease from rain_disease_test_20261118 (PAGASA station rainfall for
Batangas, Camarines Norte, Cavite, Quezon 2017-2024; DOH dengue, typhoid, leptospirosis cases, 7 territories, 2017-2026-09).
Window for sales: 2020-01..2026-09 recorded months (2017-2019 has 13 missing months). Seasons: RAINY Jun-Nov, DRY Dec-May.
Run from repo root:  python -X utf8 outputs/weather_disease_descriptive_20261123/run.py
"""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
from datetime import date
import csv, importlib.util, io, json
import pandas as pd, numpy as np
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt

ROOT = Path.cwd(); OUT = ROOT / 'outputs/weather_disease_descriptive_20261123'; SRC = ROOT / 'outputs/rain_disease_test_20261118'
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv'); assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes()); contract = json.loads((pkg / 'publication_contract.json').read_bytes())
m.validate_inputs(master, receipt, contract)
el = [r for r in m.gold_candidates(assessed, receipt, bundle['files'])['itemized'] if r['is_net_sales_technically_eligible']]
assert sum(Decimal(str(r['net_sales'])) for r in el) == Decimal('638015351.53')
family = {r['recorded_label']: r['family_v1'] for r in csv.DictReader((ROOT / 'outputs/product_family_draft_20261111/family_mapping_v1_1_candidate.csv').open(encoding='utf-8'))}
cat = {r['family_v1']: r['category'] for r in csv.DictReader((ROOT / 'outputs/category_mapping_20261115/category_mapping_v0_1_top200.csv').open(encoding='utf-8')) if r['confidence'] in ('H', 'M')}

GROUP = {'ANALGESIC_ANTIPYRETIC': 'FEVER_PAIN', 'RESPIRATORY': 'RESPIRATORY_COUGH_COLD', 'ANTIBACTERIAL': 'ANTIBIOTIC',
         'ANTIPROTOZOAL': 'DIARRHEA_RELATED', 'VACCINE_IMMUNE_SERUM': 'VACCINE', 'PPE_INFECTION_CONTROL': 'PPE'}
LABEL = {'FEVER_PAIN': 'Fever / pain', 'RESPIRATORY_COUGH_COLD': 'Respiratory, cough & cold', 'ANTIBIOTIC': 'Antibiotics',
         'DIARRHEA_RELATED': 'Diarrhoea-related (metronidazole)', 'VACCINE': 'Vaccines & sera', 'PPE': 'PPE', 'OTHER': 'Others'}
ORDER = list(LABEL)

docs = defaultdict(float); rows = []
for r in el:
    d = r['date_delivered']; d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10]); ym = f'{d.year}-{d.month:02d}'
    rows.append((ym, r['dr_number'], float(r['net_sales']), GROUP.get(cat.get(family[r['normalized_product']]), 'OTHER')))
    if r['dr_number']: docs[(ym, r['dr_number'])] += float(r['net_sales'])
recs = [dict(year_month=ym, product_group=g, net_sales_php=net, large=net if (dr and docs[(ym, dr)] >= 500_000) else 0.0) for ym, dr, net, g in rows]
s = pd.DataFrame(recs)
s = s.groupby(['year_month', 'product_group']).agg(net_sales_php=('net_sales_php', 'sum'), large_order_sales_php=('large', 'sum')).reset_index()
s['routine_sales_php'] = s.net_sales_php - s.large_order_sales_php
s = s[(s.year_month >= '2020-01') & (s.year_month <= '2026-09')]
recorded = sorted(s.year_month.unique())
grid = pd.MultiIndex.from_product([recorded, ORDER], names=['year_month', 'product_group']).to_frame(index=False)
s = grid.merge(s, how='left').fillna(0.0)  # zero = recorded month with no sales of that group (months themselves are never filled)

rain = pd.read_csv(SRC / 'rain.csv').groupby('month').value.mean().rename('rain_mm')
dz = pd.read_csv(SRC / 'doh_cases.csv').pivot_table(index='month', columns='disease', values='cases', aggfunc='sum')
dz = dz.rename(columns={'Dengue': 'cases_dengue', 'Typhoid Fever': 'cases_typhoid', 'Leptospirosis': 'cases_lepto'})
cal = pd.DataFrame(index=pd.Index([f'{y}-{mo:02d}' for y in range(2017, 2027) for mo in range(1, 13) if f'{y}-{mo:02d}' <= '2026-09'], name='year_month'))
ext = cal.join(rain).join(dz)
for c in ['rain_mm', 'cases_dengue', 'cases_typhoid', 'cases_lepto']:
    ext[f'{c}_lag1'] = ext[c].shift(1); ext[f'{c}_lag2'] = ext[c].shift(2)
ext = ext.reset_index()
merged = s.merge(ext, on='year_month', how='left')
merged['month'] = merged.year_month.str[5:].astype(int)
merged['season'] = np.where(merged.month.between(6, 11), 'RAINY', 'DRY')
merged['covid_period'] = merged.year_month.between('2020-03', '2021-12').astype(int)
merged.drop(columns='month').to_csv(OUT / 'monthly_dataset.csv', index=False, float_format='%.2f')

# --- 1. heatmap: seasonal index of routine sales, group x calendar month
merged['yr'] = merged.year_month.str[:4]
idx = {}
for g in ORDER:
    d = merged[merged.product_group == g]
    by = d.groupby('month').routine_sales_php.mean(); idx[g] = by / by.mean()
H = pd.DataFrame(idx).T.loc[ORDER]
fig, ax = plt.subplots(figsize=(11, 4.8))
im = ax.imshow(H.values, cmap='RdBu_r', vmin=0, vmax=2, aspect='auto')
ax.set_xticks(range(12), ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])
ax.set_yticks(range(len(ORDER)), [LABEL[g] for g in ORDER])
for i in range(H.shape[0]):
    for j in range(12): ax.text(j, i, f'{H.values[i, j]:.2f}', ha='center', va='center', fontsize=7)
ax.axvspan(4.5, 10.5, color='none', ec='k', lw=1.2)
fig.colorbar(im, label='Month average ÷ yearly average (1.00 = typical)')
ax.set_title('Routine sales by calendar month, 2020–Sep 2026 (box = rainy season Jun–Nov). Exploratory.')
fig.tight_layout(); fig.savefig(OUT / '1_heatmap_group_month.png', dpi=150); plt.close(fig)

# --- 2. rainy vs dry: within-year ratio of mean routine sales (avoids growth passing for season)
sea = []
for g in ORDER:
    d = merged[merged.product_group == g]
    ratios = []
    for y, dy in d.groupby('yr'):
        r_ = dy[dy.season == 'RAINY'].routine_sales_php.mean(); d_ = dy[dy.season == 'DRY'].routine_sales_php.mean()
        if d_ > 0 and r_ == r_ and len(dy[dy.season == 'RAINY']) >= 3 and len(dy[dy.season == 'DRY']) >= 3: ratios.append(r_ / d_)
    sea.append(dict(product_group=g, label=LABEL[g], rainy_median_php=round(d[d.season == 'RAINY'].routine_sales_php.median()),
                    dry_median_php=round(d[d.season == 'DRY'].routine_sales_php.median()), years=len(ratios),
                    years_rainy_higher=sum(r > 1 for r in ratios), median_within_year_ratio=round(float(np.median(ratios)), 3) if ratios else None,
                    share_of_routine_pct=round(100 * d.routine_sales_php.sum() / merged.routine_sales_php.sum(), 1)))
pd.DataFrame(sea).to_csv(OUT / 'rainy_vs_dry.csv', index=False)
fig, ax = plt.subplots(figsize=(10, 4.8)); x = np.arange(len(ORDER)); w = 0.38
ax.bar(x - w / 2, [r['dry_median_php'] / 1e3 for r in sea], w, label='Dry (Dec–May)', color='#d9a441')
ax.bar(x + w / 2, [r['rainy_median_php'] / 1e3 for r in sea], w, label='Rainy (Jun–Nov)', color='#3b75af')
for i, r in enumerate(sea): ax.text(i, max(r['dry_median_php'], r['rainy_median_php']) / 1e3, f"rainy higher\n{r['years_rainy_higher']}/{r['years']} yrs", ha='center', va='bottom', fontsize=7)
ax.set_xticks(x, [LABEL[g] for g in ORDER], rotation=20, ha='right'); ax.set_ylabel('Median monthly routine sales (₱ thousand)')
ax.set_yscale('symlog', linthresh=10); ax.legend(); ax.set_title('Rainy vs dry season, 2020–Sep 2026 (log scale). Exploratory.')
fig.tight_layout(); fig.savefig(OUT / '2_rainy_vs_dry.png', dpi=150); plt.close(fig)

# --- 3. rain vs disease (the link that holds) and infection sales on the same timeline
e = ext[(ext.year_month >= '2017-01') & (ext.year_month <= '2024-12')].copy(); e['t'] = pd.to_datetime(e.year_month)
inf = merged[merged.product_group.isin(['FEVER_PAIN', 'RESPIRATORY_COUGH_COLD', 'ANTIBIOTIC', 'DIARRHEA_RELATED'])].groupby('year_month').routine_sales_php.sum()
fig, axs = plt.subplots(2, 1, figsize=(12, 7), sharex=True)
axs[0].bar(e.t, e.rain_mm, width=25, color='#9cc3e6', label='Rainfall (mm, 4-station mean)'); axs[0].set_ylabel('Rainfall (mm)')
a2 = axs[0].twinx(); a2.plot(e.t, e.cases_dengue, color='#c0392b', label='Dengue cases'); a2.plot(e.t, e.cases_lepto * 10, color='#6c3483', label='Leptospirosis cases ×10')
a2.set_ylabel('Cases (7 territories)'); axs[0].set_title('Rain comes before disease (registered: lepto ρ +0.46, dengue +0.25 one month later)')
h1, l1 = axs[0].get_legend_handles_labels(); h2, l2 = a2.get_legend_handles_labels(); axs[0].legend(h1 + h2, l1 + l2, loc='upper left', fontsize=8)
it = pd.to_datetime(inf.index); axs[1].bar(it, inf.values / 1e3, width=25, color='#5d6d7e'); axs[1].set_ylabel('Infection-line routine sales (₱ thousand)')
b2 = axs[1].twinx(); b2.plot(e.t, e.cases_dengue, color='#c0392b', alpha=0.6); b2.set_ylabel('Dengue cases')
axs[1].set_title('…but infection-medicine sales do not follow disease (registered: 0 of 64; Quezon test failed)')
fig.tight_layout(); fig.savefig(OUT / '3_rain_disease_sales.png', dpi=150); plt.close(fig)

# --- 4. company monthly sales: routine vs large orders, budget-calendar markers
tot = merged.groupby('year_month')[['routine_sales_php', 'large_order_sales_php']].sum(); tt = pd.to_datetime(tot.index)
fig, ax = plt.subplots(figsize=(12, 4.8))
ax.bar(tt, tot.routine_sales_php / 1e6, width=25, color='#5d6d7e', label='Routine orders')
ax.bar(tt, tot.large_order_sales_php / 1e6, width=25, bottom=tot.routine_sales_php / 1e6, color='#e67e22', label='Large orders (document ≥ ₱500k)')
for y in range(2020, 2027):
    ax.axvspan(pd.Timestamp(f'{y}-06-01'), pd.Timestamp(f'{y}-11-30'), color='#3b75af', alpha=0.07)
    ax.axvline(pd.Timestamp(f'{y}-01-01'), color='k', ls=':', lw=0.8)
ax.set_ylabel('Net sales (₱ million)'); ax.legend(loc='upper left')
ax.set_title('Monthly sales: large orders drive the swings (shaded = rainy season; dotted = start of budget year). Exploratory.')
fig.tight_layout(); fig.savefig(OUT / '4_sales_budget_calendar.png', dpi=150); plt.close(fig)

# --- 5. correlation matrix (levels and month-over-month change), descriptive only
cols = ['rain_mm', 'rain_mm_lag1', 'rain_mm_lag2', 'cases_dengue', 'cases_dengue_lag1', 'cases_dengue_lag2', 'cases_lepto', 'cases_lepto_lag1', 'cases_lepto_lag2', 'cases_typhoid', 'cases_typhoid_lag1']
wide = merged.pivot_table(index='year_month', columns='product_group', values='routine_sales_php').join(ext.set_index('year_month')[cols])
chg = np.log1p(wide.clip(lower=0)).diff()
C = chg.corr(method='spearman', min_periods=24).loc[ORDER, cols]
C.to_csv(OUT / 'correlation_change_spearman.csv', float_format='%.3f')
fig, ax = plt.subplots(figsize=(12, 4.8)); im = ax.imshow(C.values, cmap='RdBu_r', vmin=-0.5, vmax=0.5, aspect='auto')
ax.set_xticks(range(len(cols)), cols, rotation=40, ha='right'); ax.set_yticks(range(len(ORDER)), [LABEL[g] for g in ORDER])
for i in range(C.shape[0]):
    for j in range(C.shape[1]): ax.text(j, i, '' if pd.isna(C.values[i, j]) else f'{C.values[i, j]:+.2f}', ha='center', va='center', fontsize=7)
fig.colorbar(im, label='Spearman ρ (month-over-month change)')
ax.set_title(f'Sales vs weather/disease, change-on-change, 2020–2024 overlap. Exploratory, {C.size} uncorrected pairs: expect some |ρ|≈0.3 by chance.')
fig.tight_layout(); fig.savefig(OUT / '5_correlation_matrix.png', dpi=150); plt.close(fig)

summary = dict(recorded_sales_months=len(recorded), rainy_vs_dry=sea, heatmap_peak_month={LABEL[g]: int(H.loc[g].idxmax()) for g in ORDER},
               strongest_abs_correlations=sorted([(LABEL[g], c, round(float(C.loc[g, c]), 3)) for g in ORDER for c in cols if not pd.isna(C.loc[g, c])], key=lambda t: -abs(t[2]))[:8])
(OUT / 'summary.json').write_text(json.dumps(summary, indent=1, ensure_ascii=False, default=int))
print(json.dumps(summary, indent=1, ensure_ascii=False, default=int))
