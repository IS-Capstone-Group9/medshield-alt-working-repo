"""Equivalent-product groups in the catalog (decision 058), 30 November 2026. Rules fixed before the run.

A medicine label joins an equivalent-product group when generic_inn, strength_from_label and dosage_form_from_label are
all non-empty. Key = generic (lower-case, trimmed) | strength (upper-case, spaces removed) | form (lower-case, trimmed).
Labels sharing a key are therapeutically equivalent presentations; they may be different brands, so every label is kept
and nothing is merged away. Labels missing any of the three fields get no group: dosage forms are not guessed from
strength (a plain '500MG' can be a tablet or a vial).
Adds equivalent_group_key (EQ- + first 12 hex of SHA-256 of the key), equivalent_group_name and equivalent_group_size
to catalog_standardized_v2.csv. Other columns are unchanged.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
F = ROOT / 'outputs/catalog_standardization_20261119/catalog_standardized_v2.csv'
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()

c = pd.read_csv(F, dtype=str, keep_default_na=False)
before = c.drop(columns=[x for x in ('equivalent_group_key', 'equivalent_group_name', 'equivalent_group_size') if x in c.columns])
ok = (c.reporting_category == 'medicine') & (c.generic_inn.str.strip() != '') & (c.strength_from_label.str.strip() != '') & (c.dosage_form_from_label.str.strip() != '')
key = (c.generic_inn.str.strip().str.lower() + '|' + c.strength_from_label.map(lambda s: re.sub(r'\s+', '', s.upper()))
       + '|' + c.dosage_form_from_label.str.strip().str.lower())
c['equivalent_group_key'] = ''
c.loc[ok, 'equivalent_group_key'] = key[ok].map(lambda k: 'EQ-' + hashlib.sha256(k.encode('utf-8')).hexdigest()[:12])
c['equivalent_group_name'] = ''
c.loc[ok, 'equivalent_group_name'] = (c.generic_inn.str.strip() + ' ' + c.strength_from_label.map(lambda s: re.sub(r'\s+', '', s.upper()))
                                      + ' ' + c.dosage_form_from_label.str.strip().str.lower())[ok]
sizes = c[ok].groupby('equivalent_group_key').size()
c['equivalent_group_size'] = c.equivalent_group_key.map(lambda k: str(sizes[k]) if k else '')
assert c[ok].groupby('equivalent_group_key').equivalent_group_name.nunique().max() == 1, 'Key collision'
assert before.equals(c[before.columns]), 'Existing columns changed'
if '--apply' in sys.argv:
    c.to_csv(F, index=False, lineterminator='\r\n')
summary = {'rules_sha256': RULES_SHA, 'labels_grouped': int(ok.sum()), 'groups': int(len(sizes)),
           'multi_label_groups': int((sizes > 1).sum()), 'labels_in_multi_label_groups': int(sizes[sizes > 1].sum()),
           'largest': {c.loc[c.equivalent_group_key == k, 'equivalent_group_name'].iloc[0]: int(n) for k, n in sizes.sort_values(ascending=False).head(10).items()},
           'applied': '--apply' in sys.argv}
(Path(__file__).parent / 'summary.json').write_text(json.dumps(summary, indent=1) + '\n', encoding='utf-8')
print(json.dumps(summary, indent=1))
