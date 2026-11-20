from pathlib import Path
import csv
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
OUT=Path(__file__).resolve().parent
rows=list(csv.DictReader((OUT/'selected-comparison.csv').open(encoding='utf-8')))
fig,axes=plt.subplots(1,2,figsize=(11,4.8),sharey=True)
colors=['#8594a4','#137c91','#ddb36b']
for ax,lead in zip(axes,[3,6]):
 selected=[r for r in rows if int(r['lead_months'])==lead and r['stage']!='development']
 for i,(field,label,color) in enumerate(zip(['reference_wape','selected_wape','best_reference_wape'],['Current selected baseline','New development-selected recipe','Lowest observed baseline (post hoc)'],colors)):
  values=[float(r[field]) for r in selected];x=[j+(i-1)*.24 for j in range(2)]
  bars=ax.bar(x,values,width=.23,color=color,label=label)
  ax.bar_label(bars,fmt='%.1f',fontsize=9,padding=3)
 ax.set_xticks([0,1],['2025 audit (7 cases)','2026 extension (4 cases)']);ax.set_title(f'{lead}-month horizon',fontsize=12,fontweight='bold');ax.set_ylim(0,82);ax.spines[['top','right']].set_visible(False);ax.grid(axis='y',alpha=.2);ax.set_axisbelow(True)
axes[0].set_ylabel('WAPE (%) — lower is better')
fig.suptitle('Recorded-sales PHP forecast errors',fontsize=15,fontweight='bold',y=.98)
handles,labels=axes[0].get_legend_handles_labels();fig.legend(handles,labels,loc='lower center',bbox_to_anchor=(.5,.08),ncol=3,frameon=False,fontsize=9)
fig.text(.5,.025,'Historical outcomes already inspected. Same cases within each comparison. No prospective or operational approval.',ha='center',fontsize=9,color='#475569')
fig.tight_layout(rect=[0,.17,1,.93]);fig.savefig(OUT/'forecast-error-comparison.png',dpi=160);plt.close(fig)
