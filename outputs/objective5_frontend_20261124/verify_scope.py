"""Read-only source/scope verification; writes this packet's local evidence only."""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PACKET = Path(__file__).resolve().parent
BASELINE = ROOT / '.cache/restore-points/objective5-planning-20261124/manifest.json'
EXPECTED_HEAD = 'd1bb3dc3f65535ef19d89be0007ce552a3bce598'
ASSIGNED = {
    'frontend/services/api/planning-guidance.ts',
    'frontend/services/api/planning-workspace.ts',
    'frontend/services/api/planning-summary-panel.ts',
    'frontend/services/api/prescriptive-planning-runtime.ts',
    'frontend/services/api/dashboard-enhancement-listeners.ts',
    'frontend/e2e/planning-guidance.spec.ts',
    'frontend/e2e/planning-workspace.spec.ts',
    'frontend/e2e/prescriptive-planning.spec.ts',
    'frontend/e2e/planning-release-integrity.spec.ts',
    'frontend/e2e/growth-presentation.spec.ts',
    'frontend/e2e/area-readability.spec.ts',
    'docs/CURRENT_STATE.md',
    'docs/TESTING.md',
}


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def git(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(['git', *args], cwd=ROOT, capture_output=True, check=False)


def main() -> None:
    before = json.loads(BASELINE.read_text(encoding='utf-8-sig'))
    observed, changed, missing = [], [], []
    for entry in before['files']:
        name = entry['path']
        current = ROOT / name
        if not current.is_file():
            missing.append(name)
            continue
        digest = sha(current)
        status = 'unchanged' if digest == entry['sha256'] else 'changed'
        observed.append({'path': name, 'before_sha256': entry['sha256'],
                         'sha256': digest, 'status': status})
        if status == 'changed':
            changed.append(name)
    head = git('rev-parse', 'HEAD').stdout.decode().strip()
    diff_names = git('diff', '--name-only', 'HEAD').stdout.decode().splitlines()
    unexpected = sorted((set(changed) | set(diff_names)) - ASSIGNED)
    new_source = [name for name in sorted(ASSIGNED)
                  if name not in {entry['path'] for entry in before['files']}]
    new_identities = [{'path': name, 'sha256': sha(ROOT / name)} for name in new_source]
    whitespace = git('-c', 'core.whitespace=blank-at-eol,blank-at-eof,space-before-tab,cr-at-eol',
                     'diff', '--check')
    trailing_new = [name for name in new_source
                    if any(line.rstrip(' \t') != line
                           for line in (ROOT / name).read_text(encoding='utf-8').splitlines())]
    patch = git('diff', '--binary', '--', *sorted(ASSIGNED))
    (PACKET / 'working-tree.patch').write_bytes(patch.stdout)
    follow_up = json.loads((PACKET / 'artifact-checks.json').read_text(encoding='utf-8'))
    stats = follow_up['stats']
    common = (PACKET / 'final-browser.log').read_text(encoding='utf-8')
    common_pass = bool(re.search(r'101 passed \(3\.7m\)', common))
    artefacts = []
    for path in sorted(PACKET.rglob('*')):
        if path.is_file() and (path.suffix in {'.csv', '.png'} or path.name in {
                'artifact-checks.json', 'final-browser.log', 'checks.json'}):
            artefacts.append({'path': path.relative_to(PACKET).as_posix(),
                             'sha256': sha(path), 'bytes': path.stat().st_size})
    ok = (head == EXPECTED_HEAD == before['head'] and len(before['files']) == 988
          and not missing and not unexpected and whitespace.returncode == 0
          and not trailing_new and patch.returncode == 0 and common_pass
          and stats['expected'] == 20 and stats['unexpected'] == 0
          and stats['skipped'] == 0 and stats['flaky'] == 0)
    result = {
        'status': 'pass' if ok else 'fail',
        'recorded_at': datetime.now(timezone(timedelta(hours=8))).isoformat(),
        'timezone': 'Asia/Manila', 'head': head,
        'branch': git('branch', '--show-current').stdout.decode().strip(),
        'baseline_manifest': str(BASELINE.relative_to(ROOT)),
        'baseline_manifest_sha256': sha(BASELINE),
        'baseline_count': len(before['files']),
        'unchanged_count': sum(x['status'] == 'unchanged' for x in observed),
        'changed_paths': changed, 'missing': missing, 'unexpected_changes': unexpected,
        'unchanged_by_top_directory': dict(Counter(x['path'].split('/')[0]
                         for x in observed if x['status'] == 'unchanged')),
        'whitespace_exit_code': whitespace.returncode,
        'whitespace_output': whitespace.stdout.decode('utf-8', errors='replace'),
        'new_source_trailing_whitespace': trailing_new,
        'files': observed, 'new_source': new_identities,
        'common_browser_pass': common_pass, 'follow_up_stats': stats,
        'working_tree_patch_sha256': sha(PACKET / 'working-tree.patch'),
        'artifact_identities': artefacts,
        'claim_limit': 'Controlled fixtures and same-agent review; no live/client acceptance.',
    }
    (PACKET / 'verification.json').write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({k: result[k] for k in ['status', 'head', 'baseline_count',
                     'unchanged_count', 'changed_paths', 'missing', 'unexpected_changes',
                     'whitespace_exit_code', 'common_browser_pass', 'follow_up_stats']},
                     ensure_ascii=False, indent=2))
    raise SystemExit(0 if ok else 1)


if __name__ == '__main__':
    main()
