"""Static research figures from the retained metrics packet; no model fitting."""
import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

ROOT=Path(__file__).resolve().parent
result=json.loads((ROOT/'results.json').read_text())
evaluation=json.loads((ROOT/'evaluation.json').read_text())
stages=['development','retrospective_audit_2025','retrospective_extension_2026']
labels=['Development\n20 targets','2025 retrospective\n12 targets','2026 Jan–Sep retrospective\n9 targets']
fig,axes=plt.subplots(1,2,figsize=(12,4.3),sharey=True)
for axis,lead in zip(axes,[1,3]):
    for model,color in [('mean_6','#075985'),('seasonal_naive','#b45309')]:
        values=[next(r['mase'] for r in result['leaderboard'] if r['stage']==stage and r['model_id']==model and r['lead_months']==lead) for stage in stages]
        axis.plot(range(3),values,marker='o',color=color,label=model)
    axis.axhline(1,color='#64748b',linestyle='--',linewidth=1)
    axis.set_xticks(range(3),labels,fontsize=9)
    axis.set_title(f'Lead {lead} calendar month'+('s' if lead>1 else ''))
    axis.grid(axis='y',alpha=.2)
axes[0].set_ylabel('Origin-scaled MASE (lower is better)')
axes[1].legend(frameon=False)
fig.suptitle('Retained itemized PHP forecasts: recomputed MASE',fontsize=14)
fig.text(.5,.01,'Derived · candidate only · contracts excluded · frozen mean_6 selection unchanged · lead 6 unavailable',ha='center',fontsize=9)
fig.tight_layout(rect=(0,.06,1,.94))
fig.savefig(ROOT/'F4.1_mase_by_lead_chart.png',dpi=160)
plt.close(fig)
fig,axes=plt.subplots(2,1,figsize=(12,6),sharex=True)
for axis,lead in zip(axes,[1,3]):
    rows=sorted([p for p in evaluation['predictions'] if p['model_id']=='mean_6' and p['lead_months']==lead and p['stage']!='development'],key=lambda r:r['target_period'])
    axis.plot([r['target_period'] for r in rows],[r['actual']/1e6 for r in rows],color='#0f172a',marker='o',markersize=3,label='Recorded itemized sales')
    axis.plot([r['target_period'] for r in rows],[r['prediction']/1e6 for r in rows],color='#075985',label='Retained mean_6 forecast')
    axis.set_title(f'Lead {lead} · retained monthly origins')
    axis.set_ylabel('PHP millions')
    axis.grid(axis='y',alpha=.2)
axes[0].legend(frameon=False)
axes[1].tick_params(axis='x',rotation=50,labelsize=8)
fig.suptitle('Retrospective actual versus retained forecast — no supported fan intervals',fontsize=13)
fig.text(.5,.01,'Derived · candidate only · no new fit or future forecast · 2025/2026 outcomes already inspected',ha='center',fontsize=9)
fig.tight_layout(rect=(0,.04,1,.96))
fig.savefig(ROOT/'F4.2_actual_vs_retained_forecast_no_supported_intervals.png',dpi=160)
plt.close(fig)
