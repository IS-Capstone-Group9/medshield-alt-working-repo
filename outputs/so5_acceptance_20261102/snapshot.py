from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import hashlib,json,subprocess,sys
root=Path.cwd();out=root/'outputs/so5_acceptance_20261102';files=[]
for folder in ['frontend/app','frontend/components','frontend/hooks','frontend/lib','frontend/services','frontend/e2e','backend/src','backend/tests']:
 for path in (root/folder).rglob('*'):
  if path.is_file() and path.suffix in ['.ts','.tsx','.js','.cjs','.mjs','.css','.json']:files.append(path)
for name in ['frontend/package.json','frontend/package-lock.json','frontend/next.config.mjs','frontend/tsconfig.json','frontend/playwright.config.ts','backend/package.json','backend/package-lock.json','backend/tsconfig.json']:files.append(root/name)
manifest=dict(checked_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),base_commit=subprocess.check_output(['git','rev-parse','HEAD']).decode().strip(),files={p.relative_to(root).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(set(files))},secrets_included=False)
if sys.argv[1]=='before':(out/'source-before.json').write_text(json.dumps(manifest,indent=2)+'\n');print('Captured',len(manifest['files']),'source/test/config hashes')
else:
 before=json.loads((out/'source-before.json').read_text());changed=sorted(n for n in set(before['files'])|set(manifest['files']) if before['files'].get(n)!=manifest['files'].get(n));manifest['changed_since_before']=changed;(out/'source-after.json').write_text(json.dumps(manifest,indent=2)+'\n');print(json.dumps(dict(source_files=len(manifest['files']),changed=changed)));assert changed==['frontend/e2e/step3-accessibility-live.spec.ts'],'Unexpected drift beyond documented settled-audit test correction'
