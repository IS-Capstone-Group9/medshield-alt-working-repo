"""Service targets by demand pattern (B1) and net peso value of each stock policy (B3), 3 December 2026.
Rules fixed before the only run. Offline, retrospective, simulated; no purchase instruction.

Inputs: the registered SO4 replay engine, unchanged (../so4_segment_policy_20261121/run.py, sensitivity_lead_time.load):
278 medicine ingredients, routine demand r and large-order demand l per month, 2020-01 .. 2026-09, PHP at sales value.
Client inputs (verbal, 2 Dec 2026; decision 068): lead time 7 / 14 / 30 days, shelf life 24 / 36 months, storage about
PHP 50,000 a month, actual expiry PHP 0.5M-1M a year. Gross margin m = 59.03% of sales (Total TP = landed cost, client
confirmed 2 Dec); sensitivity m = 49.4% (2025) and 65.7% (2019, SPEEDA-corrected). Cost of stock = (1 - m) x sales value.
Assumed (not client data), swept: capital cost c = 6%, 10%, 15% a year; lost-sale share lam = 25%, 50%, 100% (share of a
shortage that is a sale truly lost rather than delayed). Storage: PHP 600,000 a year is a fixed facility cost and does
not change with the policy, so it is excluded from policy comparison; in B1 an upper-bound variant charges it per peso of
stock as s = 600,000 / (SINGLE average stock at cost, 14 days / 24 months).

B1 (newsvendor critical ratio). Demand pattern per ingredient at 2026-09 from its trailing 24 months of routine demand
(Syntetos-Boylan, the engine's pattern(); n = 1 sale month -> rare, 0 -> none). k = months excess stock waits to clear =
median over the pattern's ingredients of ADI = 24 / sale months (none excluded; rare -> k = 24).
  Cu = lam x m (margin lost per peso of sales short).
  Co = (1 - m) x [(c + s) x k / 12 + e], e = expiry risk of the excess: 1 if k >= shelf life - 1 month, else the replay's
       SINGLE expired share at that lead time and shelf life.
  CR = Cu / (Cu + Co). Service target = largest of 80/85/90/95/98% not above CR. Robust target per pattern = the lowest
  target over all sweep combinations (m x c x lam x storage on/off x lead x shelf life).
B3 (net value). Replay SINGLE, SEGMENT, COVER at lead 7 / 14 / 30 days x shelf life 24 / 36 months (6 client cells).
  Window 2022-07 .. 2026-09 (51 months), annualised x 12 / 51.
  Net value a year = m x routine sales served - (1 - m) x expired value - c x (1 - m) x average stock.
  (Large orders are left out of margin: SEGMENT procures them to order, so they are assumed served under every policy;
  their stock and expiry under SINGLE and COVER are counted.) Lost margin a year = lam x m x routine shortage is reported.
  Recommended policy per cell = highest net value at m = 59.03%, c = 10%. Robust if the same policy is highest in at
  least 80% of the m x c combinations in that cell. Expiry at cost is compared with the client's PHP 0.5M-1M a year.
Contract-driven buying: results apply to routine, non-contract replenishment only.
"""
import hashlib
import itertools
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
sys.path.insert(0, str(HERE.parent / 'so4_segment_policy_20261121'))
import run as R0  # noqa: E402
import sensitivity_lead_time as S0  # noqa: E402

LEADS, SLS, POL = (7, 14, 30), (24, 36), ('SINGLE', 'SEGMENT', 'COVER')
M_BASE, MS, CS, LAMS = 0.5903, (0.494, 0.5903, 0.657), (0.06, 0.10, 0.15), (0.25, 0.5, 1.0)
STORAGE = 600_000.0
TARGETS = (0.80, 0.85, 0.90, 0.95, 0.98)
YR = 12 / 51


def replay(R, L, ings):
    cells = {}
    for lead in LEADS:
        R0.P = 1 + lead / 30
        S_all = {}
        for g in ings:
            r, l = np.maximum(R[g], 0), np.maximum(L[g], 0); S = {p: np.zeros(R0.N) for p in POL}
            for o in range(R0.SIM0 - 1, R0.N):
                s, _, _ = R0.order_up_to(r, l, o)
                for p in POL: S[p][o] = s[p]
            S_all[g] = (r, l, S)
        for sl in SLS:
            for p in POL:
                tot = dict(rd=0.0, short=0.0, exp=0.0, recv=0.0, stock=0.0)
                for g in ings:
                    r, l, S = S_all[g]
                    for x in R0.simulate(r, l, S[p], sl, p != 'SEGMENT'):
                        if R0.EVAL0 <= x['m'] < R0.N:
                            tot['rd'] += x['r']; tot['short'] += x['short_r']; tot['exp'] += x['expired']
                            tot['recv'] += x['recv']; tot['stock'] += x['stock']
                nm = R0.N - R0.EVAL0
                cells[(lead, sl, p)] = {'routine_demand_yr': tot['rd'] * YR, 'routine_served_yr': (tot['rd'] - tot['short']) * YR,
                                        'routine_short_yr': tot['short'] * YR, 'expired_sales_value_yr': tot['exp'] * YR,
                                        'expired_share_pct': 100 * tot['exp'] / tot['recv'] if tot['recv'] else 0.0,
                                        'avg_stock_sales_value': tot['stock'] / nm,
                                        'fill_pct': 100 * (1 - tot['short'] / tot['rd'])}
    return cells


def b1(R, ings, cells):
    o = R0.N - 1; groups = {}
    for g in ings:
        w = list(np.maximum(R[g], 0)[o - 23:o + 1]); pat = R0.pattern(w)
        if pat == 'none': continue
        n = sum(1 for v in w if v > 0)
        groups.setdefault(pat, {'adi': [], 'routine_24m': 0.0, 'n': 0})
        groups[pat]['adi'].append(24 / n); groups[pat]['routine_24m'] += sum(w); groups[pat]['n'] += 1
    tot24 = sum(v['routine_24m'] for v in groups.values())
    s_up = STORAGE / (cells[(14, 24, 'SINGLE')]['avg_stock_sales_value'] * (1 - M_BASE))
    out = {}
    for pat, v in groups.items():
        k = 24.0 if pat == 'rare' else float(np.median(v['adi']))
        crs = []
        for m, c, lam, st, lead, sl in itertools.product(MS, CS, LAMS, (0.0, s_up), LEADS, SLS):
            e = 1.0 if k >= sl - 1 else cells[(lead, sl, 'SINGLE')]['expired_share_pct'] / 100
            cu = lam * m; co = (1 - m) * ((c + st) * k / 12 + e); crs.append(cu / (cu + co))
        tgt = lambda cr: max([t for t in TARGETS if t <= cr], default=None)
        base_e = cells[(14, 24, 'SINGLE')]['expired_share_pct'] / 100
        cu0 = M_BASE; co0 = (1 - M_BASE) * (0.10 * k / 12 + (1.0 if k >= 23 else base_e)); cr0 = cu0 / (cu0 + co0)
        out[pat] = {'ingredients': v['n'], 'routine_share_pct': 100 * v['routine_24m'] / tot24, 'k_months': k,
                    'cr_base': cr0, 'target_base': tgt(cr0), 'cr_min': min(crs), 'cr_max': max(crs),
                    'robust_target': tgt(min(crs)), 'combos': len(crs)}
    return out, s_up


def b3(cells):
    out = []
    for lead, sl in itertools.product(LEADS, SLS):
        net = lambda p, m, c: (m * cells[(lead, sl, p)]['routine_served_yr'] - (1 - m) * cells[(lead, sl, p)]['expired_sales_value_yr']
                               - c * (1 - m) * cells[(lead, sl, p)]['avg_stock_sales_value'])
        base = {p: net(p, M_BASE, 0.10) for p in POL}; best = max(base, key=base.get)
        wins = sum(1 for m, c in itertools.product(MS, CS) if max(POL, key=lambda p: net(p, m, c)) == best)
        out.append({'lead_days': lead, 'shelf_life': sl, 'best_policy': best, 'robust': wins / 9 >= 0.8, 'wins_of_9': wins,
                    'policies': {p: {'net_value_yr': base[p], 'fill_pct': cells[(lead, sl, p)]['fill_pct'],
                                     'avg_stock_cost': (1 - M_BASE) * cells[(lead, sl, p)]['avg_stock_sales_value'],
                                     'expired_cost_yr': (1 - M_BASE) * cells[(lead, sl, p)]['expired_sales_value_yr'],
                                     'lost_margin_yr_lam100': M_BASE * cells[(lead, sl, p)]['routine_short_yr'],
                                     'routine_demand_yr': cells[(lead, sl, p)]['routine_demand_yr']} for p in POL}})
    return out


def main():
    R, L, ings = S0.load()
    cells = replay(R, L, ings)
    pats, s_up = b1(R, ings, cells)
    nets = b3(cells)
    res = {'rules_sha256': RULES_SHA, 'ingredients': len(ings), 'storage_rate_upper_bound': s_up, 'B1_service_targets': pats,
           'B3_net_value': nets, 'purchase_authorized': False}
    (HERE / 'results.json').write_text(json.dumps(res, indent=1), encoding='utf-8')
    print(f'storage upper-bound rate {s_up:.3f}/yr')
    for p, v in sorted(pats.items(), key=lambda kv: -kv[1]['routine_share_pct']):
        print(f"B1 {p:12} n={v['ingredients']:3} share {v['routine_share_pct']:5.1f}% k={v['k_months']:4.1f} CR base {v['cr_base']:.3f} -> {v['target_base']} | min {v['cr_min']:.3f} -> robust {v['robust_target']}")
    for x in nets:
        s = ' | '.join(f"{p} net ₱{v['net_value_yr']/1e6:6.2f}M fill {v['fill_pct']:4.1f}% stock ₱{v['avg_stock_cost']/1e6:5.2f}M exp ₱{v['expired_cost_yr']/1e6:4.2f}M"
                       for p, v in x['policies'].items())
        print(f"B3 {x['lead_days']:2}d/{x['shelf_life']}mo best {x['best_policy']} ({x['wins_of_9']}/9): {s}")


if __name__ == '__main__':
    main()
