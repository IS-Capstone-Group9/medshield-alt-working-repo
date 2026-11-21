from pathlib import Path
import json,re,stat
repo=Path.cwd();config=json.loads((repo/'.codex/obsidian-memory.local.json').read_text(encoding='utf-8-sig'))
assert config['schemaVersion']==1
vault=Path(config['vaultPath']);relative=Path(config['memoryFolder'])
assert vault.is_absolute() and vault.is_dir() and relative.parts and not relative.is_absolute() and not any(p in ('.','..') for p in relative.parts)
base=vault/relative;assert base.resolve().is_relative_to(vault.resolve())
name='2026-11-02-d75bfb6e3ef1e8f8e3d5b1cad979d57515f93250e7b15f33760c6925aaebea44.md';note=base/'turns'/name
paths=[note]+[base/p for p in ['PROGRESS.md','TASKS.md','workstreams/Graphs.md','workstreams/Pipeline.md','workstreams/Documentation.md','workstreams/Paper.md']]
for path in paths:
    assert path.is_file()
    for part in [base,path,*[p for p in path.parents if p.is_relative_to(base)]]:assert not part.stat().st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT
packet='file:///C:/Users/Adrian/projects/medshield-dss-migration-20261030/outputs/all_area_acceptance_20261102/README.md'
# Read the actual hook-created note immediately before writing its sanitized result.
s=note.read_text(encoding='utf-8-sig')
updates={
'Pending agent summary; raw prompt text is not captured.':'Carry out the proposed next steps: all-nine-area discoverability and acceptance, source-gap review preparation, release checks and supported paper integration. Workstreams: [Graphs](../workstreams/Graphs.md), [Pipeline](../workstreams/Pipeline.md), [Documentation](../workstreams/Documentation.md), [Paper](../workstreams/Paper.md).',
'Pending. Do not infer completion from a stopped or interrupted event.':'Added an all-nine coverage overview, keyboard history actions and coverage CSV. Verified every label locally at desktop/mobile widths. Prepared source-owner review inventory and integrated bounded area findings into working Chapters4/5 plus canonical guidance. Source facts, mappings, model pins and approval state unchanged.',
'Pending. Include affected source paths, actual checks/results, and limitations.':f'Frontend area model/panel, new all-area browser/unit tests, current-state/analytics/deployment/proposed-guide docs and working Chapters4/5 changed. [Canonical packet]({packet}) binds checked hashes, actual receipts and aggregate downloads. Passed13 focused gateway checks;2 all-nine browser sweeps plus4 existing area/STL regressions;18 historical and2 coverage downloads;18,252 independent assertions; frontend/backend types and full frontend lint. A keyboard-test End assumption failed after the action column moved; corrected to ArrowRight and reran affected cases successfully, preserving failed receipts. Existing working-manuscript meaningful lines preserved. No production build/deployment, new model fit or human acceptance; process inventory unavailable and running services preserved.',
'Pending agent handoff.':'Source owner/data steward reviews the22-row coverage/unallocated inventory, establishing missing submission versus recorded no delivery and evidence for four ambiguous labels. Release owner selects/validates the target and packages scoped changes without unrelated dirty work. Writer/adviser handles institutional formatting and actual academic/client decisions. Local overview and all-nine acceptance complete.'}
for old,new in updates.items():
    if old in s:s=s.replace(old,new,1)
    elif new not in s:s+='\n\n'+new+'\n'
note.write_text(s,encoding='utf-8');s=note.read_text(encoding='utf-8');s=s.replace('status: pending','status: recorded',1);note.write_text(s,encoding='utf-8')
paragraphs={
'PROGRESS.md':f'All-nine-area overview/history actions and coverage export are implemented. Every label has authenticated desktop/mobile historical/export acceptance; source-gap inventory and working Chapters4/5 integration are delivered. [Evidence and remaining gates]({packet}) · [Turn](turns/{name}). Source-owner attestation, target deployment and human decisions remain open.',
'TASKS.md':f'All-nine discoverability/local acceptance and working-text integration are complete in scope. Next:source owner reviews gaps/ambiguous labels using the prepared inventory; release owner selects/validates deployment target and scoped package; writer/adviser formats/reviews the manuscript. [Evidence]({packet}) · [Turn](turns/{name}). Do not repeat the prior implement-overview task.',
'workstreams/Graphs.md':f'Added all-nine coverage table, nearby keyboard View history actions and coverage CSV with explicit own-area YoY counts/continuity eligibility. Two all-nine sweeps plus four existing regressions pass;18 historical and2 coverage native downloads reconcile. [Evidence]({packet}) · [Turn](../turns/{name}). Target release checks remain.',
'workstreams/Pipeline.md':f'Prepared22-row source-owner coverage/unallocated review queue; gap meaning and four ambiguous mappings remain pending evidence. Actual source/mapping/model identities unchanged; no ingestion, fitting or staging in this turn. Independent18,252 assertions pass against validated inputs/downloads/year comparisons. [Evidence]({packet}) · [Turn](../turns/{name}).',
'workstreams/Documentation.md':f'Canonical current-state/analytics/deployment/proposed-guide docs now describe all-nine overview behavior, acceptance and remaining source/release gates. Scoped hashes/local references and original manuscript-content preservation checked. [Evidence]({packet}) · [Turn](../turns/{name}).',
'workstreams/Paper.md':f'Working Chapters4/5 now contain Section4.0.21 all-nine coverage/current comparison/separate STL results plus5.1/5.2 bounded conclusions/recommendations. Proposed guide links the integration; original meaningful manuscript lines, objectives and historical experiments retained. No final institutional PDF or formal acceptance. [Evidence]({packet}) · [Turn](../turns/{name}). Writer/adviser owns formatting/actual decisions.'}
marker='<!-- all-nine-area-acceptance-20261102 -->'
for relative,text in paragraphs.items():
    path=base/relative;current=path.read_text(encoding='utf-8-sig')
    if marker not in current:
        match=re.search(r'^# .+$',current,re.M);assert match
        position=match.end();current=current[:position]+'\n\n'+marker+'\n## All-nine-area acceptance — 2 November 2026\n\n'+text+'\n'+current[position:];path.write_text(current,encoding='utf-8')
print('Recorded required turn outcome and six current summaries; preserved existing notes.')
