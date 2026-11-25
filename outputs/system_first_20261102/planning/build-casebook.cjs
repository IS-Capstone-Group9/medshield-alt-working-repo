// Offline synthetic verification only. Never a dashboard analytical source.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {inventoryPolicyScenario}=require('../../../backend/src/inventoryPolicyScenario.ts');
const {solvePlanningScenario}=require('../../../backend/src/planningScenario.ts');
const {reviewDatedPlan}=require('../../../backend/src/datedPlanReview.ts');
const {selectDatedPlan}=require('../../../backend/src/datedPlanSelection.ts');
const {allocateWeighted,planningWeights,planningPriority}=require('../../../backend/src/weightedPlanning.ts');
const root=path.resolve(__dirname,'../../..');
const out=path.join(root,'outputs','analytical_closeout_20261123','planning-casebook');
const cases=[];let checks=0;
function eq(a,b){assert.deepEqual(a,b);checks++;}
const scope={sector:'All',territory:'all'},checksum='synthetic_system_first_planning_v1';
const shortlist=products=>({source:{checksum},scope,products:products.map(product=>({product}))});
const policyInput={annual_demand:10000,order_cost:2,holding_cost:.16,lead_days:10,on_order:50,backorders:10,shelf_life_days:2};
const policy=inventoryPolicyScenario(policyInput,{stock:100,reserve:20,pack:100,pack_cost_cents:10000,max_packs:4},49999);
// Independent expected lot: enumerate integer packs, not the production adjacent-candidate rule.
let best={packs:0,cost:Infinity};for(let packs=1;packs<=1000;packs++){const q=packs*100,cost=20000/q+.08*q;if(cost<best.cost)best={packs,cost};}
eq(policy.economic_lot_packs,best.packs);eq(policy.annual_ordering_and_cycle_holding_cost,best.cost);
eq(policy.continuous_eoq_units,500);eq(policy.reorder_point_units,294);eq(policy.inventory_position_units,140);
eq(policy.budget_covers_single_lot,false);eq(policy.supplier_covers_single_lot,false);eq(policy.eoq_lot_exceeds_gross_shelf_capacity,true);
cases.push({id:'eoq_rop_budget_supplier_shelf',classification:'synthetic_entered_assumptions',input:policyInput,result:policy,expected:{lot_packs:5,annual_ordering_cycle_cost_php:80,rop_units:294,inventory_position:140},baseline:'EOQ compares integer-pack costs; reorder position is separate from allocation'});
const products=['Synthetic A','Synthetic B','Synthetic C'];
const allocationPolicy={...policyInput,on_order:0,backorders:0,shelf_life_days:365};
const base={checksum,acknowledged:true,horizon:1,budget:10,minimum_pct:0,allocation_method:'weighted',revenue_weight:100,growth_weight:0,outbreak_weight:0,capacity_unit_label:'entered units',purchase_capacity_units:3,
 items:products.map((product,i)=>({...allocationPolicy,product,demand:1,stock:0,reserve:0,pack:1,pack_cost:i?5:6,max_packs:1,revenue_score:i?50:60,unit_label:'entered units'}))};
// Exhaust all eight pack vectors independently for each budget/capacity/minimum cell.
for(const budget of [0,5,10,16])for(const capacity of [0,1,2,3])for(const minimum of [0,100]){
 const input={...base,budget,purchase_capacity_units:capacity,minimum_pct:minimum};const result=solvePlanningScenario(input,shortlist(products));
 let optimum=-1;for(let mask=0;mask<8;mask++){const counts=[mask&1,(mask>>1)&1,(mask>>2)&1],spend=counts[0]*6+counts[1]*5+counts[2]*5;
  if(spend>budget||counts.reduce((a,b)=>a+b,0)>capacity||minimum===100&&counts.some(n=>!n))continue;
  optimum=Math.max(optimum,counts[0]*60+counts[1]*50+counts[2]*50);}
 eq(result.status,optimum<0?'infeasible':'scenario_allocation');
 if(optimum>=0){eq(Math.round(result.optimization.weighted_fulfillment_pct*160/100),optimum);eq(result.optimization.proof_status,'optimal');
  eq(result.baseline_mean_fulfillment_pct,0);eq(result.assumptions.procurement_execution_approved,false);assert.ok(result.spent<=budget);checks++;
  eq(result.rows.reduce((sum,r)=>sum+r.purchase_units,0)<=capacity,true);}
 cases.push({id:`weighted_budget${budget}_capacity${capacity}_minimum${minimum}`,classification:'synthetic_entered_assumptions',input,result,independent_optimum_priority_sum:optimum,enumerated_pack_vectors:8});
}
const weights=planningWeights(base),limitedItems=base.items.map(row=>({...row,available:0,pack_cost_cents:row.pack_cost*100,purchase_packs:0,fulfilled:0,priority:planningPriority(row,weights)}));
const limited=allocateWeighted(limitedItems,1000,0);eq(limited.proof_status,'feasible_bound');eq(limited.weighted_fulfillment_pct<=62.5&&limited.upper_bound_pct>=62.5,true);
cases.push({id:'weighted_zero_node_limit',classification:'synthetic_entered_assumptions',input:base,result:limited,selected_packs:limitedItems.map(r=>r.purchase_packs),limitation:'Feasible incumbent only; certified bound encloses enumerated 62.5% optimum.'});
const dates=['2026-09-28','2026-09-29','2026-09-30'];
function dated(){return {acknowledged:true,snapshot:{schema_version:1,classification:'entered_unverified_operating_snapshot',checksum,scope,as_of:dates[0],input_reference:'synthetic_casebook_v1',purchase_budget:10,products:[{product:'Synthetic A',unit_label:'entered units',stock_total:0,protected_reserve:0,batches:[],receipts:[],horizon_end:dates[2],demand_calendar:dates.map(date=>({date,units:2})),proposed_receipts:[{receipt_id:'P',units:6,expected_on:dates[0],expires_on:'2026-10-01'}],purchase_constraints:{units_per_pack:2,pack_cost:3,supplier_max_packs:3,maximum_projected_expired_units:0,minimum_fulfillment_pct:100,selection_max_packs:3,selection_weight:100}}]}};}
const variants=[['feasible',()=>{},6,0,'DATED_FIXED_PLAN_FEASIBLE'],['no_purchase',b=>b.snapshot.products[0].proposed_receipts=[],0,0,'DATED_FIXED_PLAN_INFEASIBLE'],['tight_budget',b=>b.snapshot.purchase_budget=8,6,0,'DATED_FIXED_PLAN_INFEASIBLE'],['supplier_bound',b=>b.snapshot.products[0].purchase_constraints.supplier_max_packs=2,6,0,'DATED_FIXED_PLAN_INFEASIBLE'],['late_receipt',b=>b.snapshot.products[0].proposed_receipts[0].expected_on=dates[1],4,0,'DATED_FIXED_PLAN_INFEASIBLE'],['expiry_at_start',b=>b.snapshot.products[0].proposed_receipts[0].expires_on=dates[1],2,4,'DATED_FIXED_PLAN_INFEASIBLE'],['reserve_bound',b=>{const p=b.snapshot.products[0];p.stock_total=2;p.protected_reserve=2;p.batches=[{batch_id:'R',units:2,received_on:'2026-09-01',expires_on:'2026-10-02',disposition:'released'}];p.proposed_receipts=[];},0,0,'DATED_FIXED_PLAN_INFEASIBLE'],['zero_capacity',b=>{b.snapshot.purchase_capacity_units=0;b.snapshot.capacity_unit_label='entered units';},6,0,'DATED_FIXED_PLAN_INFEASIBLE']];
for(const [id,mutate,fulfilled,expired,status] of variants){const input=dated();mutate(input);const result=reviewDatedPlan(input,shortlist(['Synthetic A']),dates[0]);
 eq(result.status,status);eq(result.rows[0].candidate.fulfilled_units,fulfilled);eq(result.rows[0].candidate.projected_expired_units,expired);eq(result.rows[0].baseline.fulfilled_units,0);eq(result.procurement_execution_approved,false);
 cases.push({id:'dated_'+id,classification:'synthetic_entered_assumptions',input,result,independent_expected:{fulfilled,expired,status},convention:'Arrive at start of expected date; expire at start of expiry date; reserve protected; unmet demand not carried.'});}
const selected=selectDatedPlan(dated(),shortlist(['Synthetic A']),dates[0]);eq(selected.proof_status,'optimal');eq(selected.spend_php,'9.00');eq(selected.weighted_fulfillment_pct,100);eq(selected.full_plan_verification_status,'DATED_FIXED_PLAN_FEASIBLE');
cases.push({id:'dated_selection',classification:'synthetic_entered_assumptions',result:selected,independent_expected:'Only 3 packs covers all 6 entered units; cost is 3*PHP3=PHP9. Optimum applies to one fixed date slot and 0..3 packs only.'});
const bound=selectDatedPlan(dated(),shortlist(['Synthetic A']),dates[0],0);eq(bound.proof_status,'feasible_bound');eq(bound.secondary_minimum_spend_proved,false);
cases.push({id:'dated_selection_zero_node_limit',classification:'synthetic_entered_assumptions',result:bound});
const files=['outputs/system_first_20261102/planning/build-casebook.cjs','backend/src/planningScenario.ts','backend/src/inventoryPolicyScenario.ts','backend/src/weightedPlanning.ts','backend/src/inventoryFeasibility.ts','backend/src/datedPlanReview.ts','backend/src/datedPlanSelection.ts','frontend/services/api/prescriptive-planning-runtime.ts','frontend/services/api/operating-input-review.ts'];
const rows=[['case_id','classification','status','spend_php','fulfillment_pct','proof_status','procurement_approved'],...cases.map(c=>[c.id,c.classification,c.result.status??c.result.policy,c.result.spend_php??c.result.spent??'',c.result.weighted_fulfillment_pct??c.result.mean_fulfillment_pct??'',c.result.proof_status??c.result.optimization?.proof_status??'',false])];
const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n')+'\n';
eq(csv.trim().split('\n').length,cases.length+1);
const evidence={status:'PASS_SYNTHETIC_PLANNING_CASEBOOK',checked_at:new Date().toISOString(),timezone:'Asia/Manila',checks,cases,source_identity:{type:'synthetic_no_business_records',checksum},source_hashes:Object.fromEntries(files.map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(path.resolve(root,f))).digest('hex')])),limitations:['Offline numerical rerun; signed-in UI and API checks are recorded separately.','No verified operating inventory, supplier, lead-time or expiry facts; no procurement execution or measured benefit.','Ordinary expiry screen is advisory; dated FEFO semantics and terminal censoring remain explicit.']};
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'casebook.csv'),csv);
fs.writeFileSync(path.join(out,'casebook.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({status:evidence.status,cases:cases.length,checks:evidence.checks,csv_rows:cases.length,actual_browser:false}));
