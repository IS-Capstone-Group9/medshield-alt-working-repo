"""Retest the registered disease/category associations with explicit missing months."""
import ast
from collections import defaultdict
import csv
from datetime import date
from decimal import Decimal
import hashlib
import json
import math
from pathlib import Path

import openpyxl
from scipy.stats import spearmanr

HERE = Path(__file__).resolve().parent
OUTPUTS = HERE.parent
ROOT = OUTPUTS.parent
SOURCE = OUTPUTS / 'forecast_second_chance_20261118/cells.csv'
LEGACY = OUTPUTS / 'category_disease_test_20261115/run.py'


def read(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def month_differences(series, months):
    return [math.log1p(max(series[b], 0)) - math.log1p(max(series[a], 0)) if a in series and b in series else None
            for a, b in zip(months, months[1:])]


def run():
    registered = {node.targets[0].id: ast.literal_eval(node.value)
                  for node in ast.parse(LEGACY.read_text(encoding='utf-8')).body
                  if isinstance(node, ast.Assign) and isinstance(node.targets[0], ast.Name)
                  and node.targets[0].id in {'TERR', 'SHEETS', 'PAIRS'}}
    assert hashlib.sha256(SOURCE.read_bytes()).hexdigest() == '3eb6d0fda374f80791f49c22ae2d02d269259783a57918ab1ff0e5648eb6b589'
    family = {r['recorded_label'].strip().upper(): r['family_v1'] for r in read(OUTPUTS / 'product_family_draft_20261111/family_mapping_v1_1_candidate.csv')}
    category = {r['family_v1']: r['category'] for r in read(OUTPUTS / 'category_mapping_20261115/category_mapping_v0_top200.csv') if r['confidence'] in ('H', 'M')}
    sales = defaultdict(lambda: defaultdict(Decimal))
    for row in read(SOURCE):
        code = category.get(family.get(row['normalized_product'].strip().upper()))
        if row['large'] == '0' and code:
            sales[code][row['period']] += Decimal(row['net_php'])
    workbook_path = ROOT / 'datasources/raw/doh/[#DOH-313647129213] Weekly Reported Cases 2021-2025 (1).xlsx'
    workbook = openpyxl.load_workbook(workbook_path, read_only=True)
    cases = defaultdict(lambda: defaultdict(float))
    for disease, sheets in registered['SHEETS'].items():
        for sheet in sheets:
            for row in workbook[sheet].iter_rows(min_row=2, max_col=5, values_only=True):
                if not all(isinstance(row[i], (int, float)) for i in (0, 1, 4)):
                    continue
                year, week = int(row[0]), int(row[1])
                stamp = date.fromisocalendar(year, min(week, date(year, 12, 28).isocalendar().week), 4)
                month = f'{stamp.year}-{stamp.month:02}'
                cases[disease, 'national'][month] += row[4]
                if (row[2] or '').strip().upper() in registered['TERR']:
                    cases[disease, 'territory'][month] += row[4]
    workbook.close()
    results = []
    for end in (2025, 2023):
        months = [f'{y}-{m:02}' for y in range(2021, end + 1) for m in range(1, 13)]
        for disease, product in registered['PAIRS']:
            y = month_differences(sales[product], months)
            for geography in ('national', 'territory'):
                x = month_differences(cases[disease, geography], months)
                for lag in (0, 1):
                    matched = [(a, b) for a, b in zip(x, y[lag:]) if a is not None and b is not None]
                    rho = p = None
                    if len(matched) >= 18:
                        x_matched, y_matched = zip(*matched)
                        if len(set(x_matched)) > 1 and len(set(y_matched)) > 1:
                            test = spearmanr(x_matched, y_matched, alternative='greater')
                            rho, p = float(test.statistic), float(test.pvalue)
                    results.append(dict(end_year=end, disease=disease, category=product, geography=geography,
                                        lag=lag, n=len(matched), rho=rho, p=p, holm=None))
    attempted = sorted((r for r in results if r['p'] is not None), key=lambda r: r['p'])
    floor = 0.0
    for rank, r in enumerate(attempted):
        floor = min(1., max(floor, (len(results) - rank) * r['p']))
        r['holm'] = floor
    (HERE / 'association.json').write_text(json.dumps({'source_sha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
         'doh_sha256': hashlib.sha256(workbook_path.read_bytes()).hexdigest(), 'tests': results,
         'limitation': 'Historical Spearman p-values are screening estimates; serial dependence and reporting changes limit interpretation.'},
         indent=2, allow_nan=False) + '\n', encoding='utf-8')
    print(len(results), 'registered combinations;', len(attempted), 'estimable;', sum(r['holm'] < .05 for r in attempted), 'below Holm .05')


if __name__ == '__main__':
    run()
