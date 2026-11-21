"""MedShield analysis organized by the study methodology: CRISP-DM lifecycle with SEMMA inside Modeling (Chapter 3, 3.1.2).
Offline, read-only, descriptive. Run from the repository root: python outputs/crisp_semma_analysis_20261121/run.py

Phases 2-3 and SEMMA Sample/Explore are computed here from pinned Gold v0 cells (forecast_second_chance_20261118/cells.csv)
and catalog v2. SEMMA Modify/Model/Assess are read from the committed, pre-registered studies; each source's rules SHA-256
must appear in its PREREGISTRATION.md or the run stops. Nothing here is a new pass/fail test, a forecast approval or a
purchase rule. Outputs: phases/*.csv and report.md in this folder.
"""
import csv, json, math, sys
from collections import defaultdict
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent; O = HERE.parent; OUT = HERE / 'phases'; OUT.mkdir(exist_ok=True)
LARGE_DOC_PHP = 500_000


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


def write(name, header, rows):
    with open(OUT / f'{name}.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(header); w.writerows(rows)
    return rows


def md(header, rows, fmt=None):
    fmt = fmt or {}
    cell = lambda h, v: fmt[h](v) if h in fmt and isinstance(v, (int, float)) else ('–' if v is None or v == '' else str(v))
    return '\n'.join(['| ' + ' | '.join(header) + ' |', '|' + '---|' * len(header)] + ['| ' + ' | '.join(cell(h, v) for h, v in zip(header, r)) + ' |' for r in rows])


peso = lambda v: f'₱{v / 1e6:,.1f}M'
pct = lambda v: f'{v:.1f}%'
num = lambda v: f'{v:,.0f}'


def verified(folder):
    r = json.loads((O / folder / 'results.json').read_text(encoding='utf-8'))
    if r['rules_sha256'] not in (O / folder / 'PREREGISTRATION.md').read_text(encoding='utf-8'): sys.exit(f'Rules hash mismatch: {folder}')
    return r


# ---------------------------------------------------------------- Phase 1: business understanding (questions, not data)
QUESTIONS = [
    ('Q1', 'SO1', 'Descriptive', 'How large are sales, who buys, and how concentrated are they?', 'Totals reconcile to Gold; concentration measured'),
    ('Q2', 'SO1', 'Diagnostic', 'Why did sales change, and what drives the monthly swings?', 'Change decomposed into named causes'),
    ('Q3', 'SO2–SO3', 'Predictive', 'Can next month or this month be forecast better than the six-month average?', 'Pre-registered win rule vs mean_6'),
    ('Q4', 'SO4', 'Prescriptive', 'How should each ingredient be stocked, given forecast quality and expiry?', 'Service, stock and expiry replay rules'),
    ('Q5', 'SO5', 'Delivery', 'How do planners see the answers without unsupported numbers?', 'Fail-closed gateway and dashboard'),
]

# ---------------------------------------------------------------- load data
cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
cells = list(csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')))
ALL_M = months('2017-01', '2026-09'); present = {c['period'] for c in cells}

# ---------------------------------------------------------------- Phase 2: data understanding
yr = defaultdict(lambda: defaultdict(float)); prods = defaultdict(set); neg = defaultdict(int); n = defaultdict(int); qmiss = 0
for c in cells:
    y, v, L = c['period'][:4], float(c['net_php']), c['large'] == '1'
    yr[y]['net'] += v; yr[y]['large' if L else 'routine'] += v; yr[y]['lines'] += float(c['lines']); prods[y].add(c['normalized_product'])
    n[y] += 1; neg[y] += v < 0; qmiss += c['qty'] in ('', None)
du = write('2_data_understanding_by_year', ['year', 'months_present', 'net_php', 'routine_php', 'large_order_php', 'large_share_pct', 'products', 'lines', 'negative_cells_pct'],
           [[y, sum(m[:4] == y for m in present), yr[y]['net'], yr[y]['routine'], yr[y]['large'], 100 * yr[y]['large'] / yr[y]['net'], len(prods[y]), int(yr[y]['lines']), 100 * neg[y] / n[y]]
            for y in sorted(yr)])
missing = [m for m in ALL_M if m not in present]
keys = [(c['period'], c['normalized_product'], c['large']) for c in cells]
quality = write('2_data_quality_checks', ['check', 'result', 'reading'], [
    ['Months 2017-01..2026-09 present', f'{len(ALL_M) - len(missing)} of {len(ALL_M)}', 'Missing: ' + ', '.join(missing) if missing else 'none'],
    ['Months missing from 2020-01 on', str(sum(m >= '2020-01' for m in missing)), 'Forecast window starts 2020-01 because it is complete'],
    ['Duplicate period × product × large-order cells', str(len(keys) - len(set(keys))), 'Each cell should appear once'],
    ['Cells with negative net (returns)', f'{100 * sum(neg.values()) / len(cells):.1f}%', 'Kept: returns are real transactions'],
    ['Cells without recorded quantity', f'{100 * qmiss / len(cells):.2f}%', 'Units are not used for peso forecasts'],
    ['Itemized share of stated sales 2020–2026', '83.4 / 99.6 / 99.7 / 83.1 / 48.5 / 47.7 / 98.5%', 'From the 6 November workbook reconciliation (docs/CURRENT_STATE.md); contract and no-product rows lack product detail'],
])

# ---------------------------------------------------------------- Phase 3: data preparation (lineage)
W = [c for c in cells if c['period'] >= '2020-01']
R = [c for c in W if c['large'] == '0']
med = lambda c: cat.get(c['normalized_product'].strip().upper(), {})
is_med = lambda c: med(c).get('reporting_category') == 'medicine' and med(c).get('generic_inn', '').strip()
has_atc = lambda c: is_med(c) and med(c).get('atc_level1', '').strip()
s = lambda rows: sum(float(c['net_php']) for c in rows)
tot_all, tot_w, tot_r = s(cells), s(W), s(R)
prep = write('3_data_preparation_lineage', ['step', 'rule', 'cells', 'net_php', 'share_of_previous_pct'], [
    ['0 Pinned Gold cells', 'Eligible itemized net, period × product × large-order flag', len(cells), tot_all, 100.0],
    ['1 Forecast window', 'Months 2020-01..2026-09 (contiguous)', len(W), tot_w, 100 * tot_w / tot_all],
    ['2 Routine sales', f'Delivery documents under ₱{LARGE_DOC_PHP:,}', len(R), tot_r, 100 * tot_r / tot_w],
    ['2b Large orders (planned separately)', f'Delivery documents of ₱{LARGE_DOC_PHP:,} or more', len(W) - len(R), tot_w - tot_r, 100 * (tot_w - tot_r) / tot_w],
    ['3 Medicines with a generic name', 'Catalog v2: reporting category medicine, generic resolved', sum(1 for c in R if is_med(c)), s([c for c in R if is_med(c)]), 100 * s([c for c in R if is_med(c)]) / tot_r],
    ['4 …and a WHO ATC group', 'Catalog v2 ATC level 1 resolved', sum(1 for c in R if has_atc(c)), s([c for c in R if has_atc(c)]), 100 * s([c for c in R if has_atc(c)]) / s([c for c in R if is_med(c)])],
])

# ---------------------------------------------------------------- Phase 4 / SEMMA Sample: partition and representativeness
M = months('2020-01', '2026-09'); IX = {m: i for i, m in enumerate(M)}; LR = np.zeros(len(M)); LT = np.zeros(len(M))
for c in W:
    LT[IX[c['period']]] += float(c['net_php'])
    if c['large'] == '0': LR[IX[c['period']]] += float(c['net_php'])
parts = [('History only', '2020-01', '2021-12'), ('Development (settings chosen)', '2022-01', '2023-12'), ('Test (scored once)', '2024-01', '2026-09')]
def stats(a, b):
    i, j = IX[a], IX[b] + 1; r, t = LR[i:j], LT[i:j]; slope = np.polyfit(np.arange(j - i), np.log(np.maximum(r, 1)), 1)[0]  # fitted log-linear trend
    return [j - i, r.mean(), r.std() / r.mean(), 100 * (1 - r.sum() / t.sum()), 100 * (math.exp(slope * 12) - 1)]
sample = write('4a_semma_sample_partition', ['partition', 'from', 'to', 'months', 'routine_mean_php', 'routine_cv', 'large_share_pct', 'routine_trend_pct_per_year'],
               [[n_, a, b] + stats(a, b) for n_, a, b in parts])
dev, test = sample[1], sample[2]

# ---------------------------------------------------------------- SEMMA Explore: trend, seasonality, concentration, patterns
from statsmodels.tsa.seasonal import STL
def strength(y):
    f = STL(y, period=12, robust=True).fit(); rem, sea, tr = f.resid, f.seasonal, f.trend
    return max(0.0, 1 - np.var(rem) / np.var(sea + rem)), max(0.0, 1 - np.var(rem) / np.var(tr + rem))
s_pre, t_pre = strength(LR[:IX['2023-12'] + 1]); s_all, t_all = strength(LR)
yrs = [y for y in range(2020, 2026)]; idx = {y: LR[IX[f'{y}-01']:IX[f'{y}-12'] + 1] / LR[IX[f'{y}-01']:IX[f'{y}-12'] + 1].mean() for y in yrs}
cors = [float(np.corrcoef(idx[a], idx[b])[0, 1]) for a, b in zip(yrs, yrs[1:])]
last12 = [c for c in R if '2025-10' <= c['period'] <= '2026-09']; byp = defaultdict(float)
for c in last12: byp[c['normalized_product']] += float(c['net_php'])
vals = sorted((v for v in byp.values() if v > 0), reverse=True); k20 = max(1, round(0.2 * len(vals)))
pat = defaultdict(lambda: [0, 0.0])
for r in csv.DictReader(open(O / 'ingredient_segments_20261120' / 'ingredient_segments.csv', encoding='utf-8')):
    pat[r['pattern_W2']][0] += 1; pat[r['pattern_W2']][1] += float(r['net_php_W2'] or 0)
pat_tot = sum(v[1] for v in pat.values())
explore = write('4b_semma_explore', ['measure', 'value', 'reading'], [
    ['Seasonal strength, routine 2020–2023 (0–1)', f'{s_pre:.2f}', 'Share of non-trend variation explained by a repeating month-of-year pattern'],
    ['Seasonal strength, routine 2020–2026 (0–1)', f'{s_all:.2f}', ''],
    ['Trend strength, routine 2020–2026 (0–1)', f'{t_all:.2f}', 'Share of variation explained by the moving level'],
    ['Month-of-year pattern, year-to-year correlation', ', '.join(f'{a}→{b} {c:+.2f}' for (a, b), c in zip(zip(yrs, yrs[1:]), cors)), 'Near zero or negative means the seasonal shape does not repeat'],
    ['Top 20% of products, share of routine net (Oct 2025–Sep 2026)', f'{100 * sum(vals[:k20]) / sum(vals):.1f}%', f'{len(vals)} products with positive net'],
] + [[f'Ingredient demand pattern: {p}', f'{v[0]} ingredients, {100 * v[1] / pat_tot:.1f}% of value', 'Syntetos–Boylan class, Oct 2024–Sep 2026'] for p, v in sorted(pat.items(), key=lambda kv: -kv[1][1])])

# ---------------------------------------------------------------- SEMMA Modify / Model / Assess from pre-registered studies
pre = verified('preprocessing_round_20261121'); tr2 = verified('transformation_round2_20261121'); ms = verified('multiscale_benchmark_20261121')
alt = verified('forecast_alternatives_20261119'); verified('accuracy_round3_20261121')
g = pre['grid']
modify = [['Large-order split (routine vs ≥₱500k documents)', 'Data preparation', '—', '—', 'Kept: total 41.8% vs routine 32.7% for mean_6 (multi-scale benchmark)']]
for prep_ in ('LOG', 'DEFL', 'CAP', 'WDAY'):
    k = f'MEAN6/{prep_}'
    if k in g: modify.append([{'LOG': 'Log transform', 'DEFL': 'Price-index adjustment', 'CAP': 'Outlier capping', 'WDAY': 'Working-day adjustment'}[prep_], 'Preprocessing round',
                              g[k]['development']['wape_pct'], g[k]['test']['wape_pct'], 'Not selected on development' if g[k]['development']['wape_pct'] >= g['MEAN6/RAW']['development']['wape_pct'] else 'Better on development, not kept'])
for fam, v in tr2['selected'].items():
    modify.append([{'BOXCOX': 'Box-Cox', 'STL': 'Seasonal adjustment (STL)', 'QTYPRICE': 'Quantity × price', 'HIER': 'Drug-group reconciliation'}[fam] + f" ({v['config']})", 'Transformation round 2',
                   v['dev_wape'], v['test_wape'], 'Failed win rule'])
write('4c_semma_modify', ['transformation', 'study', 'development_wape_pct', 'test_wape_pct', 'outcome'], modify)
scale_name = {'Q': 'Company routine, quarterly', 'LT': 'Company total, monthly', 'LR': 'Company routine, monthly', 'M': 'ATC drug groups', 'S': 'Top 50 ingredients'}
model = []
for sc in ('Q', 'LT', 'LR', 'M', 'S'):
    d = ms[sc]; ref = d['reference']; best = min((m for m in d['models'] if m != ref), key=lambda m: d['models'][m]['test_wape'])
    ml = [m for m in d['models'] if m in ('RF', 'HGB', 'XGB', 'LGBM', 'RF_POOLED', 'HGB_POOLED', 'XGB_POOLED', 'LGBM_POOLED')]
    bml = min(ml, key=lambda m: d['models'][m]['test_wape']) if ml else None
    model.append([scale_name[sc], d['series'], ref, d['models'][ref]['test_wape'], best, d['models'][best]['test_wape'], bml, d['models'][bml]['test_wape'] if bml else None,
                  sum(bool(v.get('PASS')) for v in d['models'].values())])
write('4d_semma_model', ['scale', 'series', 'reference', 'reference_test_wape_pct', 'best_challenger', 'best_test_wape_pct', 'best_ml', 'best_ml_test_wape_pct', 'passes'], model)
assess = write('4e_semma_assess', ['study', 'question', 'passed', 'evidence'], [
    ['Accuracy round 2 (E1)', 'Day-20 month-end estimate vs mean_6', 'Yes: 28.8% vs 41.8%, bias −2.3% (retrospective)', 'outputs/accuracy_round2_20261111/README.md'],
    ['Forecast alternatives (B)', 'Quarterly 80% range coverage 70–90%', f"Yes: {alt['B_quarterly']['total']['range_coverage_pct']:.1f}% of {alt['B_quarterly']['total']['test_quarters']} quarters inside the range (narrow pass)", 'outputs/forecast_alternatives_20261119/README.md'],
    ['Accuracy round 3', 'Ensemble, pattern method, global XGBoost', 'No', 'outputs/accuracy_round3_20261121/README.md'],
    ['Preprocessing round', 'Log, price index, capping, working days', 'No', 'outputs/preprocessing_round_20261121/README.md'],
    ['Multi-scale benchmark', '23 families at five scales', 'No (0 passes)', 'outputs/multiscale_benchmark_20261121/README.md'],
    ['Transformation round 2', 'Box-Cox, STL, quantity × price, hierarchy', 'No', 'outputs/transformation_round2_20261121/README.md'],
])

# ---------------------------------------------------------------- Phase 5: evaluation (answers) and loops
answers = [
    ('Q1', f"Routine sales are {pct(100 * tot_r / tot_w)} of 2020–2026 net; the top 20% of products carry {explore[4][1]} of recent routine sales.", 'Answered'),
    ('Q2', 'Large delivery documents drive the monthly swings; the 2024 dip and much of the 2026 jump are recording effects (itemized coverage).', 'Answered; contract lines are extra sales under NDA, so the gap is permanent'),
    ('Q3', 'No sales-only model beats the six-month average at any scale; the day-20 estimate and the quarterly range passed.', 'Answered; September 2026 is the last month available, so day-20 is a replay'),
    ('Q4', 'Plan ingredients by demand pattern with buffers; the single stock policy stays; the owner chooses among the brief\'s options.', 'Waiting for the owner\'s decision'),
    ('Q5', 'Gateway cards fail closed and recompute passed results on read.', 'In use'),
]
loops = [
    ('Evaluation → Data preparation', 'Document size explains most monthly swings, so routine sales and large orders were separated.', 'outputs/large_order_profile_20261115/README.md'),
    ('SEMMA Assess → SEMMA Sample', f"Settings chosen on development lost on test; the partitions differ (routine mean {peso(dev[4])} vs {peso(test[4])} a month, large-order share {pct(dev[6])} vs {pct(test[6])}).", 'phases/4a_semma_sample_partition.csv'),
    ('Evaluation → Data understanding', 'The test years span a change in itemized coverage (about half of stated sales in 2024–2025), so the data question went to the client: the contract lines are extra sales under NDA and stay excluded.', 'outputs/client_data_request_20261112/REQUEST.md'),
    ('Evaluation → Business understanding', 'The segment stock policy failed its service rule, so the SO4 options went to the owner as a decision brief.', 'outputs/so4_segment_policy_20261121/decision_brief_2026_09.md'),
]

# ---------------------------------------------------------------- report
rep = [f"# MedShield analysis by CRISP-DM and SEMMA — 21 November 2026\n",
       "Generated by [run.py](run.py) from pinned Gold v0 cells and catalog v2 (phases 2–3, Sample, Explore) and from the committed "
       "pre-registered studies (Modify, Model, Assess; each rules hash checked). Descriptive only: no new test, forecast approval or purchase rule. "
       "Tables are also in [phases/](phases/).\n",
       "## 1. Business understanding\n", md(['Question', 'Objective', 'Branch', 'Business question', 'Success criterion'], QUESTIONS),
       "\n## 2. Data understanding\n", md(['Year', 'Months', 'Net', 'Routine', 'Large orders', 'Large share', 'Products', 'Lines', 'Negative cells'], du,
            {'Net': peso, 'Routine': peso, 'Large orders': peso, 'Large share': pct, 'Lines': num, 'Negative cells': pct}),
       "\n" + md(['Check', 'Result', 'Reading'], quality),
       "\n## 3. Data preparation\n", md(['Step', 'Rule', 'Cells', 'Net', 'Share of previous'], prep, {'Cells': num, 'Net': peso, 'Share of previous': pct}),
       "\n## 4. Modeling (SEMMA)\n", "### Sample\n",
       "All rows are used; the sample is a fixed time partition. Every setting is chosen on development and each method is scored once on test, from data known before each month.\n",
       md(['Partition', 'From', 'To', 'Months', 'Routine mean / month', 'Routine CV', 'Large share', 'Routine trend / year'], sample,
          {'Routine mean / month': peso, 'Routine CV': lambda v: f'{v:.2f}', 'Large share': pct, 'Routine trend / year': lambda v: f'{v:+.1f}%'}),
       f"\nThe development and test partitions have similar average levels ({peso(dev[4])} and {peso(test[4])} a month) but opposite trends "
       f"({dev[7]:+.1f}% against {test[7]:+.1f}% a year), more volatility in test (CV {dev[5]:.2f} against {test[5]:.2f}) and a larger large-order "
       f"share ({pct(dev[6])} against {pct(test[6])}). Settings chosen on a falling period were then scored on a rising one, which is why the "
       "Modify step's development choices did not carry over.\n",
       "### Explore\n", md(['Measure', 'Value', 'Reading'], explore),
       "\n### Modify\n", md(['Transformation', 'Study', 'Development WAPE', 'Test WAPE', 'Outcome'], modify, {'Development WAPE': pct, 'Test WAPE': pct}),
       "\nOnly the large-order split was kept. Every reshaping of the series was either not selected on development or failed the win rule on test.\n",
       "### Model\n", md(['Scale', 'Series', 'Reference', 'Reference WAPE', 'Best challenger', 'Its WAPE', 'Best ML', 'Its WAPE', 'Passes'], model,
                        {'Reference WAPE': pct, 'Its WAPE': pct}),
       "\n### Assess\n", md(['Study', 'Question', 'Passed', 'Evidence'], assess),
       "\n## 5. Evaluation\n", md(['Question', 'Answer', 'Status'], answers),
       "\n### Where the analysis went back a phase\n", md(['Loop', 'Why', 'Evidence'], loops),
       "\n## 6. Deployment\n",
       "The answers that passed are in use: the six-month average as the monthly reference, the day-20 month-end estimate and the quarterly range on the "
       "Forecast page, and ingredient planning readings on the Products page. Each card reads Databricks through the gateway and shows an unavailable "
       "state rather than a substitute when its source fails.\n"]
(HERE / 'report.md').write_text('\n'.join(rep), encoding='utf-8'); print('report written')
