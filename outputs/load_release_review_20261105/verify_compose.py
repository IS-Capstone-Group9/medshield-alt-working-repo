import subprocess,json,os
from pathlib import Path
p=Path('outputs/load_release_review_20261105')
records=[]
def resolved(name,envfile,overrides):
 env=os.environ.copy();env.update(overrides)
 run=subprocess.run(['docker','compose','--env-file',envfile,'config','--format','json'],env=env,capture_output=True,text=True)
 assert run.returncode==0,name+' compose resolution failed (values not logged)'
 services=json.loads(run.stdout)['services'];cfg=services['backend']['environment'];public=services['frontend']['build']['args']
 for key,value in overrides.items():assert str(cfg[key])==value,key+' was not forwarded'
 records.append({'profile':name,'resolved':True,'adapter':cfg.get('DATABRICKS_DESCRIPTIVE_ADAPTER'),'query_concurrency':int(cfg['DATABRICKS_QUERY_CONCURRENCY']),'cors_forwarding_verified':'CORS_ALLOWED_ORIGINS' in cfg,'supabase_auth_enabled':str(cfg.get('USE_SUPABASE','')).lower()=='true','frontend_public_supabase_url_present':bool(public.get('NEXT_PUBLIC_SUPABASE_URL')),'frontend_public_supabase_key_present':bool(public.get('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'))})
 return cfg
resolved('example override contract','.env.example',{'DATABRICKS_DESCRIPTIVE_ADAPTER':'original_itemized_v1','DATABRICKS_QUERY_CONCURRENCY':'5','CORS_ALLOWED_ORIGINS':'https://approved.example.invalid',**{k:('fixture-release-id' if k.endswith('_ID') else 'a'*64) for k in ['DATABRICKS_FINANCIAL_RELEASE_ID','DATABRICKS_FINANCIAL_MANIFEST_SHA256','DATABRICKS_EXTENSION_RESEARCH_SHA256','DATABRICKS_SO1_SHA256','DATABRICKS_TRUTH_RELEASE_ID','DATABRICKS_TRUTH_MANIFEST_SHA256','DATABRICKS_TRUTH_STL_SHA256']}})
cfg=resolved('configured local gateway','backend/.env',{})
assert cfg['DATABRICKS_DESCRIPTIVE_ADAPTER']=='original_itemized_v1' and int(cfg['DATABRICKS_QUERY_CONCURRENCY'])==6
engine=subprocess.run(['docker','info','--format','{{.ServerVersion}}'],capture_output=True,text=True)
images=[]
for tag in ['medshield-backend:qa-20261105-http','medshield-frontend:qa-20261105-profile']:
 inspected=subprocess.run(['docker','image','inspect','--format','{{.Id}}',tag],capture_output=True,text=True)
 images.append({'tag':tag,'present':inspected.returncode==0,'image_id':inspected.stdout.strip() if inspected.returncode==0 else None})
report={'status':'PASS_COMPOSE_PROFILE_FORWARDING','profiles':records,'secret_values_retained':False,'optional_selector_forwarding_checks':7,'docker_image_build':'PASS_LOCAL_IMAGES' if engine.returncode==0 and all(i['present'] for i in images) else 'UNVERIFIED','engine_version':engine.stdout.strip() if engine.returncode==0 else None,'image_ids':images,'engine_recovery':'Docker Desktop started through installed CLI; engine now available','production_auth_readiness':'Local production-mode container reports Supabase JWT and rejects anonymous access; hosted auth not verified','approved_hosted_target':'NOT_IDENTIFIED_IN_REPOSITORY_CONTRACT','default_root_profile':'Bare compose failed missing required fact pin; explicit example and gateway env files both validate.','actual_deployment':False}
(p/'compose-verification.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
