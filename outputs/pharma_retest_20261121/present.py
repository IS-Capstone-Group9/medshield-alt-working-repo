"""Generate the forecast evidence index and self-contained result views."""
import csv
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))


def build():
    scopes = {}
    for category, title in [('medicine', 'Medicines'), ('medical_supply', 'Medical supplies')]:
        for order, label in [('routine', 'routine'), ('all_itemized', 'all itemized')]:
            result = load(HERE / f'{category}_{order}.json')
            rows = []
            for name, model in result['models'].items():
                score = model['assessment']
                verdict = ('Reference' if name == 'MEAN6' else 'Passed historical rule' if model['historical_pass'] else
                           'Failed historical rule' if model['historical_pass'] is False else 'Incomplete fits')
                rows.append([name, score['wape'], score['bias'], score['mae_php'], score['cases'], verdict])
            scopes[f'{title} · {label}'] = sorted(rows, key=lambda r: (r[4] != 33, r[1] is None, r[1] or 0))
    register = load(HERE.parent / 'all_models_20261118/register.json')['models']
    latest = {r['job']: r for p in ('replay-receipts.json', 'supplemental-replays.json', 'pd3-receipts.json')
              if (HERE / p).is_file() for r in load(HERE / p)}
    receipts = list(latest.values())
    registered = []
    for row in register:
        key = Path(row['evidence']).name
        matches = [r for r in receipts if r['job'].split('__')[0] == key]
        status = 'Established evidence / original gate'
        if matches:
            status = 'Historical re-execution' if all(r['fresh_sha256'] for r in matches) else 'See replay log for failed execution'
        if row['name'].startswith('ABC classifiers') and (HERE / 'abc-comparator/results.json').exists():
            status = 'Historical comparator refits'
        if row['status'] == 'benchmark' or row['name'].startswith('6-month mean'):
            status = 'Scored in the new four-scope forecast comparison'
        if row['name'].startswith('Volatility-scaled'):
            status = 'Replayed 15 interval cells, including the failed pre-2026 check'
        if row['name'].startswith('Hierarchical'):
            status = 'Replayed historical reconciliation; original gate remains'
        if row['name'].startswith('Company 80%'):
            status = 'Replayed historical intervals; original gate remains'
        if row['name'].startswith('Unit (quantity)'):
            status = 'Replayed historical unit study; verified unit gate remains'
        if row['name'].startswith('TSB'):
            status = 'Scored in the forecast comparison; original family gate remains'
        if row['name'].startswith('ETS, 4-method blend'):
            status = 'Historical ETS and blend scores available; frozen unseen-month test remains pending'
        if row['name'].startswith('DII and RSI'):
            status = 'Exact raw DII/RSI input unavailable'
        registered.append([row['name'], row['status'], status, row['result'], row['evidence']])
    with (HERE / 'register-coverage.csv').open('w', encoding='utf-8', newline='') as stream:
        writer = csv.writer(stream)
        writer.writerow(['name', 'original_status', 'current_evidence', 'original_result', 'original_source'])
        writer.writerows(registered)
    with (HERE / 'forecast-scores.csv').open('w', encoding='utf-8', newline='') as stream:
        writer = csv.writer(stream)
        writer.writerow(['scope', 'method', 'wape_pct', 'bias_pct', 'mae_php', 'matched', 'historical_verdict'])
        writer.writerows([scope, *row] for scope, rows in scopes.items() for row in rows)
    tests = load(HERE / 'association.json')['tests']
    association = [len(tests), sum(r['p'] is not None for r in tests), sum(r['holm'] is not None and r['holm'] < .05 for r in tests)]
    return {'scopes': scopes, 'register': registered, 'association': association}


TSX = '''import { H1, H2, Stack, Table, Text, useCanvasState } from "cursor/canvas";
const evidence = DATA;
const scopes = Object.entries(evidence.scopes);
export default function PharmaRetest() {
  const [index, setIndex] = useCanvasState("medshield-retest-scope", 0);
  const [filter, setFilter] = useCanvasState("medshield-retest-filter", "all");
  const [label, rows] = scopes[index] ?? scopes[0];
  const percent = (value: unknown) => typeof value === "number" ? value.toFixed(2) + "%" : "—";
  const display = rows.filter(row => filter === "all" || row[5] === filter);
  return <Stack gap={16} style={{padding:20,maxWidth:1000,margin:"auto"}}>
    <H1>MedShield forecast retest</H1>
    <Text>Historical origin-by-origin evaluation · Jan 2024–Sep 2026 · retained itemized Gold v0</Text>
    <label> Sales scope <select value={index} onChange={e => setIndex(Number(e.currentTarget.value))}>{scopes.map(([name], i) => <option key={name} value={i}>{name}</option>)}</select></label>
    <label> Model outcome <select value={filter} onChange={e => setFilter(e.currentTarget.value)}><option value="all">All results</option><option value="Failed historical rule">Failed historical rule</option></select></label>
    <H2>{label}</H2>
    <Table headers={["Method", "WAPE", "Bias", "Months", "Historical result"]} rows={display.map(r => [String(r[0]), percent(r[1]), percent(r[2]), String(r[4])+"/33", String(r[5])])} />
    <H2>Association</H2><Text>{evidence.association[1]} of {evidence.association[0]} combinations estimable · {evidence.association[2]} below Holm-adjusted 0.05</Text>
    <H2>Earlier failed tests</H2><Table headers={["Test", "Evidence this turn", "Original outcome"]} rows={evidence.register.filter(r => r[1] === "failed").map(r => [r[0],r[2],r[3]])} />
  </Stack>;
}
'''

HTML = '''<section id="ms-retest">
<style>
#ms-retest{padding:16px;color:var(--text-primary,inherit);font:inherit} #ms-retest .controls{display:flex;gap:16px;flex-wrap:wrap} #ms-retest .scroll{overflow-x:auto} #ms-retest table{width:100%;border-collapse:collapse} #ms-retest th,#ms-retest td{text-align:left;padding:8px;border-bottom:1px solid var(--border, #7775)} #ms-retest select{max-width:100%;font:inherit} #ms-retest h2{margin-top:22px}
</style>
<h1>MedShield forecast retest</h1><p>One month ahead · January 2024–September 2026 · Retained itemized Gold v0</p>
<div class="controls"><label>Sales scope <select id="ms-scope"></select></label><label>Model outcome <select id="ms-filter"><option value="all">All results</option><option value="Failed historical rule">Failed historical rule</option><option value="Incomplete fits">Incomplete fits</option></select></label></div>
<h2>Monthly model scores</h2><div class="scroll"><table><thead><tr><th>Method</th><th>WAPE</th><th>Bias</th><th>MAE (₱)</th><th>Months</th><th>Historical result</th></tr></thead><tbody id="ms-scores"></tbody></table></div>
<h2>Disease association tests</h2><p id="ms-assoc"></p>
<details><summary>Earlier failed register tests</summary><div class="scroll"><table><thead><tr><th>Test</th><th>Evidence this turn</th><th>Original outcome</th></tr></thead><tbody id="ms-failed"></tbody></table></div></details>
<script>
const data = DATA;
const root = document.getElementById('ms-retest');
const scopes = root.querySelector('#ms-scope');
const filter = root.querySelector('#ms-filter');
function fill(selector, rows) { const body = root.querySelector(selector); body.replaceChildren(); for (const values of rows) {const tr = body.insertRow(); for (const value of values) tr.insertCell().textContent = value; } }
const percent = value => value === null ? '—' : value.toFixed(2) + '%';
for (const name of Object.keys(data.scopes)) scopes.add(new Option(name,name));
function show(){fill('#ms-scores',data.scopes[scopes.value].filter(r => filter.value === 'all' || r[5] === filter.value).map(r => [r[0],percent(r[1]),percent(r[2]),r[3]===null?'—':Math.round(r[3]).toLocaleString('en-PH'),r[4]+'/33',r[5]]));}
scopes.addEventListener('change',show); filter.addEventListener('change',show); show();
root.querySelector('#ms-assoc').textContent = `${data.association[1]} of ${data.association[0]} estimable · ${data.association[2]} below Holm-adjusted 0.05`;
fill('#ms-failed',data.register.filter(r => r[1]==='failed').map(r => [r[0],r[2],r[3]]));
</script>
</section>
'''


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    data = json.dumps(build(), ensure_ascii=False, allow_nan=False).replace('<', '\\u003c')
    (folder / 'medshield-forecast-retest.canvas.tsx').write_text(TSX.replace('DATA', data, 1), encoding='utf-8')
    (folder / 'medshield-forecast-retest.html').write_text(HTML.replace('DATA', data, 1), encoding='utf-8')
