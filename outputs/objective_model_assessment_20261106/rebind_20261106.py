"""Write a NEW dated re-binding receipt for the 30 Oct original assessment. Never edits assessment.json or the 30 Oct verification.json."""
import argparse, hashlib, json, subprocess
from datetime import datetime, timezone, timedelta
from fractions import Fraction
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
ap = argparse.ArgumentParser(); ap.add_argument('--tests-passed', type=int, required=True); ap.add_argument('--tests-failed', type=int, required=True); ap.add_argument('--out', required=True)
args = ap.parse_args()
a = json.loads((ROOT/'outputs/objective_progress_20261030/assessment.json').read_text(encoding='utf-8'))
sha = lambda p: hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
files = {n: {'bound_sha256': d, 'current_sha256': sha(n), 'unchanged': sha(n) == d} for n, d in a['source_sha256'].items()}
drift = sorted(n for n, v in files.items() if not v['unchanged'])
scores = {c['id']: Fraction(str(c['score'])) for c in a['clauses']}
head = subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=ROOT).stdout.strip()
dirty = subprocess.run(['git', 'status', '--short', '--'] + drift, capture_output=True, text=True, cwd=ROOT).stdout.strip()
receipt = {
 'recorded_at': datetime.now(timezone(timedelta(hours=8))).isoformat(), 'timezone': 'Asia/Manila', 'git_head': head, 'drifted_files_with_uncommitted_changes': dirty or 'none',
 'inherits': 'outputs/objective_progress_20261030/assessment.json (unchanged; clause scores and rubric not re-decided)',
 'bound_files_checked': len(files), 'drifted_files': drift, 'drift_detail': {n: files[n] for n in drift},
 'drift_classification': {
  'backend/src/weightedPlanning.ts': 'additive: optional shared purchase-capacity argument to allocateWeighted; default Infinity preserves prior behavior (diff vs commit 84e49f7)',
  'frontend/services/api/prescriptive-planning-runtime.ts': 'additive: shared-capacity inputs, accessibility roles/labels, unavailable-territory handling (diff vs commit 84e49f7)',
  'databricks_updated_2/README.md': 'documentation only; the bound version was never committed'},
 'targeted_tests': {'command': 'cd backend && npx tsx --test tests/inventoryPolicyScenario.test.ts tests/inventoryFeasibility.test.ts tests/weightedPlanning.test.ts', 'passed': args.tests_passed, 'failed': args.tests_failed, 'covers': 'backend method only; the frontend runtime change is not covered by these tests'},
 'score_decision': 'unchanged: 12.5/33 = 37.9%; no clause raised. The capacity constraint and UI changes are new features after 30 Oct and are not mapped to any original clause by inference.',
 'recomputed_total': float(sum(scores.values())), 'unchanged_bound_files': len(files) - len(drift)}
out = Path(args.out); assert not out.exists(); out.write_text(json.dumps(receipt, indent=1) + '\n', encoding='utf-8')
print(json.dumps({k: receipt[k] for k in ('bound_files_checked', 'drifted_files', 'unchanged_bound_files', 'recomputed_total')}))
