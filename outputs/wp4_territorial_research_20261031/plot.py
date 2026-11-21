"""Static source-bound research figures; no model fitting or analytical fallback."""
import csv
import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import ListedColormap

p=Path(__file__).resolve().parent
r=json.loads((p/'run/results.json').read_text());source=json.loads((p/'source/financial.json').read_text())
region=r['regions'][0]
fig,axes=plt.subplots(3,1,figsize=(10,10),layout='constrained')
for axis,selection in zip(axes,region['selections']):
    lead=selection['lead_months'];method=selection['model_id']
    points=sorted([v for v in region['predictions'] if v['stage']=='inspected_extension' and v['lead_months']==lead and v['model_id']==method],key=lambda v:v['target_period'])
    reference=sorted([v for v in region['predictions'] if v['stage']=='inspected_extension' and v['lead_months']==lead and v['model_id']=='seasonal_naive'],key=lambda v:v['target_period'])
    axis.plot([v['target_period'] for v in points],[v['actual']/1000 for v in points],marker='o',color='#335f78',label='Recorded net sales')
    axis.plot([v['target_period'] for v in points],[v['prediction']/1000 for v in points],marker='s',linestyle='--',color='#a16d33',label=method+' (development reference)')
    axis.plot([v['target_period'] for v in reference],[v['prediction']/1000 for v in reference],linestyle=':',color='#697989',label='Seasonal naive')
    axis.set_title(f'Lead {lead} months · four already inspected target months',loc='left',fontsize=11)
    axis.set_ylabel('PHP thousands');axis.grid(axis='y',alpha=.2);axis.legend(fontsize=8,loc='upper left')
fig.suptitle('CALABARZON · Retrospective recorded-sales research',fontsize=14)
fig.supxlabel('Different leads target different months. No calibrated intervals, territorial units or operational approval.',fontsize=9)
target=p/'actual-vs-reference.png';assert not target.exists();fig.savefig(target,dpi=160);plt.close(fig)

periods=[f'{year}-{month:02d}' for year in range(2020,2027) for month in range(1,13) if f'{year}-{month:02d}'<='2026-09']
regions=['CALABARZON','MIMAROPA','BICOL'];index={(v['region'],v['period']):v for v in source['months']}
matrix=[[int(index.get((region,period),{}).get('net_sales_php') is not None) for period in periods] for region in regions]
fig,axis=plt.subplots(figsize=(12,3.4),layout='constrained')
axis.imshow(matrix,aspect='auto',cmap=ListedColormap(['#edf0f3','#335f78']),vmin=0,vmax=1,interpolation='nearest')
axis.set_yticks(range(3),[f'{region} ({sum(row)}/81)' for region,row in zip(regions,matrix)])
ticks=list(range(0,81,12));axis.set_xticks(ticks,[periods[i] for i in ticks]);axis.set_title('Eligible recorded PHP observations · registered 2020–September 2026 window',loc='left')
axis.set_xlabel('Blue = eligible observation; pale = unavailable. Missing months remain missing; reporting completeness is unknown.')
target=p/'regional-coverage.png';assert not target.exists();fig.savefig(target,dpi=160);plt.close(fig)
with (p/'coverage.csv').open('x',encoding='utf-8',newline='') as stream:
    writer=csv.writer(stream);writer.writerow(['region','period','status','net_sales_php','evidence_label','dataset_id','mapping_sha256'])
    for region in regions:
        for period in periods:
            value=index.get((region,period),{}).get('net_sales_php')
            writer.writerow([region,period,'recorded_eligible' if value is not None else 'unavailable',value,'Derived',source['source']['dataset_id'],source['source']['mapping_sha256']])
print('Created two static research figures and a source-bound coverage CSV.')
