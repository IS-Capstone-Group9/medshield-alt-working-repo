"""Record a manual clause review; scoring rules and original clause IDs are retained."""
import copy
import hashlib
import json
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PREVIOUS = 'outputs/objective_progress_20261027/assessment.json'
old = json.loads((ROOT/PREVIOUS).read_text(encoding='utf-8'))
review = {
 'O1.01': 'Recorded 2021–2025 baseline remains reconciled. Later regional and operator checks reinforce the retained financial baseline; complete company reporting is not inferred.',
 'O1.02': 'Nine confirmed delivery labels now support conserving region/unallocated buckets. Only 18.12% of full-history eligible itemized net is regionally allocated; broader attribution remains unknown.',
 'O1.03': 'Region/year matched-month YoY and CSV are implemented. MIMAROPA/Bicol have no confirmed 2026 observations and unequal historical coverage; this is partial original territory coverage.',
 'O1.04': 'CALABARZON has 81 qualifying monthly retrospective STL components. Maximum runs of 19/31 months for MIMAROPA/Bicol do not meet the retained 36-month protocol. Conditional daily work does not supply complete original regional decomposition or origin-safe forecast features.',
 'O1.05': 'Actual operator checks and source-bound filters/tables/exports demonstrate the supported Sales Diagnostics workflow. Incomplete original regional scope and actual whole-objective acceptance remain open.',
 'O2.01': 'Confirmed delivery regions, unallocated amounts and area actions are connected. Channel labels remain distinct from delivery geography; transaction-linked attribution is still incomplete.',
 'O2.02': 'Inspected transaction headers do not supply a stable account ID. No verified account crosswalk or conserving account join was demonstrated.',
 'O2.03': 'Recorded revenue, supported margin and comparable-period growth are available. Source quantities do not establish compatible physical units or unconstrained demand across all labels.',
 'O2.04': 'Observed label contribution, commercial exception review and follow-up actions are connected. Sellable SKU identity, stocked periods and availability remain unverified; absence is not proven slow demand.',
 'O2.05': 'Source-scoped Pareto/observed ABC and exports work. Exact product labels remain narrower than verified SKU/account/physical-volume populations required by the original objective.',
 'O2.06': 'Two frozen XGBoost ABC challengers were evaluated and failed to qualify against persistence. Retain negative evidence; exact-label partitions do not establish SKU-family disjointness or useful operational predictive classification.',
 'O2.07': 'Product and Area panels now provide actions, evidence, suggested owners and follow-up with matching exports. Actual operator checks are technical self-review; original account/SKU/model scope and client acceptance remain incomplete.',
 'O3.01': 'Confirmed BUPIRIGHT labels and ampoule billing support HOSPITAL-channel fulfilled-unit research. HOSPITAL is not a verified delivery territory and recorded fulfilment is not unconstrained demand.',
 'O3.02': 'Current historical evidence ends September 2026. Unpublished company-PHP baseline estimates are distinct from pharmaceutical unit forecasts. The prospective unit protocol has unissued cases requiring October source history; December operational demand is not demonstrated.',
 'O3.03': 'Entered MCDA planning weights and commercial follow-up policies exist. Neither is an independently evaluated product-urgency target or a validated urgency output in Forecast Modeling; no cross-objective substitution earns this clause.',
 'O3.04': 'Prophet and transparent baselines have common retrospective company-PHP research comparisons with honest no-promotion findings. This is narrower than the original territorial pharmaceutical-demand target.',
 'O3.05': 'Historical DOH context and a frozen proposal exist; source/as-of and external-join gates remain. No accepted origin-known DII pharmaceutical-demand regressor with incremental evaluation is demonstrated.',
 'O3.06': 'Historical rainfall context retains provider/station/mapping limits. No accepted issue-time RSI pharmaceutical-demand regressor and measured incremental value is demonstrated.',
 'O3.07': 'No independently supported urgency target, stockout truth or evaluated XGBoost urgency model is demonstrated. The ABC classifier is a different target.',
 'O3.08': 'Research tables, errors, channel scope and actual exports are connected and tested. No approved territorial unit-demand model, future release or operational decision contract exists.',
 'O4.01': 'Aggregate weighted integer packs and dated bounded quantity selection have objective, feasibility, proof/bound, baseline and export evidence. Entered assumptions and restricted domains remain narrower than verified procurement decisions.',
 'O4.02': 'FEFO daily scenarios and proposed-lot comparisons project shortages/expiry under entered assumptions. No measured before/after expired-stock losses or inventory turnover outcome exists.',
 'O4.03': 'Dated plans constrain entered absolute projected expiry units. This is not an evaluated ≤5% wastage rate against a defined real coverage baseline; no measured outcome or accepted scope amendment exists.',
 'O4.04': 'Classical EOQ and adjacent whole-pack cost comparison are implemented with synthetic known cases, independent cost enumeration, request/export and missing-input checks. Annual demand, ordering/holding costs and operating comparators remain unverified; award partial method credit.',
 'O4.05': 'Exact-ceiling ROP, inventory position, reserve-once handling, inbound/backorders and threshold/missing/sensitivity cases are implemented. Actual inventory/lead-time and service-policy evidence remain unverified; award partial method credit.',
 'O4.06': 'Runtime integer-pack linear formulation now has bounded branch-and-bound, constraints, infeasible/optimal/bounded states and exhaustive oracle cases. Retained continuous-LP wording and verified intended operating scope are not closed by a scoped integer scenario or dated nonlinear simulation.',
 'O4.07': 'Explicit revenue/growth/outbreak criterion weights and entered normalized scores feed the weighted objective; unused risk can remain unknown. Scores, mappings and outbreak-risk meaning remain assumptions, not observed validated criteria.',
 'O4.08': 'Scenario labels, blank/missing/infeasible states, drafts and exports are implemented; actual browser verification now covers dated local/server/selection recovery and stale clearing. EOQ/MCDA final browser checks, real inputs and actual client acceptance remain separate.',
 'O5.01': 'A signed-in developer/operator walkthrough exercises all five named modules. Original method/output gaps and client usability/acceptance are not closed by module navigation or engineering QA.',
 'O5.02': 'Historical evidence and entered planning methods support bounded discussion. December/future verified medicine demand, current inventory/supplier/expiry inputs and accepted decisions remain absent.',
 'O5.03': 'Controlled Databricks ingestion/candidate foundations are retained; direct dashboard upload remains 409 DATABRICKS_INGESTION_REQUIRED. The complete intended submit/retry/correction/release workflow and client acceptance remain partial; do not reactivate the route by implication.',
 'O5.04': 'Historical PAGASA weather is supported context, not an official Signal-2 bulletin feed. Original alert requirement remains unfulfilled; the user clarification that current external analysis is historical does not silently amend the original objective.',
 'O5.05': 'Product/area rule-based review recommendations are meaningful but are not collaborative filtering. No defensible interaction target, held-out recommender comparison or accepted alternate scope is demonstrated.',
}
groups = {
 'O1': ['outputs/so1_regional_completion_20261029/README.md','outputs/so1_regional_completion_20261029/FINDINGS.md'],
 'O2': ['outputs/so1_so2_data_gaps_20261029/FINDINGS.md','outputs/product_action_recommendations_20261029/README.md','outputs/system_recommendations_20261029/README.md','outputs/original_abc_evaluation_20261027/README.md'],
 'O3': ['outputs/unit_prospective_protocol_20261029/README.md','outputs/unit_gold_adapter_20261029/README.md','outputs/external_readiness_20261025/README.md'],
 'O4': ['outputs/inventory_policy_scenario_20261029/README.md','outputs/inventory_policy_scenario_20261029/independent-checks.json','outputs/weighted_allocation_20261029/README.md','outputs/dated_purchase_selection_20261029/README.md','outputs/planning_browser_review_20261030/README.md','outputs/planning_browser_review_20261030/verification.json'],
 'O5': ['outputs/client_acceptance_20261029/operator/README.md','outputs/so1_so2_data_gaps_20261029/FINDINGS.md','outputs/external_readiness_20261025/README.md'],
}
assert set(review) == {c['id'] for c in old['clauses']}
new = copy.deepcopy(old)
new.update(assessed_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(), accountable_role='Orchestrator',
 review_mode='Single-agent clause-level documentary assessment, arithmetic/hash validation and targeted synthetic method tests; no client acceptance')
new['previous_aggregate'] = copy.deepcopy(old['aggregate'])
new['changes'] = []
for c in new['clauses']:
    c['previous_score'] = c['score']
    if c['id'] in ['O4.04','O4.05']:
        c['score'] = .5
        new['changes'].append({'id':c['id'],'previous_score':0,'score':.5,'reason':review[c['id']]})
    c['rationale'] = review[c['id']]
    c['evidence'] = list(dict.fromkeys(c['evidence'] + groups[c['id'][:2]]))
    c['whole_objective_accepted'] = False
    c['assessment_scope'] = 'Original requirement coverage; synthetic method evidence distinguished from operating outcome'
    if c['id'] == 'O3.02':
        c['remaining_exit'] = 'Current accepted territorial medicine-unit target and actual required calendar leads, frozen issue-time evaluation and review; do not substitute company-PHP estimates or unissued cases.'
    if c['id'] == 'O1.02':
        c['remaining_exit'] = 'Extend only supported transaction-linked delivery attribution beyond the nine confirmed labels; retain unallocated values and incomplete coverage.'
    if c['id'] == 'O4.04':
        c['remaining_exit'] = 'Verify annual unit demand, ordering and holding-cost basis and operating baseline; complete actual EOQ UI/export review and applicable acceptance.'
    if c['id'] == 'O4.05':
        c['remaining_exit'] = 'Verify inventory position, lead time, unit mapping and safety/service policy; complete actual ROP UI/export review and applicable acceptance.'
scores = {c['id']:c['score'] for c in new['clauses']}
for group in [*new['objectives'].values(), *new['analytics'].values(), new['aggregate']]:
    group['points'] = sum(scores[i] for i in group['clauses'])
    group['percentage'] = round(group['points']/group['maximum']*100,1)
new['clause_status_counts'] = {'demonstrated':sum(v==1 for v in scores.values()),'partial':sum(v==.5 for v in scores.values()),'not_demonstrated':sum(v==0 for v in scores.values())}
new['source_sha256'] = {}
sources = {PREVIOUS, 'outputs/chapters_1_3_alignment_20261029/original-objectives.json',
 'backend/src/inventoryPolicyScenario.ts','backend/tests/inventoryPolicyScenario.test.ts',
 'backend/src/weightedPlanning.ts','backend/tests/weightedPlanning.test.ts',
 'frontend/services/api/prescriptive-planning-runtime.ts', 'outputs/objective_progress_20261030/build_assessment.py'}
for c in new['clauses']:
    sources.update(c['evidence'])
for name in sorted(sources):
    new['source_sha256'][name] = hashlib.sha256((ROOT/name).read_bytes()).hexdigest()
new['limitations'] = [
 'This is provisional original-requirement coverage, not software completion, an academic grade, measured benefit or accuracy.',
 'Retained 33 equal clauses, requirement wording, maxima, original objective wording and 1/.5/0 rubric; only EOQ and ROP increase from 0 to .5.',
 'All five original objectives remain partial; no objective/business/academic/model/procurement acceptance is created.',
 'Prior source, browser and model receipts retain their actual dates and scope. This turn did not query Databricks, rerun all application workflows or train models.',
 'Fresh targeted tests use synthetic inputs. A documentary assessment or passing tests cannot verify actual operating data or future forecast outcomes.',
 'Descriptive/diagnostic/predictive/prescriptive mappings overlap; do not sum or average their percentages.',
 'Paper remains deferred. Source/identity, external-feature, prospective observation, operational input and measured outcome gates remain open.'
]
(HERE/'assessment.json').write_text(json.dumps(new,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'objectives':new['objectives'],'analytics':new['analytics'],'aggregate':new['aggregate'],'changes':[c['id'] for c in new['changes']]},ensure_ascii=False))
