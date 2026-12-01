"""Pre-registered Stock-Policy v2 Cohort Replay (G05 / R6), 29 November 2026.
Offline, read-only, retrospective. Rules fixed and SHA-256 hashed before scoring.

Purpose (closes G05 validation crosswalk gap in backend/src/prescriptivePolicy.ts):
  Re-evaluate the served `sales_led_family_policy_v2` cohort on its exact production
  population:
    - Gold v0 itemized eligible net sales (2020-01..2026-09, reconciled to PHP 638,015,351.53).
    - Family mapping v1.1 payload (SHA-256 8b96ff67b91346885ab569cbfde78ce02ef66e9c8beb1753dbdf3b2944b9edcf).
    - First-observation history gates: prior-year ABC-XYZ includes only families first
      observed on or before January of that calendar year; error windows start at
      firstObserved + 5 through o - 2 (last 24 errors, minimum 12).
    - Paired Gold family TP cost ratios (sum(acquisition_cost) / sum(net_sales) on
      gross-margin-eligible rows per family).

Checks (matching o4_prescriptive_policy_20261113 + benefit_sensitivity_20261117):
  T1 Calibration: pooled cycle service within +/-5 percentage points of pooled target
     for L in {7, 14, 30} days, and within +/-5 pts for each target (95%, 90%) at L = 14.
  T2 Prescriptive value: at L = 14, total order-up-to stock (sum of S) is at least 10%
     lower than the best uniform months-of-cover rule (S = k * D, k in 0.50..24.00 step 0.01)
     achieving the same pooled cycle service, holding in all, first_half, and second_half
     of origins. Also reports stock savings across L in {7, 14, 30} and carrying-cost
     sensitivity at recorded family TP cost ratios (holding rate h in {15%, 25%, 35%}).
  T3 Simulated FEFO shelf-life screen: at L = 14 with assumed 12-month shelf life
     (matching so4_segment_policy_20261121 assumption), reports simulated peso fill rate
     and simulated expiry share (exploratory simulation; no actual batch/expiry data).

Boundaries:
  Retrospective on already-inspected 2020-01..2026-09 months. Does not grant operational
  procurement approval or replace verified billing units / supplier lead times (Decision 019).
Run from repo root: python -X utf8 outputs/v2_policy_replay_20261129/run.py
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
OUT = ROOT / 'outputs/v2_policy_replay_20261129'
OUT.mkdir(parents=True, exist_ok=True)

TARGET = {'X': 0.95, 'Y': 0.95, 'Z': 0.90}
MIN_ERRORS = 12
ERROR_WINDOW = 24
EXPECTED_MAPPING_SHA = '8b96ff67b91346885ab569cbfde78ce02ef66e9c8beb1753dbdf3b2944b9edcf'


def load_gold():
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
    assert total == Decimal('638015351.53'), f'Gold total mismatch: {total}'
    return el


def main():
    el = load_gold()
    mapping_path = ROOT / 'outputs/product_family_draft_20261111/family_mapping_v1_1_payload.json'
    mapping_sha = hashlib.sha256(mapping_path.read_bytes()).hexdigest()
    assert mapping_sha == EXPECTED_MAPPING_SHA, f'Mapping SHA mismatch: {mapping_sha}'
    payload = json.loads(mapping_path.read_text(encoding='utf-8'))
    families_map: dict[str, str] = payload['families']

    months = [f'{y}-{mo:02d}' for y in range(2020, 2027) for mo in range(1, 13)][:81]
    ix = {p: i for i, p in enumerate(months)}
    N = len(months)

    fam = defaultdict(lambda: np.zeros(N, dtype=float))
    first_obs: dict[str, int] = {}
    fam_cost = defaultdict(float)
    fam_margin_basis = defaultdict(float)

    for r in el:
        d = r['date_delivered']
        d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
        ym = f'{d.year}-{d.month:02d}'
        if ym not in ix:
            continue
        label = r['normalized_product']
        if label not in families_map or not families_map[label]:
            continue
        f = families_map[label]
        idx = ix[ym]
        if f not in first_obs or idx < first_obs[f]:
            first_obs[f] = idx
        net = float(r['net_sales'])
        fam[f][idx] += net
        if r.get('is_gross_margin_technically_eligible') and r.get('acquisition_cost') is not None:
            fam_cost[f] += float(r['acquisition_cost'])
            fam_margin_basis[f] += net

    fam_cost_ratio = {
        f: round(fam_cost[f] / fam_margin_basis[f], 4)
        for f in fam
        if fam_margin_basis[f] > 0 and fam_cost[f] >= 0
    }

    def mean6(y: np.ndarray, o: int) -> float:
        return float(np.mean(y[o - 5:o + 1]))

    def ltd(y: np.ndarray, s: int, P: float) -> float:
        return float(y[s + 1] + (P - 1.0) * y[s + 2])

    class_cache: dict[int, dict[str, str]] = {}

    def classes(year: int) -> dict[str, str]:
        if year in class_cache:
            return class_cache[year]
        cols = [i for i, p in enumerate(months) if p.startswith(str(year))]
        assert len(cols) == 12
        val = []
        for k, y in fam.items():
            if first_obs[k] <= cols[0]:
                v = float(y[cols].sum())
                if v > 0:
                    val.append((v, k, y))
        val.sort(key=lambda t: (-t[0], t[1]))
        tot = sum(t[0] for t in val)
        out: dict[str, str] = {}
        run = 0.0
        for v, k, y in val:
            if run < 0.8 * tot:
                m_val = v / 12.0
                cv = float(np.sqrt(np.mean((y[cols] - m_val) ** 2)) / m_val)
                out[k] = 'X' if cv <= 0.5 else 'Y' if cv <= 1.0 else 'Z'
            run += v
        class_cache[year] = out
        return out

    def errors_at(y: np.ndarray, o: int, f: str, P: float) -> list[float]:
        e = [ltd(y, s, P) - P * mean6(y, s) for s in range(first_obs[f] + 5, o - 1)]
        return e[-ERROR_WINDOW:]

    def policy_cases(L: int):
        P = 1.0 + L / 30.0
        cases = []
        for o in range(23, N - 2):
            yr = int(months[o][:4]) - 1
            for k, xyz in classes(yr).items():
                y = fam[k]
                e = errors_at(y, o, k, P)
                if len(e) < MIN_ERRORS:
                    continue
                q = TARGET[xyz]
                d = mean6(y, o)
                s = P * d + float(np.quantile(e, q))
                cases.append({
                    'o': o,
                    'period': months[o],
                    'family': k,
                    'xyz': xyz,
                    'q': q,
                    'd': d,
                    's': s,
                    'a': ltd(y, o, P),
                    'cost_share': fam_cost_ratio.get(k),
                })
        return cases

    def summarize(cs: list[dict]):
        a = np.array([c['a'] for c in cs])
        s = np.array([c['s'] for c in cs])
        demand = float(np.maximum(a, 0.0).sum())
        short = float(np.maximum(a - s, 0.0).sum())
        return {
            'family_months': len(cs),
            'cycle_service': round(float(np.mean(a <= s)), 6),
            'fill_rate': round(1.0 - short / demand, 6) if demand > 0 else None,
            'total_stock_php': round(float(s.sum()), 2),
        }

    def uniform_benchmark(cs: list[dict]):
        a = np.array([c['a'] for c in cs])
        d = np.array([c['d'] for c in cs])
        s = np.array([c['s'] for c in cs])
        target_svc = float(np.mean(a <= s))
        policy_stock = float(s.sum())
        for k_int in range(50, 2401):
            k = k_int / 100.0
            if float(np.mean(a <= k * d)) >= target_svc:
                u_stock = float((k * d).sum())
                return {
                    'months_of_cover': k,
                    'uniform_stock_php': round(u_stock, 2),
                    'policy_stock_php': round(policy_stock, 2),
                    'stock_saving_pct': round(100.0 * (1.0 - policy_stock / u_stock), 2),
                }
        return None

    # ---- T1 Calibration & T2 Prescriptive value across L in {7, 14, 30}
    t1 = {}
    t2_by_L = {}
    cases14 = []
    for L in (7, 14, 30):
        cs = policy_cases(L)
        if L == 14:
            cases14 = cs
        sm = summarize(cs)
        sm['pooled_target'] = round(float(np.mean([c['q'] for c in cs])), 6)
        sm['by_class'] = {
            xyz: summarize([c for c in cs if c['xyz'] == xyz])
            for xyz in ('X', 'Y', 'Z')
            if any(c['xyz'] == xyz for c in cs)
        }
        sm['by_target'] = {
            str(q): summarize([c for c in cs if c['q'] == q])
            for q in (0.95, 0.90)
        }
        t1[f'L{L}'] = sm
        t2_by_L[f'L{L}'] = uniform_benchmark(cs)

    t1['passes'] = bool(
        all(abs(t1[f'L{L}']['cycle_service'] - t1[f'L{L}']['pooled_target']) <= 0.05 for L in (7, 14, 30))
        and all(abs(t1['L14']['by_target'][str(q)]['cycle_service'] - q) <= 0.05 for q in (0.95, 0.90))
    )

    origins = sorted({c['o'] for c in cases14})
    mid = origins[len(origins) // 2]
    t2_all = uniform_benchmark(cases14)
    t2_h1 = uniform_benchmark([c for c in cases14 if c['o'] < mid])
    t2_h2 = uniform_benchmark([c for c in cases14 if c['o'] >= mid])
    t2 = {
        'L14_all': t2_all,
        'L14_first_half': t2_h1,
        'L14_second_half': t2_h2,
        'by_lead_days': t2_by_L,
        'passes': bool(
            t2_all and t2_h1 and t2_h2
            and t2_all['stock_saving_pct'] >= 10.0
            and t2_h1['stock_saving_pct'] >= 10.0
            and t2_h2['stock_saving_pct'] >= 10.0
        ),
    }

    # ---- Current prescription (origin 2026-09, L = 14) matching prescriptivePolicy.ts
    o_cur = N - 1
    P14 = 1.0 + 14.0 / 30.0
    cur_families = []
    for f, xyz in classes(2025).items():
        y = fam[f]
        e = errors_at(y, o_cur, f, P14)
        d = mean6(y, o_cur)
        if len(e) < MIN_ERRORS or d <= 0:
            continue
        q = TARGET[xyz]
        safety = max(float(np.quantile(e, q)), 0.0)
        order_up_to = P14 * d + safety
        cs_ratio = fam_cost_ratio.get(f)
        cur_families.append({
            'family': f,
            'xyz': xyz,
            'monthly_demand_php': round(d, 2),
            'safety_stock_php': round(safety, 2),
            'order_up_to_php': round(order_up_to, 2),
            'cost_share': cs_ratio,
            'order_up_to_cost_php': None if cs_ratio is None else round(order_up_to * cs_ratio, 2),
        })

    # Carrying-cost sensitivity at current prescription (recorded family TP cost)
    total_order_up_to_cost = sum(f['order_up_to_cost_php'] for f in cur_families if f['order_up_to_cost_php'] is not None)
    saving_frac = (t2_all['stock_saving_pct'] / 100.0) if t2_all else 0.0
    cost_sens = {}
    for h in (0.15, 0.25, 0.35):
        annual_carrying = total_order_up_to_cost * h
        implied_uniform_cost = total_order_up_to_cost / (1.0 - saving_frac) if saving_frac < 1 else total_order_up_to_cost
        cost_sens[f'h_{int(h * 100)}pct'] = {
            'policy_annual_carrying_cost_php': round(annual_carrying, 2),
            'implied_annual_saving_vs_uniform_php': round((implied_uniform_cost - total_order_up_to_cost) * h, 2),
        }

    # ---- T3 Simulated monthly FEFO shelf-life replay on v2 families (12-month assumed shelf life, L=14)
    # Monthly review order-up-to simulation over 2022-01..2026-09 (57 months) for families in current v2 cohort
    shelf_life = 12
    sim_demand = 0.0
    sim_served = 0.0
    sim_expired = 0.0
    sim_ordered = 0.0
    for f_info in cur_families:
        f = f_info['family']
        y = fam[f]
        xyz = f_info['xyz']
        q = TARGET[xyz]
        # batches: list of [qty_php, remaining_months]
        batches: list[list[float]] = []
        # initialize at o=23 (2021-12) using policy level
        e0 = errors_at(y, 23, f, P14)
        if len(e0) >= MIN_ERRORS:
            init_s = max(P14 * mean6(y, 23) + max(float(np.quantile(e0, q)), 0.0), 0.0)
            if init_s > 0:
                batches.append([init_s, shelf_life])
        for t in range(24, N):
            dem = max(float(y[t]), 0.0)
            sim_demand += dem
            rem = dem
            # FEFO issue (oldest first = smallest remaining_months)
            batches.sort(key=lambda b: b[1])
            for b in batches:
                if rem <= 0:
                    break
                take = min(b[0], rem)
                b[0] -= take
                rem -= take
                sim_served += take
            # age and expire
            next_batches = []
            for qty, life in batches:
                if qty <= 1e-6:
                    continue
                if life <= 1:
                    sim_expired += qty
                else:
                    next_batches.append([qty, life - 1])
            batches = next_batches
            # order up to policy S at month t (for next month)
            if t <= N - 2:
                et = errors_at(y, t, f, P14)
                if len(et) >= MIN_ERRORS:
                    target_s = max(P14 * mean6(y, t) + max(float(np.quantile(et, q)), 0.0), 0.0)
                    on_hand = sum(b[0] for b in batches)
                    order_qty = max(target_s - on_hand, 0.0)
                    if order_qty > 0:
                        batches.append([order_qty, shelf_life])
                        sim_ordered += order_qty

    t3_fefo = {
        'assumed_shelf_life_months': shelf_life,
        'families_simulated': len(cur_families),
        'months_simulated': '2022-01..2026-09',
        'simulated_fill_rate_pct': round(100.0 * sim_served / sim_demand, 2) if sim_demand > 0 else None,
        'simulated_expiry_share_of_ordered_pct': round(100.0 * sim_expired / sim_ordered, 2) if sim_ordered > 0 else None,
        'note': 'Exploratory FEFO simulation assuming uniform 12-month shelf life; actual batch/expiry records are unavailable (Decision 019).',
    }

    out = {
        'study_date': '2026-11-29',
        'policy_version': 'sales_led_family_policy_v2',
        'registration_sha256': hashlib.sha256(REGISTRATION.encode('utf-8')).hexdigest(),
        'mapping_sha256': mapping_sha,
        'gold_reconciled_net_php': '638015351.53',
        'history_gates': True,
        'cost_basis': 'recorded_family_tp',
        'origin_period': months[o_cur],
        'backtest_origins': f'{months[23]}..{months[N - 3]}',
        'current_prescription': {
            'families': len(cur_families),
            'cost_covered_families': sum(1 for f in cur_families if f['cost_share'] is not None),
            'total_monthly_demand_php': round(sum(f['monthly_demand_php'] for f in cur_families), 2),
            'total_safety_stock_php': round(sum(f['safety_stock_php'] for f in cur_families), 2),
            'total_order_up_to_php': round(sum(f['order_up_to_php'] for f in cur_families), 2),
            'total_order_up_to_cost_php': round(total_order_up_to_cost, 2),
        },
        'T1_calibration': t1,
        'T2_prescriptive_value': t2,
        'carrying_cost_sensitivity_tp': cost_sens,
        'T3_fefo_simulation': t3_fefo,
    }

    (OUT / 'results.json').write_text(json.dumps(out, indent=2), encoding='utf-8')

    l14 = t1['L14']
    lines = [
        '# Pre-Registered Stock-Policy v2 Cohort Replay (G05 / R6) — 29 November 2026',
        '',
        f"- **Policy version:** `sales_led_family_policy_v2` (origin `{months[o_cur]}`, `{len(cur_families)}` families, first-observation history gates enabled, recorded family TP cost ratios)",
        f"- **Registration SHA-256:** `{out['registration_sha256']}`",
        f"- **Mapping SHA-256:** `{mapping_sha}` (`family_mapping_v1_1_payload.json`)",
        f"- **Gold control:** `₱{out['gold_reconciled_net_php']}`",
        '',
        '## Key Results',
        '',
        f"- **T1 Calibration (`{'PASS' if t1['passes'] else 'FAIL'}`):** At `L = 14` days across `{l14['family_months']}` family-months (`{months[23]}..{months[N - 3]}`), pooled cycle service is **{l14['cycle_service']*100:.1f}%** vs **{l14['pooled_target']*100:.1f}%** target (peso fill rate **{l14['fill_rate']*100:.1f}%**). Lead-time range: `L = 7d` **{t1['L7']['cycle_service']*100:.1f}%**, `L = 30d` **{t1['L30']['cycle_service']*100:.1f}%**.",
        f"- **T2 Prescriptive Value (`{'PASS' if t2['passes'] else 'FAIL'}`):** At `L = 14` days, `v2` needs **{t2_all['stock_saving_pct']:.1f}% less stock** than the best uniform months-of-cover rule (`{t2_all['months_of_cover']:.2f}` months of cover) at equal service (first half: **{t2_h1['stock_saving_pct']:.1f}%**, second half: **{t2_h2['stock_saving_pct']:.1f}%**). Across lead times: `7d` **{t2_by_L['L7']['stock_saving_pct']:.1f}%**, `14d` **{t2_by_L['L14']['stock_saving_pct']:.1f}%**, `30d` **{t2_by_L['L30']['stock_saving_pct']:.1f}%**.",
        f"- **T3 Simulated FEFO Screen (12-month assumed shelf life):** Simulated fill rate **{t3_fefo['simulated_fill_rate_pct']:.1f}%**, simulated expiry share **{t3_fefo['simulated_expiry_share_of_ordered_pct']:.1f}%** of ordered value.",
        '',
        '## Boundaries',
        '- Retrospective replay on already-inspected 2020-01..2026-09 months; closes the G05 cohort-mismatch gap for `sales_led_family_policy_v2`, but does not grant procurement approval or replace verified billing units / supplier lead times (Decision 019).',
    ]
    (OUT / 'README.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(json.dumps({
        'families': len(cur_families),
        'T1_passes': t1['passes'],
        'L14_service_pct': round(l14['cycle_service'] * 100, 1),
        'L14_target_pct': round(l14['pooled_target'] * 100, 1),
        'L14_fill_pct': round(l14['fill_rate'] * 100, 1),
        'T2_passes': t2['passes'],
        'L14_saving_pct': t2_all['stock_saving_pct'],
        'L7_saving_pct': t2_by_L['L7']['stock_saving_pct'],
        'L30_saving_pct': t2_by_L['L30']['stock_saving_pct'],
        'T3_fefo': t3_fefo,
    }, indent=2))


if __name__ == '__main__':
    main()
