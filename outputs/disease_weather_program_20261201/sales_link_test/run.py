"""Phase 3 Pre-Registered Sales-Link Test (1 December 2026).

Offline, read-only, single-execution script governed by registration.json.
Verifies registration.json SHA-256 and Gold control total (PHP 638,015,351.53)
before computing any test statistic. Zero changes to rules, lags, subsets, or
thresholds after first execution.

Run from repo root:
  python -X utf8 outputs/disease_weather_program_20261201/sales_link_test/run.py
"""
from __future__ import annotations

from collections import defaultdict
from datetime import date, datetime, timezone, timedelta
from decimal import Decimal
from pathlib import Path
import csv
import hashlib
import importlib.util
import io
import json
import math
import random
import sys

ROOT = Path.cwd()
OUT = ROOT / 'outputs/disease_weather_program_20261201/sales_link_test'
REG_PATH = OUT / 'registration.json'
# SHA-256 of registration.json locked BEFORE first execution:
EXPECTED_REG_SHA256 = '1a17c6c46d9e348a209d16fca88dacdef3c8ab7e865fca8bb7379a787fe9625a'


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def rank_average(vals: list[float]) -> list[float]:
    n = len(vals)
    order = sorted(range(n), key=lambda i: vals[i])
    ranks = [0.0] * n
    i = 0
    while i < n:
        j = i
        while j + 1 < n and vals[order[j + 1]] == vals[order[i]]:
            j += 1
        avg_rank = (i + j) / 2.0 + 1.0
        for k in range(i, j + 1):
            ranks[order[k]] = avg_rank
        i = j + 1
    return ranks


def within_year_rho(pairs: list[tuple[str, float, float]]) -> float | None:
    """Pooled within-year rank correlation: rank x and y within each year,
    subtract year mean rank, then compute Pearson correlation across all pairs."""
    by_year: dict[str, list[tuple[float, float]]] = defaultdict(list)
    for ym, x, y in pairs:
        by_year[ym[:4]].append((x, y))
    rx_all: list[float] = []
    ry_all: list[float] = []
    for y, pts in sorted(by_year.items()):
        if len(pts) < 2:
            continue
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        if len(set(xs)) < 2 or len(set(ys)) < 2:
            continue
        rx = rank_average(xs)
        ry = rank_average(ys)
        mx = sum(rx) / len(rx)
        my = sum(ry) / len(ry)
        rx_all.extend(v - mx for v in rx)
        ry_all.extend(v - my for v in ry)
    if len(rx_all) < 3:
        return None
    sxx = sum(a * a for a in rx_all)
    syy = sum(b * b for b in ry_all)
    if sxx <= 0.0 or syy <= 0.0:
        return None
    return sum(a * b for a, b in zip(rx_all, ry_all)) / math.sqrt(sxx * syy)


def calendar_anomaly_rho(pairs: list[tuple[str, float, float]]) -> float | None:
    """Secondary transparency check: subtract each calendar month's mean
    from log1p(x) and log1p(y), then compute Spearman rank correlation."""
    if len(pairs) < 6:
        return None
    lx = {ym: math.log1p(max(x, 0.0)) for ym, x, _ in pairs}
    ly = {ym: math.log1p(max(y, 0.0)) for ym, _, y in pairs}
    mx_by_m: dict[str, list[float]] = defaultdict(list)
    my_by_m: dict[str, list[float]] = defaultdict(list)
    for ym, _, _ in pairs:
        mm = ym[5:7]
        mx_by_m[mm].append(lx[ym])
        my_by_m[mm].append(ly[ym])
    ax = [lx[ym] - sum(mx_by_m[ym[5:7]]) / len(mx_by_m[ym[5:7]]) for ym, _, _ in pairs]
    ay = [ly[ym] - sum(my_by_m[ym[5:7]]) / len(my_by_m[ym[5:7]]) for ym, _, _ in pairs]
    if len(set(ax)) < 2 or len(set(ay)) < 2:
        return None
    rx = rank_average(ax)
    ry = rank_average(ay)
    mx = sum(rx) / len(rx)
    my = sum(ry) / len(ry)
    sxx = sum((a - mx) ** 2 for a in rx)
    syy = sum((b - my) ** 2 for b in ry)
    if sxx <= 0.0 or syy <= 0.0:
        return None
    return sum((a - mx) * (b - my) for a, b in zip(rx, ry)) / math.sqrt(sxx * syy)


def perm_p_one_sided(
    pairs: list[tuple[str, float, float]],
    obs_rho: float,
    n_perm: int = 10000,
    seed: int = 20261201,
) -> float:
    """One-sided permutation p-value shuffling y within each calendar year."""
    by_year: dict[str, list[tuple[str, float, float]]] = defaultdict(list)
    for item in pairs:
        by_year[item[0][:4]].append(item)
    years = sorted(by_year.keys())
    rng = random.Random(seed)
    ge = 0
    for _ in range(n_perm):
        perm_pairs: list[tuple[str, float, float]] = []
        for y in years:
            pts = by_year[y]
            ys = [p[2] for p in pts]
            rng.shuffle(ys)
            for (ym, x, _), py in zip(pts, ys):
                perm_pairs.append((ym, x, py))
        pr = within_year_rho(perm_pairs)
        if pr is not None and pr >= obs_rho - 1e-12:
            ge += 1
    return (ge + 1) / (n_perm + 1)


def holm_adjust(pvals: list[float | None], family_size: int) -> list[float | None]:
    valid_idx = [i for i, p in enumerate(pvals) if p is not None]
    out: list[float | None] = [None] * len(pvals)
    order = sorted(valid_idx, key=lambda i: pvals[i])  # type: ignore[arg-type]
    running = 0.0
    for rank, i in enumerate(order):
        mult = family_size - rank
        adj = min(1.0, max(running, mult * float(pvals[i])))  # type: ignore[arg-type]
        running = adj
        out[i] = adj
    return out


def prev_month(ym: str, lag: int) -> str:
    y, m = int(ym[:4]), int(ym[5:7])
    total = y * 12 + (m - 1) - lag
    return f'{total // 12:04d}-{(total % 12) + 1:02d}'


def main() -> None:
    reg_sha = sha256_file(REG_PATH)
    if EXPECTED_REG_SHA256 != 'LOCK_BEFORE_RUN' and reg_sha != EXPECTED_REG_SHA256:
        sys.exit(f'Registration SHA-256 mismatch: got {reg_sha}, expected {EXPECTED_REG_SHA256}')
    reg = json.loads(REG_PATH.read_text(encoding='utf-8'))

    # 1. Load canonical Gold itemized sales and assert pinned total PHP 638,015,351.53
    code_path = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
    spec = importlib.util.spec_from_file_location('canonical', code_path)
    assert spec and spec.loader
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv')
    assessed = m.assess_bundle(bundle['raw'])
    pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
    master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
    receipt = json.loads((pkg / 'category_acceptance.json').read_bytes())
    contract = json.loads((pkg / 'publication_contract.json').read_bytes())
    m.validate_inputs(master, receipt, contract)
    eligible = [r for r in m.gold_candidates(assessed, receipt, bundle['files'])['itemized'] if r['is_net_sales_technically_eligible']]
    gold_total = sum(Decimal(str(r['net_sales'])) for r in eligible)
    assert gold_total == Decimal('638015351.53'), f'Unexpected Gold total: {gold_total}'

    # 2. Load catalog v2 exact generic_inn mapping
    cat_path = ROOT / 'outputs/catalog_standardization_20261119/catalog_standardized_v2.csv'
    cat_sha = sha256_file(cat_path)
    label_to_generic: dict[str, str] = {}
    with cat_path.open(encoding='utf-8') as f:
        for row in csv.DictReader(f):
            lbl = (row.get('product_label') or '').strip()
            gen = (row.get('generic_inn') or '').strip().lower()
            if lbl and gen:
                label_to_generic[lbl] = gen

    # 3. Compute DR totals across all eligible rows (to identify routine DRs < 500,000)
    dr_totals: dict[tuple[str, str], float] = defaultdict(float)
    parsed_rows = []
    for r in eligible:
        d = r['date_delivered']
        d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
        ym = f'{d.year:04d}-{d.month:02d}'
        dr = str(r.get('dr_number') or '').strip()
        net = float(r['net_sales'])
        area = str(r.get('area') or '').strip().upper()
        prod = str(r.get('normalized_product') or '').strip()
        if dr:
            dr_totals[(ym, dr)] += net
        parsed_rows.append((ym, dr, net, area, prod))

    included_areas = set(reg['channel_filter']['included_area_labels_upper'])
    recorded_months = sorted({ym for ym, *_ in parsed_rows if '2018-01' <= ym <= '2026-09'})

    # Aggregate routine private-channel sales by generic and month
    generic_monthly: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    private_routine_total_php = 0.0
    private_routine_rows = 0
    for ym, dr, net, area, prod in parsed_rows:
        if not ('2018-01' <= ym <= '2026-09'):
            continue
        if area not in included_areas:
            continue
        if dr and dr_totals[(ym, dr)] >= 500_000.0:
            continue
        private_routine_total_php += net
        private_routine_rows += 1
        gen = label_to_generic.get(prod)
        if gen:
            generic_monthly[gen][ym] += net

    # 4. Load DOH monthly cases across the 7 Decision-020 territories
    doh_path = ROOT / reg['disease_series']['source_path']
    doh_sha = sha256_file(doh_path)
    doh_monthly: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    with doh_path.open(encoding='utf-8') as f:
        for row in csv.DictReader(f):
            ym = row['month'].strip()
            dis = row['disease'].strip()
            cases = float(row['cases'])
            doh_monthly[dis][ym] += cases

    # 5. Evaluate the 6 pre-registered tests
    min_pairs = int(reg['minimum_sample_rule']['min_paired_months'])
    min_pos = int(reg['minimum_sample_rule']['min_positive_sales_months'])
    holm_family = int(reg['holm_family_size'])

    tests = []
    raw_pvals: list[float | None] = []
    for p_idx, pair in enumerate(reg['product_pairs']):
        disease = pair['disease']
        generics = pair['generics']
        for lag in reg['lags_months']:
            paired: list[tuple[str, float, float]] = []
            for ym in recorded_months:
                sig_ym = prev_month(ym, int(lag))
                if sig_ym not in doh_monthly[disease]:
                    continue
                x = doh_monthly[disease][sig_ym]
                y = sum(generic_monthly[g].get(ym, 0.0) for g in generics)
                paired.append((ym, x, y))

            n_pairs = len(paired)
            n_pos = sum(1 for _, _, y in paired if y > 0.0)
            total_sales = sum(y for _, _, y in paired)
            testable = (n_pairs >= min_pairs) and (n_pos >= min_pos)

            obs_rho = within_year_rho(paired) if testable else None
            anom_rho = calendar_anomaly_rho(paired) if testable else None
            p_raw = None
            rho_h1 = None
            rho_h2 = None
            if testable and obs_rho is not None:
                p_raw = perm_p_one_sided(paired, obs_rho, n_perm=10000, seed=20261201 + p_idx * 10 + int(lag))
                h1 = [item for item in paired if '2018' <= item[0][:4] <= '2021']
                h2 = [item for item in paired if '2022' <= item[0][:4] <= '2026']
                rho_h1 = within_year_rho(h1)
                rho_h2 = within_year_rho(h2)

            raw_pvals.append(p_raw)
            tests.append({
                'pair_id': pair['pair_id'],
                'disease': disease,
                'generics': generics,
                'lag_months': int(lag),
                'n_paired_months': n_pairs,
                'n_positive_sales_months': n_pos,
                'total_private_routine_sales_php': round(total_sales, 2),
                'testable': testable,
                'within_year_rho': round(obs_rho, 4) if obs_rho is not None else None,
                'calendar_anomaly_rho': round(anom_rho, 4) if anom_rho is not None else None,
                'perm_p_one_sided': round(p_raw, 4) if p_raw is not None else None,
                'rho_first_half_2018_2021': round(rho_h1, 4) if rho_h1 is not None else None,
                'rho_second_half_2022_2026': round(rho_h2, 4) if rho_h2 is not None else None,
            })

    holm_ps = holm_adjust(raw_pvals, holm_family)
    passed_count = 0
    for t, hp in zip(tests, holm_ps):
        t['holm_p'] = round(hp, 4) if hp is not None else None
        both_pos = (
            t['rho_first_half_2018_2021'] is not None
            and t['rho_second_half_2022_2026'] is not None
            and t['rho_first_half_2018_2021'] > 0
            and t['rho_second_half_2022_2026'] > 0
        )
        passed = bool(
            t['testable']
            and t['within_year_rho'] is not None
            and t['within_year_rho'] > 0
            and hp is not None
            and hp < 0.05
            and both_pos
        )
        t['both_halves_positive'] = both_pos
        t['status'] = 'PASS' if passed else ('INSUFFICIENT_SAMPLE' if not t['testable'] else 'FAIL')
        if passed:
            passed_count += 1

    overall = 'PASS' if passed_count > 0 else 'FAIL'
    manila = timezone(timedelta(hours=8))
    results = {
        'study_id': reg['study_id'],
        'executed_at': datetime.now(manila).isoformat(timespec='seconds'),
        'registration_sha256': reg_sha,
        'run_py_sha256': sha256_file(Path(__file__)),
        'inputs': {
            'gold_control_total_php': str(gold_total),
            'catalog_v2_sha256': cat_sha,
            'doh_cases_sha256': doh_sha,
            'recorded_months_2018_2026': len(recorded_months),
            'private_routine_rows': private_routine_rows,
            'private_routine_total_php': round(private_routine_total_php, 2),
        },
        'overall_verdict': overall,
        'passed_count': passed_count,
        'holm_family_size': holm_family,
        'tests': tests,
        'selected_result_paragraph': reg['prewritten_result_paragraphs']['pass' if overall == 'PASS' else 'fail'],
    }
    (OUT / 'results.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
    print(f"VERDICT: {overall} ({passed_count}/{holm_family} passed)")
    for t in tests:
        print(
            f"  {t['pair_id']:24s} lag={t['lag_months']}  n={t['n_paired_months']:2d} (pos={t['n_positive_sales_months']:2d})  "
            f"PHP={t['total_private_routine_sales_php']:10.2f}  rho={str(t['within_year_rho']):>7s}  "
            f"p={str(t['perm_p_one_sided']):>6s}  holm={str(t['holm_p']):>6s}  [{t['status']}]"
        )


if __name__ == '__main__':
    main()
