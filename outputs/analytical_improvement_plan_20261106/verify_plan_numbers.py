"""Separate recomputation of the plan's cited figures.

Deliberately avoids the canonical parser used by signal_profile.py:
- company and GOVERNMENT figures come from the retained 5 Nov area-month capture;
- yearly ABC figures come from the retained 6 Nov product-year aggregates;
- document figures come from a plain csv read of the raw files, with a stated
  tolerance because the parser's repeat/header dispositions are not re-applied.
It then checks that the expected strings actually appear in the built PDF.

Run from the repository root:
    python -X utf8 outputs/analytical_improvement_plan_20261106/verify_plan_numbers.py
"""
from collections import defaultdict
from datetime import datetime
from decimal import Decimal
from pathlib import Path
import csv, json, re
import statistics as st

from pypdf import PdfReader

ROOT = Path.cwd()
HERE = ROOT / 'outputs/analytical_improvement_plan_20261106'
PDF = ROOT / 'output/pdf/MedShield_Analytical_Improvement_Plan_2026-11-06.pdf'
results = []


def check(name, ok, detail=''):
    results.append(dict(check=name, passed=bool(ok), detail=str(detail)))
    print(('PASS ' if ok else 'FAIL ') + name, detail)


profile = json.loads((HERE / 'signal_profile.json').read_text(encoding='utf-8'))
follow = json.loads((HERE / 'signal_profile_followup.json').read_text(encoding='utf-8'))
comp = json.loads((HERE / 'signal_profile_composition.json').read_text(encoding='utf-8'))

# 1. Independent monthly path: retained 5 Nov gateway capture
area = json.loads((ROOT / 'outputs/local_data_model_validation_20261105/source-area.json').read_text(encoding='utf-8'))
company, gov = defaultdict(Decimal), defaultdict(Decimal)
for r in area['area_months']:
    v = Decimal(r['net_sales_php'] or '0')
    company[r['period']] += v
    if r['area'] == 'GOVERNMENT':
        gov[r['period']] += v
check('ledger total equals control', sum(company.values()) == Decimal('638015351.53'), sum(company.values()))
months = [p for p in sorted(company) if '2020-01' <= p <= '2026-09']
check('81 window months', len(months) == 81)
y = [float(company[p]) for p in months]
g = [float(gov[p]) for p in months]


def mean6(values, lead):
    e = a = b = 0.0
    n = 0
    for o in range(23, len(values) - lead):
        f = sum(values[o - 5:o + 1]) / 6
        e += abs(f - values[o + lead]); a += abs(values[o + lead]); b += f - values[o + lead]; n += 1
    return e / a, b / a, n


w, b, n = mean6(y, 1)
check('company mean_6 lead 1 WAPE matches 6 Nov study (49.67%)', abs(w - 0.4967293558729) < 1e-9 and n == 57, w)
check('company bias -10.8%', abs(b + .10763) < 1e-4, b)
rolling = json.loads((ROOT / 'outputs/model_accuracy_run_20261106/results.json').read_text(encoding='utf-8'))
check('rolling study retained value agrees', abs(rolling['series']['company']['leads']['1']['models']['mean_6']['wape'] - w) < 1e-9)
wg, _, _ = mean6(g, 1)
check('GOVERNMENT lead 1 WAPE 70.7%', abs(wg - profile['P2_channel']['government']['lead1']['wape']) < 1e-9, wg)
ex = [a - c for a, c in zip(y, g)]
we, _, _ = mean6(ex, 1)
check('ex-GOVERNMENT lead 1 WAPE 48.2%', abs(we - .4821465) < 1e-6, we)
check('GOVERNMENT share 48.3%', abs(sum(g) / sum(y) - .48253) < 1e-4, sum(g) / sum(y))
year = defaultdict(float)
for p in months:
    year[p[:4]] += float(company[p])
for k, v in comp['year_net_php'].items():
    check(f'year total {k}', abs(year[k] - v) < .01, round(v, 2))
pre = {str(Y): sum(float(v) for p, v in company.items() if p[:4] == str(Y)) for Y in (2017, 2018, 2019)}
check('2026 exceeds every full year', comp['year_net_php']['2026'] > max(list(pre.values()) + [v for k, v in comp['year_net_php'].items() if k != '2026']), pre)
apr = next(r for r in profile['monthly'] if r['period'] == '2026-04')
check('April 2026 company total', abs(apr['company'] - float(company['2026-04'])) < .01, apr['company'])
f = sum(y[months.index('2026-03') - 5:months.index('2026-03') + 1]) / 6
check('April 2026 mean_6 forecast 8.85M', abs(f - 8853571.388) < 1, f)
check('April miss 53.8% of actual', abs((apr['company'] - f) / apr['company'] - .538) < .001)

# 2. Unreviewed value equals 2026 plus the 16 backfill records
buckets = list(csv.DictReader((ROOT / 'outputs/source_review_20261106/bucket-review.csv').open(encoding='utf-8-sig')))
tot = sum(Decimal(r['eligible_net_php']) for r in buckets)
y26 = sum(Decimal(r['eligible_net_php']) for r in buckets if r['calendar_year'] == '2026')
check('six buckets hold 3,343 records', sum(int(r['records']) for r in buckets) == 3343)
check('2026 buckets equal the 2026 year total', abs(float(y26) - year['2026']) < .01, y26)
check('unreviewed total 140.4M is 22.0% of net', abs(float(tot) / float(sum(company.values())) - .2201) < .0002, tot)

# 3. ABC from retained product-year aggregates
agg = json.loads((ROOT / 'outputs/model_accuracy_run_20261106/abc_product_year_aggregates.json').read_text(encoding='utf-8'))
annual = defaultdict(dict)
for Y, part in agg.items():
    for key, value in part.items():
        if Y.isdigit() and float(value) > 0:
            annual[int(Y)][key] = float(value)


def labels(amounts):
    tot_ = sum(amounts.values())
    cum = 0.0
    out = {}
    for k, v in sorted(amounts.items(), key=lambda kv: (-kv[1], kv[0])):
        out[k] = 'A' if cum < .8 * tot_ else 'B' if cum < .95 * tot_ else 'C'
        cum += v
    return out


for row in profile['P6_abc']:
    Y = row['year']
    check(f'{Y} and prior year present in retained aggregates', Y in annual and Y - 1 in annual)
    if Y in annual and Y - 1 in annual:
        cur, prev = labels(annual[Y]), labels(annual[Y - 1])
        actual = [k for k, c in cur.items() if c == 'A']
        cold = [k for k in actual if k not in prev]
        recall = sum(1 for k in actual if prev.get(k) == 'A') / len(actual)
        check(f'{Y} A recall from retained aggregates', abs(recall - row['a_recall_count']) < 1e-9, round(recall, 4))
        check(f'{Y} cold share from retained aggregates', abs(len(cold) / len(actual) - row['cold_share_of_a']) < 1e-9, round(len(cold) / len(actual), 4))

# 4. Document figures from a plain read of raw files (tolerance: parser dispositions not re-applied)
doc = defaultdict(float)
CONTRACT = re.compile(r"^(PAGBILAO|QMC|PPDC|TOURISM|PROVINCIAL\s+TOURISM|MARINDUQUE|GULANG|PESO|PHO|ABOITIZ|PADRE\s+BURGOS|PPOC)\b", re.I)
files = 0


def parse_date(text):
    for fmt in ('%d/%m/%Y', '%d-%b-%y', '%B %d, %Y', '%m/%d/%Y'):
        try:
            return datetime.strptime(text.strip(), fmt)
        except ValueError:
            pass
    return None


for path in sorted((ROOT / 'databricks_updated_2/medshield_project_csv').glob('medshield_data_*.csv')):
    year = int(path.stem[-4:])
    if year < 2020:
        continue
    rows = list(csv.reader(path.open(encoding='utf-8-sig', errors='replace')))
    if year == 2026:
        di, dd, dp, dn, start = 3, 4, 6, 12, 7
    else:
        names = [c.strip().lower() for c in rows[5]]
        di, dd, dp, dn, start = names.index('dr number'), names.index('date delivered'), names.index('product'), names.index('net cp'), 6
    files += 1
    for r in rows[start:]:
        if len(r) <= max(di, dd, dn, dp) or not r[di].strip() or not r[dp].strip() or CONTRACT.match(r[dp].strip()):
            continue
        when = parse_date(r[dd])
        try:
            value = float(r[dn].replace(',', '').strip().replace('(', '-').replace(')', ''))
        except ValueError:
            continue
        if when is None:
            continue
        ym = f'{when.year}-{when.month:02d}'
        if '2020-01' <= ym <= '2026-09':
            doc[(ym, r[di].strip())] += value
check('plain read covered seven workbooks', files == 7, files)
large = [v for v in doc.values() if v >= 500_000]
pos = [v for v in doc.values() if v > 0]
print('plain read documents', len(pos), 'large', len(large), 'large sum', round(sum(large)))
t5 = profile['P3_documents']['threshold_500000']
check('plain read large-document count within 5% of 231', abs(len(large) - 231) / 231 < .05, len(large))
check('plain read large value within 5% of profile', abs(sum(large) - t5['large_share_of_net'] * sum(y)) / sum(large) < .05, round(sum(large)))

# 4b. Workbook reconciliation, read straight from retained JSON and raw files
gaps = json.loads((HERE / 'signal_profile_gaps.json').read_text(encoding='utf-8'))
for r in gaps['reconciliation']:
    if r['stated'] is not None:
        check(f"workbook {r['workbook']} residual within one peso", abs(r['residual']) < 1, r['residual'])
for wb, expect in (('2024', .4847), ('2025', .4765), ('2026', .9847)):
    r = next(x for x in gaps['reconciliation'] if x['workbook'] == wb)
    check(f'{wb} itemized share', abs(r['itemized_share_of_stated'] - expect) < 1e-3, r['itemized_share_of_stated'])
rows25 = list(csv.reader((ROOT / 'databricks_updated_2/medshield_project_csv/medshield_data_2025.csv').open(encoding='utf-8-sig', errors='replace')))
check('2025 footer read directly', any(len(r) > 8 and r[8].strip() == '185,396,821.04' for r in rows25[-8:]))
rows26 = list(csv.reader((ROOT / 'databricks_updated_2/medshield_project_csv/medshield_data_2026.csv').open(encoding='utf-8-sig', errors='replace')))
check('2026 header total read directly', rows26[4][12].strip() == '142,597,413.20', rows26[4][12].strip())
# The 25 Oct JSON receipt was not migrated to this checkout, so the retained analysis document is the comparison source.
doc_text = (ROOT / 'databricks_updated_2/CONTRACT_RETENTION_ANALYSIS.md').read_text(encoding='utf-8')
controls_json = json.loads((HERE / 'signal_profile_controls.json').read_text(encoding='utf-8'))
check('contract total matches retained analysis document', '₱118,330,249.95' in doc_text and abs(controls_json['contract_net_total'] - 118330249.95) < .01, controls_json['contract_net_total'])
check('contract rows 352 and 42 on December 31', controls_json['contract_rows_total'] == 352 and controls_json['contract_rows_on_dec_31'] == 42)
sens = gaps['series_consistency_sensitivity']
check('2026 bias -27.7 to -0.5', round(sens['targets_2026']['itemized']['bias'] * 100, 1) == -27.7 and round(sens['targets_2026']['all_recorded_rows']['bias'] * 100, 1) == -0.5)
check('no-product rows 651 and 32.3M', sum(v.get('no_product', 0) for k, v in gaps['identity_review_profile'].items()) == 651 and round(gaps['identity_review_by_missing_field']['no_product'] / 1e6, 1) == 32.3)

# 5. Cited strings exist in the PDF
reader = PdfReader(str(PDF))
text = ' '.join((pg.extract_text() or '') for pg in reader.pages)
text = re.sub(r'\s+', ' ', text)
for needle in ['12.5/33 = 37.9%', '₱638,015,351.53', '49.7%', '38.4%', '27.5%', '33.4%', '48.2%', '44.6%', '₱58.7M', '₱28.5M', '₱6.8M',
               '₱43.5M', '₱84.4M', '24.8%', '60.3%', '4,775', '2,756', '4,821', '2,219', '53.8%', '₱19.16M', '₱14.30M', '₱8.85M', '₱10.31M',
               '18.7%', '19.9%', '76.8%', '63.6%', '60.7%', '97.61', '₱2,175', '10.4 days', '55.4%', '59.0%', '48.5%', '47.7%', '98.5%', '₱32.3M', '−27.7%', '−0.5%', '53.3%', '₱118.3M', '₱185.40M', '₱142.60M']:
    check('PDF contains ' + needle, needle in text)
check('PDF has no replacement glyphs', '�' not in text and '■' not in text)
check('page count is plausible', 15 <= len(reader.pages) <= 32, len(reader.pages))
failed = [r for r in results if not r['passed']]
(HERE / 'verification.json').write_text(json.dumps(dict(checks=len(results), failed=len(failed), results=results), indent=1, ensure_ascii=False), encoding='utf-8')
print(f'{len(results) - len(failed)}/{len(results)} checks passed')
