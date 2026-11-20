from pathlib import Path
import zipfile,json,hashlib,subprocess,platform,re
from datetime import datetime
from zoneinfo import ZoneInfo
root=Path.cwd();out=root/'outputs/area_release_20261102';manifest=json.loads((out/'candidate-manifest.json').read_text(encoding='utf-8'))
for name,wanted in manifest['feature_files'].items():assert hashlib.sha256((out/'candidate'/name).read_bytes()).hexdigest()==wanted,name
for app in ['frontend','backend']:
    for name in ['package.json','package-lock.json']:
        relative=app+'/'+name;original=subprocess.check_output(['git','show',manifest['base_commit']+':'+relative]);assert (out/'candidate'/relative).read_bytes()==original,relative
build=(out/'frontend-build-final.log').read_text(encoding='utf-8-sig');assert 'Compiled successfully' in build and 'outputFileTracingRoot' not in build
assert '# pass 30' in (out/'backend-tests-final.tap').read_text(encoding='utf-8-sig')
assert 'OK' in (out/'python-tests.log').read_text(encoding='utf-8-sig')
smoke=json.loads((out/'standalone-smoke.json').read_text());assert smoke['status']=='PASS' and len(smoke['static_assets'])==11
review=['delivery-area.patch','candidate-manifest.json','patch-verification.json','README.md']
with zipfile.ZipFile(out/'delivery-area-review.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name in review:z.write(out/name,name)
with zipfile.ZipFile(out/'private-area-test-fixtures.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name in manifest['fixture_files']:z.write(out/'candidate'/name,name)
runtime=out/'candidate/frontend/.next/standalone'
with zipfile.ZipFile(out/'medshield-area-frontend-win32-x64.zip','w',zipfile.ZIP_DEFLATED) as z:
    for path in runtime.rglob('*'):
        assert path.resolve().is_relative_to(runtime.resolve())
        if path.is_file():assert path.name not in ['.env','.env.local','.env.production','.env.production.local'];z.write(path,path.relative_to(runtime))
artifacts={name:dict(bytes=(out/name).stat().st_size,sha256=hashlib.sha256((out/name).read_bytes()).hexdigest()) for name in ['delivery-area.patch','delivery-area-review.zip','medshield-area-frontend-win32-x64.zip','private-area-test-fixtures.zip']}
for target in re.findall(r'\]\(([^)]+)\)',(out/'README.md').read_text(encoding='utf-8-sig')):
    if '://' not in target and target!='verification.json':assert (out/target).exists(),target
result=dict(checked_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),base_commit=manifest['base_commit'],feature_files=len(manifest['feature_files']),platform='win32-x64',node='22.14.0',npm='10.9.2',frontend_build='PASS',backend_build='PASS',gateway_auth_checks=30,offline_tests=4,standalone_login_status=200,standalone_static_assets=11,artifacts=artifacts,credentials_copied=False,patch_forward_reverse_and_hashes='PASS',shared_dev_cache_used=False,production_deployed=False,target_authenticated_analytics='NOT_VERIFIED',target_choice='PENDING_USER',human_acceptance=False)
(out/'verification.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8');print(json.dumps({k:v for k,v in result.items() if k!='artifacts'}))

