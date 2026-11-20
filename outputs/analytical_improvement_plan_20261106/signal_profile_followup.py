"""Follow-up to signal_profile.py: label churn, multi-month base totals, recurrence.

Same boundary: read-only, retrospective, no model fit, no selection, aggregates only.
The brand-token grouping is a SENSITIVITY for sizing a review queue. It is NOT an
approved product identity and must not be used as one (NORBIT is known to span two
molecules in the price list, for example).

Run from the repository root:
    python -X utf8 outputs/analytical_improvement_plan_20261106/signal_profile_followup.py
"""
from pathlib import Path
from collections import defaultdict
from datetime import date
import csv, importlib.util, io, json, re
import statistics as st

ROOT = Path.cwd()
OUT = ROOT / 'outputs/analytical_improvement_plan_20261106'
SOURCE = ROOT / 'databricks_updated_2/medshield_project_csv'
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
bundle = m.original_bundle(SOURCE)
assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes())
items = m.gold_candidates(assessed, receipt, bundle['files'])['itemized']
print('master columns', list(master[0].keys()))
rows = []
for r in items:
    if not r['is_net_sales_technically_eligible']:
        continue
    d = r['date_delivered']
    d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
    rows.append(dict(d=d, ym=f'{d.year}-{d.month:02d}', dr=r['dr_number'], label=r['normalized_product'],
                     cat=r['product_category'], net=float(r['net_sales'])))
out = {'evidence_class': 'retrospective profile; brand token is a sizing sensitivity, not an identity'}


def compact(label):
    return re.sub(r'[^A-Z0-9]', '', label or '')


def brand(label):
    t = re.findall(r'[A-Z][A-Z\-]{2,}', label or '')
    return t[0] if t else (label or '')


def labels(amounts):
    tot = sum(amounts.values())
    cum = 0.0
    res = {}
    for k, v in sorted(amounts.items(), key=lambda kv: (-kv[1], kv[0])):
        res[k] = 'A' if cum < .8 * tot else 'B' if cum < .95 * tot else 'C'
        cum += v
    return res


def abc_view(keyfn):
    year = defaultdict(lambda: defaultdict(float))
    for r in rows:
        if r['net'] > 0 and r['label']:
            year[r['d'].year][keyfn(r['label'])] += r['net']
    res = []
    for y in (2022, 2023, 2024, 2025):
        cur, prev = labels(year[y]), labels(year[y - 1])
        tot = sum(year[y].values())
        actual = [k for k, c in cur.items() if c == 'A']
        prior = [k for k, c in prev.items() if c == 'A']
        hit = [k for k in actual if prev.get(k) == 'A']
        cold = [k for k in actual if k not in prev]
        res.append(dict(year=y, keys=len(cur), actual_a=len(actual), a_recall=len(hit) / len(actual),
                        cold_share_of_a=len(cold) / len(actual),
                        max_recall_history_only=1 - len(cold) / len(actual),
                        revenue_in_cold_a=sum(year[y][k] for k in cold) / tot,
                        revenue_captured_by_prior_a=sum(year[y].get(k, 0) for k in prior) / tot))
    return res


out['abc_by_grain'] = {'exact_label': abc_view(lambda s: s),
                       'punctuation_spacing_removed': abc_view(compact),
                       'first_brand_token_sensitivity': abc_view(brand)}
out['distinct_keys_2020_2026'] = {
    'exact': len({r['label'] for r in rows if r['label'] and r['ym'] >= '2020-01'}),
    'compact': len({compact(r['label']) for r in rows if r['label'] and r['ym'] >= '2020-01'}),
    'first_brand_token': len({brand(r['label']) for r in rows if r['label'] and r['ym'] >= '2020-01'})}

# Base/large multi-month totals and recurrence
window = [r for r in rows if '2020-01' <= r['ym'] <= '2026-09']
months = sorted({r['ym'] for r in window})
company = defaultdict(float)
doc = defaultdict(float)
for r in window:
    company[r['ym']] += r['net']
    doc[(r['ym'], r['dr'])] += r['net']
large = defaultdict(float)
for (p, _), v in doc.items():
    if v >= 500_000:
        large[p] += v
base = {p: company[p] - large.get(p, 0.0) for p in months}


def trailing_total(series, h):
    y = [series.get(p, 0.0) for p in months]
    err = act = sb = 0.0
    n = 0
    for o in range(23, len(y) - h):
        f = sum(y[o - h + 1:o + 1])
        a = sum(y[o + 1:o + 1 + h])
        err += abs(f - a)
        act += abs(a)
        sb += f - a
        n += 1
    return dict(cases=n, wape=err / act, bias=sb / act)


def autocorr(series, k=1):
    y = [series.get(p, 0.0) for p in months]
    mu = st.mean(y)
    den = sum((v - mu) ** 2 for v in y)
    return sum((y[i] - mu) * (y[i + k] - mu) for i in range(len(y) - k)) / den


out['trailing_totals'] = {name: {f'h{h}': trailing_total(s, h) for h in (3, 6, 12)}
                          for name, s in (('company', company), ('base_under_500k', base))}
out['lag1_autocorrelation'] = {'company': autocorr(company), 'base_under_500k': autocorr(base), 'large_500k_plus': autocorr(large)}
quarter = defaultdict(float)
for p in months:
    if p <= '2025-12':  # six full years
        quarter['Q' + str((int(p[5:]) - 1) // 3 + 1)] += large.get(p, 0.0)
tq = sum(quarter.values())
out['large_share_by_calendar_quarter_2020_2025'] = {k: v / tq for k, v in sorted(quarter.items())}
by_year = defaultdict(float)
for p in months:
    by_year[p[:4]] += large.get(p, 0.0)
out['large_php_by_year'] = {k: round(v, 2) for k, v in sorted(by_year.items())}
(OUT / 'signal_profile_followup.json').write_text(json.dumps(out, indent=1), encoding='utf-8')
print(json.dumps(out, indent=1))
