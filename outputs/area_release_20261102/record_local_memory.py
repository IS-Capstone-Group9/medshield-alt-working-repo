from pathlib import Path
import json,re
repo=Path.cwd();cfg=json.loads((repo/'.codex/obsidian-memory.local.json').read_text(encoding='utf-8-sig'));assert cfg['schemaVersion']==1
vault=Path(cfg['vaultPath']);relative=Path(cfg['memoryFolder']);assert vault.is_absolute() and not relative.is_absolute() and not any(p in ('.','..') for p in relative.parts)
base=vault/relative;assert base.resolve().is_relative_to(vault.resolve())
packet='file:///C:/Users/Adrian/projects/medshield-dss-migration-20261030/outputs/area_release_20261102/README.md'
log=(repo/'outputs/area_release_20261102/confirmed-local-browser.log').read_text(encoding='utf-8-sig');assert '1 passed' in log
names=['2026-11-02-f9db8cefb52bced945445f8905556d689eba349ab8afce8bceb138c0c664fb0c.md','2026-11-02-fdb62f213a6e2830ba9f3474206f3867604b839e2097a535822d762fcbdb6356.md']
for name in names:
 p=base/'turns'/name;assert not p.is_symlink();s=p.read_text(encoding='utf-8-sig')
 fields={'Pending agent summary; raw prompt text is not captured.':'Continue release work after environment selection; later steering identifies http://localhost:3000/ as the intended existing local app. [Graphs](../workstreams/Graphs.md), [Pipeline](../workstreams/Pipeline.md), [Documentation](../workstreams/Documentation.md).',
 'Pending. Do not infer completion from a stopped or interrupted event.':'Target clarified as local, not hosted production. Fresh authenticated desktop all-nine flow passes on the existing composite app; no service replacement, environment edit, shared app source change or remote deployment.',
 'Pending. Include affected source paths, actual checks/results, and limitations.':f'Read repository hosting/deployment records and environment variable names only; values not printed. [Release evidence]({packet}) updated to reflect target steering. One fresh desktop case checks all nine histories/charts/KPIs, native area/coverage CSVs, selected-year availability, keyboard and injected source-failure recovery. Earlier isolated builds/tests remain their own scope; no isolated-candidate authenticated acceptance claimed. Prior memory approval-review usage failure was retried successfully once review became available.',
 'Pending agent handoff.':'User can review localhost Sales Diagnostic → Territory baseline. Source owner retains gap/ambiguous-mapping attestations; writer/adviser retains formal manuscript review. If remote hosting is later desired, supply its actual URL/provider/project; no remote target inferred.'}
 for old,new in fields.items():
  if old in s:s=s.replace(old,new,1)
 p.write_text(s,encoding='utf-8');s=p.read_text(encoding='utf-8');p.write_text(s.replace('status: pending','status: recorded',1),encoding='utf-8')
for relative in ['PROGRESS.md','TASKS.md','workstreams/Graphs.md','workstreams/Pipeline.md','workstreams/Documentation.md']:
 p=base/relative;s=p.read_text(encoding='utf-8-sig');marker='<!-- local-target-confirmed-20261102 -->'
 if marker not in s:
  heading=re.search(r'^# .+$',s,re.M);assert heading;i=heading.end();addition=f'\n\n{marker}\n## Local target confirmed — 2 November 2026\n\nUser clarified target as localhost3000. Fresh authenticated all-nine desktop acceptance passes on the existing composite app; isolated release build/package remains separate. No remote deployment, service replacement or environment change. Source-owner evidence/formal manuscript gates remain. [Evidence]({packet}).\n';s=s[:i]+addition+s[i:];p.write_text(s,encoding='utf-8')
print('Recorded target steering and verified local outcome; preserved existing notes.')
