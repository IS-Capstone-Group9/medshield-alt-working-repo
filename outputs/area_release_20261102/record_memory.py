from pathlib import Path
import json,re,stat
repo=Path.cwd();cfg=json.loads((repo/'.codex/obsidian-memory.local.json').read_text(encoding='utf-8-sig'));assert cfg['schemaVersion']==1
vault=Path(cfg['vaultPath']);relative=Path(cfg['memoryFolder']);assert vault.is_absolute() and vault.is_dir() and not relative.is_absolute() and relative.parts and not any(p in ('.','..') for p in relative.parts)
base=vault/relative;assert base.resolve().is_relative_to(vault.resolve())
name='2026-11-02-f2a126e3dfc27ace99c53042a8457adbe617be1a0ed0d5c5c91e19f80f0df7f1.md';note=base/'turns'/name
for path in [note]+[base/p for p in ['PROGRESS.md','TASKS.md','workstreams/Graphs.md','workstreams/Pipeline.md','workstreams/Documentation.md']]:
    assert path.is_file()
    for current in [base,path,*[p for p in path.parents if p.is_relative_to(base)]]:assert not current.stat().st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT
packet='file:///C:/Users/Adrian/projects/medshield-dss-migration-20261030/outputs/area_release_20261102/README.md'
s=note.read_text(encoding='utf-8-sig')
updates={
'Pending agent summary; raw prompt text is not captured.':'Continue after all-nine-area acceptance. Accountable DevOps role selected for isolated feature-only release preparation. Workstreams: [Graphs](../workstreams/Graphs.md), [Pipeline](../workstreams/Pipeline.md), [Documentation](../workstreams/Documentation.md). No paper change.',
'Pending. Do not infer completion from a stopped or interrupted event.':'Prepared16-file baseline source patch/review bundle and standalone Windows frontend runtime. Unrelated dirty changes excluded; forward/exact-hash/reverse patch checks pass. No shared application-source edit, branch/index operation, hosted publication or production deployment.',
'Pending. Include affected source paths, actual checks/results, and limitations.':f'[Release packet]({packet}) retains exact source/artifact hashes and receipts. Isolated frontend/gateway builds pass;30 candidate gateway/auth checks and4 offline tests pass; temporary standalone login and11 assets return200, then own temporary server stopped. ZIP CRC/hash checks pass. Restricted junction/build EPERM, initial BOM/line-ending patch failure and external dependency-tracing warning were recovered and documented. Final frontend uses independently installed locked dependencies, separate cache and no external runtime links/populated env files. Candidate private aggregate fixtures are separate from public/runtime artifacts. Deployment guide pointer updated; prior shared application/dev services preserved. DevOps/GitHub/security/stack/testing skills applied or reused. Target-specific authenticated analytics, hosted CI fixture provisioning and human acceptance remain unverified.',
'Pending agent handoff.':'Target-choice question is pending user/release owner; no preselected option is assumed. Release operator provisions selected environment, controlled CI fixtures and authenticated source/role/export acceptance before rollout. Source owner retains coverage/mapping evidence queue; writer/adviser retains formal manuscript decisions.'}
for old,new in updates.items():
    if old in s:s=s.replace(old,new,1)
    elif new not in s:s+='\n\n'+new+'\n'
note.write_text(s,encoding='utf-8');s=note.read_text(encoding='utf-8');s=s.replace('status: pending','status: recorded',1);note.write_text(s,encoding='utf-8')
paragraphs={
'PROGRESS.md':f'Feature-only16-file area release candidate now has isolated frontend/gateway build,30 auth/gateway checks,4 offline tests and standalone login/11-asset smoke; source patch and package hashes verified. [Evidence]({packet}) · [Turn](turns/{name}). Target choice, hosted CI provisioning and target authenticated acceptance/deployment remain pending; no shared app/source/model approval change.',
'TASKS.md':f'Local build/package gap is closed for the isolated16-file area candidate. User/release owner selects target; release operator provisions controlled test fixtures, verifies target auth/Gold/export/configuration and records rollout/rollback receipts. Source-owner gap/mapping and formal manuscript gates remain. [Evidence]({packet}) · [Turn](turns/{name}).',
'workstreams/Graphs.md':f'Isolated area-only frontend production build and standalone Windows login/static assets pass. Earlier all-nine composite live acceptance remains distinct from this narrower build snapshot. No shared UI edit or service replacement in this turn. [Evidence]({packet}) · [Turn](../turns/{name}). Target-specific authenticated acceptance remains.',
'workstreams/Pipeline.md':f'Isolated area gateway build/30 auth checks and4 fixture-backed offline tests pass. No warehouse access/staging/publication, source mutation or model activation occurred. Private aggregate fixtures packaged separately for authorized test provisioning. Source-owner queue remains pending. [Evidence]({packet}) · [Turn](../turns/{name}).',
'workstreams/Documentation.md':f'Deployment guide links the isolated source patch, Windows runtime, build/smoke/patch receipts and target/CI limitations. Review bundle excludes credentials/raw records and unrelated dirty changes. [Evidence]({packet}) · [Turn](../turns/{name}). User/release operator owns pending target selection and target checks.'}
marker='<!-- area-isolated-release-20261102 -->'
for relative,paragraph in paragraphs.items():
    path=base/relative;current=path.read_text(encoding='utf-8-sig')
    if marker not in current:
        match=re.search(r'^# .+$',current,re.M);assert match;position=match.end();current=current[:position]+'\n\n'+marker+'\n## Isolated area release candidate — 2 November 2026\n\n'+paragraph+'\n'+current[position:];path.write_text(current,encoding='utf-8')
print('Recorded release-preparation turn and five affected current summaries.')
