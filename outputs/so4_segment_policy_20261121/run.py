"""SO4 segment stock policy, packs to order and expiry exposure (21 November 2026). Offline, retrospective, read-only.

Question: does a stock policy that follows the ingredient planning readings (decision 024) hold less stock and expire
less than today's single policy, without losing routine service? And what does the current prescription mean in
pieces and boxes (decisions 023/025)?

Inputs: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0; month x label x large-order flag; net PHP),
../catalog_standardization_20261119/catalog_standardized_v2.csv (generic, category, standard product, unit_status),
../catalog_standardization_20261119/product_unit_breakdown.csv (pieces per recorded unit per label and year).
Scope: medicines with a resolved generic, grouped by ingredient (as in decision 024). Months 2020-01..2026-09; every
month must be present. Routine demand r = max(routine net, 0); large-order demand l = max(large net, 0) (returns are not
demand). PHP at sales value; ratios do not depend on the cost share.

At each month-end o (only months <= o used): P = 1 + 14/30 (monthly review + 14-day lead time, assumption A3 base).
D = mean of the last 6 months; errors e_s = (next-P-months demand) - P * mean6 at s, last 24 s with s + 2 <= o (>= 12).
Origin-local segment on the trailing 24 months, same definitions as decision 024: routine Syntetos-Boylan pattern
(ADI 1.32, CV2 0.49; n=0 none, n=1 rare); large-order led if large share of the trailing total >= 50%.
Policies (order-up-to S_o, PHP):
  SINGLE  stocks total demand r + l: S = P*D_t + max(q-quantile of total errors, 0); q = 95% if trailing-24 CV of total
          <= 1, else 90%. Large orders are filled from stock.
  SEGMENT stocks routine demand only; large orders are procured to order (not from stock):
          smooth or erratic -> S = P*D_r + max(95% quantile of routine errors, 0)
          intermittent or lumpy -> S = P*D_r (no safety stock: forecast unreliable)
          rare or none -> S = 0 (order on demand)
  COVER   (descriptive benchmark) S = 2 * D_t, large orders from stock.
Simulation per ingredient and policy, 2022-01..2026-09: the order placed at end of month m-1 (max(S - on hand, 0))
arrives at the start of month m as one batch that expires at the end of month m + SL - 1. Demand is served first
expiry, first out; unmet demand is lost. Initial stock at 2022-01 = S at 2021-12 (received 2021-12). Metrics use
2022-07..2026-09 (first six months are warm-up). Shelf life on receipt SL = 6, 12, 18, 24, 36 months (assumption A6:
180-1,095 days); base 12. Halves: 2022-07..2024-07 and 2024-08..2026-09.
Metrics: routine fill rate = 1 - routine shortage / routine demand; average month-end stock; expired share = expired
value / received value, both for batches received in the metric window (late batches cannot expire before 2026-09,
which affects every policy alike); large-order share filled from stock (SINGLE, COVER).
Checks (SEGMENT vs SINGLE):
  T1 routine fill rate no more than 2 points lower, at SL 12, overall and in both halves.
  T2 average stock at least 10% lower, at SL 12, overall and in both halves.
  T3 expired share no higher at SL 12, and no higher for at least 4 of the 5 shelf lives.
  PASS = T1 and T2 and T3.
Packs (descriptive): SEGMENT order-up-to at 2026-09 per ingredient, converted with the ingredient's dominant standard
product (largest net 2025-10..2026-09): price per piece = net / estimated pieces over its 2025-2026 unit rows; pieces =
S / price per piece; boxes = ceil(pieces / N) where N is its latest billed unit (box of N; single piece -> N = 1).
Tier from unit_status: approved (strength check) / accepted (decision 025) / working estimate / no unit.
A pass is retrospective, simulated evidence on recorded sales: no forecast change (decision 017), no stock rule
activation, no purchase instruction. Lead time, shelf life and lost-sales are assumptions; no stock records exist.
"""
import csv
import hashlib
import json
import math
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
P = 1 + 14 / 30
SLS = (6, 12, 18, 24, 36)


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); IX = {m: i for i, m in enumerate(M)}; N = len(M)
SIM0, EVAL0, MID = IX['2022-01'], IX['2022-07'], IX['2024-08']


def pattern(series):
    pos = [v for v in series if v > 0]; n = len(pos)
    if n == 0: return 'none'
    if n == 1: return 'rare'
    adi = len(series) / n; cv2 = (np.std(pos) / np.mean(pos)) ** 2
    return ('smooth' if cv2 < 0.49 else 'erratic') if adi < 1.32 else ('intermittent' if cv2 < 0.49 else 'lumpy')


def ltd(y, s):
    return y[s + 1] + (P - 1) * y[s + 2]


def safety(y, o, q):
    errs = [ltd(y, s) - P * y[s - 5:s + 1].mean() for s in range(5, o - 1)][-24:]
    return max(float(np.quantile(errs, q)), 0.0) if len(errs) >= 12 else None


def order_up_to(r, l, o):
    t = r + l; win = slice(o - 23, o + 1)
    Dt, Dr = t[o - 5:o + 1].mean(), r[o - 5:o + 1].mean()
    tw = t[win]; cv = tw.std() / tw.mean() if tw.mean() > 0 else np.inf
    ss = safety(t, o, 0.95 if cv <= 1 else 0.90)
    single = P * Dt + ss if ss is not None else P * Dt
    pat = pattern(list(r[win]))
    large_led = tw.sum() > 0 and l[win].sum() / tw.sum() >= 0.5
    if pat in ('smooth', 'erratic'):
        ssr = safety(r, o, 0.95); seg = P * Dr + (ssr if ssr is not None else 0.0)
    elif pat in ('intermittent', 'lumpy'):
        seg = P * Dr
    else:
        seg = 0.0
    return {'SINGLE': single, 'SEGMENT': seg, 'COVER': 2 * Dt}, pat, large_led


def simulate(r, l, S, SL, large_from_stock):
    """S[o] = order-up-to set at end of month o. Returns per-month records from SIM0."""
    batches = [[SIM0 + SL - 2, S[SIM0 - 1], SIM0 - 1]]  # [last usable month index, qty, receipt month]; received 2021-12
    rec = []
    for m in range(SIM0, N):
        on = sum(b[1] for b in batches); recv = max(S[m - 1] - on, 0.0) if m > SIM0 else 0.0
        if recv > 0: batches.append([m + SL - 1, recv, m])
        batches.sort(key=lambda b: b[0])
        def serve(d):
            for b in batches:
                take = min(b[1], d); b[1] -= take; d -= take
                if d <= 1e-9: break
            return max(d, 0.0)
        short_r = serve(r[m]); short_l = serve(l[m]) if large_from_stock else l[m]
        expired = sum(b[1] for b in batches if b[0] <= m and b[2] >= EVAL0); batches = [b for b in batches if b[0] > m and b[1] > 1e-9]
        rec.append({'m': m, 'recv': recv, 'short_r': short_r, 'short_l': short_l, 'expired': expired,
                    'stock': sum(b[1] for b in batches), 'r': r[m], 'l': l[m]})
    return rec


def metrics(recs, lo, hi):
    sel = [x for rs in recs for x in rs if lo <= x['m'] < hi]
    rd = sum(x['r'] for x in sel); ld = sum(x['l'] for x in sel); rv = sum(x['recv'] for x in sel)
    nm = len({x['m'] for x in sel})
    return {'routine_fill_pct': 100 * (1 - sum(x['short_r'] for x in sel) / rd),
            'avg_stock_php': sum(x['stock'] for x in sel) / nm,
            'expired_share_pct': 100 * sum(x['expired'] for x in sel) / rv if rv else 0.0,
            'expired_php_per_year': 12 * sum(x['expired'] for x in sel) / nm,
            'large_from_stock_pct': 100 * (1 - sum(x['short_l'] for x in sel) / ld) if ld else None}


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    rows = list(csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')))
    missing = [m for m in M if m not in {r['period'] for r in rows}]
    if missing: sys.exit(f'Missing months: {missing}')
    R = defaultdict(lambda: np.zeros(N)); L = defaultdict(lambda: np.zeros(N)); label_net = defaultdict(float)
    for x in rows:
        if x['period'] not in IX: continue
        c = cat.get(x['normalized_product'].strip().upper(), {})
        if c.get('reporting_category') != 'medicine' or not c.get('generic_inn', '').strip(): continue
        g = c['generic_inn'].strip().lower(); v = float(x['net_php'])
        (R if x['large'] == '0' else L)[g][IX[x['period']]] += v
        if x['period'] >= '2025-10': label_net[(g, c.get('standard_product_label', ''))] += v
    ings = sorted(set(R) | set(L))
    res = {'rules_sha256': RULES_SHA, 'ingredients': len(ings), 'by_shelf_life': {}, 'segment_mix_2026_09': defaultdict(int)}
    recs = {sl: {p: [] for p in ('SINGLE', 'SEGMENT', 'COVER')} for sl in SLS}; current = {}
    for g in ings:
        r, l = np.maximum(R[g], 0), np.maximum(L[g], 0)
        S = {p: np.zeros(N) for p in ('SINGLE', 'SEGMENT', 'COVER')}
        for o in range(SIM0 - 1, N):
            s, pat, led = order_up_to(r, l, o)
            for p in S: S[p][o] = s[p]
        current[g] = {'S': S['SEGMENT'][N - 1], 'S_single': S['SINGLE'][N - 1], 'pattern': pat, 'large_led': led}
        res['segment_mix_2026_09'][f"{pat}{' / large-order led' if led else ''}"] += 1
        for sl in SLS:
            for p in S: recs[sl][p].append(simulate(r, l, S[p], sl, p != 'SEGMENT'))
    for sl in SLS:
        res['by_shelf_life'][sl] = {p: {'all': metrics(recs[sl][p], EVAL0, N), 'first_half': metrics(recs[sl][p], EVAL0, MID),
                                        'second_half': metrics(recs[sl][p], MID, N)} for p in recs[sl]}
    b = res['by_shelf_life'][12]; halves = ('all', 'first_half', 'second_half')
    t1 = all(b['SEGMENT'][h]['routine_fill_pct'] >= b['SINGLE'][h]['routine_fill_pct'] - 2 for h in halves)
    t2 = all(b['SEGMENT'][h]['avg_stock_php'] <= 0.9 * b['SINGLE'][h]['avg_stock_php'] for h in halves)
    t3 = (b['SEGMENT']['all']['expired_share_pct'] <= b['SINGLE']['all']['expired_share_pct']
          and sum(res['by_shelf_life'][sl]['SEGMENT']['all']['expired_share_pct'] <= res['by_shelf_life'][sl]['SINGLE']['all']['expired_share_pct'] for sl in SLS) >= 4)
    res['checks'] = {'T1_service_non_inferior': t1, 'T2_stock_10pct_lower': t2, 'T3_expiry_no_higher': t3, 'PASS': bool(t1 and t2 and t3)}

    # Packs to order (descriptive), SEGMENT prescription at 2026-09
    tiers = {}
    for r_ in cat.values():
        st = r_.get('unit_status', ''); key = r_.get('standard_product_label', '')
        t = 'approved' if st.startswith('approved') else 'accepted' if st.startswith('accepted') else 'working estimate' if st.startswith('working') else ''
        if t and key: tiers[key] = min(tiers.get(key, t), t, key=['approved', 'accepted', 'working estimate'].index)
    units = defaultdict(list)
    for u in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'product_unit_breakdown.csv', encoding='utf-8')):
        yrs = u['years'].replace('–', '-').split('-'); last = int(yrs[-1])
        units[u['standard_product_label']].append((last, u))
    out_rows = []; conv = defaultdict(float); total_S = 0.0
    for g, cur in sorted(current.items(), key=lambda kv: -kv[1]['S']):
        if cur['S'] <= 0: continue
        total_S += cur['S']
        prods = {sp: v for (gg, sp), v in label_net.items() if gg == g and v > 0}
        dom = max(prods, key=prods.get) if prods else ''; share = 100 * prods[dom] / sum(prods.values()) if prods else None
        rows_u = [u for y, u in units.get(dom, []) if y >= 2025 and u['estimated_pieces'] not in ('', '0')]
        tier = tiers.get(dom, 'no unit') if rows_u else 'no unit'
        pieces = boxes = ppp = None; unit = ''
        if rows_u:
            net = sum(float(u['net_php'].replace(',', '')) for u in rows_u); pcs = sum(float(u['estimated_pieces'].replace(',', '')) for u in rows_u)
            if net > 0 and pcs > 0:
                ppp = net / pcs; pieces = cur['S'] / ppp
                latest = max(rows_u, key=lambda u: (u['years'], float(u['net_php'].replace(',', ''))))
                n = int(float(latest['pieces_per_recorded_unit'] or 1)); unit = latest['estimate']; boxes = math.ceil(pieces / n)
        if pieces is None: tier = 'no unit'
        conv[tier] += cur['S']
        out_rows.append({'ingredient': g, 'routine_pattern': cur['pattern'], 'large_order_led': cur['large_led'],
                         'order_up_to_php_segment': round(cur['S'], 2), 'order_up_to_php_single': round(cur['S_single'], 2),
                         'dominant_standard_product': dom, 'dominant_share_of_ingredient_pct': round(share, 1) if share else '',
                         'unit_tier': tier, 'price_per_piece_php': round(ppp, 2) if ppp else '', 'pieces': round(pieces) if pieces else '',
                         'billed_unit': unit, 'boxes_to_hold': boxes if boxes is not None else ''})
    with open(HERE / 'prescription_packs_2026_09.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(out_rows[0])); w.writeheader(); w.writerows(out_rows)
    res['packs'] = {'ingredients_with_stock': len(out_rows), 'order_up_to_php': total_S,
                    'value_share_by_tier_pct': {k: 100 * v / total_S for k, v in conv.items()}}
    res['segment_mix_2026_09'] = dict(res['segment_mix_2026_09'])
    res['forecast_approved'] = False; res['stock_rule_activated'] = False
    # Serialization fix after the first execution stopped here (numpy bool); rules and calculations unchanged.
    plain = lambda o: o.item() if hasattr(o, 'item') else str(o)
    (HERE / 'results.json').write_text(json.dumps(res, indent=1, default=plain), encoding='utf-8')
    print(json.dumps({'checks': res['checks'], 'SL12': res['by_shelf_life'][12], 'packs': res['packs']}, indent=1, default=plain))
