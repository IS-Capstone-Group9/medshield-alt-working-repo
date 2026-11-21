"""Exercise the sealed runner's real no-second-fit boundary."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
files = ['results.json', 'selection.json', 'predictions.csv', 'attempt.txt', 'registration.json']
before = {name: hashlib.sha256((HERE / name).read_bytes()).hexdigest() for name in files}
result = subprocess.run([sys.executable, '-B', '-X', 'utf8', str(HERE / 'run.py'), 'run'], capture_output=True, text=True)
after = {name: hashlib.sha256((HERE / name).read_bytes()).hexdigest() for name in files}
assert result.returncode != 0 and 'FileExistsError' in result.stderr
assert before == after
(HERE / 'guard-check.json').write_text(json.dumps(dict(status='passed', second_run_refused=True, existing_results_unchanged=True, returncode=result.returncode, expected_exception='FileExistsError', file_hashes=after), indent=2) + '\n')
print('PASS: actual repeated execution refused; registered result bytes unchanged')
