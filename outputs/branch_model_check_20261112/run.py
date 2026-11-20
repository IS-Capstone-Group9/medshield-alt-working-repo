"""Reliability check of proposed four-branch models, 12 Nov 2026. Offline, read-only, retrospective, EXPLORATORY.

All months were inspected by earlier studies, so these are not registered evidence. Rules fixed before first run.
Data: eligible signed net PHP, original itemized, 2020-01..2026-09 (81 months), family mapping v1 candidate.
No-peeking: every forecast/quantile at origin o uses only actuals up to o.

D1 Syntetos-Boylan (ADI 1.32 / CV2 0.49) per family, window 2020-22 vs 2023-25 (families with >=6 positive months in both).
   Pass: >= 60% of families keep their class.
D2 Pareto concentration: Spearman rank correlation of family yearly value, year Y vs Y+1, 2020..2025.
   Pass: mean rho >= 0.70 and top-20% families' share varies <= 10 points across years.
G1 Change point in mean of log monthly total (single CUSUM split, permutation p, 2000 shuffles, seed 20261112).
   Pass: p < 0.05 AND the split found on data to 2025-09 lies within 3 months of the full-data split.
P1 Theta (statsmodels ThetaModel, period 12) vs mean_6, total and routine, leads 1/3/6, targets 2022-01+.
   Pass: standard win rule (block bootstrap 90% interval < 0, |bias| <= 5%, both halves better).
P2 Rolling conformal 80% interval around mean_6: half-width = 80th pct of the last 24 known |errors| at that lead.
   Pass: coverage 75-85% at every lead (total and routine).
R1 Newsvendor / order-up-to calibration, families, lead-time demand over 1 and 3 months: level = mean_6*L +
   q-quantile of last 24 known lead-time errors, q in {0.50, 0.80, 0.90, 0.95}. Families A-class in the prior year.
   Pass: achieved service within +/-5 points of q for every q (both lead times).
Run from repo root:  python -X utf8 outputs/branch_model_check_20261112/run.py
"""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
from datetime import date
import csv, hashlib, importlib.util, io, json, random, statistics as st, warnings
import numpy as np
from scipy.stats import spearmanr
from statsmodels.tsa.forecasting.theta import ThetaModel

warnings.filterwarnings('ignore')
REGISTRATION = __doc__.split('Run from')[0]
ROOT = Path.cwd(); OUT = ROOT / 'outputs/branch_model_check_20261112'
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv'); assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes()); contract = json.loads((pkg / 'publication_contract.json').read_bytes())
m.validate_inputs(master, receipt, contract)
el = [r for r in m.gold_candidates(assessed, receipt, bundle['files'])['itemized'] if r['is_net_sales_technically_eligible']]
assert sum(Decimal(str(r['net_sales'])) for r in el) == Decimal('638015351.53')
family = {r['recorded_label']: r['family_v1'] for r in csv.DictReader(
    (ROOT / 'outputs/product_family_draft_20261111/family_mapping_v1_candidate.csv').open(encoding='utf-8'))}

rows = []
for r in el:
    d = r['date_delivered']; d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10]); ym = f'{d.year}-{d.month:02d}'
    if '2020-01' <= ym <= '2026-09': rows.append((ym, r['dr_number'], family[r['normalized_product']], float(r['net_sales'])))
months = sorted({p for p, *_ in rows}); ix = {p: i for i, p in enumerate(months)}; N = len(months); assert N == 81
doc = defaultdict(float)
for p, dr, _, v in rows:
    if dr: doc[(p, dr)] += v
S = {k: np.zeros(N) for k in ('total', 'routine')}
F = defaultdict(lambda: np.zeros(N))
for p, dr, f, v in rows:
    S['total'][ix[p]] += v; F[f][ix[p]] += v
    if not (dr and doc[(p, dr)] >= 500_000): S['routine'][ix[p]] += v
res = {'registration_sha256': hashlib.sha256(REGISTRATION.encode()).hexdigest(), 'families': len(F)}
mean6 = lambda y, o: float(np.mean(y[o-5:o+1]))
cols = lambda a, b: [ix[p] for p in months if a <= p[:4] <= b]

# ---- D1 Syntetos-Boylan stability
def sb(y):
    pos = y[y > 0]
    if len(pos) < 6: return None
    adi, cv2 = len(y) / len(pos), (np.std(pos) / np.mean(pos)) ** 2
    return ('intermittent' if cv2 < .49 else 'lumpy') if adi > 1.32 else ('smooth' if cv2 < .49 else 'erratic')
pairs = [(sb(y[cols('2020', '2022')]), sb(y[cols('2023', '2025')])) for y in F.values()]
pairs = [p for p in pairs if None not in p]
kept = float(np.mean([a == b for a, b in pairs]))
res['D1_syntetos_boylan'] = dict(families=len(pairs), kept_share=kept, passes=kept >= .6,
                                 classes_2023_25={c: sum(b == c for _, b in pairs) for c in ('smooth', 'erratic', 'intermittent', 'lumpy')})

# ---- D2 Pareto stability
yv = {Y: {k: float(y[cols(str(Y), str(Y))].sum()) for k, y in F.items()} for Y in range(2020, 2026)}
rhos = [float(spearmanr([yv[Y][k] for k in F], [yv[Y+1][k] for k in F]).statistic) for Y in range(2020, 2025)]
def top20(Y):
    v = sorted((x for x in yv[Y].values() if x > 0), reverse=True); return sum(v[:max(1, len(v) // 5)]) / sum(v)
shares = [top20(Y) for Y in range(2020, 2026)]
res['D2_pareto'] = dict(rhos=rhos, mean_rho=float(np.mean(rhos)), top20_shares=shares,
                        passes=bool(np.mean(rhos) >= .7 and max(shares) - min(shares) <= .10))

# ---- G1 change point
def split(y):
    best, at = -1, None
    for k in range(6, len(y) - 6):
        g = abs(y[:k].mean() - y[k:].mean()) * np.sqrt(k * (len(y) - k) / len(y))
        if g > best: best, at = g, k
    return best, at
ly = np.log(np.maximum(S['total'], 1)); stat, at = split(ly)
rng = np.random.default_rng(20261112); null = [split(rng.permutation(ly))[0] for _ in range(2000)]
p = float(np.mean([n >= stat for n in null])); _, at2 = split(ly[:ix['2025-09'] + 1])
res['G1_change_point'] = dict(split_month=months[at], p=p, split_month_to_2025_09=months[at2],
                              mean_before=float(np.exp(ly[:at].mean())), mean_after=float(np.exp(ly[at:].mean())),
                              passes=bool(p < .05 and abs(at - at2) <= 3))

# ---- P1 Theta vs mean_6
def winrule(diff, bias):
    r, means, n = random.Random(20261112), [], len(diff)
    for _ in range(2000):
        s = []
        while len(s) < n:
            i = r.randrange(n); s.extend(diff[i:i+6])
        means.append(st.mean(s[:n]))
    means.sort(); h = n // 2
    return dict(boot90=[means[100], means[1899]], passes=bool(means[1899] < 0 and abs(bias) <= .05
                and sum(diff[:h]) < 0 and sum(diff[h:]) < 0))
def theta(y, o, h):
    return float(np.asarray(ThetaModel(y[:o+1], period=12).fit().forecast(h))[-1])
TG = [i for i, pm in enumerate(months) if pm >= '2022-01']
p1 = {}
for sname, y in S.items():
    for h in (1, 3, 6):
        eT, eM, bT, A = [], [], 0.0, 0.0
        for t in TG:
            o = t - h; ft, fm = theta(y, o, h), mean6(y, o)
            eT.append(abs(ft - y[t])); eM.append(abs(fm - y[t])); bT += ft - y[t]; A += abs(y[t])
        p1[f'{sname}_lead{h}'] = dict(theta_wape=sum(eT) / A, mean6_wape=sum(eM) / A, theta_bias=bT / A,
                                     **winrule([a - b for a, b in zip(eT, eM)], bT / A))
res['P1_theta'] = p1; res['P1_theta']['passes'] = any(v['passes'] for v in p1.values())

# ---- P2 rolling conformal 80%
p2 = {}
for sname, y in S.items():
    for h in (1, 3, 6):
        cov = []
        for t in TG:
            o = t - h
            known = [abs(y[q+h] - mean6(y, q)) for q in range(5, o - h + 1)][-24:]
            if len(known) < 12: continue
            cov.append(abs(y[t] - mean6(y, o)) <= np.quantile(known, .8))
        p2[f'{sname}_lead{h}'] = dict(cases=len(cov), coverage=float(np.mean(cov)))
res['P2_conformal'] = dict(**p2, passes=all(.75 <= v['coverage'] <= .85 for v in p2.values()))

# ---- R1 newsvendor calibration
def a_families(Y):
    v = sorted(((yv[Y][k], k) for k in F if yv[Y][k] > 0), reverse=True); tot, run, out = sum(x for x, _ in v), 0, []
    for x, k in v:
        if run < .8 * tot: out.append(k)
        run += x
    return out
r1 = {}
for L in (1, 3):
    for q in (.5, .8, .9, .95):
        ok = []
        for o in range(23, N - L):
            for k in a_families(int(months[o][:4]) - 1):
                y = F[k]; ltd = lambda s: float(y[s+1:s+1+L].sum())
                errs = [ltd(s) - L * mean6(y, s) for s in range(5, o - L + 1)][-24:]
                if len(errs) < 12: continue
                ok.append(ltd(o) <= L * mean6(y, o) + np.quantile(errs, q))
        r1[f'lead{L}_q{q}'] = dict(item_months=len(ok), achieved=float(np.mean(ok)), gap=float(np.mean(ok) - q))
res['R1_newsvendor'] = dict(**r1, passes=all(abs(v['gap']) <= .05 for v in r1.values()))

(OUT / 'results.json').write_text(json.dumps(res, indent=1)); print(json.dumps(res, indent=1))
