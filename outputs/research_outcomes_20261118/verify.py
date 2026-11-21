"""Independent source-field/conversion checks for the compiled historical comparison contract."""
import hashlib
import json
import re
from pathlib import Path

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]


def main():
    p=json.loads((HERE/'payload.json').read_text(encoding='utf-8'));count=0
    for s in p['sources']:
        assert hashlib.sha256((ROOT/s['path']).read_bytes()).hexdigest()==s['sha256'];count+=1
    methods={m['id']:m for m in p['methods']}
    assert len(methods)==10 and p['new_models_fitted']==0
    for m in methods.values():
        assert not m['activation_allowed'] and not m['improvement']['new_fit_performed'];count+=2
        for x in m['views']:
            assert len(x['labels'])==len(x['observed'])==len(x['reference']);count+=1
        for r in m['detail']['rows']:assert len(r)==len(m['detail']['columns']);count+=1
    def load(folder,file='results.json'):return json.loads((ROOT/'outputs'/folder/file).read_text(encoding='utf-8'))
    d=load('large_document_split_20261111');m=methods['split_total']
    for row in m['detail']['rows']:
        lead,recipe,n,wape,ref,bias,passed=row;x=d['leads'][f'lead{lead}']['total_via_split'][recipe]
        assert n==x['cases'] and wape==x['wape']*100 and bias==x['bias']*100 and passed==x['passes'];count+=4
        assert ref==d['leads'][f'lead{lead}']['reference_total_mean_6']['wape']*100;count+=1
    d=load('accuracy_round2_20261111');retry=load('accuracy_round2_20261111','day15_retry.json')
    for row,x in zip(methods['day15']['detail']['rows'],[d['E1_mid_month']['total_day15']['eval'],retry['corrected'],d['E1_mid_month']['total_day20']['eval']]):
        assert row[1]==x['cases'] and row[2]==x['wape']*100 and row[3]==x['bias']*100;count+=3
    assert methods['day15']['detail']['rows'][2][-1] is True and methods['day15']['detail']['rows'][1][-1] is False;count+=2
    text=(ROOT/'outputs/signal_analysis_20261110/README.md').read_text(encoding='utf-8')
    for row in methods['signals']['detail']['rows']:
        signal,lag,raw,adjusted=row
        lines=[l for l in text.splitlines() if l.startswith('| '+signal+' |')]
        assert len(lines)==2
        for line,value in zip(lines,[raw,adjusted]):
            cell=line.strip('|').split('|')[lag+1]
            number=float(re.findall(r'[+−-]?\d+\.\d+',cell)[0].replace('−','-'))
            assert number==value;count+=1
    d=load('category_disease_test_20261115')
    for row,x in zip(methods['category_link']['detail']['rows'],d['T1']):
        assert row==[x['disease'],x['category'],x['geography'],x['lag'],x['n'],x['rho_routine'],x['p_one_sided'],x['p_holm'],x['supported']];count+=1
    assert not d['supported'] and len(d['T1'])==64;count+=1
    d=load('surge_preparedness_20261117')
    for row,x in zip(methods['surge_alerts']['detail']['rows'],d['alerts']):
        assert row[:5]==[x['alert'],x['hit_rate_alert']*100,x['hit_rate_no_alert']*100,x['p_holm'],x['useful']]
        assert row[5] is False;count+=2
    assert sum(row[4] for row in methods['surge_alerts']['detail']['rows'])==1;count+=1
    d=load('weather_prediction_tests_20261117')
    for row,x in zip(methods['weather_ranges']['detail']['rows'],d['W1_months']):
        assert row==[x['period'],x['actual'],x['forecast'],x['wx_lo'],x['wx_hi'],x['base_lo'],x['base_hi'],x['wx_in'],x['base_in']];count+=1
    for row,x in zip(methods['typhoon_disruption']['detail']['rows'],d['W2']['detail']):
        assert row==[x['name'],x['type'],x['start'],x['end'],x['days'],x['docs_per_day'],x['baseline_docs_per_day'],x['d']];count+=1
    d=load('new_prediction_targets_20261117')
    for row in methods['segment_chance']['detail']['rows']:
        x=d['P1'][row[0]]
        assert row==[row[0],x['test_brier_exp'],x['test_brier_cal'],x['mean_pred']*100,x['observed']*100,x['usable'],x['size_coverage']['test'],x['size_usable']];count+=1
    for row in methods['product_survival']['detail']['rows']:
        x=d['P3']['bands'][row[0]];assert row==[row[0],x['families'],100*x['mean_pred'],100*x['observed']];count+=1
    d=load('readiness_sizing_20261115')
    for row in methods['readiness_reserve']['detail']['rows']:
        x=d['options'][row[0]]['hold_2024_26'];assert row==[row[0],x['months'],100*x['coverage'],x['mean_reserve'],x['mean_idle'],x['mean_shortfall']];count+=1
    assert d['chosen']=='W12_p90' and not d['chosen_holdout_usable'];count+=1
    receipt={'status':'PASS','source_field_assertions':count,'methods':list(methods),
      'scope':'Source-bound historical result transcription/conversion and usability-label checks; no new fits or independent reconstruction of original statistical tests.',
      'payload_sha256':hashlib.sha256((HERE/'payload.json').read_bytes()).hexdigest(),
      'documented_only':['signals'],'new_models_fitted':0}
    (HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n');print(json.dumps(receipt,indent=2))


if __name__=='__main__':main()
