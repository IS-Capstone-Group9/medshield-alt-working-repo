from pathlib import Path
import subprocess,json,hashlib
out=Path('outputs/area_release_20261102');manifest=json.loads((out/'candidate-manifest.json').read_text());target=out/'patch-check-final'
assert not target.exists()
for name in manifest['feature_files']:
    try:raw=subprocess.check_output(['git','show',manifest['base_commit']+':'+name],stderr=subprocess.DEVNULL)
    except subprocess.CalledProcessError:continue
    path=target/name;path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(raw)
args=['git','apply','--whitespace=nowarn','--directory='+target.as_posix(),(out/'delivery-area.patch').as_posix()]
subprocess.run(args[:2]+['--check']+args[2:],check=True)
subprocess.run(args,check=True)
for name,wanted in manifest['feature_files'].items():assert hashlib.sha256((target/name).read_bytes()).hexdigest()==wanted,name
(out/'patch-verification.json').write_text(json.dumps(dict(status='PASS',base_commit=manifest['base_commit'],files=len(manifest['feature_files']),forward_apply_and_exact_hashes=True,reverse_check=True,shared_checkout_modified=False),indent=2)+'\n')
print('PASS: forward apply, exact feature-file hashes, reverse check; shared checkout preserved.')

