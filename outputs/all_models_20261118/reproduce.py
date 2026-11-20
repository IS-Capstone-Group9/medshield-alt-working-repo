"""Fresh historical reproduction, isolated output paths only; never refits a new specification.

The AST relocation changes only top-level OUT/HERE assignments. Original __file__,
cwd, inputs, protocol docstrings, estimator specifications and seeds are retained.
Each same-depth temporary directory keeps OUT.parents[1] and HERE.parent contracts.
Original result bytes are hashed before/after; fresh outputs are archived separately.
"""
import ast, concurrent.futures, hashlib, json, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
JOBS=[
 ('large_document_split_20261111','run.py','results.json'),
 ('accuracy_round2_20261111','run.py','results.json'),
 ('accuracy_round2_20261111','day15_retry.py','day15_retry.json'),
 ('category_disease_test_20261115','run.py','results.json'),
 ('surge_preparedness_20261117','run.py','results.json'),
 ('weather_prediction_tests_20261117','run.py','results.json'),
 ('new_prediction_targets_20261117','run.py','results.json'),
 ('readiness_sizing_20261115','run.py','results.json'),
 ('large_order_profile_20261115','run.py','results.json'),
 ('demand_profile_20261115','run.py','results.json'),
 ('diagnostic_breakdowns_20261115','run.py','results.json'),
 ('unusual_months_20261115','run.py','results.json'),
 ('product_survival_20261115','run.py','results.json'),
 ('family_rerun_20261111','run.py','results.json'),
 ('benefit_sensitivity_20261117','run.py','results.json'),
 ('model_accuracy_run_20261106','run.py','results.json'),
 ('model_accuracy_run_20261106','run_intervals.py','intervals.json'),
 ('forecast_second_chance_20261118','run.py','results.json'),
 ('sarima_comparison_20261118','run.py','payload.json'),
]

def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def execute_one(folder,script,result):
    original=ROOT/'outputs'/folder; key=folder+'__'+script.removesuffix('.py')
    dest=HERE/'reruns'/key;assert dest.resolve().is_relative_to(HERE.resolve())
    assert not dest.exists(),'Fresh reproduction already exists; retain it'
    temp=Path(tempfile.mkdtemp(prefix='.all_model_replay_',dir=ROOT/'outputs'))
    for p in original.iterdir():
        if p.is_file() and p.suffix in ['.json','.csv','.md','.py','.sha256']:shutil.copy2(p,temp/p.name)
    # Remove only the new copy of the output to satisfy immutable-run guards.
    (temp/result).unlink(missing_ok=True)
    before=digest(original/result);started=time.time()
    env={**os.environ,'PYTHONPATH':str(ROOT),'OMP_NUM_THREADS':'1','OPENBLAS_NUM_THREADS':'1','MKL_NUM_THREADS':'1'}
    with (temp/'execution.log').open('w',encoding='utf8') as log:
        p=subprocess.run([sys.executable,'-X','utf8',str(HERE/'reproduce.py'),'--one',str(original/script),str(temp)],cwd=ROOT,env=env,stdout=log,stderr=subprocess.STDOUT)
    assert digest(original/result)==before,'Original historical output changed'
    shutil.move(str(temp),str(dest))
    row={'job':key,'script':str((original/script).relative_to(ROOT)).replace('\\','/'),'script_sha256':digest(original/script),
      'result':result,'exit_code':p.returncode,'elapsed_seconds':round(time.time()-started,2),'original_result_sha256':before,
      'original_preserved':True,'fresh_result_sha256':digest(dest/result) if (dest/result).exists() else None,
      'fresh_output':dest.relative_to(ROOT).as_posix(),'path_relocation_only':True}
    print(json.dumps(row),flush=True);return row

def child(script,target):
    src=Path(script);tree=ast.parse(src.read_text(encoding='utf8'))
    class Relocate(ast.NodeTransformer):
        def visit_Assign(self,node):
            if any(isinstance(t,ast.Name) and t.id in ('OUT','HERE') for t in node.targets):
                node.value=ast.Call(func=ast.Name(id='Path',ctx=ast.Load()),args=[ast.Constant(target)],keywords=[])
            return node
    tree=Relocate().visit(tree);ast.fix_missing_locations(tree)
    sys.argv=[str(src)]
    exec(compile(tree,str(src),'exec'),{'__name__':'__main__','__file__':str(src)})

if __name__=='__main__':
    if len(sys.argv)>1:child(sys.argv[2],sys.argv[3])
    else:
        assert not (HERE/'rerun-receipts.json').exists(),'Retain completed batch'
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            rows=list(pool.map(lambda args:execute_one(*args),JOBS))
        (HERE/'rerun-receipts.json').write_text(json.dumps({'jobs':rows,'scope':'Fresh execution of original historical specifications, no new holdout or tuning.'},indent=2)+'\n',encoding='utf8')
        sys.exit(1 if any(r['exit_code'] for r in rows) else 0)
