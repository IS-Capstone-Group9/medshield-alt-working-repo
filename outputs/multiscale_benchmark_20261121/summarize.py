"""Summarize results.json into per-scale ranking tables and a model x scale matrix (descriptive; no new calculation)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
r = json.loads((HERE / 'results.json').read_text(encoding='utf-8'))
SCALES = [('Q', 'Company routine, quarterly'), ('LT', 'Company total, monthly'), ('LR', 'Company routine, monthly'),
          ('M', 'ATC drug groups, monthly'), ('S', 'Top 50 ingredients, monthly')]
lines = []
for key, title in SCALES:
    if key not in r: continue
    s = r[key]; ref = s['reference']; ms = s['models']
    lines.append(f"\n## {key}: {title} ({s['series']} series; reference {ref}; dev–test rank correlation {s['spearman_dev_test']:.2f})\n")
    hdr = '| Rank | Model | Test WAPE | Bias | Dev WAPE | Median MASE |' + (' Series beating ref |' if s['series'] > 1 else '') + ' Win rule | Failed fits |'
    lines.append(hdr); lines.append('|' + '---|' * (hdr.count('|') - 1))
    for i, (m, v) in enumerate(sorted(ms.items(), key=lambda kv: kv[1]['test_wape']), 1):
        f = s['failures'].get(m, {'pct': 0, 'unstable': False}); win = 'reference' if m == ref else ('PASS' if v.get('PASS') else 'fail')
        mase = f"{v['mase_median']:.2f}" if v.get('mase_median') is not None else '–'
        row = f"| {i} | {m} | {v['test_wape']:.1f}% | {v['test_bias']:+.1f}% | {v['dev_wape']:.1f}% | {mase} |"
        if s['series'] > 1: row += f" {v.get('share_series_beating_ref_pct', 0):.0f}% |"
        row += f" {win} | {f['pct']:.1f}%{' (unstable)' if f['unstable'] else ''} |"
        lines.append(row)
models = sorted({m for k, _ in SCALES if k in r for m in r[k]['models']})
lines.append('\n## Test WAPE by model and scale\n')
lines.append('| Model | ' + ' | '.join(k for k, _ in SCALES if k in r) + ' |'); lines.append('|---|' + '---|' * sum(k in r for k, _ in SCALES))
for m in models:
    lines.append(f'| {m} | ' + ' | '.join(f"{r[k]['models'][m]['test_wape']:.1f}%" if m in r[k]['models'] else '–' for k, _ in SCALES if k in r) + ' |')
(HERE / 'tables.md').write_text('\n'.join(lines) + '\n', encoding='utf-8'); print('\n'.join(lines))
