import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
HERE=Path(__file__).resolve().parent
unit=json.loads((HERE/'execution/unit-pilot/results.json').read_bytes())['rows']
synthetic=json.loads((HERE/'execution/synthetic/results.json').read_bytes())['rows']
fig,(left,right)=plt.subplots(1,2,figsize=(12,4.8),constrained_layout=True)
for capacity in sorted({r['capacity_units'] for r in unit}):
    rows=[r for r in unit if r['capacity_units']==capacity]
    left.plot([r['budget_cents']/100 for r in rows],[r['weighted_fulfillment_pct'] for r in rows],marker='o',label=f'Assumed cap {capacity} ampoules')
left.set_title('BUPIRIGHT source-bound single-product scenario');left.set_xlabel('Assumed purchase budget (PHP)');left.set_ylabel('Scenario target fulfillment (%)');left.legend(fontsize=8)
for capacity in (1,3,7):
    rows=[r for r in synthetic if r['capacity_units']==capacity and r['status']=='optimal']
    right.plot([r['budget_cents']/100 for r in rows],[r['weighted_fulfillment_pct'] for r in rows],marker='o',label=f'Synthetic cap {capacity} units')
right.set_title('Synthetic mixed-pack shared-capacity hand cases');right.set_xlabel('Synthetic budget (PHP)');right.set_ylabel('Entered-priority weighted fulfillment (%)');right.legend(fontsize=8)
fig.suptitle('WP9 budget frontiers — scenario fulfillment, no procurement or measured savings')
fig.savefig(HERE/'F9.1_capacity_budget_frontier.png',dpi=140);plt.close(fig)
