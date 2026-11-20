"""Compile retained evaluation evidence and a bounded improvement investigation; no model fits."""
import hashlib
import json
import re
from decimal import Decimal
from pathlib import Path

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
sources={}


def source(folder,file='results.json'):
    path=ROOT/'outputs'/folder/file
    key=str(path.relative_to(ROOT)).replace('\\','/')
    raw=path.read_bytes()
    sources[key]={'path':key,'sha256':hashlib.sha256(raw).hexdigest()}
    return json.loads(raw),key


def pct(x):return x*100
def metric(label,value,unit):return {'label':label,'value':value,'unit':unit}
def view(title,unit,labels,a,b,a_label,b_label,caption):
    return {'title':title,'unit':unit,'labels':labels,'observed':a,'reference':b,
      'observed_label':a_label,'reference_label':b_label,'caption':caption}


def method(id,name,scope,finding,metrics,views,columns,rows,artifact,selectors,improvement,limits):
    return {'id':id,'name':name,'status':'failed_historical_test','scope':scope,'finding':finding,
      'metrics':metrics,'views':views,'detail':{'columns':columns,'rows':rows},
      'evidence':[{'source_path':artifact,'selectors':selectors}], 'improvement':improvement,
      'limitations':limits,'activation_allowed':False}


def investigation(status,assessment,next_action,requires,owner='Analyst/model owner'):
    return {'status':status,'assessment':assessment,'next_action':next_action,'requires':requires,'owner':owner,'new_fit_performed':False}


def main():
    methods=[]
    d,s=source('large_document_split_20261111')
    labels=['Lead 1','Lead 3','Lead 6'];a=[];b=[];rows=[]
    for lead in [1,3,6]:
        r=d['leads'][f'lead{lead}'];base=r['reference_total_mean_6']
        # mean_3 split is the original reported comparison; retain every recipe in the table.
        a.append(pct(r['total_via_split']['mean_3']['wape']));b.append(pct(base['wape']))
        for model,x in r['total_via_split'].items():rows.append([lead,model,x['cases'],pct(x['wape']),pct(base['wape']),pct(x['bias']),x['passes']])
    methods.append(method('split_total','Split forecast (routine + large) for the total','Company total itemized PHP · lead 1/3/6 · 2022–September 2026',
      'Adding a trailing large-order forecast did not improve the company total.',
      [metric('Lead-1 split WAPE',a[0],'%'),metric('Lead-1 reference',b[0],'%'),metric('Large-order share',pct(d['split']['large_share']),'%')],
      [view('Total-sales WAPE by forecast lead','%',labels,a,b,'Split: mean_3 routine + large-order mean','Total mean_6','Original reported recipe; exact table includes all four split recipes. Lower WAPE is better. Leads have their original matched cases.')],
      ['Lead months','Routine recipe','Cases','Split WAPE (%)','Total mean_6 WAPE (%)','Split bias (%)','Original pass'],rows,s,['/leads','/split'],
      investigation('new_information_required','The later five-miss audit confirms that even below-threshold routine sales include institutional bursts. Another trailing average adds no order timing.',
        'Define a single order-aware challenger only after same-scope issue-time order snapshots exist; retain the total target and reconcile known orders without double counting.',
        ['Permitted dated order amounts and expected delivery months','Itemized/contract overlap checks','Later untouched accepted months']),
      ['Routine means documents below ₱500,000, not certified regular demand.','All evaluated months were inspected; no procurement authority.']))

    d,s=source('accuracy_round2_20261111');retry,rs=source('accuracy_round2_20261111','day15_retry.json')
    first=d['E1_mid_month']['total_day15'];day20=d['E1_mid_month']['total_day20']
    values=[pct(first['eval']['wape']),pct(retry['corrected']['wape']),pct(day20['eval']['wape'])]
    refs=[pct(first['reference_mean6']['wape'])]*3
    m=method('day15','Day-15 mid-month estimate','Company total itemized PHP · 33 months, 2024-01–2026-09 · in-month estimation',
      'Day 15 missed the bias limit; its final retry was worse. Day 20 is an existing, separately tested alternative.',
      [metric('Day-15 bias',pct(first['bias']),'%'),metric('Retry bias',pct(retry['bias']),'%'),metric('Day-20 WAPE',values[2],'%')],
      [view('Historical in-month WAPE comparisons','%',['Day 15','Day-15 final retry','Day 20'],values,refs,'In-month estimate','Before-month mean_6','Different information timing: a nowcast is not an advance forecast. Lower WAPE is better; bias must also meet its rule.')],
      ['Method','Cases','WAPE (%)','Bias (%)','Original pass'],
      [['Day 15',first['eval']['cases'],values[0],pct(first['bias']),first['passes']],['Day-15 final retry',retry['corrected']['cases'],values[1],pct(retry['bias']),retry['passes']],['Day 20',day20['eval']['cases'],values[2],pct(day20['bias']),day20['passes']]],s,['/E1_mid_month/total_day15','/E1_mid_month/total_day20'],
      investigation('existing_alternative','The allowed day-15 retry already failed. Day-20 estimation passed its original retrospective rule; it answers a later-in-month decision.',
        'Use the existing day-20 output only when timely entry and an in-month decision are suitable; assess prospective performance separately.',
        ['Timely sales entry with actual availability timestamps','User accepts day-20 decision timing','Prospective outcomes']),
      ['Delivery date is a proxy for availability; actual entry-time vintage was not established.','The day-15 retry is final, not queued for further retuning.'])
    m['evidence'].append({'source_path':rs,'selectors':['/corrected','/reference_mean6','/passes']});methods.append(m)

    path=ROOT/'outputs/signal_analysis_20261110/README.md';text=path.read_text(encoding='utf-8');sp=str(path.relative_to(ROOT)).replace('\\','/')
    sources[sp]={'path':sp,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
    sections=text.split('## Within territory and year')
    def table(part):
        out=[]
        for line in part.splitlines():
            if re.match(r'\| (Dengue DII|Typhoid DII|Leptospirosis DII|RSI) \|',line):
                cells=[x.strip() for x in line.strip('|').split('|')]
                out.append((cells[0],[float(re.search(r'[+−-]?\d+\.\d+',v).group().replace('−','-')) for v in cells[1:4]]))
        return out
    raw=table(sections[0]);adjusted=table(sections[1]);assert len(raw)==len(adjusted)==4
    labels=[];a=[];b=[];rows=[]
    for (signal,x),(signal2,y) in zip(raw,adjusted):
        assert signal==signal2
        for lag in range(3):labels.append(f'{signal} · lag {lag}');a.append(x[lag]);b.append(y[lag]);rows.append([signal,lag,x[lag],y[lag]])
    methods.append(method('signals','DII and RSI as forecast inputs','Confirmed-territory PHP · DII 2018–2025, RSI 2021–2025 · documented exploratory association',
      'The stronger all-years associations weaken after controlling for territory and year; none supports forecast inputs.',
      [metric('Exploratory tests',12,'count'),metric('Territory coverage',18.1,'%'),metric('Bonferroni limit',0.05/12,'p-value')],
      [view('Signal associations before and after year control','Spearman rho',labels,a,b,'Within territory, all years','Within territory and year','Documented exploratory correlations, not prediction accuracy or causal effects. Raw data/statistical rerun is not available in this evidence packet.')],
      ['Signal','Lag months','All-years rho','Within-year rho'],rows,sp,['Markdown tables: Within territory / Within territory and year'],
      investigation('planning_context_only','Trend adjustment removes the apparent predictive story; data vintage, join readiness and sales-unit coverage remain unresolved. Decision 017 keeps both signals out of forecasts.',
        'Retain disease/rainfall as planning context. Any future distinct challenger needs approved joins, issue-time vintages and a pre-registered held-out win.',
        ['Approved territory joins','Issue-time signal vintages','Supported target coverage','New registered hypothesis and untouched outcomes']),
      ['Only a retained Markdown statistical record is available; values are source-transcribed, not independently recomputed from raw signals.','These 12 tests were exploratory, not pre-registered.','RSI is a proxy; association absence is not proof of no effect.']))

    d,s=source('category_disease_test_20261115');sensitivity,ss=source('category_disease_test_20261115','results_sensitivity_v0_1.json')
    ordered=sorted(d['T1'],key=lambda x:x['p_holm']);best=ordered[:8]
    labels=[f"{r['disease']} → {r['category']} ({r['geography']}, lag {r['lag']})" for r in best]
    m=method('category_link','Disease link by therapeutic category','Routine-category PHP changes · 2021–2025 · 64 pre-registered tests',
      'No category association survived Holm correction; mapping sensitivity kept the same negative result.',
      [metric('Tests',d['tests'],'count'),metric('Supported',len(d['supported']),'count'),metric('Sensitivity supported',len(sensitivity['supported']),'count')],
      [view('Lowest retained adjusted p-values','p-value',labels,[r['p_holm'] for r in best],[0.05]*len(best),'Holm-adjusted p','Significance limit','Eight lowest adjusted p-values; all 64 tests remain in Details. A supported link also requires positive association.')],
      ['Disease','Category','Geography','Lag months','Pairs','Rho','Raw p','Holm p','Original supported'],
      [[r['disease'],r['category'],r['geography'],r['lag'],r['n'],r['rho_routine'],r['p_one_sided'],r['p_holm'],r['supported']] for r in d['T1']],s,['/T1','/tests','/supported'],
      investigation('descriptive_only','The corrected candidate mapping sensitivity still supports zero links. Repeating the same categories/months is not a fresh test.',
        'Keep category/disease displays descriptive. A new test requires verified medicine identity/units, delivery geography and a new pre-registered hypothesis.',
        ['Verified identities/units and geography','Accepted category mapping','Issue-time vintages and untouched months']),
      ['Candidate category mappings are not verified SKU/unit identities.','Original v0 and v0.1 sensitivity are distinct retained scopes.'])
    m['evidence'].append({'source_path':ss,'selectors':['/tests','/supported','/category_mapping_sha256']});methods.append(m)

    d,s=source('surge_preparedness_20261117');alerts=d['alerts']
    methods.append(method('surge_alerts','Disease and typhoon surge alerts','Exposed routine-category PHP · 2023–2025 alert evaluation · eight types',
      'None is a usable early warning. The raw diarrhoeal statistical pass is retained but trend-confounded.',
      [metric('Alert types',len(alerts),'count'),metric('Raw statistical passes',sum(bool(r['useful']) for r in alerts),'count'),metric('Usable warnings',0,'count')],
      [view('Recorded sales-rise rates with and without alerts','%',[r['alert'] for r in alerts],[pct(r['hit_rate_alert']) for r in alerts],[pct(r['hit_rate_no_alert']) for r in alerts],
        'Alert exposed','No alert','Raw association rates, not calibrated next-month probabilities. Diarrhoeal pass is unusable because of trend/confounding; calendar reminders remain planning context.')],
      ['Alert','Alert hit rate (%)','No-alert hit rate (%)','Holm p','Raw statistical useful','Final usable'],
      [[r['alert'],pct(r['hit_rate_alert']),pct(r['hit_rate_no_alert']),r['p_holm'],r['useful'],False] for r in alerts],s,['/alerts'],
      investigation('planning_context_only','The apparent diarrhoeal pass relies on a persistent post-2022 trend and a small comparison group. W2 did not confirm the exploratory disruption story.',
        'Keep the observed calendar/reminders; any distinct predictor must address trend, comparator balance, local exposure and issue-time availability before held-out evaluation.',
        ['Trend-safe pre-registered design','Local exposure/geography','Issue-time vintages','New accepted outcomes']),
      ['Decision 017: disease and weather inform planning, not forecasts.','Raw significance is not operational usefulness or causal evidence.']))

    d,s=source('weather_prediction_tests_20261117');w=d['W1'];cohorts=['Overall','First half','Second half','Wet months','Dry months'];keys=['coverage','half1','half2','wet','dry']
    methods.append(method('weather_ranges','Weather-regime forecast ranges (W1)','Company monthly PHP · 62 targets, 2021-08–2026-09 · retrospective ranges',
      'Weather-specific ranges miss the required coverage, including the first half; the baseline also undercovers overall.',
      [metric('Weather coverage',w['weather']['coverage'],'%'),metric('Baseline coverage',w['baseline']['coverage'],'%'),metric('Width ratio',w['width_ratio'],'ratio')],
      [view('Forecast-range coverage by evaluation slice','%',cohorts,[w['weather'][k] for k in keys],[w['baseline'][k] for k in keys],'Weather-specific','All-month baseline','Original rule: coverage 75–85% overall and in each half, plus width cap. Wet/dry cuts are descriptive sensitivities.')],
      ['Target month','Actual PHP','Forecast PHP','Weather lower PHP','Weather upper PHP','Baseline lower PHP','Baseline upper PHP','Weather covered','Baseline covered'],
      [[r['period'],r['actual'],r['forecast'],r['wx_lo'],r['wx_hi'],r['base_lo'],r['base_hi'],r['wx_in'],r['base_in']] for r in d['W1_months']],s,['/W1','/W1_months'],
      investigation('registered_alternative_pending','The existing R2 queue tests routine-sales ranges on new months. This changes scope and cannot be called a repair of the old company-total result.',
        'Run the frozen R2 plan once at least 12 eligible unseen months are available; keep both interval coverage and width criteria.',
        ['At least 12 eligible unseen months','Unchanged registered R2 protocol','Accepted routine source scope']),
      ['Intervals are not activated; no future coverage guarantee.','Weather regimes are broad season proxies, not local forecast vintages.']))

    w=d['W2'];events=w['detail']
    methods.append(method('typhoon_disruption','Typhoon delivery-disruption flag (W2)','Routine delivery documents per working day · 25 PAR TY/STY events, 2021–2024',
      'The retained event test does not support systematic disruption; individual low-activity storms are not a validated flag.',
      [metric('Events',w['events'],'count'),metric('Median ratio',w['median_ratio'],'ratio'),metric('One-sided p',w['p_one_sided'],'p-value')],
      [view('Routine delivery activity during each retained storm','documents/workday',[r['name']+' '+r['start'][:4] for r in events],[r['docs_per_day'] for r in events],[r['baseline_docs_per_day'] for r in events],'During PAR event','Matched calendar baseline','PAR entry is not local exposure or landfall. Values are recorded delivery activity, not demand or causal impacts.')],
      ['Storm','Type','Start','End','Working days','Documents/day','Baseline/day','Log contrast'],
      [[r['name'],r['type'],r['start'],r['end'],r['days'],r['docs_per_day'],r['baseline_docs_per_day'],r['d']] for r in events],s,['/W2'],
      investigation('new_information_required','The national PAR indicator is poorly localized. More model tuning cannot establish local disruption without exposure and order/delivery timing.',
        'If local impact dates and order/delivery timestamps become available, register a new local disruption hypothesis with matched controls; retain planning reminders meanwhile.',
        ['Verified local exposure/landfall','Order and delivery timestamps','Pre-registered controls and untouched events']),
      ['No significant pattern in the original test; failure does not prove zero storm impact.','Decision 017 remains unchanged.']))

    d,s=source('new_prediction_targets_20261117');p=d['P1'];segments=list(p)
    methods.append(method('segment_chance','Large-order chance by segment, budget cycle (P1)','Large-document occurrence by recorded buyer group · test 2024-01–2026-09',
      'Government and Hospital probability scores fail; calendar timing is worse. Other has zero observed test events and is not a useful success claim.',
      [metric('Government Brier',p['GOVERNMENT']['test_brier'],'Brier'),metric('Hospital Brier',p['HOSPITAL']['test_brier'],'Brier'),metric('Rule upper limit',0.25,'Brier')],
      [view('Held-out Brier score by buyer group','Brier score',segments,[p[k]['test_brier_exp'] for k in segments],[p[k]['test_brier_cal'] for k in segments],'Long-run share','Calendar model','Lower is better; original rule <0.25. Other has 0% observed test events. Government amount-range coverage passed a different, narrower task.')],
      ['Buyer group','Long-run Brier','Calendar Brier','Predicted share (%)','Observed share (%)','Raw usable','Size coverage test (%)','Size usable'],
      [[k,p[k]['test_brier_exp'],p[k]['test_brier_cal'],pct(p[k]['mean_pred']),pct(p[k]['observed']),p[k]['usable'],p[k]['size_coverage']['test'],p[k]['size_usable']] for k in segments],s,['/P1'],
      investigation('existing_narrower_alternative','The Government amount range passed its separate coverage rule, while occurrence timing failed. The Hospital occurrence rate changed strongly.',
        'Use the existing Government readiness range for its stated scope. Better timing needs permissible order-calendar snapshots; do not relabel range coverage as occurrence accuracy.',
        ['Known-at-issue order information','Same-group probability calibration','Later untouched outcomes']),
      ['Buyer labels are not confirmed customer identities.','Low Brier in a zero-event Other group is not evidence of useful alert discrimination.']))

    p=d['P3'];bands=p['bands'];labels=list(bands)
    methods.append(method('product_survival','New-product survival model (P3)','Candidate product families · trained 2020–2022 introductions; tested 2023–2024 introductions',
      'The survival model misses the AUC rule and overpredicts survival. Early-activity survival rates remain descriptive.',
      [metric('AUC',p['auc'],'AUC'),metric('AUC rule',0.70,'AUC'),metric('Predicted survival',pct(p['mean_pred']),'%'),metric('Observed survival',pct(p['observed']),'%')],
      [view('Survival probability calibration by predicted band','%',labels,[pct(bands[k]['mean_pred']) for k in labels],[pct(bands[k]['observed']) for k in labels],'Mean predicted probability','Observed survival','Band sizes differ; exact family counts remain in Details. Calibration is separate from AUC/discrimination.')],
      ['Predicted band','Families','Mean predicted (%)','Observed survival (%)'],[[k,bands[k]['families'],pct(bands[k]['mean_pred']),pct(bands[k]['observed'])] for k in labels],s,['/P3'],
      investigation('identity_and_cohort_required','Apparent introductions may include relabels; the later cohort differs. Blind probability rescaling would not establish a better AUC.',
        'Verify introduction/alias/discontinuation identities before any new registered survival or recalibration study on untouched cohorts. Keep early-activity rates descriptive.',
        ['Verified product alias and introduction history','Discontinuation definition','New untouched cohorts and frozen calibration plan']),
      ['Candidate families do not establish verified SKUs.','No reliable product-discontinuation decision or purchase recommendation follows.']))

    d,s=source('readiness_sizing_20261115');options=d['options'];labels=list(options)
    methods.append(method('readiness_reserve','Large-order readiness reserve (P90, 12 months)','Large-document monthly PHP · selection 2021–2023; assessment 2024-01–2026-09',
      'The selected P90/12-month reserve narrowly failed coverage. Other reserves are trade-offs, not newly selected winners.',
      [metric('Selected coverage',pct(options[d['chosen']]['hold_2024_26']['coverage']),'%'),metric('Coverage rule',70,'%'),metric('Mean selected reserve',options[d['chosen']]['hold_2024_26']['mean_reserve'],'PHP')],
      [view('Reserve coverage across retained trade-off options','%',labels,[pct(options[k]['hold_2024_26']['coverage']) for k in labels],[pct(options[k]['sel_2021_23']['coverage']) for k in labels],'Assessment 2024–2026','Selection 2021–2023','Selected rule W12_p90 failed 70% coverage. The periods are different; larger reserves consume more capacity. No hindsight reselection.')],
      ['Option','Assessment months','Assessment coverage (%)','Mean reserve PHP','Mean idle PHP','Mean shortfall PHP'],
      [[k,options[k]['hold_2024_26']['months'],pct(options[k]['hold_2024_26']['coverage']),options[k]['hold_2024_26']['mean_reserve'],options[k]['hold_2024_26']['mean_idle'],options[k]['hold_2024_26']['mean_shortfall']] for k in labels],s,['/options','/chosen','/chosen_holdout_usable'],
      investigation('scenario_only','A higher percentile can buy coverage with more idle capacity; that is a planner trade-off, not improved demand prediction. The selected failure remains.',
        'Use the existing user-chosen trade-off table. Any new reserve policy needs explicit service/cost/credit constraints and an unseen evaluation; known orders can inform the scenario.',
        ['Reviewed service/risk preferences','Supplier/credit/capacity constraints','Known orders or untouched evaluation months']),
      ['Reserve is sales-value readiness, not verified units or a credit instruction.','No default amount or procurement approval.']))

    gold,gs=source('forecast_accuracy_study_20261107','live_monthly.json')
    controls=[{'period':r['month'],'eligible':int(r['eligible']),'net_php':str(Decimal(r['net']).quantize(Decimal('0.000001')))} for r in gold['rows']]
    # Preserve evidence of the completed miss investigation and the frozen queue without rerunning either.
    _,audit=source('routine_error_diagnosis_20261118','verification.json')
    queue=ROOT/'outputs/retest_queue_20261112/README.md';qp=str(queue.relative_to(ROOT)).replace('\\','/')
    sources[qp]={'path':qp,'sha256':hashlib.sha256(queue.read_bytes()).hexdigest()}
    assert len(methods)==10 and len({m['id'] for m in methods})==10
    payload={'schema_version':'research_outcomes_v1','status':'historical_research_comparisons',
      'forecast_approved':False,'activation_allowed':False,'procurement_approved':False,'new_models_fitted':0,
      'source':{'dataset_id':'e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10','fact_version':0,
        'gold_controls':controls,'controls_artifact':gs,'latest_month':max(r['period'] for r in controls),
        'external_scope':'Historical provider/mapping vintages from source studies; not freshly revalidated live external joins.'},
      'sources':list(sources.values()),'methods':methods,
      'improvement_review':{'new_accepted_months_after_202609':0,'audit_source':audit,'registered_queue':qp,
        'conclusion':'All ten have inspectable comparison outputs. Improvement paths are existing alternatives, descriptive/scenario use, or new evidence; no new fit or lower-WAPE claim.',
        'decision_017':'Disease and weather inform planning; they do not drive the reference forecast.'}}
    raw=json.dumps(payload,indent=2,ensure_ascii=False,allow_nan=False)+'\n'
    (HERE/'payload.json').write_text(raw,encoding='utf-8')
    print('methods',len(methods),'sources',len(sources),'sha256',hashlib.sha256((HERE/'payload.json').read_bytes()).hexdigest())


if __name__=='__main__':main()
