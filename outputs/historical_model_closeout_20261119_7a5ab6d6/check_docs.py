"""Check assigned manuscript claims and local evidence links without rewriting files."""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
p = json.loads((HERE / 'payload.json').read_bytes())
paper_path = ROOT / 'docs/chapters/MedShield_Chapter_4_5_Revised_20261016.md'
paper = paper_path.read_text(encoding='utf-8')
section = paper.split('### 4.0.28 ', 1)[1].split('### 4.1 ', 1)[0]
checks = 0
for method in p['methods']:
    assert f"{method['wape_pct']:.4f}%" in section
    checks += 1
for text in ['56.8136%', '−15.1562%', '0.8790', '2.6903%', 'not Ridge', 'October 2026 sales can no longer be obtained', 'previously been inspected']:
    assert text in section, text
    checks += 1
for heading in ('### 5.0.3 Historical forecasting conclusion', '**Forecast evidence follow-up', '[E64] 19 November 2026'):
    assert paper.count(heading) == 1
    checks += 1
paths = [HERE / 'README.md', *[ROOT / 'docs' / name for name in ('CURRENT_STATE.md', 'MODEL_REGISTER.md', 'API.md', 'DATABASE.md', 'TESTING.md')], paper_path]
for path in paths:
    text = path.read_text(encoding='utf-8')
    # Check only the newly assigned packet links and its two retained study links.
    for target in re.findall(r'\]\(([^)]+)\)', text):
        if any(part in target for part in ('historical_model_closeout_20261119_7a5ab6d6', 'sales_only_improvement_20261118_2f24b69e', 'routine_error_diagnosis_20261118')):
            assert (path.parent / target.split('#')[0]).resolve().is_file(), (path, target)
            checks += 1
receipt = dict(status='PASS', assertions=checks, scope='Assigned historical manuscript claims and local packet links; not formatted manuscript/adviser acceptance')
(HERE / 'documentation-verification.json').write_text(json.dumps(receipt, indent=2) + '\n')
print(json.dumps(receipt))
