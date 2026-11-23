"""Protocol map v0 (DRAFT FOR CLINICAL REVIEW): disease case -> treatment courses, 23 Nov 2026. Decision 033, Step 2.
Per-case shares and units are cited assumption RANGES (decision 019), drafted by the analyst (AI-assisted) from the cited
guidelines. NOT clinically verified. Citations name the guideline; exact edition/section must be confirmed by the reviewer.
Within a disease, mid shares of alternative regimens for the same need sum to about 1.0.
Catalogue match: generic found in catalog v2 (outputs/catalog_standardization_20261119/catalog_standardized_v2.csv), i.e.
the product appeared in MedShield's 2017-2026 sales labels. 'Carried' means sold at some point, not currently stocked.
Run from repo root:  python -X utf8 outputs/disease_outlook_20261123/build_protocol_map.py
"""
from pathlib import Path
import csv, hashlib
ROOT = Path.cwd(); OUT = ROOT / 'outputs/disease_outlook_20261123'
WHO_D12 = 'WHO (2012) Handbook for Clinical Management of Dengue'
WHO_D09 = 'WHO (2009) Dengue: Guidelines for Diagnosis, Treatment, Prevention and Control'
LEPTO = 'PSMID/DOH (2010) Philippine CPG on the Diagnosis, Management and Prevention of Leptospirosis in Adults'
NAG = 'DOH National Antibiotic Guidelines (2018 ed.), enteric fever section'
WHO_T = 'WHO (2003/2011) Background document: diagnosis, treatment and prevention of typhoid fever'
# disease, generic (catalog match key), product, need, share low/mid/high, units low/mid/high, unit, source, note
ROWS = [
 ('Dengue', 'paracetamol', 'paracetamol 500 mg tablet', 'fever', .80, .90, 1.0, 12, 16, 24, 'tablet', WHO_D12, 'no NSAIDs/aspirin in dengue'),
 ('Dengue', 'oral rehydration salts', 'ORS sachet', 'oral hydration, outpatient (group A)', .10, .30, .50, 4, 6, 10, 'sachet', WHO_D12, 'most PIDSR-reported cases are admitted, so share is low'),
 ('Dengue', 'sodium chloride', 'isotonic crystalloid 0.9% NaCl (or lactated Ringer\'s) 1 L', 'IV fluids, admitted (groups B/C)', .50, .70, .90, 2, 4, 8, 'litre bag', WHO_D09, "lactated Ringer's is an alternative; not in catalogue"),
 ('Leptospirosis', 'doxycycline', 'doxycycline 100 mg capsule', 'treatment, mild', .10, .25, .40, 14, 14, 14, 'capsule', LEPTO, '100 mg twice daily x 7 days; flood-exposure prophylaxis is population-based, excluded here'),
 ('Leptospirosis', 'benzylpenicillin', 'penicillin G 1.5 MU vial', 'treatment, moderate-severe', .20, .35, .50, 28, 28, 28, 'vial', LEPTO, '1.5 MU IV every 6 h x 7 days'),
 ('Leptospirosis', 'ceftriaxone', 'ceftriaxone 1 g vial', 'treatment, moderate-severe (alternative)', .25, .40, .55, 7, 7, 7, 'vial', LEPTO, '1 g IV daily x 7 days'),
 ('Leptospirosis', 'paracetamol', 'paracetamol 500 mg tablet', 'fever', .70, .85, 1.0, 12, 16, 24, 'tablet', LEPTO, ''),
 ('Typhoid', 'azithromycin', 'azithromycin 500 mg tablet', 'uncomplicated', .30, .45, .60, 7, 7, 14, 'tablet', NAG, '500 mg daily x 7 days (or 1 g day 1)'),
 ('Typhoid', 'cefixime', 'cefixime 200 mg capsule', 'uncomplicated (alternative)', .05, .15, .25, 14, 20, 28, 'capsule', NAG, '200 mg twice daily x 7-14 days'),
 ('Typhoid', 'ciprofloxacin', 'ciprofloxacin 500 mg tablet', 'uncomplicated, if susceptible', .00, .05, .10, 14, 20, 28, 'tablet', WHO_T, 'fluoroquinolone resistance limits use'),
 ('Typhoid', 'ceftriaxone', 'ceftriaxone 1 g vial', 'severe / admitted', .20, .35, .50, 14, 20, 28, 'vial', NAG, '2 g IV daily x 7-14 days'),
 ('Typhoid', 'paracetamol', 'paracetamol 500 mg tablet', 'fever', .80, .90, 1.0, 12, 16, 24, 'tablet', WHO_T, ''),
]
cat = list(csv.DictReader((ROOT / 'outputs/catalog_standardization_20261119/catalog_standardized_v2.csv').open(encoding='utf-8')))
def labels(g): return sorted({r['product_label'] for r in cat if (r['generic_inn'] or '').strip().lower() == g})
hdr = ['disease', 'generic', 'product', 'need', 'share_treated_low', 'share_treated_mid', 'share_treated_high', 'units_per_case_low',
       'units_per_case_mid', 'units_per_case_high', 'unit', 'source', 'note', 'catalogue_status', 'catalogue_labels', 'status']
with (OUT / 'protocol_map_v0.csv').open('w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(hdr)
    for r in ROWS:
        L = labels(r[1]); w.writerow(list(r) + ['CARRIED' if L else 'NOT_CARRIED', '; '.join(L[:5]), 'DRAFT_FOR_CLINICAL_REVIEW'])
print('sha256', hashlib.sha256((OUT / 'protocol_map_v0.csv').read_bytes()).hexdigest())
for r in ROWS: print(f"{r[0]:13} {r[2]:55} {'CARRIED' if labels(r[1]) else 'NOT_CARRIED'} ({len(labels(r[1]))} labels)")
