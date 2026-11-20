"""Source-bound scientific comparison figure; no fitting or score changes."""
import json
from datetime import datetime
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.dates as mdates

HERE=Path(__file__).resolve().parent
d=json.loads((HERE/'results.json').read_text());rows=[r for r in d['points'] if r['stage']=='retrospective'];s=d['summaries']['retrospective']
fig,(a,b)=plt.subplots(2,1,figsize=(12,8.5),gridspec_kw={'height_ratios':[1.65,1]})
fig.subplots_adjust(top=.86,bottom=.13,hspace=.48,left=.09,right=.97)
dates=[datetime.strptime(r['period'],'%Y-%m') for r in rows]
for key,label,color,style in [('actual','Actual routine sales','#334155','-'),('theta','Non-seasonal Theta (θ = 2)','#b66a1b','--'),('mean_6','mean_6 reference','#176b94','-.')]:
    a.plot(dates,[None if r[key] is None else r[key]/1e6 for r in rows],style,label=label,color=color,linewidth=1.8)
a.set(title='Matched assessment: January 2024–September 2026 (33 one-month targets)',ylabel='Routine itemized net sales (PHP millions)',xlabel='Target month')
a.xaxis.set_major_locator(mdates.MonthLocator(interval=4));a.xaxis.set_major_formatter(mdates.DateFormatter('%Y-%m'));a.legend(loc='upper left',fontsize=9);a.grid(axis='y',alpha=.25)
stages=['development','retrospective'];x=[0,1];width=.30
for key,label,color,offset in [('theta','Non-seasonal Theta','#b66a1b',-width/2),('mean_6_common','mean_6 reference','#176b94',width/2)]:
    values=[d['summaries'][stage][key]['wape_pct'] for stage in stages]
    bars=b.bar([i+offset for i in x],values,width=width,label=label,color=color)
    b.bar_label(bars,labels=[f'{v:.2f}%' for v in values],padding=4,fontsize=10)
b.set(xticks=x,xticklabels=['Development: 2022–2023 (24 targets)','Assessment: 2024–Sep 2026 (33 targets)'],ylabel='WAPE (%) · lower is better',xlabel='Fixed historical window',ylim=(0,60),title='Identical target months and reference forecasts; all candidate fits available')
b.legend(loc='upper right',fontsize=9);b.grid(axis='y',alpha=.2);b.set_axisbelow(True)
fig.suptitle('Non-seasonal Theta did not lower WAPE',fontsize=17,fontweight='bold',x=.09,ha='left')
fig.text(.09,.9,f"Assessment bias: Theta {s['theta']['bias_pct']:.2f}% · mean_6 {s['mean_6_common']['bias_pct']:.2f}%  |  Theta wins {s['months_theta_better']}/33 months",fontsize=10)
fig.text(.09,.055,'Source: fresh original itemized Gold v0 capture, 18 Nov 2026. Routine excludes documents ≥ ₱500,000.\nPreviously inspected history; no prospective accuracy or activation. Theta uses the last contiguous calendar run (2020 onward).',fontsize=9,color='#475569')
for ax in [a,b]:
    ax.spines[['top','right']].set_visible(False)
fig.savefig(HERE/'comparison.png',dpi=160,facecolor='white');plt.close(fig)
print('Saved comparison.png from the sealed result; no fitting.')
