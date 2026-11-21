from pathlib import Path
import subprocess,json,hashlib,zipfile,io
root=Path.cwd();out=root/'outputs/area_release_20261102';stage=out/'candidate';manifest=json.loads((out/'candidate-manifest.json').read_text())
archive=subprocess.check_output(['git','archive','--format=zip',manifest['base_commit'],'services'])
with zipfile.ZipFile(io.BytesIO(archive)) as z:z.extractall(stage)
for name in ['services/analytics_service/delivery_area_stl.py','services/tests/test_delivery_area_stl.py']:
    target=stage/name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes((root/name).read_bytes());manifest['feature_files'][name]=hashlib.sha256(target.read_bytes()).hexdigest()
name='backend/tests/role-matrix.test.ts';p=stage/name;s=p.read_text(encoding='utf-8-sig');needle="    '/api/sales/regional-source-review': 'REGIONAL_REVIEW_UNAVAILABLE',"
assert needle in s and 'delivery-area-review' not in s
s=s.replace(needle,needle+"\n    '/api/sales/delivery-area-review': 'DELIVERY_AREA_UNAVAILABLE',\n    '/api/sales/delivery-area-stl': 'DELIVERY_AREA_STL_UNAVAILABLE',",1);p.write_text(s,encoding='utf-8');manifest['feature_files'][name]=hashlib.sha256(p.read_bytes()).hexdigest()
(out/'candidate-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
print('Included offline fitter/test and the isolated endpoint-role matrix; 16 scoped feature files.')
