from pathlib import Path
import json
root=Path.cwd();out=root/'outputs/so5_acceptance_20261102';v=json.loads((out/'verification.json').read_text());assert v['browser_cases']==18
blocks={
'docs/CURRENT_STATE.md':'''## Proposed SO5 local integrated acceptance complete — 2 November 2026

[Final integrated evidence](../outputs/so5_acceptance_20261102/README.md) binds one
stable application-source snapshot, current Gold/model reader identities and
18 distinct authenticated browser cases (17 initial passes plus the corrected
settled-accessibility rerun).97 gateway fixture/auth checks and11,283 independent
source/model/native-CSV assertions pass; frontend/backend types and full lint pass.
The only source drift is a test-only finite-animation/font wait for reliable
contrast measurement; all runtime files remain unchanged. Proposed-scope SO5 now
has5/5 checklist credits; all five proposed bounded delivery rows total25/25=100%.
This does not accept original objectives, source completeness, model activation,
operational benefit, production deployment or actual adviser/client signoff.
Existing dashboard ABC remains its original frozen run; the separate SO2 extension
is offline evidence, not a new runtime publication.
''',
'docs/OBJECTIVE_EVIDENCE_REGISTER.md':'''## Proposed-scope local technical checklist closed — 2 November 2026

The [SO5 common-snapshot acceptance](../outputs/so5_acceptance_20261102/README.md)
closes the final local integration criterion after all-nine-area/SO2 work. The
[dated score snapshot](../outputs/so5_acceptance_20261102/updated-proposed-scorecard.json)
is25/25=100% for the five proposed bounded implementation/evaluation objectives.
Original-objective clause scores and all formal approval records are unchanged.
This provisional technical checklist is not capstone completion, model accuracy,
source/operational certification or measured business impact. Earlier96%/98%
snapshots retain their historical scope.
''',
'docs/TESTING.md':'''## Final proposed SO5 local acceptance — 2 November 2026

[Current integrated receipt](../outputs/so5_acceptance_20261102/README.md) combines
system-first-live, step3-accessibility-live, step3-visual-acceptance,
all-delivery-areas-live and delivery-area-integration suites against the existing
localhost target. The immediate contrast audit now waits for finite page-entry
animations and fonts, matching the settled visual suite; it does not lower contrast
thresholds or omit pages. Initial failure and full rerun are preserved. Final source
hashes allow only that documented test-file correction; runtime files are stable.
Fresh gateway fixtures, types/lint and independent source/model/export arithmetic
are distinct from live browser evidence. Automated WCAG rules do not replace human
assistive-technology/client acceptance.
''',
'docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md':'''## Final local integration evidence — 2 November 2026

The [SO5 final acceptance packet](../../outputs/so5_acceptance_20261102/README.md)
now checks all five modules, filters/provenance/availability, native outputs and
bounded scenario behavior on one stable local application-source snapshot.
Working Chapter4/5 integration can cite its18 distinct browser cases,97 gateway
checks and11,283 separate numerical assertions with their limits. The provisional
proposed-scope delivery checklist is100%; formal objective amendment, original
objective acceptance, institutional formatting and actual adviser/client decisions
remain separate. Do not translate this percentage into operational improvement or
forecast accuracy.
'''
}
for name,block in blocks.items():
 p=root/name;raw=p.read_bytes();assert b'Final proposed SO5' not in raw or name!='docs/TESTING.md'
 # Insert after the first heading while preserving all existing bytes/line endings.
 i=raw.index(b'\n')+1;p.write_bytes(raw[:i]+b'\r\n'+block.replace('\n','\r\n').encode('utf-8')+b'\r\n'+raw[i:])
p=root/'docs/chapters/MedShield_Chapter_4_5_Revised_20261016.md';raw=p.read_bytes();anchor=b'### 4.0.21 Supported delivery-area coverage'
assert anchor in raw
block='''#### SO5 final integrated local checkpoint — 2 November 2026

The [final common-snapshot acceptance](../../outputs/so5_acceptance_20261102/README.md)
checks the integrated Sales Diagnostic, Product/Area Prioritization, Forecast
Modeling and Prescriptive Planning modules on the existing local application.
It retains source identity, filter/partial-year correctness, unavailable-not-zero
notices, actual native exports and explicitly assumed planning inputs. Eighteen
distinct authenticated browser cases pass across the combined run and corrected
settled-animation accessibility rerun;97 gateway checks and11,283 independent
source/model/CSV assertions pass. All runtime source hashes remain stable. The
only verification repair waits for finite page-entry animations/fonts before
contrast measurement; the initial failure is retained. No product styling,
financial values, model selection or approval was changed.

For Chapter5, the supported conclusion is local technical integration and bounded
delivery of the proposed objectives. The25/25 checklist percentage does not establish
formal academic/client acceptance, certified source completeness, improved
operations, production rollout or model activation. Browser-injected failures
prove scoped stale-state clearing/recovery, not a managed disaster-restoration
drill. The separate SO2 comparator extension remains offline research; the live
ABC module correctly retains its original frozen run. Recommend maintaining
source-bound regression checks, obtaining source-owner mapping/completeness
attestations and recording real adviser/client decisions before broader claims.

'''
# Keep the dated SO5 addendum near current area/SO2 sections without rewriting older findings.
i=raw.index(anchor);raw=raw[:i]+block.replace('\n','\r\n').encode('utf-8')+raw[i:];p.write_bytes(raw)
old=root/'outputs/so2_closeout_20261102/README.md';s=old.read_text(encoding='utf-8-sig');s+='\n## Later SO5 acceptance checkpoint\n\nThe [final local integrated acceptance](../so5_acceptance_20261102/README.md) closes the remaining provisional checklist item; the [new dated snapshot](../so5_acceptance_20261102/updated-proposed-scorecard.json) is25/25=100%. This prior98% snapshot and original-objective scores remain retained.\n';old.write_text(s,encoding='utf-8')
print('Updated canonical and working-paper evidence pointers; original text bytes retained around insertions.')
