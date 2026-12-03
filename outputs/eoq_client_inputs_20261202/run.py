"""POST-HOC EOQ sensitivity (2 Dec 2026) with client operating inputs. Scenario only; no purchase instruction.

Demand: routine (non-large) net sales per medicine ingredient, Oct 2025-Sep 2026 (last 12 observed months), from the
same loader as the SO4 replay (catalog v2). Converted to cost value at 41% of sales (gross margin 59.03%, SO1).
Holding rate: client storage PHP 50k/month = PHP 600k/yr divided by average simulated stock held under the single policy
(PHP 12.3M-26.0M, so4_client_inputs_20261202) gives 2.3%-4.9%; plus an assumed 10% cost of money -> 12% and 15%.
Ordering cost per order: NOT provided by the client -> swept at PHP 500 / 1,000 / 2,000 / 5,000. PHP 1,000 is the
researcher's estimate (approved by Adrian 2 Dec 2026: about 4-5 staff hours plus communication; delivery fee excluded).
EOQ (pesos) = sqrt(2 * D * S / h). Output: results.json
"""
import json, sys
from pathlib import Path
import numpy as np
H = Path(__file__).parent
sys.path.insert(0, str(H.parent / 'so4_segment_policy_20261121'))
import run as R0  # noqa: E402
import sensitivity_lead_time as S0  # noqa: E402
R, L, ings = S0.load()
D = {g: 0.41 * float(np.maximum(R[g], 0)[-12:].sum()) for g in ings}
D = {g: d for g, d in D.items() if d > 0}
out = {'post_hoc': True, 'ingredients_with_demand': len(D), 'annual_demand_at_cost_php': round(sum(D.values())), 'cells': []}
for h in (0.12, 0.15):
    for S in (500, 1000, 2000, 5000):
        q = {g: (2 * d * S / h) ** .5 for g, d in D.items()}
        n = np.array([D[g] / q[g] for g in D])
        cyc = sum(q.values()) / 2
        out['cells'].append({'holding_rate': h, 'order_cost_php': S,
            'median_orders_per_year': round(float(np.median(n)), 1),
            'ingredients_ordering_monthly_or_more': int((n >= 12).sum()),
            'ingredients_ordering_quarterly_or_less': int((n <= 4).sum()),
            'total_orders_per_year': round(float(n.sum())),
            'avg_cycle_stock_php': round(cyc),
            'annual_order_plus_holding_php': round(float(n.sum()) * S + cyc * h)})
json.dump(out, open(H / 'results.json', 'w'), indent=2)
for c in out['cells']: print(c)
print(out['ingredients_with_demand'], out['annual_demand_at_cost_php'])
