"""Bind this scoped review to the preceding working-copy snapshot; no application writes."""
import difflib
import hashlib
import json
import re
import subprocess
from datetime import datetime, timezone, timedelta
from pathlib import Path

PACKET = Path(__file__).resolve().parent
ROOT = PACKET.parents[1]
SCOPE = {'docs/CURRENT_STATE.md', 'docs/TESTING.md', 'frontend/services/api/product-sales-workspace.ts',
         'frontend/e2e/product-page-layout.spec.ts', 'frontend/e2e/ingredient-segments.spec.ts',
         'frontend/e2e/diagnostic-profile-panels.spec.ts'}
NEW = 'frontend/e2e/product-card-guidance.spec.ts'
BASE = ROOT / 'outputs/objective5_frontend_20261124/verification.json'

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

prior = json.loads(BASE.read_text(encoding='utf-8'))
changed, missing, files = [], [], []
for old in prior['files'] + prior['new_source']:
    path = ROOT / old['path']
    if not path.is_file():
        missing.append(old['path'])
        continue
    current = sha(path)
    if current != old['sha256']:
        changed.append(old['path'])
    files.append({'path': old['path'], 'before_sha256': old['sha256'], 'sha256': current})
unexpected = sorted(set(changed) - SCOPE)
head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
whitespace = subprocess.run(['git', '-c', 'core.whitespace=blank-at-eol,blank-at-eof,space-before-tab,cr-at-eol', 'diff', '--check'], cwd=ROOT, capture_output=True)
final = json.loads((PACKET / 'verified-report.json').read_text(encoding='utf-8'))['stats']
checks = json.loads((PACKET / 'checks.json').read_text(encoding='utf-8'))
links = []
for document in [PACKET / 'README.md', PACKET / 'turns/2026-11-24-product-card-clarity.md']:
    for target in re.findall(r'\]\(([^)]+)\)', document.read_text(encoding='utf-8')):
        target_path = document.parent / target.split('#')[0]
        if not target.startswith(('http:', 'https:', '#')) and target_path.resolve() != (PACKET / 'verification.json').resolve() and not target_path.exists():
            links.append({'document': str(document.relative_to(ROOT)), 'target': target})
patch = []
backup = ROOT / '.cache/restore-points/product-clarity-20261124'
for name in sorted(SCOPE):
    patch += list(difflib.unified_diff((backup / name).read_text(encoding='utf-8').splitlines(True),
                  (ROOT / name).read_text(encoding='utf-8').splitlines(True), fromfile='before/' + name, tofile='after/' + name))
patch += list(difflib.unified_diff([], (ROOT / NEW).read_text(encoding='utf-8').splitlines(True), fromfile='/dev/null', tofile='after/' + NEW))
(PACKET / 'scoped.patch').write_text(''.join(patch), encoding='utf-8')
ok = (not unexpected and not missing and not links and head == prior['head'] and whitespace.returncode == 0
      and final['expected'] == 29 and final['unexpected'] == 0 and final['skipped'] == 1
      and all(check['exit_code'] == 0 for check in checks['checks']))
result = {'status': 'pass' if ok else 'fail', 'recorded_at': datetime.now(timezone(timedelta(hours=8))).isoformat(),
          'timezone': 'Asia/Manila', 'head': head, 'comparison': str(BASE.relative_to(ROOT)),
          'comparison_sha256': sha(BASE), 'checked_existing_files': len(files), 'changed': changed,
          'unexpected_changes': unexpected, 'missing': missing, 'missing_links': links,
          'whitespace_exit_code': whitespace.returncode, 'browser_stats': final,
          'files': files, 'new_source': {'path': NEW, 'sha256': sha(ROOT / NEW)},
          'scoped_patch_sha256': sha(PACKET / 'scoped.patch'),
          'claim_limit': 'Current-renderer fixtures and same-agent review; no real-client understanding established.'}
(PACKET / 'verification.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({k: result[k] for k in ['status', 'checked_existing_files', 'changed', 'unexpected_changes', 'missing_links', 'whitespace_exit_code', 'browser_stats']}, indent=2))
raise SystemExit(0 if ok else 1)
