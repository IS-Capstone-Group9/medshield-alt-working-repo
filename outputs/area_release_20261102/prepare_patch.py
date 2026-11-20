from pathlib import Path
import subprocess,json,difflib
out=Path('outputs/area_release_20261102');manifest=json.loads((out/'candidate-manifest.json').read_text(encoding='utf-8'));stage=out/'candidate';patch=[]
for name in manifest['feature_files']:
    try:before=subprocess.check_output(['git','show',manifest['base_commit']+':'+name],stderr=subprocess.DEVNULL).decode('utf-8')
    except subprocess.CalledProcessError:before=''
    after=(stage/name).read_bytes().decode('utf-8')
    patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+name if before else '/dev/null',tofile='b/'+name))
(out/'delivery-area.patch').write_bytes(''.join(patch).encode('utf-8'))
print('Regenerated patch preserving BOM and exact staged line endings.')
