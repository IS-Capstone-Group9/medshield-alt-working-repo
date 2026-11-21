from pathlib import Path
import shutil,json
out=Path('outputs/area_release_20261102');frontend=out/'candidate/frontend';runtime=frontend/'.next/standalone'
for source,target in [(frontend/'public',runtime/'public'),(frontend/'.next/static',runtime/'.next/static')]:
    if source.exists():shutil.copytree(source,target,dirs_exist_ok=True)
for p in runtime.rglob('*'):
    assert p.resolve().is_relative_to(runtime.resolve()),str(p)
    assert p.name not in ['.env','.env.local','.env.production','.env.production.local'],str(p)
print('Standalone static/public assets assembled; no external links or populated env files.')
