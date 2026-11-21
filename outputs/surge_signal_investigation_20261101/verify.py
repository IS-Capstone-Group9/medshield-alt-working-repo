"""Separate Decimal arithmetic review of exported aggregates; no model imports."""
from collections import defaultdict
from decimal import Decimal
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def main():
    def read(name):
        return json.loads((HERE/'study'/name).read_text(encoding='utf-8'))
    result, contributions, days = read('results.json'), read('contributions.json'), read('delivery_days.json')
    source = json.loads((ROOT/'outputs/wp4_forecast_tournament_20261030/source.json').read_text(encoding='utf-8'))
    monthly = {r['month']:r for r in source['monthly']}
    checks = 0
    def equal(actual, expected):
        nonlocal checks
        assert abs(actual-expected) <= Decimal('.000001'), (actual, expected)
        checks += 1
    for path, expected in result['source_sha256'].items():
        assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest() == expected, path
        checks += 1
    for summary in result['summaries']:
        month = summary['target']
        actual = Decimal(monthly[month]['net_sales_php'])
        expected = sum((Decimal(monthly[m]['net_sales_php']) for m in summary['history']),Decimal(0))/6
        equal(Decimal(summary['actual_php']),actual)
        equal(Decimal(summary['mean6_php']),expected)
        equal(Decimal(summary['underforecast_php']),actual-expected)
        slices = {}
        for dimension in ('product','buyer_channel','product_buyer_channel'):
            rows = [r for r in contributions if r['target']==month and r['dimension']==dimension]
            assert len({r['label'] for r in rows})==len(rows)
            checks += 1
            for row in rows:
                equal(Decimal(row['surge_contribution_php']),Decimal(row['actual_php'])-Decimal(row['mean6_php']))
            for key,total in [('actual_php',actual),('mean6_php',expected),('surge_contribution_php',actual-expected)]:
                equal(sum((Decimal(r[key]) for r in rows),Decimal(0)),total)
            assert [r['label'] for r in rows[:5]] == [r['label'] for r in summary['top_contributions'][dimension]]
            checks += 1
            slices[dimension] = rows
        for dimension,index in [('product',0),('buyer_channel',1)]:
            regrouped = defaultdict(lambda:defaultdict(Decimal))
            for row in slices['product_buyer_channel']:
                label = json.loads(row['label'])[index]
                for key in ('actual_php','mean6_php','surge_contribution_php'):
                    regrouped[label][key] += Decimal(row[key])
            for row in slices[dimension]:
                for key in ('actual_php','mean6_php','surge_contribution_php'):
                    equal(regrouped[row['label']][key],Decimal(row[key]))
        daily = [r for r in days if r['target']==month]
        equal(sum((Decimal(r['net']) for r in daily),Decimal(0)),actual)
        equal(Decimal(sum(r['records'] for r in daily)),Decimal(monthly[month]['source_records']))
        equal(Decimal(sum(r['eligible_records'] for r in daily)),Decimal(monthly[month]['net_eligible_records']))
        for row in daily:
            equal(Decimal(row['positive'])+Decimal(row['negative']),Decimal(row['net']))
    receipt = dict(status='PASS',independent_checks=checks, tolerance_php='.000001',
        scope='Code/input hashes;separate exported arithmetic;product/channel/joint cross-reconciliation;daily/count controls against frozen source',
        limitation='Does not independently reparse raw source or attest warehouse/custody;not a causal or prospective check')
    with (HERE/'verification.json').open('x',encoding='utf-8') as handle:
        json.dump(receipt,handle,indent=2)
    print(json.dumps(receipt))


if __name__=='__main__':
    main()
