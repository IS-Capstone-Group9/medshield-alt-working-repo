"""Build a source-bound figure and compact comparison data; never fit models."""
import json
from pathlib import Path

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

HERE = Path(__file__).resolve().parent
r = json.loads((HERE / 'results.json').read_text())
chosen = r['selection']['selected_by_family']
keys = ['mean_6', *chosen.values()]
names = ['mean_6', 'Recent-weighted', 'Exponential smoothing', 'Residual-corrected', 'Local-scale Ridge']
values = [r['assessment_metrics'][k]['wape_pct'] for k in keys]
fig, axes = plt.subplots(1, 2, figsize=(13.5, 4.8), gridspec_kw={'width_ratios': [1, 1.5]})
colors = ['#637181'] * 4 + ['#2366A2']
bars = axes[0].barh(names, values, color=colors)
axes[0].invert_yaxis()
axes[0].set_xlim(0, 45)
axes[0].set_xlabel('WAPE (%) — lower is better')
axes[0].set_title('Development-selected settings')
for bar, value in zip(bars, values):
    axes[0].text(value + .4, bar.get_y() + bar.get_height() / 2, f'{value:.2f}%', va='center')
points = r['assessment']['local_ridge_100']
x = list(range(len(points)))
axes[1].plot(x, [p['actual'] / 1e6 for p in points], color='#202C39', label='Recorded actual')
axes[1].plot(x, [p['reference'] / 1e6 for p in points], color='#637181', linestyle='--', label='mean_6')
axes[1].plot(x, [p['prediction'] / 1e6 for p in points], color='#2366A2', label='Local-scale Ridge (alpha 100)')
axes[1].set_xticks([0, 6, 12, 18, 24, 32], [points[i]['period'] for i in [0, 6, 12, 18, 24, 32]], rotation=30)
axes[1].set_xlabel('Target month (one calendar month ahead)')
axes[1].set_ylabel('Routine net sales (PHP millions)')
axes[1].set_title('Real spikes remain in evaluation')
axes[1].legend(frameon=False, fontsize=9)
for ax in axes:
    ax.spines[['top', 'right']].set_visible(False)
fig.suptitle('Historical sales-only improvements — no model passes the full acceptance rule', fontsize=13)
fig.text(.01, .01, 'Source: retained Gold capture, dataset e87cae21…ff10, fact v0. Assessment Jan 2024–Sep 2026 (33 already-inspected months). No activation.', fontsize=9)
fig.tight_layout(rect=[0, .04, 1, .94])
fig.savefig(HERE / 'comparison.png', dpi=160)
plt.close(fig)
data = dict(periods=[p['period'] for p in points], actual=[p['actual'] for p in points], reference=[p['reference'] for p in points], configurations=[],
            old_ridge_wape=r['prior_ridge_same_target_metrics']['wape_pct'], overall_development_choice=r['selection']['overall_development_choice'])
for c in r['configs']:
    key = c['id']
    family_result = r['selected_results'].get(c['family'])
    data['configurations'].append(dict(id=key, family=c['family'], selected=key == 'mean_6' or chosen[c['family']] == key,
                                      dev=r['development_metrics'][key], assessment=r['assessment_metrics'][key],
                                      predictions=[p['prediction'] for p in r['assessment'][key]],
                                      guard=family_result['numerical_guard'] if family_result and chosen[c['family']] == key else None))
(HERE / 'view-data.json').write_text(json.dumps(data, separators=(',', ':')) + '\n')
print('Source-bound figure and compact view data written; no fitting')
