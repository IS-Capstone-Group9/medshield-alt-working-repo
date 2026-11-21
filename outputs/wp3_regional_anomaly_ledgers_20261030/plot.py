import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
HERE=Path(__file__).resolve().parent
rows=json.loads((HERE/'results.json').read_bytes())['controls']
fig,(axis,share)=plt.subplots(1,2,figsize=(12,4.8),constrained_layout=True)
x=list(range(len(rows)));labels=[r['period'] for r in rows]
axis.bar(x,[float(r['nonnegative_eligible_net_sales'])/1e6 for r in rows],label='Nonnegative recorded net',color='#335f78')
axis.bar(x,[float(r['negative_eligible_net_sales'])/1e6 for r in rows],label='Negative recorded net',color='#a16d33')
axis.scatter(x,[float(r['eligible_net_sales'])/1e6 for r in rows],marker='D',color='black',label='Signed monthly net',zorder=3)
axis.axhline(0,color='#777',linewidth=.6);axis.set_xticks(x,labels,rotation=30);axis.set_ylabel('PHP million');axis.set_title('Observed signed net strata in five flagged months');axis.legend(fontsize=8)
values=[float(r['top5_absolute_group_net_share'])*100 for r in rows]
share.bar(x,values,color='#597e65');share.set_xticks(x,labels,rotation=30);share.set_ylim(0,100);share.set_ylabel('% of sum of absolute DR-group net');share.set_title('Top five exact area + DR groups by absolute net')
for i,v in enumerate(values):share.text(i,v+1.5,f'{v:.1f}%',ha='center',fontsize=9)
fig.suptitle('CALABARZON residual flags — ledger localization, not causal diagnosis')
fig.savefig(HERE/'F3.2_signed_ledger_contributions.png',dpi=140);plt.close(fig)
