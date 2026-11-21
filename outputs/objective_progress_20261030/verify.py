"""Verify unchanged original coverage denominator, arithmetic and evidence hashes."""
import hashlib
import json
from fractions import Fraction
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
read = lambda p: json.loads(p.read_text(encoding='utf-8'))
new = read(HERE/'assessment.json')
old = read(ROOT/'outputs/objective_progress_20261027/assessment.json')
checks = 0
def check(value):
    global checks
    assert value
    checks += 1

check(new['rubric'] == old['rubric'])
check(new['weights'] == old['weights'])
check(len(new['clauses']) == 33)
check([(c['id'],c['requirement'],c['maximum']) for c in new['clauses']] ==
      [(c['id'],c['requirement'],c['maximum']) for c in old['clauses']])
check(new['previous_aggregate'] == old['aggregate'])
changed = {c['id'] for c,o in zip(new['clauses'],old['clauses']) if c['score'] != o['score']}
check(changed == {'O4.04','O4.05'})
scores = {c['id']:Fraction(str(c['score'])) for c in new['clauses']}
for clause in new['clauses']:
    check(clause['score'] in [0,.5,1])
    check(clause['previous_score'] == next(c['score'] for c in old['clauses'] if c['id']==clause['id']))
    check(bool(clause['rationale']) and bool(clause['remaining_exit']) and bool(clause['owner']))
    check(clause['whole_objective_accepted'] is False)
    for name in clause['evidence']:
        check((ROOT/name).is_file())
for kind in ['objectives','analytics']:
    check(list(new[kind]) == list(old[kind]))
    for key,group in new[kind].items():
        check(group['clauses'] == old[kind][key]['clauses'])
        check(group['maximum'] == old[kind][key]['maximum'])
        total=sum(scores[k] for k in group['clauses'])
        check(float(total) == group['points'])
        check(round(float(total/group['maximum']*100),1) == group['percentage'])
check(sum(scores.values()) == Fraction(25,2))
check(new['aggregate']['points'] == 12.5 and new['aggregate']['maximum'] == 33)
check(new['aggregate']['percentage'] == 37.9)
check(new['fully_demonstrated_original_objectives'] == new['formal_original_objectives_accepted'] == 0)
check(new['clause_status_counts'] == {'demonstrated':1,'partial':23,'not_demonstrated':9})
for name,digest in new['source_sha256'].items():
    check(hashlib.sha256((ROOT/name).read_bytes()).hexdigest() == digest)
test = read(HERE/'targeted-tests.json')
check(test['exit_code']==0 and test['passed']==24 and test['failed']==0)
report = {'status':'PASS_ORIGINAL_33_CLAUSE_REASSESSMENT','checks':checks,
 'source_hashes_verified':len(new['source_sha256']), 'clauses':33,
 'changed_clauses':sorted(changed),'aggregate_points':12.5,'maximum':33,
 'percentage':37.9,'acceptance_or_operational_approval_created':False}
(HERE/'verification.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report))
