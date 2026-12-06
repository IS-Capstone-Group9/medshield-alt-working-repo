"""POST-HOC Reorder Point (ROP) companion for EOQ sensitivity (6 Dec 2026) with client lead times.

Scenario only; authorizes no purchase.
Reuses the exact 192 medicine ingredients with routine demand Oct 2025-Sep 2026 from
outputs/eoq_client_inputs_20261202/run.py (0.41 cost ratio on routine net sales, PHP 21,048,869/yr).

Formula per ingredient g at lead time L in {7, 14, 30} days (Decision 068 client lead times):
  avg_daily_demand(g)  = D(g) / 365
  lead_time_demand(g)  = avg_daily_demand(g) * L
  safety_stock(g, L)   = max(quantile(e_1m(g), q_g), 0) * sqrt(L / 30)
      where e_1m(g) are the trailing 24 one-month routine forecast errors (r[s+1] - mean_6(r, s)) at cost,
      and q_g = 0.95 if trailing 24-month CV <= 1.0 else 0.90 (same empirical quantile rule as
      outputs/so4_segment_policy_20261121/run.py and backend/src/prescriptivePolicy.ts).
  reorder_point(g, L)  = lead_time_demand(g) + safety_stock(g, L)

Output: rop_results.json (preserves results.json verbatim).
"""
import json
import math
import sys
from pathlib import Path

import numpy as np

H = Path(__file__).parent
sys.path.insert(0, str(H.parent / 'so4_segment_policy_20261121'))
import run as R0  # noqa: E402
import sensitivity_lead_time as S0  # noqa: E402

LEADS = (
    (7, '7 days (normal)'),
    (14, '14 days (base)'),
    (30, '30 days (worst)'),
)


def main():
    eoq_ref = json.loads((H / 'results.json').read_text(encoding='utf-8'))
    R, _, ings = S0.load()
    o = R0.N - 1
    D = {g: 0.41 * float(np.maximum(R[g], 0)[-12:].sum()) for g in ings}
    D = {g: d for g, d in D.items() if d > 0}

    assert len(D) == eoq_ref['ingredients_with_demand'], (len(D), eoq_ref['ingredients_with_demand'])
    assert round(sum(D.values())) == eoq_ref['annual_demand_at_cost_php'], (
        round(sum(D.values())),
        eoq_ref['annual_demand_at_cost_php'],
    )

    per_ing = {}
    for g, d in D.items():
        r = 0.41 * np.maximum(R[g], 0)
        win24 = r[o - 23:o + 1]
        cv = float(win24.std() / win24.mean()) if win24.mean() > 0 else float('inf')
        q = 0.95 if cv <= 1.0 else 0.90
        errs1 = [float(r[s + 1] - r[s - 5:s + 1].mean()) for s in range(5, o)][-24:]
        ss_1m = max(float(np.quantile(errs1, q)), 0.0)
        per_ing[g] = {
            'annual_demand_at_cost_php': d,
            'avg_daily_demand_php': d / 365.0,
            'service_target_q': q,
            'safety_stock_1m_php': ss_1m,
        }

    total_annual = sum(D.values())
    total_daily = total_annual / 365.0

    rop_by_lead_days = []
    for lead, label in LEADS:
        scale = math.sqrt(lead / 30.0)
        ltds = [v['avg_daily_demand_php'] * lead for v in per_ing.values()]
        sss = [v['safety_stock_1m_php'] * scale for v in per_ing.values()]
        rops = [a + b for a, b in zip(ltds, sss)]
        ltd_sum = round(sum(ltds))
        ss_sum = round(sum(sss))
        rop_sum = ltd_sum + ss_sum
        rop_by_lead_days.append({
            'lead_days': lead,
            'label': label,
            'avg_daily_demand_at_cost_php': round(total_daily),
            'lead_time_demand_php': ltd_sum,
            'safety_stock_php': ss_sum,
            'reorder_point_php': rop_sum,
            'median_rop_php': round(float(np.median(rops))),
            'days_of_cover_at_rop': round(rop_sum / total_daily, 1),
        })

    top_ingredients = []
    for g, d in sorted(D.items(), key=lambda kv: (-kv[1], kv[0]))[:15]:
        v = per_ing[g]
        by_lead = {}
        for lead, _ in LEADS:
            scale = math.sqrt(lead / 30.0)
            ltd = round(v['avg_daily_demand_php'] * lead)
            ss = round(v['safety_stock_1m_php'] * scale)
            by_lead[str(lead)] = {
                'lead_time_demand_php': ltd,
                'safety_stock_php': ss,
                'reorder_point_php': ltd + ss,
            }
        top_ingredients.append({
            'ingredient': g,
            'annual_demand_at_cost_php': round(d),
            'avg_daily_demand_php': round(v['avg_daily_demand_php']),
            'service_target_q': v['service_target_q'],
            'rop_by_lead_days': by_lead,
        })

    out = {
        'post_hoc': True,
        'study_date': '2026-12-06',
        'ingredients_with_demand': len(D),
        'annual_demand_at_cost_php': round(total_annual),
        'avg_daily_demand_at_cost_php': round(total_daily),
        'days_per_year': 365,
        'default_lead_days': 14,
        'safety_stock_method': (
            'Empirical 24-month 1-month routine forecast-error quantile '
            '(q = 0.95 if trailing 24m CV <= 1.0, else 0.90) scaled to lead time by sqrt(lead_days / 30).'
        ),
        'rop_by_lead_days': rop_by_lead_days,
        'top_ingredients': top_ingredients,
    }
    (H / 'rop_results.json').write_text(json.dumps(out, indent=2) + '\n', encoding='utf-8')
    for row in rop_by_lead_days:
        print(row)
    print(f'Top 15 ingredients cover {100 * sum(x["annual_demand_at_cost_php"] for x in top_ingredients) / total_annual:.1f}% of routine demand at cost.')


if __name__ == '__main__':
    main()
