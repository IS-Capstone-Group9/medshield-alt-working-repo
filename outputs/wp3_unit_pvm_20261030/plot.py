import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
HERE=Path(__file__).resolve().parent
s=json.loads((HERE/'results.json').read_bytes())['summary']
labels=['2025 Apr–Sep','Volume','Net realization','Interaction','Adjustments','2026 Apr–Sep']
values=[float(s[k]) for k in ('base_eligible_net','volume_effect','price_effect','interaction_effect','adjustment_change','target_eligible_net')]
bottom=[0];current=values[0]
for change in values[1:-1]:bottom.append(current if change>=0 else current+change);current+=change
bottom.append(0)
fig,axis=plt.subplots(figsize=(11,5),constrained_layout=True)
axis.bar(range(6),[abs(v) for v in values],bottom=bottom,color=['#335f78','#597e65','#a16d33','#a16d33','#777777','#335f78'])
for i,(v,b) in enumerate(zip(values,bottom)):axis.text(i,b+abs(v)+1500,f'{v:,.2f}',ha='center',fontsize=9)
axis.set_xticks(range(6),labels);axis.set_ylabel('PHP eligible recorded net sales')
axis.set_title('BUPIRIGHT 4 mL HOSPITAL — matched-month accounting bridge, not causal attribution')
axis.text(.5,-.17,'Two user-confirmed labels; interaction is an arithmetic cross-term, not identified product mix.',transform=axis.transAxes,ha='center',fontsize=9)
fig.savefig(HERE/'F3.1_scoped_unit_pvm_waterfall.png',dpi=140);plt.close(fig)
