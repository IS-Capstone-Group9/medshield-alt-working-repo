from pathlib import Path
import importlib.util,json,hashlib,collections
p=Path('databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py');spec=importlib.util.spec_from_file_location('original_review_local',p);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
folder=Path('databricks_updated_2/medshield_project_csv')
try:
 bundle=m.original_bundle(folder);print(json.dumps({'dataset_id':bundle['dataset_id'],'files':len(bundle['files']),'physical_lines':len(bundle['raw']),'source_statuses':dict(collections.Counter(f['source_data_status'] for f in bundle['files']))}));rows=m.assess_bundle(bundle['raw']);print(json.dumps({'assessed_rows':len(rows),'dispositions':dict(collections.Counter(r['disposition'] for r in rows)),'field_names':sorted(rows[0])}))
except Exception as e:print(type(e).__name__+': '+str(e))
