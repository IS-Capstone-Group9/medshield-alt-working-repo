"""Bind the final scoped dirty tree and receipts; historical integrations stay untouched."""
import hashlib
import json
import re
import subprocess
from datetime import datetime, timezone, timedelta
from pathlib import Path

p = Path(__file__).resolve().parent
root = p.parent.parent
now = lambda: datetime.now(timezone(timedelta(hours=8))).isoformat()
digest = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()
original = p / 'native/cap6-review.json'
final = p / 'native/final-cap6-review.json'
assert json.loads(original.read_text(encoding='utf-8-sig')) == json.loads(final.read_text(encoding='utf-8-sig'))
(p / 'native/final-confirmation.json').write_text(json.dumps(dict(status='PASS_FINAL_REVISION_NATIVE_CAPACITY_READBACK', checked_at=now(), same_record_as_initial=True, downloaded_record_sha256=digest(final), code_sha256=digest(root / 'frontend/services/api/operating-input-review.ts')), indent=2), encoding='utf-8')

owned = ['frontend/services/api/operating-input-review.ts', 'frontend/e2e/dated-capacity-contracts.cjs',
         'docs/API.md', 'docs/CURRENT_STATE.md', 'docs/TESTING.md', 'docs/SALES_EXTERNAL_IMPLEMENTATION_STATUS.md',
         'docs/OBJECTIVE_EVIDENCE_REGISTER.md', 'docs/ASSUMPTIONS_REGISTER.md', 'docs/CLIENT_ACCEPTANCE_WALKTHROUGH.md']
code = ['backend/src/datedPlanReview.ts', 'backend/src/datedPlanSelection.ts', 'backend/src/planningInputs.ts']
ordinary = json.loads((p / 'ordinary-regression/results.json').read_text())
code += list(ordinary['code_sha256'])
links = []
for name in owned[2:] + [str(f.relative_to(root)) for f in p.glob('*.md')]:
    file = root / name
    for ref in re.findall(r'\]\(([^)]+)\)', file.read_text(encoding='utf-8')):
        if ref.startswith(('https:', 'http:', '#', 'file:')):
            continue
        if 'wp9_dated_capacity_ui_20261030' in ref or file.parent == p:
            target = file.parent / ref.split('#')[0]
            assert target.exists(), (name, ref)
            links.append(dict(file=name, target=ref))
diff = subprocess.run(['git', '-c', 'core.whitespace=blank-at-eol,blank-at-eof,space-before-tab,cr-at-eol', 'diff', '--check', '--', *owned], cwd=root, capture_output=True)
assert diff.returncode == 0, diff.stderr + diff.stdout
(p / 'diff-check.txt').write_bytes(diff.stdout + diff.stderr)
(p / 'checked-changes.patch').write_bytes(subprocess.check_output(['git', 'diff', '--binary', '--', *owned], cwd=root))
paths = {root / f for f in owned + code}
paths |= {f for f in p.rglob('*') if f.is_file() and f.name not in {'manifest.json', 'seal-verification.json'} and '__pycache__' not in f.parts}
manifest = dict(checked_at=now(), head=subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=root, text=True).strip(),
                scope='Dirty-tree dated UI, scoped regression, native downloads and documentation; unrelated chapters/test excluded',
                links_checked=links, files={str(f.relative_to(root)).replace('\\','/'):dict(sha256=digest(f), bytes=f.stat().st_size) for f in sorted(paths)})
(p / 'manifest.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
assert all(digest(root / name) == value['sha256'] for name, value in manifest['files'].items())
result = dict(status='PASS_SCOPED_EVIDENCE_SEAL', checked_at=now(), bound_files=len(paths), scoped_links_checked=len(links), whitespace_check='pass; CRLF-aware; preserved existing Windows line endings', full_project_complete=False)
(p / 'seal-verification.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
print(json.dumps(result))
