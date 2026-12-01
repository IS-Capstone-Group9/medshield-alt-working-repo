"""Exploratory: estimate client activity for government and hospital buyers from order events (2017-01..2026-09).
Order event = all receipts of a buyer type on one delivery date. Estimated client = chain of events whose product sets
overlap (Jaccard >= t with the client's recent products). No names exist; output is counts and coded IDs only.
Reproduce: python -X utf8 outputs/client_inference_20261124/analyze.py
"""
import csv, json
from collections import defaultdict
from pathlib import Path

D = Path(__file__).parent
rows = list(csv.DictReader(open(D / 'baskets.csv', encoding='utf-8')))
ev = defaultdict(lambda: {'drs': set(), 'products': set(), 'net': 0.0})
for r in rows:
    e = ev[(r['buyer_type'], r['d'])]; e['drs'].add(r['dr']); e['products'].add(r['product']); e['net'] += float(r['net'])
events = sorted(ev.items(), key=lambda kv: kv[0][1])
jac = lambda a, b: len(a & b) / len(a | b) if a | b else 0.0

def link(buyer, t, memory=3):
    clients = []  # each: {'id', 'recent': [sets], 'first': date}
    out = []
    for (b, d), e in events:
        if b != buyer: continue
        best, score = None, 0.0
        for c in clients:
            s = jac(e['products'], set().union(*c['recent']))
            if s > score: best, score = c, s
        if best is None or score < t:
            best = {'id': f'{buyer[:3].upper()}-{len(clients) + 1:04d}', 'recent': [], 'first': d}; clients.append(best); new = True
        else: new = False
        best['recent'] = (best['recent'] + [e['products']])[-memory:]
        out.append({'date': d, 'year': d[:4], 'client': best['id'], 'new': new, 'net': e['net'], 'drs': len(e['drs'])})
    return out

res = {'events_total': len(events), 'by_buyer': {}}
for buyer in ('government', 'hospital'):
    years = sorted({k[1][:4] for k, _ in events if k[0] == buyer})
    base = defaultdict(lambda: {'events': 0, 'receipts': 0, 'net': 0.0})
    for (b, d), e in events:
        if b == buyer: y = base[d[:4]]; y['events'] += 1; y['receipts'] += len(e['drs']); y['net'] += e['net']
    res['by_buyer'][buyer] = {'years': {y: {**base[y], 'net': round(base[y]['net'], 2), 'receipts_per_event': round(base[y]['receipts'] / base[y]['events'], 2),
                                            'net_per_event': round(base[y]['net'] / base[y]['events'], 2)} for y in years}, 'thresholds': {}}
    for t in (0.3, 0.5, 0.7):
        o = link(buyer, t)
        per = {}
        for y in years:
            yy = [x for x in o if x['year'] == y]
            per[y] = {'active_clients': len({x['client'] for x in yy}), 'new_clients': sum(x['new'] for x in yy),
                      'net_from_new_pct': round(100 * sum(x['net'] for x in yy if x['new']) / max(sum(x['net'] for x in yy), 1), 1)}
        # revenue from clients first seen in the same year (cohort), not only their first event
        first_year = {}
        for x in o: first_year.setdefault(x['client'], x['year'])
        for y in years:
            yy = [x for x in o if x['year'] == y]; tot = sum(x['net'] for x in yy) or 1
            per[y]['net_from_clients_first_seen_this_year_pct'] = round(100 * sum(x['net'] for x in yy if first_year[x['client']] == y) / tot, 1)
        res['by_buyer'][buyer]['thresholds'][str(t)] = {'estimated_clients_total': len({x['client'] for x in o}), 'years': per}

(D / 'results.json').write_text(json.dumps(res, indent=2) + '\n')
for buyer, v in res['by_buyer'].items():
    print(f'\n### {buyer}')
    print('year events receipts r/event net_M  | t=0.3 active/new/%net-new-cohort | t=0.5 | t=0.7')
    for y, b in v['years'].items():
        cols = ' | '.join(f"{v['thresholds'][t]['years'][y]['active_clients']:3d}/{v['thresholds'][t]['years'][y]['new_clients']:3d}/{v['thresholds'][t]['years'][y]['net_from_clients_first_seen_this_year_pct']:5.1f}%" for t in ('0.3', '0.5', '0.7'))
        print(f"{y} {b['events']:4d} {b['receipts']:5d} {b['receipts_per_event']:5.2f} {b['net'] / 1e6:6.1f}  | {cols}")
    print('estimated clients total:', {t: v['thresholds'][t]['estimated_clients_total'] for t in v['thresholds']})
