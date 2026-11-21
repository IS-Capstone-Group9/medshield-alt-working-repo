import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
HERE=Path(__file__).resolve().parent;r=json.loads((HERE/'fixture/results.json').read_bytes())
probes=r['probes'][:6]
names=['C1 revenue','C2 net growth','C3 disease signal']
labels=[names[int(p['probe'].split('_')[1])]+(' −20%' if p['probe'].endswith('_0.8') else ' +20%') for p in probes]
fig,(axis,overlap)=plt.subplots(1,2,figsize=(11,4.8),constrained_layout=True)
axis.barh(labels,[p['spearman_rho'] for p in probes],color='#335f78');axis.axvline(.85,color='#a16d33',linestyle='--',label='Specified 0.85 gate')
axis.set_xlim(.8,1.005);axis.set_xlabel('Spearman rank correlation to baseline');axis.legend(fontsize=8)
overlap.barh(labels,[p['top_k_overlap_pct'] for p in probes],color='#597e65');overlap.set_xlim(0,105);overlap.set_xlabel('Top-10 overlap (%)')
fig.suptitle('Synthetic WP10 method execution — no company ranking or clinical evidence')
fig.savefig(HERE/'F10.1_ranking_stability_tornado.png',dpi=140);plt.close(fig)
