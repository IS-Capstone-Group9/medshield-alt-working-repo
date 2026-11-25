"""Historical fixed-capacity test of the existing six-month activity rule."""

import csv
from collections import defaultdict
from decimal import Decimal
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
P5 = HERE.parent / 'predictive_targets_20261117'
CATALOG = HERE.parent / 'catalog_standardization_20261119/catalog_standardized_v2.csv'
UNIT = HERE.parent / 'bupiright_research_connection_20261027/artifact.json'
D = Decimal
MONTHS = [f'{y}-{m:02d}' for y in range(2020, 2027) for m in range(1, 13) if (y, m) <= (2026, 9)]
INDEX = {month: i for i, month in enumerate(MONTHS)}


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def export(path, rows):
    with path.open('w', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def evaluate(series):
    selections = []
    monthly = []
    for t in range(INDEX['2024-01'], INDEX['2026-08'] + 1):
        trailing = {family: sum(max(0, value) for value in history[t-11:t+1]) for family, history in series.items()}
        cumulative, target = D(0), D('.8') * sum(trailing.values())
        eligible = []
        for family, net in sorted(trailing.items(), key=lambda item: (-item[1], item[0])):
            if net <= 0 or cumulative >= target:
                break
            cumulative += net
            history = series[family]
            eligible.append((family, sum(v > 0 for v in history[t-5:t+1]), int(history[t] > 0), int(history[t+1] > 0), net))
        observed = sum(r[3] for r in eligible)
        for size in (10, 20):
            ranks = [sorted(eligible, key=lambda x: (-x[pos], -x[4], x[0]))[:size] for pos in (1, 2, 4)]
            for method, ranked in zip(('six_month_activity', 'sold_last_month', 'trailing_value'), ranks):
                monthly.append(dict(origin=MONTHS[t], target=MONTHS[t+1], size=size, method=method, eligible=len(eligible),
                                    sellers=observed, selected=len(ranked), hits=sum(r[3] for r in ranked)))
                for i, (family, active, last, actual, net) in enumerate(ranked, 1):
                    selections.append(dict(target=MONTHS[t+1], size=size, method=method, rank=i, family=family,
                                           active_months_out_of_6=active, sold_last_month=last, recorded_sale=actual,
                                           trailing_12m_value_php=net))
    return monthly, selections


def summarize(monthly):
    result = {}
    for size in (10, 20):
        result[str(size)] = {}
        for method in ('six_month_activity', 'sold_last_month', 'trailing_value'):
            rows = [r for r in monthly if r['size'] == size and r['method'] == method]
            hits, selected, sellers = (sum(r[key] for r in rows) for key in ('hits', 'selected', 'sellers'))
            result[str(size)][method] = dict(months=len(rows), hits=hits, selected=selected, sellers=sellers,
                precision_pct=100*hits/selected, recall_pct=100*hits/sellers,
                first_half_hits=sum(r['hits'] for r in rows[:len(rows)//2]),
                second_half_hits=sum(r['hits'] for r in rows[len(rows)//2:]))
    return result


def units():
    data = load(UNIT)
    assert not data['operational_forecasting_approved']
    c = data['candidate']
    assert c['raw_area'] == 'HOSPITAL' and c['quantity_multiplier'] == 1 and len(c['exact_labels']) == 2
    sample = c['research_window']
    actual = {r['month']: D(r['net_recorded_ampoules']) for r in sample}
    months = list(actual)
    assert months == MONTHS[INDEX['2025-04']:] and len(months) == 18
    checks = []
    for window, lead, name in ((1, 1, 'last_value'), (3, 1, 'mean_3'), (6, 1, 'mean_6'), (12, 1, 'seasonal_naive_12'),
                              (1, 3, 'last_value'), (3, 3, 'mean_3'), (6, 3, 'mean_6'), (12, 3, 'seasonal_naive_12')):
        errors = []
        for issue in range(11, len(months)-lead):
            target = issue + lead
            prediction = actual[months[target-12]] if window == 12 else sum(actual[m] for m in months[issue-window+1:issue+1])/window
            errors.append((actual[months[target]], prediction))
        denom = sum(abs(a) for a, _ in errors)
        wape = 100*sum(abs(f-a) for a, f in errors)/denom
        archived = next(r for r in data['results']['metrics'] if r['lead'] == lead and r['method'] == name)
        assert len(errors) == archived['cases'] and abs(wape - D(archived['WAPE_percent'])) < D('1e-20')
        checks.append(dict(lead_months=lead, method=name, scored_months=len(errors), wape_pct=float(wape)))
    return checks


def run():
    manifest = load(P5 / 'input_manifest.json')
    assert digest(P5 / 'cells.csv') == manifest['cells_sha256']
    assert digest(P5 / 'family_mapping.json') == manifest['family_mapping_sha256']
    assert digest(CATALOG) == 'af7ec7969dcd6b5975957b5e8129ee73dd070af12f8c2f304c6fec80df118c61'
    families = load(P5 / 'family_mapping.json')['families']
    category = {r['product_label'].strip().upper(): r['reporting_category'] for r in read(CATALOG)}
    source = read(P5 / 'cells.csv')
    assert len(source) == manifest['rows'] and sum(D(r['net_php']) for r in source) == D(str(manifest['total_net_php']))
    medicine = defaultdict(lambda: [D(0)] * len(MONTHS))
    observed = set()
    for row in source:
        month, label = row['period'], row['normalized_product']
        observed.add(month)
        if month in INDEX and category[label.strip().upper()] == 'medicine':
            medicine[families[label]][INDEX[month]] += D(row['net_php'])
    assert set(MONTHS) <= observed
    monthly, lists = evaluate(medicine)
    verified_units = units()
    export(HERE / 'watchlist-cases.csv', lists)
    export(HERE / 'monthly-watchlist-scores.csv', monthly)
    export(HERE / 'bupiright-unit-scores.csv', verified_units)
    result = dict(data=manifest, medicine_family_count=len(medicine), watchlist=summarize(monthly),
                  unit_source_sha256=digest(UNIT), unit_replay=verified_units, operational_approved=False)
    (HERE / 'results.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    run()
