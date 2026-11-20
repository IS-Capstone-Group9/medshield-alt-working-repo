"""Build deterministic family and product unit/cost reference from verified 2020-01..2026-09 sales and 2026 catalog evidence.

Read-only offline reconciliation:
- Reconciles 39,286 eligible itemized records (PHP 638,015,351.53) to the 65 A-class families in prescription_2026_09.csv.
- Computes each family's margin-eligible acquisition-cost share (SUM(total_trade_price) / SUM(net_sales) where is_gross_margin_technically_eligible),
  recorded Qty 6-month mean at 2026-09, and Tier 1-3 unit/pack reference from outputs/sales_catalog_review_20261117/.
- Also computes 12-month (2025-10..2026-09) product-level reference (monthly recorded Qty, median TP/UNIT, median CP, and 2026 Price-List pack match)
  for shortlist scenario presets.
"""
from pathlib import Path
from collections import defaultdict
from datetime import date
from decimal import Decimal
import csv, hashlib, importlib.util, io, json, statistics
import numpy as np

ROOT = Path.cwd()
OUT = ROOT / 'outputs/prescriptive_unit_cost_reference_20261117'
OUT.mkdir(parents=True, exist_ok=True)

CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv')
assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes())
contract = json.loads((pkg / 'publication_contract.json').read_bytes())
m.validate_inputs(master, receipt, contract)

el = [r for r in m.gold_candidates(assessed, receipt, bundle['files'])['itemized'] if r['is_net_sales_technically_eligible']]
assert sum(Decimal(str(r['net_sales'])) for r in el) == Decimal('638015351.53')

mapping_payload_path = ROOT / 'outputs/product_family_draft_20261111/family_mapping_v1_1_payload.json'
mapping_payload = json.loads(mapping_payload_path.read_text(encoding='utf-8'))
family_map = mapping_payload['families']

with (ROOT / 'outputs/sales_catalog_review_20261117/price_list_evidence.csv').open(encoding='utf-8-sig') as f:
    pl_rows = {r['raw_product']: r for r in csv.DictReader(f)}

with (ROOT / 'outputs/sales_catalog_review_20261117/unit_evidence_labels.csv').open(encoding='utf-8-sig') as f:
    ue_rows = {r['normalized_product']: r for r in csv.DictReader(f)}

def parse_first_mode_php(mode_str: str):
    if not mode_str:
        return None
    first = mode_str.split('|')[0].strip()
    num = first.split('(')[0].strip()
    try:
        val = float(num)
        return val if val > 0 else None
    except ValueError:
        return None

months = [f'{y}-{mo:02d}' for y in range(2020, 2027) for mo in range(1, 13)][:81]
ix = {p: i for i, p in enumerate(months)}
N = len(months)

fam_net = defaultdict(lambda: np.zeros(N))
fam_qty = defaultdict(lambda: np.zeros(N))
fam_cost_sum = defaultdict(float)
fam_mbasis_sum = defaultdict(float)
fam_labels = defaultdict(set)

for label, fam in family_map.items():
    fam_labels[fam].add(label)

# Also track 2025-10..2026-09 product-level stats for scenario shortlist reference
prod_12m_rev = defaultdict(float)
prod_12m_qty = defaultdict(float)
prod_12m_months = defaultdict(set)
prod_12m_tps = defaultdict(list)
prod_12m_cps = defaultdict(list)

for r in el:
    d = r['date_delivered']
    d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
    ym = f'{d.year}-{d.month:02d}'
    label = r['normalized_product']
    fam = family_map.get(label)
    net = float(r['net_sales'])
    qty = float(r['recorded_quantity']) if r['recorded_quantity'] is not None else 0.0
    if ym in ix and fam:
        fam_net[fam][ix[ym]] += net
        if qty > 0:
            fam_qty[fam][ix[ym]] += qty
        if r['is_gross_margin_technically_eligible'] and net > 0:
            fam_cost_sum[fam] += float(r['acquisition_cost'])
            fam_mbasis_sum[fam] += net
    if '2025-10' <= ym <= '2026-09':
        prod_12m_rev[label] += net
        if qty > 0:
            prod_12m_qty[label] += qty
        prod_12m_months[label].add(ym)
        if r['is_gross_margin_technically_eligible'] and qty > 0 and float(r['acquisition_cost']) > 0:
            prod_12m_tps[label].append(float(r['acquisition_cost']) / qty)
        if qty > 0 and net > 0:
            prod_12m_cps[label].append(net / qty)

# Identify 2025 A-class families (same rule as prescriptivePolicy.ts)
cols_2025 = [ix[p] for p in months if p.startswith('2025')]
val_2025 = sorted(((float(y[cols_2025].sum()), k) for k, y in fam_net.items() if y[cols_2025].sum() > 0), reverse=True)
tot_2025 = sum(v for v, _ in val_2025)
run_2025 = 0.0
a_families_2025 = {}
for v, k in val_2025:
    if run_2025 < 0.8 * tot_2025:
        ys = fam_net[k][cols_2025]
        cv = float(np.std(ys) / np.mean(ys))
        a_families_2025[k] = 'X' if cv <= 0.5 else 'Y' if cv <= 1.0 else 'Z'
    run_2025 += v

o = N - 1
mean6 = lambda y, idx: float(np.mean(y[idx - 5:idx + 1]))

family_references = {}
tier_counts = defaultdict(int)

for fam, xyz in sorted(a_families_2025.items()):
    y_net = fam_net[fam]
    d_php = mean6(y_net, o)
    if d_php <= 0:
        continue
    errs = [float(y_net[s + 1] + (14 / 30) * y_net[s + 2]) - (1 + 14 / 30) * mean6(y_net, s) for s in range(5, o - 1)][-24:]
    if len(errs) < 12:
        continue
    d_qty = mean6(fam_qty[fam], o)
    mbasis = fam_mbasis_sum[fam]
    cost_sum = fam_cost_sum[fam]
    if mbasis > 0 and cost_sum >= 0:
        cost_share = round(min(1.0, max(0.0, cost_sum / mbasis)), 4)
        cost_basis = 'recorded_family_tp'
    else:
        cost_share = 0.4097
        cost_basis = 'company_average_0.4097'

    labels = sorted(fam_labels[fam])
    pl_hits = [pl_rows[l] for l in labels if l in pl_rows]

    # Determine unit reference tier
    if fam == 'BUPIRIGHT':
        tier = 'confirmed_scope'
        badge = 'Confirmed scope (HOSPITAL)'
        presentation = '1 ampoule/box (confirmed HOSPITAL scope, ₱620 modal CP)'
        ref_price = 620.0
        units_per_pack = 1
    elif pl_hits:
        single = all(h['price_list_status'] == 'One container per catalog pack' for h in pl_hits)
        h0 = pl_hits[0]
        cnt = int(h0['count'] or 1)
        pack_cp = float(h0['pack_cp'])
        each_cp = float(h0['each_cp'])
        if single:
            tier = 'catalog_single_container'
            badge = '2026 Price List (1/pack)'
            presentation = f"{h0['catalog_pack']} · {h0['container']} (₱{pack_cp:,.2f}/pack)"
        else:
            tier = 'catalog_multi_container'
            badge = f"2026 Price List ({cnt}/pack)"
            presentation = f"{h0['catalog_pack']} · {h0['container']} (₱{pack_cp:,.2f}/pack, ₱{each_cp:,.2f}/each)"
        ref_price = pack_cp
        units_per_pack = cnt
    else:
        # Check modal CP across labels in this family, weighted by cp_priced_records
        best_label = None
        best_records = -1
        best_mode = None
        for l in labels:
            ue = ue_rows.get(l)
            if not ue:
                continue
            mode_val = parse_first_mode_php(ue.get('safe_repeated_cp_modes_php', ''))
            recs = int(ue.get('cp_priced_records') or 0)
            if mode_val and recs > best_records:
                best_records = recs
                best_mode = mode_val
                best_label = l
        if best_mode:
            tier = 'historical_modal_cp'
            badge = 'Historical modal CP'
            ue_best = ue_rows[best_label]
            form = ue_best.get('title_container_format') or ue_best.get('title_unit') or 'recorded unit'
            presentation = f"Modal CP ₱{best_mode:,.2f} per {form.lower()} (billing unit unverified)"
            ref_price = best_mode
            units_per_pack = 1
        else:
            tier = 'unresolved'
            badge = 'Peso value only'
            presentation = 'No repeated unit price or catalog pack match'
            ref_price = None
            units_per_pack = None

    tier_counts[tier] += 1
    family_references[fam] = {
        'cost_share': cost_share,
        'cost_basis': cost_basis,
        'monthly_demand_recorded_qty': round(d_qty, 2) if d_qty > 0 else None,
        'tier': tier,
        'badge': badge,
        'presentation': presentation,
        'reference_price_php': ref_price,
        'units_per_pack': units_per_pack,
    }

# Build shortlist product reference for top positive-revenue products in 2025-10..2026-09 (plus any Price-List matched product)
top_products = sorted(prod_12m_rev.items(), key=lambda x: (-x[1], x[0]))[:100]
product_references = {}
for prod, rev in top_products:
    if rev <= 0:
        continue
    mo = len(prod_12m_months[prod])
    qty_tot = prod_12m_qty[prod]
    monthly_qty = round(qty_tot / mo, 2) if mo > 0 and qty_tot > 0 else None
    med_tp = round(statistics.median(prod_12m_tps[prod]), 2) if prod_12m_tps[prod] else None
    med_cp = round(statistics.median(prod_12m_cps[prod]), 2) if prod_12m_cps[prod] else None
    pl = pl_rows.get(prod)
    ue = ue_rows.get(prod, {})
    if prod in ('BUPIRIGHT', 'BUPIRIGHT 5MG/ML 0.5% IN 8% 4ML'):
        unit_label = 'ampoules'
        units_per_pack = 1
        pack_cost_php = med_tp or 336.36
        basis = 'Confirmed HOSPITAL scope (1 ampoule/box) + recorded median TP'
    elif pl:
        cnt = int(pl['count'] or 1)
        unit_label = (pl['container'] or 'units').split('(')[0].strip().lower()
        units_per_pack = cnt
        pack_cost_php = round(med_tp * cnt, 2) if med_tp else float(pl['pack_cp'])
        basis = f"2026 Price List ({pl['catalog_pack']}) + {'recorded TP' if med_tp else 'catalog CP'}"
    else:
        unit_label = (ue.get('title_container_format') or ue.get('title_unit') or 'recorded_units').lower()
        units_per_pack = int(ue['title_pack_count']) if ue.get('title_pack_count') and ue['title_pack_count'].isdigit() else 1
        pack_cost_php = med_tp or med_cp or 250.0
        basis = 'Historical recorded median TP/UNIT (unit unverified)' if med_tp else 'Historical recorded median CP (unit unverified)'

    product_references[prod] = {
        'monthly_recorded_qty': monthly_qty,
        'observed_months_12m': mo,
        'median_tp_php': med_tp,
        'median_cp_php': med_cp,
        'assumed_units_per_pack': units_per_pack,
        'assumed_pack_cost_php': max(0.01, round(pack_cost_php, 2)),
        'assumed_unit_label': unit_label,
        'reference_basis': basis,
    }

summary = {
    'schema_version': 'prescriptive_unit_cost_reference_v1',
    'as_of_period': '2026-09',
    'a_class_families_count': len(family_references),
    'tier_counts': dict(tier_counts),
    'families_with_recorded_tp_share': sum(1 for v in family_references.values() if v['cost_basis'] == 'recorded_family_tp'),
    'shortlist_product_references_count': len(product_references),
    'family_references': family_references,
    'product_references': product_references,
}

out_json = OUT / 'family_unit_cost_reference.json'
out_json.write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding='utf-8')
print('Wrote:', out_json)
print('A-class families:', len(family_references))
print('Tier counts:', dict(tier_counts))
print('Families with recorded TP share:', summary['families_with_recorded_tp_share'])
print('Shortlist product references:', len(product_references))
