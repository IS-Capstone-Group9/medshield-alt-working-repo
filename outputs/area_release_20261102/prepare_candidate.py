from pathlib import Path
import subprocess,hashlib,json,zipfile,io,difflib
root=Path.cwd();out=root/'outputs/area_release_20261102';stage=out/'candidate'
assert not stage.exists(),'Use a fresh candidate destination'
base=subprocess.check_output(['git','rev-parse','HEAD']).decode().strip()
archive=subprocess.check_output(['git','archive','--format=zip',base,'frontend','backend'])
with zipfile.ZipFile(io.BytesIO(archive)) as z:
    assert all(not Path(n).is_absolute() and '..' not in Path(n).parts for n in z.namelist());z.extractall(stage)
added=['backend/src/deliveryAreaReview.ts','backend/src/deliveryAreaStl.ts','backend/scripts/stage-delivery-area-stl.ts','backend/tests/deliveryAreaReview.test.ts','backend/tests/deliveryAreaOverview.test.ts','frontend/services/api/delivery-area-model.ts','frontend/services/api/delivery-area-panel.ts','frontend/e2e/delivery-area-live.spec.ts','frontend/e2e/delivery-area-integration.spec.ts','frontend/e2e/all-delivery-areas-live.spec.ts']
for name in added:
    target=stage/name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes((root/name).read_bytes())
# This previously clean source file has only the feature's validated area-row addition.
name='backend/src/regionalSalesReview.ts';old=(stage/name).read_text(encoding='utf-8-sig');current=(root/name).read_text(encoding='utf-8-sig')
assert current.replace('    area_months:[...rawAreas].flatMap(([area,rs])=>rs.map(row=>({area,...row}))),\n','')==old
(stage/name).write_text(current,encoding='utf-8')
name='backend/src/server.ts';old=(stage/name).read_text(encoding='utf-8-sig');current=(root/name).read_text(encoding='utf-8-sig')
old=old.replace("import { readRegionalReview } from './regionalSalesReview'","import { readRegionalReview } from './regionalSalesReview'\nimport { readDeliveryAreaReview } from './deliveryAreaReview'\nimport { readAreaStl } from './deliveryAreaStl'",1)
i=current.index("app.get('/api/sales/delivery-area-stl'");j=current.index("app.get('/api/sales/regional-source-review'",i)
old=old.replace("app.get('/api/sales/regional-source-review'",current[i:j]+"app.get('/api/sales/regional-source-review'",1)
assert 'salesIngestionRouter' not in old
(stage/name).write_text(old,encoding='utf-8')
name='frontend/hooks/use-dashboard-runtime.ts';old=(stage/name).read_text(encoding='utf-8-sig');current=(root/name).read_text(encoding='utf-8-sig')
old=old.replace("import { installRegionalSalesPanel } from '@/services/api/regional-sales-panel'","import { installRegionalSalesPanel } from '@/services/api/regional-sales-panel'\nimport { installDeliveryAreaPanel } from '@/services/api/delivery-area-panel'",1)
i=current.index('        const disposeRegions = installRegionalSalesPanel(root)');j=current.index('        disposeDecisionBoard =',i)
assert '        disposeRegionalSales = installRegionalSalesPanel(root)' in old
old=old.replace('        disposeRegionalSales = installRegionalSalesPanel(root)\n',current[i:j],1)
assert 'installSalesIntake' not in old and 'installAnalyticsOutputHub' not in old
(stage/name).write_text(old,encoding='utf-8')
# Named aggregate fixtures used only by tests; exclude them from the reviewable code patch.
fixtures=['outputs/delivery_area_20261102/live-source.json','outputs/delivery_area_20261102/stl-analysis.json','outputs/so1_regional_connection_20261027/source.json','outputs/so1_regional_connection_20261027/mapping.json']
for name in fixtures:
    target=stage/name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes((root/name).read_bytes())
changed=added+['backend/src/regionalSalesReview.ts','backend/src/server.ts','frontend/hooks/use-dashboard-runtime.ts']
patch=[]
for name in changed:
    try:before=subprocess.check_output(['git','show',base+':'+name],stderr=subprocess.DEVNULL).decode('utf-8-sig')
    except subprocess.CalledProcessError:before=''
    after=(stage/name).read_text(encoding='utf-8-sig');patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+name if before else '/dev/null',tofile='b/'+name))
(out/'delivery-area.patch').write_text(''.join(patch),encoding='utf-8')
receipt=dict(base_commit=base,candidate=str(stage),feature_files={name:hashlib.sha256((stage/name).read_bytes()).hexdigest() for name in changed},fixture_files=fixtures,credentials_copied=False,unrelated_ingestion_and_overview_changes_excluded=True,source_tables_changed=False,production_deployed=False)
(out/'candidate-manifest.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
print(json.dumps(dict(base_commit=base,feature_files=len(changed),fixture_files=len(fixtures),credentials_copied=False)))
