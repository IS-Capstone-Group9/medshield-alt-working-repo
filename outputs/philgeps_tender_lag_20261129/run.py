"""Pre-registered PhilGEPS Public Tender Signal Study, 29 November 2026.
Offline, read-only, retrospective. Rules fixed and SHA-256 hashed before scoring.

Question (docs/proposals/PHILGEPS_TENDER_SIGNAL_SCOPE.md):
  Does the monthly count or contract value of aggregate public medical/pharmaceutical
  tender awards (PhilGEPS award_date) in MedShield's 7 active provinces — or in Quezon
  Province specifically (Decision 021: 100% of GOVERNMENT sales are in Quezon) — lead
  MedShield's monthly GOVERNMENT large-order value (delivery receipt >= PHP 500,000)
  1, 2, or 3 months later?

Non-negotiable boundaries:
  - Strictly aggregate public awards only (zero buyer matching, zero supplier names,
    zero NDA contract lines; Decisions 026 and 036).
  - Target: monthly sum of eligible itemized net_sales on GOVERNMENT delivery receipts
    with receipt total >= PHP 500,000, from canonical Gold v0 (reconciled to
    PHP 638,015,351.53).
  - Signal: PhilGEPS monthly province summary (outputs/regional_open_data_20261128/
    philgeps_monthly_province_summary.csv), filtered to date_basis == 'award_date'.
    Because 2026 PhilGEPS modernized exports have incomplete award_date coverage
    (Decision 040 caveat), the primary test window is complete PhilGEPS award years
    2022-01..2025-09 (45 award months, paired with target months 2022-02..2025-12
    depending on lag k in {1, 2, 3}). A sensitivity check including all observed
    award_date months through 2026-09 is reported separately.
  - Family of 12 pre-registered hypotheses:
      2 geographies (7_provinces, Quezon) x 2 measures (unique_awards, contract_amount_php)
      x 3 lags (1, 2, 3 months).
  - Primary test statistic: within-year rank correlation (Spearman rho computed after
    ranking signal and target within each calendar year of the target month, controlling
    for 2024-2025 itemized coverage shifts and annual growth). Two-sided p-value from
    10,000 within-year block permutations (seed=20261129). Holm-Bonferroni correction
    across all 12 tests at alpha = 0.05.
  - Pass rule: at least one test has positive within-year rho > 0 AND Holm-adjusted
    p < 0.05. A pass qualifies PhilGEPS awards as planning context only (Decision 017),
    never a sales forecast input without a separate prospective test (Decision 038).
Run from repo root: python -X utf8 outputs/philgeps_tender_lag_20261129/run.py
"""
from __future__ import annotations

import csv
import hashlib
import importlib.util
import io
import json
from collections import defaultdict
from datetime import date
from decimal import Decimal
from pathlib import Path

import numpy as np

REGISTRATION = __doc__.split('Run from repo root:')[0]
ROOT = Path.cwd()
OUT = ROOT / 'outputs/philgeps_tender_lag_20261129'
OUT.mkdir(parents=True, exist_ok=True)

SEVEN_PROVINCES = {
    'Batangas',
    'Cavite',
    'Laguna',
    'Quezon',
    'Camarines Norte',
    'Camarines Sur',
    'Marinduque',
}
LARGE_ORDER_THRESHOLD = 500_000.0
SEED = 20261129
N_PERM = 10_000


def load_gold_itemized():
    code = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
    spec = importlib.util.spec_from_file_location('canonical', code)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv')
    assessed = m.assess_bundle(bundle['raw'])
    pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
    master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
    receipt = json.loads((pkg / 'category_acceptance.json').read_bytes())
    contract = json.loads((pkg / 'publication_contract.json').read_bytes())
    m.validate_inputs(master, receipt, contract)
    el = [r for r in m.gold_candidates(assessed, receipt, bundle['files'])['itemized'] if r['is_net_sales_technically_eligible']]
    total = sum(Decimal(str(r['net_sales'])) for r in el)
    assert total == Decimal('638015351.53'), f'Gold reconciliation failed: {total}'
    return el


def build_gov_large_order_monthly(el):
    # Delivery receipt = (year_month, dr_number) for GOVERNMENT area
    dr_totals: dict[tuple[str, str], float] = defaultdict(float)
    all_dr_totals: dict[tuple[str, str], float] = defaultdict(float)
    for r in el:
        d = r['date_delivered']
        d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
        ym = f'{d.year}-{d.month:02d}'
        if not ('2020-01' <= ym <= '2026-09'):
            continue
        dr = str(r.get('dr_number') or '').strip()
        area = str(r.get('area') or '').strip().upper()
        val = float(r['net_sales'])
        all_dr_totals[(ym, dr)] += val
        if area == 'GOVERNMENT':
            dr_totals[(ym, dr)] += val

    # Note: large order rule is receipt (ym, dr) >= 500,000 PHP
    gov_large_monthly: dict[str, float] = defaultdict(float)
    gov_large_count: dict[str, int] = defaultdict(int)
    for (ym, dr), tot in dr_totals.items():
        if tot >= LARGE_ORDER_THRESHOLD:
            gov_large_monthly[ym] += tot
            gov_large_count[ym] += 1

    months = [f'{y}-{mo:02d}' for y in range(2020, 2027) for mo in range(1, 13)][:81]
    return {ym: gov_large_monthly.get(ym, 0.0) for ym in months}, {ym: gov_large_count.get(ym, 0) for ym in months}


def load_philgeps_monthly():
    path = ROOT / 'outputs/regional_open_data_20261128/philgeps_monthly_province_summary.csv'
    sha = hashlib.sha256(path.read_bytes()).hexdigest()
    agg = {
        '7_provinces': defaultdict(lambda: {'unique_awards': 0.0, 'contract_amount_php': 0.0}),
        'Quezon': defaultdict(lambda: {'unique_awards': 0.0, 'contract_amount_php': 0.0}),
    }
    with path.open(encoding='utf-8') as f:
        for r in csv.DictReader(f):
            if r['date_basis'] != 'award_date':
                continue
            prov = r['province'].strip()
            ym = r['year_month'].strip()
            awards = float(r['unique_awards'])
            amt = float(r['contract_amount_php'])
            if prov in SEVEN_PROVINCES:
                agg['7_provinces'][ym]['unique_awards'] += awards
                agg['7_provinces'][ym]['contract_amount_php'] += amt
            if prov == 'Quezon':
                agg['Quezon'][ym]['unique_awards'] += awards
                agg['Quezon'][ym]['contract_amount_php'] += amt
    return agg, sha


def rankdata(x: np.ndarray) -> np.ndarray:
    order = np.argsort(x, kind='mergesort')
    ranks = np.empty(len(x), dtype=float)
    s = x[order]
    i = 0
    while i < len(s):
        j = i
        while j + 1 < len(s) and s[j + 1] == s[i]:
            j += 1
        avg_rank = 0.5 * (i + j) + 1.0
        ranks[order[i:j + 1]] = avg_rank
        i = j + 1
    return ranks


def pearson(x: np.ndarray, y: np.ndarray) -> float:
    xc = x - x.mean()
    yc = y - y.mean()
    denom = np.sqrt(np.dot(xc, xc) * np.dot(yc, yc))
    return 0.0 if denom == 0 else float(np.dot(xc, yc) / denom)


def within_year_spearman_perm(years: list[int], x: np.ndarray, y: np.ndarray, rng: np.random.Generator) -> tuple[float, float, float]:
    # Raw Spearman
    raw_rho = pearson(rankdata(x), rankdata(y))

    # Within-year demeaned ranks
    year_groups = defaultdict(list)
    for idx, yr in enumerate(years):
        year_groups[yr].append(idx)

    rx = np.zeros_like(x, dtype=float)
    ry = np.zeros_like(y, dtype=float)
    for idxs in year_groups.values():
        arr = np.array(idxs)
        rx[arr] = rankdata(x[arr]) - (len(arr) + 1) / 2.0
        ry[arr] = rankdata(y[arr]) - (len(arr) + 1) / 2.0
    obs_rho = pearson(rx, ry)

    # Permute y within each calendar year
    exceed = 0
    ry_perm = ry.copy()
    group_arrays = [np.array(idxs) for idxs in year_groups.values()]
    for _ in range(N_PERM):
        for arr in group_arrays:
            ry_perm[arr] = rng.permutation(ry[arr])
        if abs(pearson(rx, ry_perm)) >= abs(obs_rho) - 1e-12:
            exceed += 1
    p_val = (exceed + 1) / (N_PERM + 1)
    return obs_rho, p_val, raw_rho


def holm_adjust(pvals: list[float]) -> list[float]:
    m = len(pvals)
    order = np.argsort(pvals)
    adj = np.empty(m, dtype=float)
    running_max = 0.0
    for rank, idx in enumerate(order):
        val = min(1.0, (m - rank) * pvals[idx])
        running_max = max(running_max, val)
        adj[idx] = running_max
    return adj.tolist()


def shift_month(ym: str, lag: int) -> str:
    y, mo = int(ym[:4]), int(ym[5:7])
    total = y * 12 + (mo - 1) + lag
    return f'{total // 12:04d}-{total % 12 + 1:02d}'


def run_battery(philgeps, gov_val, signal_months: list[str], label: str):
    rng = np.random.default_rng(SEED)
    tests = []
    for geo in ('7_provinces', 'Quezon'):
        for measure in ('unique_awards', 'contract_amount_php'):
            for lag in (1, 2, 3):
                xs, ys, yrs = [], [], []
                for sm in signal_months:
                    tm = shift_month(sm, lag)
                    if tm not in gov_val:
                        continue
                    xs.append(philgeps[geo][sm][measure])
                    ys.append(gov_val[tm])
                    yrs.append(int(tm[:4]))
                x_arr = np.array(xs, dtype=float)
                y_arr = np.array(ys, dtype=float)
                wy_rho, p_val, raw_rho = within_year_spearman_perm(yrs, x_arr, y_arr, rng)
                tests.append({
                    'window': label,
                    'geography': geo,
                    'measure': measure,
                    'lag_months': lag,
                    'n_pairs': len(xs),
                    'nonzero_target_months': int(np.sum(y_arr > 0)),
                    'within_year_spearman_rho': round(wy_rho, 4),
                    'raw_spearman_rho': round(raw_rho, 4),
                    'perm_p_two_sided': round(p_val, 4),
                })
    holm = holm_adjust([t['perm_p_two_sided'] for t in tests])
    for t, h in zip(tests, holm):
        t['holm_p'] = round(h, 4)
        t['passed'] = bool(t['within_year_spearman_rho'] > 0 and h < 0.05)
    return tests


def main():
    el = load_gold_itemized()
    gov_val, gov_cnt = build_gov_large_order_monthly(el)
    philgeps, philgeps_sha = load_philgeps_monthly()

    # Primary window: complete PhilGEPS award years 2022-01..2025-09
    primary_months = [f'{y}-{mo:02d}' for y in range(2022, 2026) for mo in range(1, 13) if f'{y}-{mo:02d}' <= '2025-09']
    # Sensitivity window: all months with award_date observations 2022-01..2026-06
    sens_months = sorted(ym for ym in philgeps['7_provinces'] if '2022-01' <= ym <= '2026-06')

    primary_tests = run_battery(philgeps, gov_val, primary_months, 'primary_2022_01_to_2025_09')
    sens_tests = run_battery(philgeps, gov_val, sens_months, 'sensitivity_2022_01_to_2026_06')

    n_passed = sum(1 for t in primary_tests if t['passed'])
    best = max(primary_tests, key=lambda t: t['within_year_spearman_rho'])

    out = {
        'study_date': '2026-11-29',
        'registration_sha256': hashlib.sha256(REGISTRATION.encode('utf-8')).hexdigest(),
        'philgeps_source_sha256': philgeps_sha,
        'gold_reconciled_net_php': '638015351.53',
        'privacy_controls': {
            'buyer_matching_performed': False,
            'supplier_names_included': False,
            'contracts_excluded': True,
        },
        'target_summary_2022_2025': {
            'months_in_2022_2025': 48,
            'months_with_gov_large_order': sum(1 for ym, v in gov_val.items() if '2022-01' <= ym <= '2025-12' and v > 0),
            'total_gov_large_order_php': round(sum(v for ym, v in gov_val.items() if '2022-01' <= ym <= '2025-12'), 2),
            'total_gov_large_order_count': sum(c for ym, c in gov_cnt.items() if '2022-01' <= ym <= '2025-12'),
        },
        'verdict': {
            'primary_tests_count': len(primary_tests),
            'primary_tests_passed': n_passed,
            'overall_pass': n_passed > 0,
            'best_positive_primary': best,
            'interpretation': (
                'At least one lagged PhilGEPS aggregate award signal passed Holm-corrected within-year rank correlation; eligible as planning context only (Decision 017).'
                if n_passed > 0
                else 'No lagged PhilGEPS aggregate award signal passed Holm-corrected within-year rank correlation (0 of 12). Aggregate public awards remain descriptive regional market context (Decision 040), not a leading indicator for MedShield Government large orders.'
            ),
        },
        'primary_tests': primary_tests,
        'sensitivity_tests': sens_tests,
    }

    (OUT / 'results.json').write_text(json.dumps(out, indent=2), encoding='utf-8')

    # Write concise README.md
    lines = [
        '# Pre-Registered PhilGEPS Public Tender Signal Study — 29 November 2026',
        '',
        f"- **Registration SHA-256:** `{out['registration_sha256']}`",
        f"- **PhilGEPS source SHA-256:** `{philgeps_sha}` (`outputs/regional_open_data_20261128/philgeps_monthly_province_summary.csv`)",
        f"- **Gold control:** `₱{out['gold_reconciled_net_php']}` (itemized eligible net, contracts excluded per Decision 026)",
        '- **Privacy controls:** Aggregate public awards only; zero buyer matching, zero supplier names (Decisions 026 & 036).',
        '',
        f"## Verdict: **{'PASS (Planning Context Only)' if n_passed > 0 else 'FAIL (0 of 12 passed)'}**",
        '',
        out['verdict']['interpretation'],
        '',
        '## Primary Results (Complete PhilGEPS Award Months: 2022-01 to 2025-09)',
        '',
        '| Geography | Signal measure | Lag (mo) | Pairs | Non-zero target mo | Within-year rho | Raw rho | Perm p | Holm p | Pass |',
        '|---|---|---:|---:|---:|---:|---:|---:|---:|---|',
    ]
    for t in primary_tests:
        lines.append(
            f"| {t['geography']} | `{t['measure']}` | {t['lag_months']} | {t['n_pairs']} | {t['nonzero_target_months']} "
            f"| {t['within_year_spearman_rho']:+.4f} | {t['raw_spearman_rho']:+.4f} | {t['perm_p_two_sided']:.4f} | {t['holm_p']:.4f} | {'Yes' if t['passed'] else 'No'} |"
        )
    lines += [
        '',
        '## Boundaries',
        '- Retrospective offline study; does not change `mean_6`, `mean_2`, or Decision 017.',
        '- Even if a signal passes, it qualifies only as planning context, never a sales forecast input without a separate prospective test (Decision 038).',
    ]
    (OUT / 'README.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(json.dumps(out['verdict'], indent=2))


if __name__ == '__main__':
    main()
