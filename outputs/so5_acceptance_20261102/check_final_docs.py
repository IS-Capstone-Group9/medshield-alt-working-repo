from pathlib import Path
import json,hashlib,re
root=Path.cwd();out=root/'outputs/so5_acceptance_20261102';p=out/'README.md';s=p.read_text(encoding='utf-8-sig');s=s.replace('Once the final recorded checks and source-stability assertion pass, proposed SO5 earns5/5','The final recorded checks and source-stability assertion pass: proposed SO5 earns5/5').replace('rows then total25/25=100%','rows total25/25=100%');s+='\nFinal outcome:17 initial browser passes plus the corrected full nine-page audit pass give18 distinct accepted cases. The settled audit covers27 page/width combinations with zero detected WCAG-rule violations; the separate settled visual suite also covers27 page/width combinations. Selected mobile Sales Diagnostic/partial-period screenshots were visually inspected. A root-level npx typecheck attempt was cancelled without a result; the package-local installed compiler rerun passed in final-types.log. Application source remains unchanged; documentation/test/output files are the only work in this turn.\n';p.write_text(s,encoding='utf-8')
# Keep newly added prose readable without rewriting historical document sections.
paths=['docs/CURRENT_STATE.md','docs/OBJECTIVE_EVIDENCE_REGISTER.md','docs/TESTING.md','docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md','docs/chapters/MedShield_Chapter_4_5_Revised_20261016.md']
for name in paths:
 p=root/name;raw=p.read_bytes()
 # Restrict replacements to the newly inserted SO5 block before its next historical heading.
 starts=[b'## Proposed SO5 local integrated acceptance',b'## Proposed-scope local technical checklist',b'## Final proposed SO5 local acceptance',b'## Final local integration evidence',b'#### SO5 final integrated local checkpoint']
 start=next((raw.find(marker) for marker in starts if marker in raw),-1);assert start>=0
 end=raw.find(b'\n## ',start+5)
 if end<0:end=raw.find(b'\n### ',start+5)
 if end<0:end=len(raw)
 block=raw[start:end]
 for a,b in [(b'97 gateway',b'97 gateway'),(b';97',b'; 97'),(b'and11,283',b'and 11,283'),(b'total25/25',b'total 25/25'),(b'has5/5',b'has 5/5'),(b'is25/25',b'is 25/25'),(b'is100%',b'is 100%'),(b'Chapter4/5',b'Chapters 4/5'),(b'Chapter5',b'Chapter 5'),(b'its18',b'its 18')]:block=block.replace(a,b)
 p.write_bytes(raw[:start]+block+raw[end:])
verification=json.loads((out/'verification.json').read_text());verification['documentation_files']={name:hashlib.sha256((root/name).read_bytes()).hexdigest() for name in paths};verification['selected_visual_inspection']='Mobile revenue and partial-period screenshots';verification['test_only_diff_verified']='Finite page-entry animation/font wait; thresholds/pages unchanged'
for parent,expected in [('settled-accessibility',27)]:
 audit=json.loads(next((out/parent).glob('*/audit.json')).read_text());assert len(audit['records'])==expected and not any(r['violations'] for r in audit['records'])
settled=json.loads(next((out/'browser').glob('*/settled.json')).read_text());assert len(settled)==27 and not any(r['violations'] for r in settled)
verification['settled_keyboard_audit_page_widths']=27;verification['settled_visual_page_widths']=27
(out/'verification.json').write_text(json.dumps(verification,indent=2)+'\n')
for target in re.findall(r'\]\(([^)]+)\)',(out/'README.md').read_text()):
 if '://' not in target:assert (out/target).exists(),target
print('PASS: final acceptance, 27+27 page/width audit evidence, links and current document hashes.')
