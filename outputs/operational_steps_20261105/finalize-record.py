from pathlib import Path
import json,re
root=Path.cwd()
p=root/'outputs/operational_steps_20261105'
v=json.loads((p/'verification.json').read_text(encoding='utf-8'))
passed=sum(x['passed'] for x in v['browser'].values());failed=sum(x['failed'] for x in v['browser'].values())
receipt=f'Fresh optimized build, types/lint/bindings and 146 gateway tests passed; browser cases: {passed} passed, {failed} failed. Independent reconciliation passed 11,283 checks. Live source-capacity failure remains open; no new model fit or established accuracy improvement. Client/pilot records prepared, actual review and operating inputs absent.'
readme=p/'README.md'
s=readme.read_text(encoding='utf-8')
s+='\n## Final verification receipt\n\n'+receipt+' See `verification.json` for report-integrity checks and actual case counts; `NEXT_ACTIONS.md` gives owner-specific recovery. Both live model-understanding cases failed; passing isolated explanation tests do not establish live explanation readiness.\n'
readme.write_text(s,encoding='utf-8')
config=json.loads((root/'.codex/obsidian-memory.local.json').read_text(encoding='utf-8'))
vault=Path(config['vaultPath']).resolve(); folder=config['memoryFolder']; base=(vault/folder).resolve()
assert config['schemaVersion']==1 and vault.is_absolute() and Path(folder).parts and not Path(folder).is_absolute() and all(x not in ['.','..'] for x in Path(folder).parts) and base.is_relative_to(vault)
turn='2026-11-05-2c2e890b476a4b95da8e55cd7275098db08b416b3f52ecdb63255e0518427764.md'
link='file:///'+root.as_posix()+'/outputs/operational_steps_20261105/README.md'
for rel in ['PROGRESS.md','TASKS.md','workstreams/Graphs.md','workstreams/Pipeline.md','workstreams/Documentation.md']:
 f=base/rel
 assert f.resolve().is_relative_to(base) and not f.is_symlink()
 s=f.read_text(encoding='utf-8')
 marker='<!-- current-integration-20261105 -->' if rel.endswith('Graphs.md') else '<!-- analytics-evidence-matrix-20261105 -->'
 start=s.index(marker); end=s.find('\n<!-- ',start+len(marker));end=len(s) if end<0 else end
 action='Backend/operations resolves measured admission/warehouse capacity and QA reruns failed live flows. Model/business owner defines acceptable error; source/operations supplies verified pilot inputs; facilitator/client completes actual review when resumed. Manuscript remains deferred.'
 turnlink=('../turns/' if rel.startswith('workstreams/') else 'turns/')+turn
 text=marker+'\n## Operational readiness steps 1–6 — 5 November 2026\n\n'+receipt+' '+action+f' [Execution packet]({link}). [Turn]({turnlink}).\n'
 f.write_text(s[:start]+text+s[end:],encoding='utf-8')
f=base/'turns'/turn
s=f.read_text(encoding='utf-8')
assert 'status: pending' in s
s=s.replace('Pending agent summary; raw prompt text is not captured.','Execute steps 1–6 for readiness, reliable data, model evidence, explanation, intended use and a narrow pilot. Workstreams: graphs/dashboard, pipeline/data/models and documentation. Accountable Orchestrator; supporting responsibilities performed sequentially.')
s=s.replace('Pending. Do not infer completion from a stopped or interrupted event.',receipt+' Six steps are not all accepted. Technical evidence strengthened; actual client/pilot acceptance and source reliability remain open.')
s=s.replace('Pending. Include affected source paths, actual checks/results, and limitations.','Changed docs/CURRENT_STATE.md, docs/ANALYTICAL_COMPLETION_STEPS.md and outputs/operational_steps_20261105/ plus these memory summaries. '+f'[Execution packet]({link}). '+ 'Source identities/hashes retained; 107 observed months, zero of 90 historical groups meet illustrative PHP error screen. No production source, model pointer, raw source, selection or hosted deployment changed this turn. Skills reused/applied: product management, business analysis, architecture, testing, DevOps, analytics/lineage, security and documentation. Self-review, no supporting agent launched.')
s=s.replace('Pending agent handoff.',action)
f.write_text(s,encoding='utf-8')
assert all(t not in f.read_text(encoding='utf-8') for t in ['Pending agent','Pending. Do not infer'])
s=f.read_text(encoding='utf-8').replace('status: pending','status: recorded',1); f.write_text(s,encoding='utf-8')
assert 'status: recorded' in f.read_text(encoding='utf-8')
print(receipt)
