"""Retained evidence/fixture consistency check; no application imports or network."""
from pathlib import Path
import gzip,hashlib,io,json,re,tarfile
P=Path(__file__).resolve().parent
ROOT=P.parents[1]
load=lambda p:json.loads(p.read_bytes())
checks=load(P/'checks.json')
for name,digest in checks['checked_file_sha256'].items():assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
manifest=load(ROOT/'tests/fixtures/retained/manifest.json');archive=(ROOT/'tests/fixtures/retained/fixtures.tar.gz').read_bytes()
assert hashlib.sha256(archive).hexdigest()==manifest['archive_sha256']
assert len(manifest['files'])==58 and manifest['uncompressed_bytes']==59433773
expected={r['path']:r for r in manifest['files']};seen=set()
with tarfile.open(fileobj=io.BytesIO(gzip.decompress(archive)),mode='r:') as bundle:
 for member in bundle:
  assert member.isfile() and member.name in expected and member.name not in seen
  seen.add(member.name);raw=bundle.extractfile(member).read();entry=expected[member.name]
  assert len(raw)==entry['bytes'] and hashlib.sha256(raw).hexdigest()==entry['sha256']
assert seen==set(expected)
backend=(P/'backend-clean.txt').read_text(encoding='utf-8-sig');assert '# tests 453' in backend and '# pass 453' in backend and '# fail 0' in backend and '# skipped 0' in backend
for name,count in [('python-clean.txt',458),('databricks-clean-final.txt',171),('stl-clean.txt',3),('restore-boundary-tests.txt',10)]:
 text=(P/name).read_text(encoding='utf-8-sig');assert re.search(r'Ran '+str(count)+r' tests? in ',text),name
 assert re.search(r'(?m)^OK\s*$',text),name
 assert 'FAILED (' not in text and not re.search(r'(?m)^.* \.\.\. skipped ',text),name
assert checks['fixtures']['files']==58 and checks['fixtures']['restored']==0
assert checks['clean_workspace']['outputs_present_before_restore'] is False
assert load(P/'cleanup.json')['status']=='PASS_ISOLATED_WORKSPACE_CLEANUP'
assert checks['hosted_ci_run'] is False
print(json.dumps({'status':'PASS_FIXTURE_PACKAGE_AND_RECEIPT_VERIFICATION','fixture_files':58,'archive_bytes':len(archive),'backend_tests':453,'python_service_tests':458,'databricks_tests':171,'descriptive_stl_tests':3,'hosted_ci_run':False}))
