"""Scientific comparison from sealed results; no refitting or altered scoring."""
from pathlib import Path
import json
from datetime import datetime
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.dates as mdates

HERE=Path(__file__).resolve().parent
d=json.loads((HERE/'results.json').read_text());rows=[r for r in d['points'] if r['stage']=='retrospective'];s=d['summaries']['retrospective']
fig,(a,b)=plt.subplots(2,1,figsize=(12,8.5),gridspec_kw={'height_ratios':[1.65,1]})
fig.subplots_adjust(top=.86,bottom=.14,hspace=.48,left=.09,right=.97)
dates=[datetime.strptime(r['period'],'%Y-%m') for r in rows]
for key,label,color,style in [('actual','Actual routine sales','#334155','-'),('sarimax','Calendar-only SARIMAX','#b66a1b','--'),('mean_6','mean_6 reference','#176b94','-.')]:
    a.plot(dates,[None if r[key] is None else r[key]/1e6 for r in rows],style,label=label,color=color,linewidth=1.8)
a.set(title='Assessment targets: January 2024–September 2026',ylabel='Routine itemized net sales (PHP millions)',xlabel='Target month')
a.xaxis.set_major_locator(mdates.MonthLocator(interval=4));a.xaxis.set_major_formatter(mdates.DateFormatter('%Y-%m'));a.legend(loc='upper left',fontsize=9);a.grid(axis='y',alpha=.25)
stages=['development','retrospective'];x=[0,1];width=.30
for key,label,color,offset in [('sarimax','Calendar-only SARIMAX','#b66a1b',-width/2),('mean_6_common','mean_6 on the same cases','#176b94',width/2)]:
    values=[d['summaries'][stage][key]['wape_pct'] for stage in stages]
    bars=b.bar([i+offset for i in x],[float('nan') if v is None else v for v in values],width=width,label=label,color=color)
    b.bar_label(bars,labels=['Unavailable' if v is None else f'{v:.2f}%' for v in values],padding=4,fontsize=10)
labels=[f"{title} ({d['summaries'][stage]['common_cases']}/{d['summaries'][stage]['expected']} cases)" for stage,title in zip(stages,['Development 2022–2023','Assessment 2024–Sep 2026'])]
b.set(xticks=x,xticklabels=labels,ylabel='WAPE (%) · lower is better',xlabel='Fixed historical window',title='Matched-case WAPE; missing fits receive no baseline substitution')
b.set_ylim(0,max([d['summaries'][stage][key]['wape_pct'] or 0 for stage in stages for key in ['sarimax','mean_6_common']])*1.3)
b.legend(loc='upper right',fontsize=9);b.grid(axis='y',alpha=.2);b.set_axisbelow(True)
fig.suptitle('Calendar-only SARIMAX versus mean_6',fontsize=17,fontweight='bold',x=.09,ha='left')
bias=s['sarimax']['bias_pct'];text='Unavailable' if bias is None else f'{bias:.2f}%'
fig.text(.09,.9,f"Assessment coverage {s['common_cases']}/{s['expected']} · SARIMAX bias {text} · Exploratory numeric guard: {'met' if s['numeric_guard_met'] else 'not met'}",fontsize=10)
fig.text(.09,.055,'Source: fresh original itemized Gold v0 capture, 18 Nov 2026. Lead 1; routine excludes documents ≥ ₱500,000.\nX = calendar Monday–Friday count, not verified operating days or advance orders. Inspected history; no prospective validation or activation.',fontsize=9,color='#475569')
for ax in [a,b]:ax.spines[['top','right']].set_visible(False)
fig.savefig(HERE/'comparison.png',dpi=160,facecolor='white');plt.close(fig)
print('Saved source-bound comparison.png')
