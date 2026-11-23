"""Pipeline value (A) and cost-based planning amount (B), 23 Nov 2026. Offline, read-only, retrospective
(every month was inspected before). Nothing here changes mean_6 (decision 017) or authorizes a purchase.

Data and series (identical to outputs/large_document_split_20261111): retained itemized sales, contracts excluded,
eligible net 638,015,351.53 PHP, months 2020-01..2026-09 (81). Documents (month, DR) with net >= 500,000 PHP are
'large'; everything else, incl. rows without a DR, is 'base'. Total = base + large. Lead 1, origins index >= 23
(targets 2022-01..2026-09, 57 cases). Reference R0 = mean_6 of the total.

SELF-CHECK (stop if it fails): R0 must reproduce the registered split-study result, WAPE 49.7% and bias -10.8%
(each within 0.05 points after rounding to one decimal).

A. What would knowing large orders in advance be worth? (descriptive bounds; no win rule, no adoption)
  A1 perfect pipeline: mean_6(base) + the target month's actual large total (amount and timing known).
  A2 timing only: mean_6(base) + [if the target month has a large order: median of the non-zero monthly large
     totals in the previous 24 months (0 if none); else 0].
  Report WAPE, bias and share of R0 absolute error removed, overall and in each half of the 57 cases.
  A1 is an upper bound requiring order records the client does not hold; A2 needs dated order notices.

B. Planning amount by cost ratio (scenario table; costs are not client-approved).
  At each origin, past ratios r = actual / R0 forecast are taken only from earlier cases whose target month is at or
  before the origin (cases from origin 23 on; at least 12 required). Planning amount at level tau =
  R0 forecast x linear-interpolation tau-quantile of those ratios. Levels tau = critical ratio cu / (cu + co) for
  under:over cost ratios 1:1, 1.5:1, 2:1, 4:1, 9:1 (tau 0.5, 0.6, 0.667, 0.8, 0.9).
  Evaluation months 2024-01..2026-09 (33). For each tau: coverage = share of months with actual <= amount;
  pinball loss of the amount vs pinball loss of the plain R0 forecast used as the amount.
  CALIBRATED if coverage is within tau +/- 10 points; HELPS if its pinball loss is lower than plain R0 in both
  halves of the 33 months. Each level is judged on its own; one execution.

Run from repo root:  python -X utf8 outputs/pipeline_value_planning_20261123/run.py
"""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
from datetime import date
import csv, hashlib, importlib.util, io, json, statistics as st, sys

RULES = __doc__.split('Run from')[0]
ROOT = Path.cwd(); OUT = ROOT / 'outputs/pipeline_value_planning_20261123'
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv'); assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes()); contract = json.loads((pkg / 'publication_contract.json').read_bytes())
m.validate_inputs(master, receipt, contract)
items = m.gold_candidates(assessed, receipt, bundle['files'])['itemized']
el = [r for r in items if r['is_net_sales_technically_eligible']]
assert len(items) == 40171 and sum(Decimal(str(r['net_sales'])) for r in el) == Decimal('638015351.53')

doc, nodr = defaultdict(float), defaultdict(float)
for r in el:
    d = r['date_delivered']; d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
    ym = f'{d.year}-{d.month:02d}'
    if not ('2020-01' <= ym <= '2026-09'): continue
    if r['dr_number']: doc[(ym, r['dr_number'])] += float(r['net_sales'])
    else: nodr[ym] += float(r['net_sales'])
months = sorted({p for p, _ in doc} | set(nodr)); assert len(months) == 81
base, large = defaultdict(float, nodr), defaultdict(float)
for (p, _), v in doc.items(): (large if v >= 500_000 else base)[p] += v
B = [base[p] for p in months]; L = [large[p] for p in months]; T = [b + l for b, l in zip(B, L)]
mean6 = lambda y, o: sum(y[o-5:o+1]) / 6
def q(vals, p): s = sorted(vals); pos = p * (len(s) - 1); lo = int(pos); hi = min(lo + 1, len(s) - 1); return s[lo] + (s[hi] - s[lo]) * (pos - lo)
def score(pairs):
    act = sum(abs(a) for _, a in pairs)
    return dict(cases=len(pairs), wape=round(100 * sum(abs(f - a) for f, a in pairs) / act, 2), bias=round(100 * sum(f - a for f, a in pairs) / act, 2))

origins = list(range(23, len(months) - 1)); assert len(origins) == 57
R0 = {o: mean6(T, o) for o in origins}
ref = score([(R0[o], T[o+1]) for o in origins])
check = round(ref['wape'], 1) == 49.7 and round(ref['bias'], 1) == -10.8
res = dict(rules_sha256=hashlib.sha256(RULES.encode('utf-8')).hexdigest(), self_check=dict(passed=check, reference=ref))
if not check:
    (OUT / 'results.json').write_text(json.dumps(res, indent=1)); sys.exit('SELF-CHECK FAILED: stopped before scoring A or B')

# ---------- A
def a2(o):
    t = o + 1
    if L[t] <= 0: return mean6(B, o)
    nz = [v for v in L[max(0, t-24):t] if v > 0]
    return mean6(B, o) + (st.median(nz) if nz else 0.0)
variants = {'A1_perfect_pipeline': lambda o: mean6(B, o) + L[o+1], 'A2_timing_only': a2}
half = len(origins) // 2; halves = (origins[:half], origins[half:])
ref_err = lambda os: sum(abs(R0[o] - T[o+1]) for o in os)
A = {}
for k, f in variants.items():
    err = lambda os: sum(abs(f(o) - T[o+1]) for o in os)
    A[k] = dict(**score([(f(o), T[o+1]) for o in origins]), error_removed_pct=round(100 * (1 - err(origins) / ref_err(origins)), 1),
                by_half=[dict(**score([(f(o), T[o+1]) for o in h]), reference=score([(R0[o], T[o+1]) for o in h])) for h in halves])
res['A'] = A

# ---------- B
ev = [o for o in origins if months[o+1] >= '2024-01']; assert len(ev) == 33 and months[ev[-1]+1] == '2026-09'
def pinball(f, a, tau): return tau * (a - f) if a >= f else (1 - tau) * (f - a)
levels = {'1:1': .5, '1.5:1': .6, '2:1': 2/3, '4:1': .8, '9:1': .9}
hb = len(ev) // 2; evh = (ev[:hb], ev[hb:])
Bres = {}
for name, tau in levels.items():
    amt = {}
    for o in ev:
        past = [T[p+1] / R0[p] for p in origins if p + 1 <= o]
        assert len(past) >= 12
        amt[o] = R0[o] * q(past, tau)
    loss = lambda os, g: sum(pinball(g(o), T[o+1], tau) for o in os) / len(os)
    cov = 100 * sum(T[o+1] <= amt[o] for o in ev) / len(ev)
    halves_help = [loss(h, amt.get) < loss(h, R0.get) for h in evh]
    Bres[name] = dict(tau=round(tau, 3), coverage_pct=round(cov, 1), calibrated=abs(cov - 100 * tau) <= 10,
                      pinball_amount=round(loss(ev, amt.get)), pinball_plain_mean6=round(loss(ev, R0.get)),
                      helps_both_halves=all(halves_help), mean_amount_php=round(st.mean(amt.values())),
                      mean_plain_mean6_php=round(st.mean(R0[o] for o in ev)),
                      next_month_2026_10_php=round(mean6(T, 80) * q([T[p+1] / R0[p] for p in origins], tau)))
res['B'] = Bres
res['B_next_month_mean6_php'] = round(mean6(T, 80))
(OUT / 'results.json').write_text(json.dumps(res, indent=1)); print(json.dumps(res, indent=1))
