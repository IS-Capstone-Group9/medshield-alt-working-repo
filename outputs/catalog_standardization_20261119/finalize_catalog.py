"""Catalog v2 finalization steps that were first applied by hand on 20-21 November 2026, now scripted for refresh.
Run from the repo root, in this order (see docs/NEW_MONTH_REFRESH_RUNBOOK.md):
  python outputs/catalog_standardization_20261119/standardize.py
  python outputs/catalog_standardization_20261119/finalize_catalog.py names
  python outputs/catalog_standardization_20261119/billed_unit_v2.py
  python outputs/catalog_standardization_20261119/product_unit_breakdown.py
  python outputs/catalog_standardization_20261119/unit_strength_check.py
  python outputs/catalog_standardization_20261119/finalize_catalog.py units
  (backend/) npx tsx ../outputs/catalog_standardization_20261119/load_warehouse.ts

Stage 'names' (20 Nov 2026): merge duplicate INN spellings in catalog_standardized_v2.csv and billed_unit_estimates_by_year.csv;
set status: generic present -> verified by Adrian; tier unresolved -> unresolved; otherwise non-drug.
Stage 'units' (20-21 Nov 2026): add standard_product_label (product_unit_breakdown.csv), billed unit fields from the v2
estimate (changed over time when a label has more than one determined class, else the latest year's class), and
unit_status from the strength check (decision 023 wording), with the decision-025 acceptance for ten named products and the decision-028 approval of all remaining
working estimates (22 Nov 2026).
"""
import sys
from pathlib import Path

import pandas as pd

H = Path(__file__).resolve().parent
CAT = H / 'catalog_standardized_v2.csv'
INN_MERGES = {'purified rabies vaccine': 'rabies vaccine', 'nicardipine hydochloride': 'nicardipine', 'nicardipine hydrochloride': 'nicardipine'}
VERIFIED = 'generic name verified by Adrian (client side) 2026-11-20; billed unit estimated from price, not verified'
UNRESOLVED = 'unresolved: no generic identified'
NON_DRUG = 'non-drug item (no generic); classification reviewed by Adrian 2026-11-20'
STRENGTH_STATUS = {'approved (strong)': 'approved for analysis by Adrian 2026-11-20 (strength check); not client-confirmed',
                   'estimated, not strong': 'working estimate (decision 023); strength check not passed',
                   'not testable': 'working estimate (decision 023); single period, not testable'}
DECISION_025 = ['rabies vaccine | 2.5IU/0.5ML | injection', 'cefuroxime | 750MG | form not stated', 'ceftriaxone | 1G | injection',
                'cefoxitin | 1G | injection', 'omeprazole | 40MG | form not stated', 'carboprost | 250MCG/ML | injection',
                'bupivacaine | 5MG/ML | injection', 'human albumin | 20% | injection', 'tetanus antitoxin | strength not stated | injection',
                'co-amoxiclav | 500MG/125MG | tablet']
ACCEPTED = 'accepted by Adrian 2026-11-21 (decision 025; price-based box sizes; not client-verified)'
APPROVED_028 = 'approved for analysis by Adrian 2026-11-22 (decision 028; price-based estimate; not client-verified)'


def names():
    c = pd.read_csv(CAT, keep_default_na=False)
    c['generic_inn'] = c['generic_inn'].replace(INN_MERGES)
    has = c.generic_inn != ''
    c['status'] = NON_DRUG
    c.loc[~has & (c.generic_evidence_tier == 'unresolved'), 'status'] = UNRESOLVED
    c.loc[has, 'status'] = VERIFIED
    c.to_csv(CAT, index=False)
    b = pd.read_csv(H / 'billed_unit_estimates_by_year.csv', keep_default_na=False)
    b['group_inn'] = b['group_inn'].replace(INN_MERGES); b.to_csv(H / 'billed_unit_estimates_by_year.csv', index=False)
    print('names: status', c.status.value_counts().to_dict())


def units():
    c = pd.read_csv(CAT, keep_default_na=False)
    br = pd.read_csv(H / 'product_unit_breakdown.csv', keep_default_na=False)
    c['standard_product_label'] = c.product_label.map(br.groupby('recorded_label')['standard_product_label'].first()).fillna('')
    v2 = pd.read_csv(H / 'billed_unit_estimates_by_year_v2.csv', keep_default_na=False).sort_values('year')
    last = v2.groupby('product_label').last()
    classes = v2[v2.billed_unit_estimate != 'undetermined'].groupby('product_label').billed_unit_estimate.nunique()
    c['billed_unit_estimate'] = c.product_label.map(lambda l: ('changed over time' if classes.get(l, 0) > 1 else last.billed_unit_estimate.get(l))
                                                    if l in last.index else 'not estimated (no generic or no positive quantity)')
    c['items_per_billed_unit_latest'] = c.product_label.map(last.items_per_billed_unit).fillna('')
    c['confidence_latest'] = c.product_label.map(last.confidence).fillna('')
    s = pd.read_csv(H / 'unit_strength_check.csv', keep_default_na=False).set_index('standard_product_label')['unit_status']
    c['unit_status'] = c.standard_product_label.map(s).map(STRENGTH_STATUS).fillna('')
    c.loc[c.standard_product_label.isin(DECISION_025), 'unit_status'] = ACCEPTED
    # Decision 028: every remaining price-based working estimate is approved for analysis; undetermined stays blank.
    c.loc[c.unit_status.str.startswith('working estimate'), 'unit_status'] = APPROVED_028
    c.to_csv(CAT, index=False)
    print('units:', c.unit_status.value_counts().to_dict())


if __name__ == '__main__':
    {'names': names, 'units': units}[sys.argv[1]]()
