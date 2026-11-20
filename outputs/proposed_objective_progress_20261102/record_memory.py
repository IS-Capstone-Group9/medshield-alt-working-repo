from pathlib import Path
import json,re
repo=Path.cwd();cfg=json.loads((repo/'.codex/obsidian-memory.local.json').read_text(encoding='utf-8-sig'));assert cfg['schemaVersion']==1
vault=Path(cfg['vaultPath']);folder=Path(cfg['memoryFolder']);assert vault.is_absolute() and not folder.is_absolute() and not any(p in ('.','..') for p in folder.parts);base=vault/folder;assert base.resolve().is_relative_to(vault.resolve())
name='2026-11-02-0b2c824aa37e3676fd8158555e9d2369cfd93d6532346d005d53456b79e1be3c.md';p=base/'turns'/name;s=p.read_text(encoding='utf-8-sig')
packet='file:///C:/Users/Adrian/projects/medshield-dss-migration-20261030/outputs/proposed_objective_progress_20261102/README.md'
fields={'Pending agent summary; raw prompt text is not captured.':'Restate proposed SO1–SO5 and give evidence-based completion percentages. Workstreams: [Documentation](../workstreams/Documentation.md), [Paper](../workstreams/Paper.md); cross-references Graphs/Pipeline evidence.',
'Pending. Do not infer completion from a stopped or interrupted event.':'Created a provisional analyst-defined proposed-scope deliverable checklist: five equal-weight criteria per objective,1 evidenced/0.5 partial/0 missing. Scores SO1–SO5:100/90/100/100/90%;24/25=96%. This is bounded implementation/evaluation progress, not original-objective scoring, forecasting accuracy, formal completion or adviser/client acceptance.',
'Pending. Include affected source paths, actual checks/results, and limitations.':f'[Scorecard and criterion evidence]({packet}); machine-readable scorecard.json and reproducible builder added under outputs/proposed_objective_progress_20261102. Read exact guide wording and executed area/model/planning/dashboard packets; checked25-criterion arithmetic and evidence paths. No tests/live queries/models rerun; source evidence inherited. Original scores/approval records unchanged. Applied Business Analyst/business-analysis and reused analytics/testing/product-management guidance.',
'Pending agent handoff.':'Study/model owner finalizes validation-only XGBoost comparison scope or declared frozen held-out comparator. Engineering/QA performs one final whole-dashboard revision/source acceptance after later area changes. Source completeness/mapping, financial/model activation, institutional formatting and adviser/client decisions remain separate.'}
for a,b in fields.items():
 if a in s:s=s.replace(a,b,1)
p.write_text(s,encoding='utf-8');s=p.read_text(encoding='utf-8');p.write_text(s.replace('status: pending','status: recorded',1),encoding='utf-8')
for relative in ['PROGRESS.md','TASKS.md','workstreams/Documentation.md','workstreams/Paper.md']:
 p=base/relative;s=p.read_text(encoding='utf-8-sig');marker='<!-- proposed-scope-checklist-20261102 -->'
 if marker not in s:
  m=re.search(r'^# .+$',s,re.M);assert m;i=m.end();s=s[:i]+f'\n\n{marker}\n## Proposed-objective checklist — 2 November 2026\n\nNew provisional proposed-scope delivery checklist:SO1–SO5=100/90/100/100/90%,24/25=96%, using five equal-weight criteria each. This is not the original-objective score, accuracy or formal acceptance; bounded100% rows retain source/operational/human gates. SO2 comparison-scope and SO5 final whole-dashboard acceptance remain partial. [Rubric/evidence]({packet}).\n'+s[i:];p.write_text(s,encoding='utf-8')
print('Recorded provisional rubric and scope distinctions; original scores unchanged.')
