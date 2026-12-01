"""Re-execute the register's reproducible historical recipes in temporary peers."""
import concurrent.futures
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ORIGINAL = HERE.parent / 'all_models_20261118/reproduce.py'
spec = importlib.util.spec_from_file_location('registered_replay', ORIGINAL)
registered = importlib.util.module_from_spec(spec)
spec.loader.exec_module(registered)


def replay(job):
    folder, script, result = job
    source = HERE.parent / folder
    ident = f'{folder}__{Path(script).stem}'
    before = registered.digest(source / result)
    before_script = registered.digest(source / script)
    archive = HERE / 'replays' / ident
    archive.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='.pharma_replay_', dir=HERE.parent) as temp:
        peer = Path(temp)
        for f in source.iterdir():
            if f.is_file() and f.suffix in {'.json', '.py', '.md', '.csv', '.sha256'} and f.name != result:
                shutil.copy2(f, peer / f.name)
        if script == 'sensitivity_v0_1.py':
            # This runner evaluates the sibling's source as text, beyond the outer relocation.
            sibling = peer / 'run.py'
            code = sibling.read_text(encoding='utf-8')
            anchor = "OUT = ROOT / 'outputs/category_disease_test_20261115'"
            assert code.count(anchor) == 1
            sibling.write_text(code.replace(anchor, f'OUT = Path({temp!r})'), encoding='utf-8')
        env = dict(os.environ, PYTHONPATH=str(ROOT), OMP_NUM_THREADS='1', OPENBLAS_NUM_THREADS='1', MKL_NUM_THREADS='1')
        interpreter = ROOT / '.venv-predictive/Scripts/python.exe' if folder in {
            'preprocessing_round_20261121', 'accuracy_round3_20261121', 'sales_only_improvement_20261118_2f24b69e',
            'forecast_untested_models_20261120', 'so4_hybrid_xgb_20261121'
        } else Path(sys.executable)
        if interpreter != Path(sys.executable):
            env['PYTHONPATH'] += os.pathsep + str(Path(sys.executable).parent / 'Lib/site-packages')
        with (archive / 'run.log').open('w', encoding='utf-8') as log:
            process = subprocess.run([str(interpreter), '-B', '-X', 'utf8', str(ORIGINAL), '--one', str(source / script), temp], cwd=ROOT, env=env, stdout=log, stderr=subprocess.STDOUT)
        if (peer / result).is_file():
            shutil.copy2(peer / result, archive / result)
    assert before == registered.digest(source / result) and before_script == registered.digest(source / script)
    fresh = registered.digest(archive / result) if process.returncode == 0 and (archive / result).is_file() else None
    row = dict(job=ident, exit_code=process.returncode, source_sha256=before_script, prior_sha256=before,
               fresh_sha256=fresh, exact=fresh == before, result=f'replays/{ident}/{result}' if fresh else None)
    print(json.dumps(row), flush=True)
    return row


if __name__ == '__main__':
    extras = [('category_disease_test_20261115', 'sensitivity_v0_1.py', 'results_sensitivity_v0_1.json'),
              ('forecast_alternatives_20261119', 'run.py', 'results.json'),
              ('preprocessing_round_20261121', 'run.py', 'results.json'),
              ('transformation_round2_20261121', 'run.py', 'results.json'),
              ('accuracy_round3_20261121', 'run.py', 'results.json')]
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        receipts = list(pool.map(replay, registered.JOBS + extras))
    (HERE / 'replay-receipts.json').write_text(json.dumps(receipts, indent=2) + '\n', encoding='utf-8')
