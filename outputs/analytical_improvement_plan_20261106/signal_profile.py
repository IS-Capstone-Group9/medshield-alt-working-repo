"""Read-only signal profile for the 6 Nov analytical improvement plan.

Fits no model and selects nothing. Every outcome here was already inspected by
earlier studies, so results are retrospective hypotheses-to-register, never
accuracy claims. Aggregates only: no DR numbers, buyer names or rows are written.

Run from the repository root:
    python -X utf8 outputs/analytical_improvement_plan_20261106/signal_profile.py
"""
from pathlib import Path
from decimal import Decimal
from collections import defaultdict, Counter
from datetime import date
import calendar, csv, hashlib, importlib.util, io, json, math
import statistics as st

ROOT = Path.cwd()
OUT = ROOT / 'outputs/analytical_improvement_plan_20261106'
SOURCE = ROOT / 'databricks_updated_2/medshield_project_csv'
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'


def sha(b):
    return hashlib.sha256(b).hexdigest()


spec = importlib.util.spec_from_file_location('canonical', CODE)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
before = {p.name: sha(p.read_bytes()) for p in SOURCE.glob('medshield_data_*.csv')}
bundle = m.original_bundle(SOURCE)
assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
assert sha((pkg / 'manifest.json').read_bytes()) == m.MANIFEST_SHA256
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes())
contract = json.loads((pkg / 'publication_contract.json').read_bytes())
m.validate_inputs(master, receipt, contract)
items = m.gold_candidates(assessed, receipt, bundle['files'])['itemized']
assert len(items) == 40171

el = [r for r in items if r['is_net_sales_technically_eligible']]
total = sum(Decimal(str(r['net_sales'])) for r in el)
assert total == Decimal('638015351.53'), total
rows = []
for r in el:
    d = r['date_delivered']
    d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
    rows.append(dict(d=d, ym=f'{d.year}-{d.month:02d}', area=(r['area'] or '').strip().upper(), dr=r['dr_number'],
                     key=r['product_key'], net=float(r['net_sales']), cat=r['product_category']))
START, END = '2020-01', '2026-09'
window = [r for r in rows if START <= r['ym'] <= END]
months = sorted({r['ym'] for r in window})
assert len(months) == 81
company = defaultdict(float)
for r in window:
    company[r['ym']] += r['net']
out = {'scope': 'original itemized, contracts excluded, eligible signed net PHP, 2020-01..2026-09 unless stated',
       'evidence_class': 'retrospective profile on inspected outcomes; no model fitted',
       'control': {'rows': len(items), 'eligible_rows': len(el), 'eligible_net_php': float(total),
                   'window_net_php': round(sum(company.values()), 2), 'window_months': len(months)}}


def mean6_wape(series, lead):
    """Same transparent formula and origin rule as the 6 Nov rolling study."""
    y = [series.get(p, 0.0) for p in months]
    err = act = sb = 0.0
    n = 0
    for o in range(23, len(y) - lead):
        f = sum(y[o - 5:o + 1]) / 6
        a = y[o + lead]
        err += abs(f - a)
        act += abs(a)
        sb += f - a
        n += 1
    return dict(cases=n, wape=err / act if act else None, bias=sb / act if act else None)


def cv(series):
    y = [series.get(p, 0.0) for p in months]
    return st.pstdev(y) / st.mean(y)


# P2 channel split
area = defaultdict(lambda: defaultdict(float))
for r in window:
    area[r['area']][r['ym']] += r['net']
totals = {a: sum(s.values()) for a, s in area.items()}
gt = sum(totals.values())
gov = area['GOVERNMENT']
exgov = {p: company[p] - gov.get(p, 0.0) for p in months}
out['P2_channel'] = {
    'labels_top': [dict(label=a, share=v / gt, active_months=sum(1 for p in months if area[a].get(p)), cv=cv(area[a]))
                   for a, v in sorted(totals.items(), key=lambda kv: -kv[1])[:9]],
    'company': {'cv': cv(company), **{f'lead{l}': mean6_wape(company, l) for l in (1, 3, 6)}},
    'government': {'share': totals['GOVERNMENT'] / gt, 'cv': cv(gov), **{f'lead{l}': mean6_wape(gov, l) for l in (1, 3, 6)}},
    'ex_government': {'share': 1 - totals['GOVERNMENT'] / gt, 'cv': cv(exgov), **{f'lead{l}': mean6_wape(exgov, l) for l in (1, 3, 6)}},
}
yc = [company[p] for p in months]
yg = [gov.get(p, 0.0) for p in months]
mc, mg = st.mean(yc), st.mean(yg)
cov = sum((a - mc) * (b - mg) for a, b in zip(yc, yg)) / len(yc)
out['P2_channel']['government_share_of_company_variance'] = cov / st.pvariance(yc)

# P3 document concentration (a DR is not a verified order or customer key)
doc = defaultdict(float)
for r in window:
    if r['dr']:
        doc[(r['ym'], r['dr'])] += r['net']
vals = sorted((v for v in doc.values() if v > 0), reverse=True)
pos_total = sum(vals)


def share_top(frac):
    return sum(vals[:max(1, int(len(vals) * frac))]) / pos_total


n_m, a_m = defaultdict(int), defaultdict(float)
for (p, _), v in doc.items():
    if v > 0:
        n_m[p] += 1
        a_m[p] += v
ln = [math.log(n_m[p]) for p in months]
la = [math.log(a_m[p] / n_m[p]) for p in months]
vs = st.pvariance([a + b for a, b in zip(ln, la)])
mln, mla = st.mean(ln), st.mean(la)
out['P3_documents'] = {
    'positive_documents': len(vals),
    'rows_without_document_number': sum(1 for r in window if not r['dr']),
    'top_1pct_share_of_positive_net': share_top(.01),
    'top_5pct_share_of_positive_net': share_top(.05),
    'median_document_php': st.median(vals),
    'monthly_median_documents': st.median(n_m[p] for p in months),
    'log_variance_share': {
        'document_count': st.pvariance(ln) / vs,
        'mean_document_value': st.pvariance(la) / vs,
        'covariance_term': 2 * sum((a - mln) * (b - mla) for a, b in zip(ln, la)) / len(ln) / vs},
}
for threshold in (500_000, 1_000_000):
    base, large = defaultdict(float), defaultdict(float)
    cnt = defaultdict(int)
    for (p, _), v in doc.items():
        if v >= threshold:
            large[p] += v
            cnt[p] += 1
        else:
            base[p] += v
    for r in window:  # rows lacking a DR stay in base so the split conserves
        if not r['dr']:
            base[r['ym']] += r['net']
    assert abs(sum(base.values()) + sum(large.values()) - sum(company.values())) < 1e-4
    out['P3_documents'][f'threshold_{threshold}'] = {
        'large_documents': sum(cnt.values()),
        'large_share_of_net': sum(large.values()) / sum(company.values()),
        'months_with_large': sum(1 for p in months if cnt[p]),
        'base_cv': cv(base), 'large_cv': cv(large),
        **{f'base_lead{l}': mean6_wape(base, l) for l in (1, 3, 6)},
        'large_lead1': mean6_wape(large, 1)}
    if threshold == 500_000:
        out['monthly'] = [dict(period=p, company=company[p], government=gov.get(p, 0.0), base=base[p], large=large[p],
                               large_documents=cnt[p], documents=n_m[p]) for p in months]

# P4 within-month pacing feasibility (delivery date, NOT a known-at date)
pace = {}
for D in (10, 15, 20):
    err = act = 0.0
    shares = []
    for p in months:
        y, mo = int(p[:4]), int(p[5:])
        dim = calendar.monthrange(y, mo)[1]
        mtd = sum(r['net'] for r in window if r['ym'] == p and r['d'].day <= D)
        est = mtd * dim / D
        err += abs(est - company[p])
        act += abs(company[p])
        shares.append(mtd / company[p])
    shares.sort()
    pace[f'day{D}'] = dict(pace_wape=err / act, median_share_delivered=st.median(shares), p10=shares[8], p90=shares[72])
out['P4_pacing'] = pace

# P5 Syntetos-Boylan pattern at exact recorded-label grain (positive monthly PHP)
prod = defaultdict(lambda: defaultdict(float))
for r in window:
    if r['net'] > 0 and r['key']:
        prod[r['key']][r['ym']] += r['net']
idx = {p: i for i, p in enumerate(months)}
cls, php = Counter(), Counter()
active24 = 0
active24_php = 0.0
for k, s in prod.items():
    ms = sorted(idx[p] for p in s)
    nz = len(ms)
    v = list(s.values())
    php_k = sum(v)
    if nz >= 24:
        active24 += 1
        active24_php += php_k
    if nz < 2:
        cls['single_month'] += 1
        php['single_month'] += php_k
        continue
    adi = (ms[-1] - ms[0]) / (nz - 1)
    cv2 = (st.pstdev(v) / st.mean(v)) ** 2
    c = ('smooth' if cv2 < .49 else 'erratic') if adi < 1.32 else ('intermittent' if cv2 < .49 else 'lumpy')
    cls[c] += 1
    php[c] += php_k
pt = sum(php.values())
out['P5_patterns'] = {'labels': len(prod), 'counts': dict(cls), 'php_share': {k: v / pt for k, v in php.items()},
                      'labels_active_24plus_months': active24, 'php_share_active_24plus': active24_php / pt}

# P6 ABC: revenue capture and cold-start share (80/95 rule on positive contribution)
year = defaultdict(lambda: defaultdict(float))
for r in rows:
    if r['net'] > 0 and r['key']:
        year[r['d'].year][r['key']] += r['net']


def labels(amounts):
    tot = sum(amounts.values())
    cum = 0.0
    res = {}
    for k, v in sorted(amounts.items(), key=lambda kv: (-kv[1], kv[0])):
        res[k] = 'A' if cum < .8 * tot else 'B' if cum < .95 * tot else 'C'
        cum += v
    return res


abc = []
for y in (2022, 2023, 2024, 2025):
    cur, prev = labels(year[y]), labels(year[y - 1])
    tot = sum(year[y].values())
    actual_a = [k for k, c in cur.items() if c == 'A']
    prior_a = [k for k, c in prev.items() if c == 'A']
    hit = [k for k in actual_a if prev.get(k) == 'A']
    cold = [k for k in actual_a if k not in prev]
    abc.append(dict(year=y, labels=len(cur), actual_a=len(actual_a), prior_a=len(prior_a),
                    a_recall_count=len(hit) / len(actual_a), prior_a_precision=len(hit) / len(prior_a),
                    cold_actual_a=len(cold), cold_share_of_a=len(cold) / len(actual_a),
                    revenue_share_cold_a=sum(year[y][k] for k in cold) / tot,
                    revenue_captured_by_prior_a_list=sum(year[y].get(k, 0) for k in prior_a) / tot,
                    revenue_of_actual_a=sum(year[y][k] for k in actual_a) / tot))
out['P6_abc'] = abc

assert before == {p.name: sha(p.read_bytes()) for p in SOURCE.glob('medshield_data_*.csv')}
out['source_hashes_unchanged'] = True
(OUT / 'signal_profile.json').write_text(json.dumps(out, indent=1), encoding='utf-8')
print(json.dumps({k: v for k, v in out.items() if k != 'monthly'}, indent=1))
