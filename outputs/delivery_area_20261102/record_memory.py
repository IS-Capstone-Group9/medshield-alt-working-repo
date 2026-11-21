from pathlib import Path
import json,re,stat
repo=Path.cwd();cfg=json.loads((repo/'.codex/obsidian-memory.local.json').read_text(encoding='utf-8-sig'))
assert cfg['schemaVersion']==1
vault=Path(cfg['vaultPath']);folder=Path(cfg['memoryFolder'])
assert vault.is_absolute() and vault.is_dir() and not folder.is_absolute() and folder.parts and not any(p in ('.','..') for p in folder.parts)
base=vault/folder;assert base.resolve().is_relative_to(vault.resolve())
note=base/'turns/2026-11-02-8a9c123c644173a1bfd491b6484655c4b29d8969decd29cdd2cf8037f8e544c8.md'
paths=[note]+[base/p for p in ['PROGRESS.md','TASKS.md','workstreams/Graphs.md','workstreams/Pipeline.md','workstreams/Documentation.md','workstreams/Paper.md']]
for path in paths:
    for p in [base,*path.relative_to(base).parents]:
        checked=p if p.is_absolute() else base/p
        assert not checked.stat().st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT
    assert path.is_file() and not path.stat().st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT
packet='file:///C:/Users/Adrian/projects/medshield-dss-migration-20261030/outputs/delivery_area_20261102/README.md'
# Re-read the hook note immediately before preserving and replacing only its pending fields.
s=note.read_text(encoding='utf-8-sig')
replacements={
'Pending agent summary; raw prompt text is not captured.':'Implement area-first Sales Diagnostic, historical common/matched-period analysis and separate area STL with source validation, exports, browser checks and proposed paper alignment. Workstreams: [Graphs](../workstreams/Graphs.md), [Pipeline](../workstreams/Pipeline.md), [Documentation](../workstreams/Documentation.md), [Paper](../workstreams/Paper.md).',
'Pending. Do not infer completion from a stopped or interrupted event.':'Implemented and locally verified nine-label area comparison, replacement Cavite rollup and three separately fitted offline STL windows. New immutable research candidate was staged/read back through the existing warehouse workflow; no source/model-pointer or approval change. Weak/zero seasonality retained.',
'Pending. Include affected source paths, actual checks/results, and limitations.':f'Changed gateway area/STL readers/routes, runtime area model/panel/install, offline fitter, focused tests and API/analytics/state/database/deployment/testing/objective/chapter guidance. [Canonical packet]({packet}) contains matrix, identities, exact paths and receipts. Actual verification:49 gateway checks,4 Python tests,2 authenticated desktop/mobile browser cases,8,601 separate numerical/source/STL checks and480 downloaded-CSV assertions; frontend/backend/script types and scoped lint pass. Windows process inspection was unavailable; no Next build or service stop. Whole dirty-tree whitespace failures were preserved as unrelated/pre-existing. Original manuscript/PDF, operational outcomes and formal human acceptance were not changed or claimed.',
'Pending agent handoff.':'Engineering/QA owns environment-specific release checks for the scoped working-tree implementation; data/model owners retain completeness and publication gates. Writer/adviser integrates supported findings and records actual academic/client decisions. Local area/STL integration has no remaining blocker.'}
for old,new in replacements.items():
    if old in s:s=s.replace(old,new,1)
    elif new not in s:s+='\n\n'+new+'\n'
note.write_text(s,encoding='utf-8')
# Status is changed only after the actual summary is written.
s=note.read_text(encoding='utf-8');s=s.replace('status: pending','status: recorded',1);note.write_text(s,encoding='utf-8')
updates={
'PROGRESS.md':f'Area-first Sales Diagnostic and separate area STL now have scoped local implementation/verification, including warehouse readback, source reconciliation and authenticated desktop/mobile exports. [Canonical matrix/findings/checks]({packet}). Broader release, completeness and financial/model/client/adviser gates remain. [Turn](turns/{note.name}).',
'TASKS.md':f'Local area comparison/history/STL integration is implemented and scoped verification passes; do not repeat the earlier preparation-only task. Engineering/QA next performs environment-specific release checks; data/model owners retain publication/completeness gates; writer/adviser integrates findings and records actual decisions. [Evidence]({packet}) · [Turn](turns/{note.name}).',
'workstreams/Graphs.md':f'Delivery area is primary with Quezon/Batangas defaults, common-period historical/YoY comparisons, null gaps, paired margin, native CSV and optional regions. Two authenticated1440/390px flows pass, including keyboard and source/STL outage clearing. [Evidence]({packet}) · [Turn](../turns/{note.name}). Engineering/QA retains environment-specific release checks.',
'workstreams/Pipeline.md':f'Validated area rows share the existing pinned Gold/mapping read. Three separate offline area/province STL fits now have an immutable source-validating warehouse candidate;49 gateway checks,4 Python tests and independent arithmetic pass. Weak/zero seasonal findings retained; no source/model-pointer/approval change. [Evidence]({packet}) · [Turn](../turns/{note.name}). Data/model owners retain completeness/publication gates.',
'workstreams/Documentation.md':f'API, analytics, state, database, deployment, testing and objective guidance now describe verified area-first behavior and separate historical area STL. Packet links and scoped checks pass; broader dirty-tree whitespace issues are preserved. [Evidence]({packet}) · [Turn](../turns/{note.name}). Engineering/QA owns release validation.',
'workstreams/Paper.md':f'Proposed Chapter1–5 guide now links actual area coverage/current comparison and separately evaluated STL, retaining weak findings and “differences across supported delivery areas.” Original manuscript/objectives, regional history, rendered PDF and acceptance records remain unchanged. [Evidence]({packet}) · [Turn](../turns/{note.name}). Writer/adviser owns manuscript integration and actual decisions.'}
for name,paragraph in updates.items():
    path=base/name;current=path.read_text(encoding='utf-8-sig')
    marker='<!-- delivery-area-implementation-20261102 -->'
    if marker not in current:
        match=re.search(r'^# .+$',current,re.M);assert match
        pos=match.end();current=current[:pos]+'\n\n'+marker+'\n## Delivery-area implementation — 2 November 2026\n\n'+paragraph+'\n'+current[pos:]
        path.write_text(current,encoding='utf-8')
print('Recorded hook turn and six affected current summaries; preserved existing content.')
