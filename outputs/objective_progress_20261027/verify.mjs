import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const directory=dirname(fileURLToPath(import.meta.url)),root=resolve(directory,'../..');
const read=path=>JSON.parse(readFileSync(path,'utf8'));
const assessment=read(resolve(directory,'assessment.json'));
const previous=read(resolve(root,'outputs/objective_finish_plan_20261026/assessment.json'));
const original=read(resolve(root,'outputs/analytics_paper_gap_review_20261025/objective-scorecard.json'));
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
const clauses=assessment.clauses,scores=new Map(clauses.map(c=>[c.id,c.score]));
assert.equal(clauses.length,33);assert.equal(scores.size,33);
assert.deepEqual([...scores.keys()].sort(),Object.keys(previous.points_by_clause).sort());
const originals=original.objectives.flatMap(o=>o.clauses);
for(const c of clauses){
  assert.ok([0,.5,1].includes(c.score));assert.equal(c.maximum,1);assert.equal(c.whole_objective_accepted,false);
  assert.equal(c.previous_score,previous.points_by_clause[c.id]);
  assert.equal(c.requirement,originals.find(old=>old.id===c.id).requirement);
  assert.ok(c.rationale.length>30&&c.remaining_exit.length>10&&c.owner.length>0&&c.evidence.length>0);
  for(const path of c.evidence)assert.ok(existsSync(resolve(root,path)),path);
}
function checkAggregate(a){
  assert.equal(new Set(a.clauses).size,a.clauses.length);
  const halves=a.clauses.reduce((n,id)=>{assert.ok(scores.has(id));return n+2*scores.get(id)},0);
  assert.equal(a.points,halves/2);assert.equal(a.maximum,a.clauses.length);
  assert.equal(a.percentage,Math.round(halves*500/a.maximum)/10);
}
checkAggregate(assessment.aggregate);assert.equal(assessment.aggregate.points,11.5);assert.equal(assessment.aggregate.percentage,34.8);
assert.deepEqual(Object.values(assessment.objectives).map(a=>a.maximum),[5,7,8,8,5]);
for(const [name,a] of Object.entries(assessment.objectives)){
  assert.deepEqual(a.clauses,clauses.filter(c=>c.id.startsWith(name+'.')).map(c=>c.id));checkAggregate(a);
}
assert.deepEqual(Object.values(assessment.objectives).map(a=>a.percentage),[60,42.9,25,25,30]);
assert.deepEqual(Object.values(assessment.analytics).map(a=>a.percentage),[50,50,27.8,25]);
for(const [name,a] of Object.entries(assessment.analytics)){
  assert.deepEqual(a.clauses,previous.analytics[name].clauses);checkAggregate(a);
}
const changes=clauses.filter(c=>c.score!==c.previous_score);
assert.deepEqual(changes.map(c=>c.id),['O1.01','O2.06','O3.01']);
assert.deepEqual(changes.map(c=>[c.previous_score,c.score]),[[.5,1],[0,.5],[0,.5]]);
assert.deepEqual(assessment.changes.map(c=>c.id),changes.map(c=>c.id));
assert.equal(assessment.fully_demonstrated_original_objectives,0);
assert.ok(Object.values(assessment.objectives).every(a=>a.points<a.maximum));
assert.deepEqual(assessment.clause_status_counts,{demonstrated:1,partial:21,not_demonstrated:11});
let hashes=0;
for(const [path,digest] of Object.entries(assessment.source_sha256)){assert.equal(hash(resolve(root,path)),digest,path);hashes++}
const approval=read(resolve(directory,'user-acceptance.json'));
assert.equal(approval.provisional,true);assert.equal(approval.operational_runtime_activation,false);
assert.equal(approval.operational_error_limits_supplied,false);assert.equal(approval.client_CEO_identity_or_signature_inferred,false);
assert.equal(approval.artifact_sha256,hash(resolve(root,'outputs/bupiright_research_connection_20261027/artifact.json')));
let links=0;
for(const match of readFileSync(resolve(directory,'README.md'),'utf8').matchAll(/\]\(([^)]+)\)/g)){
  const target=match[1];if(target==='verification.json')continue;
  assert.ok(existsSync(resolve(directory,target)),target);links++;
}
const result={status:'PASS_UNCHANGED_33_CLAUSE_RUBRIC_AND_SEPARATE_ARITHMETIC',checked_at:new Date().toISOString(),
  clauses:33,changed_clauses:changes.map(c=>c.id),aggregate:'11.5/33 = 34.8%',
  objective_rates:Object.fromEntries(Object.entries(assessment.objectives).map(([k,v])=>[k,v.percentage])),
  analytics_rates:Object.fromEntries(Object.entries(assessment.analytics).map(([k,v])=>[k,v.percentage])),
  inherited_evidence_hashes_checked:hashes,local_links_checked:links,
  assessment_sha256:hash(resolve(directory,'assessment.json')),verifier_sha256:hash(fileURLToPath(import.meta.url)),
  review:'Separate JavaScript recomputation; same-agent evidence/semantic self-review. No new runtime/model/warehouse test.'};
writeFileSync(resolve(directory,'verification.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));
