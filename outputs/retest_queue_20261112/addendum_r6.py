"""Queued re-test addendum R6, registered 13 Nov 2026 BEFORE any month after 2026-09 exists. Frozen like run.py.

Source of the candidate: exploratory O4 study (outputs/o4_prescriptive_policy_20261113), where the policy was calibrated
and held 34-39% less stock than a uniform months-of-cover rule on inspected months (that rule failed as written there).

R6 Data-driven order-up-to policy for A-class product families, monthly review, supplier lead time 14 days.
   Families: A-class of the prior calendar year (cumulative 80% of positive yearly net PHP), from the --families input.
   Class: prior-year CV of 12 monthly values, X <= 0.5 < Y <= 1.0 < Z. Service target q: X and Y 0.95, Z 0.90.
   P = 1 + 14/30 months. Lead-time demand LTD(o) = y[o+1] + (P - 1) * y[o+2].
   S(o) = P * mean_6(o) + q-quantile (numpy linear) of the family's last 24 known errors LTD(s) - P * mean_6(s),
   s + 2 <= o, minimum 12 errors, else the family is skipped at that origin.
   Scored origins: o with period(o) >= 2026-09, so every scored LTD lies wholly in months after 2026-09.
   Needs at least 12 scored origins, else PENDING.
   Pass, both required:
   (a) pooled cycle service (share of family-origins with LTD <= S) within +/-5 points of the pooled target;
   (b) total policy stock (sum of S) at least 10% below the stock of the smallest uniform rule S = k * mean_6
       (one k for all families, k from 0.50 to 24.00 in steps of 0.01) whose pooled cycle service is at least the
       policy's, in each half of the scored origins (split at the middle origin). No such k counts as a pass for (b).
   A pass makes the policy a candidate only; procurement use still needs verified costs, units, stock and approval.
Inputs: --families CSV with columns family, period (YYYY-MM), net_php (same mapping and export as R3).
Run from repo root:  python -X utf8 outputs/retest_queue_20261112/addendum_r6.py --families <file>
"""
from pathlib import Path
from collections import defaultdict
import argparse, csv, hashlib, importlib.util, json
import numpy as np

REGISTRATION = __doc__
spec = importlib.util.spec_from_file_location('queue', Path(__file__).with_name('run.py')); q = importlib.util.module_from_spec(spec); spec.loader.exec_module(q)
P, TARGET = 1 + 14 / 30, {'X': .95, 'Y': .95, 'Z': .90}

def evaluate(rows):
    periods = sorted({r['period'] for r in rows})
    if not q.consecutive(periods): raise SystemExit('Family export has missing months')
    ix = {p: i for i, p in enumerate(periods)}; N = len(periods)
    fam = defaultdict(lambda: np.zeros(N))
    for r in rows: fam[r['family']][ix[r['period']]] += float(r['net_php'])
    origins = [o for o in range(N - 2) if periods[o] >= q.CUTOFF and o >= 23]
    if len(origins) < q.MIN_CASES: return f'PENDING ({len(origins)}/{q.MIN_CASES} scored origins)'
    m6 = lambda y, o: float(np.mean(y[o-5:o+1])); ltd = lambda y, o: float(y[o+1] + (P - 1) * y[o+2])
    def classes(year):
        cols = [ix[p] for p in periods if p.startswith(str(year))]
        val = sorted(((float(y[cols].sum()), k) for k, y in fam.items() if y[cols].sum() > 0), reverse=True)
        tot, run, out = sum(v for v, _ in val), 0.0, {}
        for v, k in val:
            if run < .8 * tot:
                ys = fam[k][cols]; cv = float(np.std(ys) / np.mean(ys)); out[k] = 'X' if cv <= .5 else 'Y' if cv <= 1 else 'Z'
            run += v
        return out
    cases = []
    for o in origins:
        for k, c in classes(int(periods[o][:4]) - 1).items():
            y = fam[k]; errs = [ltd(y, s) - P * m6(y, s) for s in range(5, o - 1)][-24:]
            if len(errs) < 12: continue
            cases.append((o, TARGET[c], m6(y, o), P * m6(y, o) + float(np.quantile(errs, TARGET[c])), ltd(y, o)))
    def part(cs):
        a = np.array([x[4] for x in cs]); S = np.array([x[3] for x in cs]); D = np.array([x[2] for x in cs])
        svc = float(np.mean(a <= S))
        for k in np.arange(.5, 24.0001, .01):
            if np.mean(a <= k * D) >= svc:
                return dict(cases=len(cs), service=svc, policy_stock=float(S.sum()), cover_k=float(k),
                            saving=1 - float(S.sum()) / float((k * D).sum()))
        return dict(cases=len(cs), service=svc, policy_stock=float(S.sum()), cover_k=None, saving=None)
    mid = origins[len(origins) // 2]
    halves = [part([x for x in cases if x[0] < mid]), part([x for x in cases if x[0] >= mid])]
    svc = float(np.mean([x[4] <= x[3] for x in cases])); tgt = float(np.mean([x[1] for x in cases]))
    a_ok = abs(svc - tgt) <= .05; b_ok = all(h['saving'] is None or h['saving'] >= .10 for h in halves)
    return dict(scored_origins=len(origins), family_origins=len(cases), service=svc, target=tgt, halves=halves,
                passes=bool(a_ok and b_ok))

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--families', required=True); a = ap.parse_args()
    rows = list(csv.DictReader(open(a.families, encoding='utf-8')))
    print(json.dumps(dict(registration_sha256=hashlib.sha256(REGISTRATION.encode()).hexdigest(), R6=evaluate(rows)), indent=1))
