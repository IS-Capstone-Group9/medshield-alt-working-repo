"""Build the score export and two self-contained comparison views."""

import csv
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent


def data():
    result = json.loads((HERE / 'results.json').read_text(encoding='utf-8'))
    supplement = json.loads((HERE / 'supplement-results.json').read_text(encoding='utf-8')) if (HERE / 'supplement-results.json').exists() else {'models': {}}
    models = {**result['models'], **supplement['models']}
    summary = []
    for model, r in models.items():
        status = r.get('stable_grain') or ('incomplete' if r['paired'] < r['expected'] else 'no clear winner')
        summary.append([model, r['paired'], r['expected'], r['direct']['wape'], r['rollup']['wape'],
                        r['mean6']['wape'], r['strict_paired'], status])
    summary.sort(key=lambda r: (r[1] < r[2], min([v for v in r[3:5] if v is not None], default=float('inf')), r[0]))
    rows = {name: [] for name in result['families']}
    with (HERE / 'by-family-scores.csv').open(encoding='utf-8', newline='') as stream:
        for r in csv.DictReader(stream):
            values = [float(r[k]) if r[k] else None for k in ('direct_wape', 'rollup_wape', 'mean6_wape')]
            count = int(r['paired'])
            rows[r['family']].append([r['model'], count, 33, *values, None, 'incomplete' if count < 33 else 'family detail'])
    for records in rows.values():
        records.sort(key=lambda r: (r[1] < r[2], min([v for v in r[3:5] if v is not None], default=float('inf')), r[0]))
    with (HERE / 'model-scores.csv').open('w', encoding='utf-8', newline='') as stream:
        writer = csv.writer(stream)
        writer.writerow(['model', 'paired_family_months', 'expected_family_months', 'direct_wape_pct',
                         'rollup_wape_pct', 'mean6_same_cases_wape_pct', 'strict_history_paired_months', 'grain_test'])
        writer.writerows(summary)
    return {'scopes': {'All five families': summary, **rows}}


CANVAS = '''import { H1, H2, Stack, Table, Text, useCanvasState } from "cursor/canvas";
const data = DATA;
const views = Object.entries(data.scopes);
export default function FamilyForecastComparison() {
  const [scope,setScope]=useCanvasState("family-forecast-scope",0);
  const [kind,setKind]=useCanvasState("family-forecast-coverage","all");
  const [title,rows]=views[scope] ?? views[0];
  const display=rows.filter(row => kind === "all" || (kind === "full" ? row[1] === row[2] : row[1] !== row[2]));
  const pct=(v:unknown)=>typeof v === "number" ? v.toFixed(2)+"%" : "—";
  return <Stack gap={16} style={{padding:20,maxWidth:1050,margin:"auto"}}><H1>Medicine-family forecast comparison</H1>
  <Text>Routine recorded peso sales · January 2024–September 2026 · Retained itemized Gold v0</Text>
  <label>Medicine family <select value={scope} onChange={e=>setScope(+e.currentTarget.value)}>{views.map(([name],i)=><option key={name} value={i}>{name}</option>)}</select></label>
  <label>Forecast coverage <select value={kind} onChange={e=>setKind(e.currentTarget.value)}><option value="all">All settings</option><option value="full">Complete comparisons</option><option value="partial">Incomplete comparisons</option></select></label>
  <H2>{title}</H2><Text>Each row compares both forecasts against the same family actuals.</Text>
  {display.length>0 && <Table headers={["Model","Direct WAPE","Rollup WAPE","Mean-6 WAPE","Paired months","Historical grain test"]} rows={display.map(r=>[String(r[0]),pct(r[3]),pct(r[4]),pct(r[5]),String(r[1])+"/"+String(r[2]),String(r[7])])}/>}
  </Stack>;
}
'''

HTML = '''<section id="ms-family-retest"><style>
#ms-family-retest{padding:16px}#ms-family-retest .controls{display:flex;gap:16px;flex-wrap:wrap}#ms-family-retest .scroll{overflow:auto}#ms-family-retest table{width:100%;border-collapse:collapse}#ms-family-retest td,#ms-family-retest th{text-align:left;padding:8px;border-bottom:1px solid var(--border,#7775)}#ms-family-retest select{font:inherit;max-width:100%}
</style><h1>Medicine-family forecast comparison</h1><p>Routine recorded peso sales · January 2024–September 2026 · Retained itemized Gold v0</p><div class="controls"><label>Medicine family <select id="ms-family-scope"></select></label><label>Forecast coverage <select id="ms-family-filter"><option value="all">All settings</option><option value="full">Complete comparisons</option><option value="partial">Incomplete comparisons</option></select></label></div><h2>One-month forecast error on matched family sales</h2><div class="scroll" id="ms-family-grid"><table><thead><tr><th>Model</th><th>Direct WAPE</th><th>Rollup WAPE</th><th>Mean-6 WAPE</th><th>Paired months</th><th>Historical grain test</th></tr></thead><tbody id="ms-family-rows"></tbody></table></div><script>
const familyData=DATA; const root=document.getElementById('ms-family-retest'); const scope=root.querySelector('#ms-family-scope'); const filter=root.querySelector('#ms-family-filter');
for(const name of Object.keys(familyData.scopes))scope.add(new Option(name,name)); const pct=v=>v===null?'—':v.toFixed(2)+'%';
function update(){const body=root.querySelector('#ms-family-rows');body.replaceChildren();const rows=familyData.scopes[scope.value].filter(r=>filter.value==='all'||(filter.value==='full'?r[1]===r[2]:r[1]!==r[2]));root.querySelector('#ms-family-grid').hidden=!rows.length;for(const r of rows){const tr=body.insertRow();for(const v of [r[0],pct(r[3]),pct(r[4]),pct(r[5]),r[1]+'/'+r[2],r[7]])tr.insertCell().textContent=v;}}
scope.addEventListener('change',update);filter.addEventListener('change',update);update();
</script></section>'''


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    payload = json.dumps(data(), ensure_ascii=False, allow_nan=False).replace('<', '\\u003c')
    (folder / 'medshield-family-forecast.canvas.tsx').write_text(CANVAS.replace('DATA', payload, 1), encoding='utf-8')
    (folder / 'medshield-family-forecast.html').write_text(HTML.replace('DATA', payload, 1), encoding='utf-8')
