"""Protocol map v0.1 (SOURCE-CHECKED, NOT CLINICALLY REVIEWED): disease case -> treatment courses, 23 Nov 2026. Decision 033, Step 2.
Per-case shares and units are cited assumption RANGES (decision 019), drafted by the analyst (AI-assisted) from the cited
guidelines. NOT clinically reviewed (no reviewer available, 23 Nov 2026). v0.1: each dose checked against web copies of the cited
guidelines; 'verification' column records what was confirmed. Changes from v0: typhoid ceftriaxone 2-3 g x 14 d (PSMID 2017);
leptospirosis penicillin G q6-8h; ceftriaxone for leptospirosis marked as not in the 2010 CPG main table; WHO 2025 replaces 2012.
Within a disease, mid shares of alternative regimens for the same need sum to about 1.0.
Catalogue match: generic found in catalog v2 (outputs/catalog_standardization_20261119/catalog_standardized_v2.csv), i.e.
the product appeared in MedShield's 2017-2026 sales labels. 'Carried' means sold at some point, not currently stocked.
Run from repo root:  python -X utf8 outputs/disease_outlook_20261123/build_protocol_map.py
"""
from pathlib import Path
import csv, hashlib
ROOT = Path.cwd(); OUT = ROOT / 'outputs/disease_outlook_20261123'
WHO_D12 = 'WHO (2025) Guidelines for clinical management of arboviral diseases (replaces 2012 dengue handbook)'
WHO_D09 = 'WHO (2009) Dengue: Guidelines for Diagnosis, Treatment, Prevention and Control'
LEPTO = 'PSMID/DOH (2010) Philippine CPG on the Diagnosis, Management and Prevention of Leptospirosis in Adults'
NAG = 'PSMID (2017) Philippine CPG for the Diagnosis, Treatment and Prevention of Typhoid Fever in Adults'
WHO_T = 'WHO (2003/2011) Background document: diagnosis, treatment and prevention of typhoid fever'
# disease, generic (catalog match key), product, need, share low/mid/high, units low/mid/high, unit, source, note
ROWS = [
 ('Dengue', 'paracetamol', 'paracetamol 500 mg tablet', 'fever', .80, .90, 1.0, 12, 16, 24, 'tablet', WHO_D12, 'no NSAIDs/aspirin in dengue', 'CONFIRMED adult 500 mg/dose (national guideline copy); WHO 2025 table not read'),
 ('Dengue', 'oral rehydration salts', 'ORS sachet', 'oral hydration, outpatient (group A)', .10, .30, .50, 4, 6, 10, 'sachet', WHO_D12, 'most PIDSR-reported cases are admitted, so share is low', 'PARTLY: oral hydration for cases without warning signs (CDC); sachet count is an assumption'),
 ('Dengue', 'sodium chloride', 'isotonic crystalloid 0.9% NaCl (or lactated Ringer\'s) 1 L', 'IV fluids, admitted (groups B/C)', .50, .70, .90, 2, 4, 8, 'litre bag', WHO_D09, "lactated Ringer's is an alternative; not in catalogue", 'PARTLY: isotonic crystalloid for admitted groups; litres per case is an assumption'),
 ('Leptospirosis', 'doxycycline', 'doxycycline 100 mg capsule', 'treatment, mild', .10, .25, .40, 14, 14, 14, 'capsule', LEPTO, '100 mg twice daily x 7 days; flood-exposure prophylaxis is population-based, excluded here', 'CONFIRMED 100 mg bid first line (CPG table copy); 7-day duration not confirmed'),
 ('Leptospirosis', 'benzylpenicillin', 'penicillin G 1.5 MU vial', 'treatment, moderate-severe', .40, .55, .70, 21, 25, 28, 'vial', LEPTO, '1.5 MU IV every 6-8 h x 7 days', 'CONFIRMED 1.5 MU q6-8h first line (CPG table copy); duration not confirmed'),
 ('Leptospirosis', 'ceftriaxone', 'ceftriaxone 1 g vial', 'treatment, moderate-severe (alternative)', .05, .20, .35, 7, 7, 7, 'vial', LEPTO, '1 g IV daily x 7 days', 'NOT IN 2010 CPG main table; appears in a hospital protocol; Manila cohort mostly penicillin G'),
 ('Leptospirosis', 'paracetamol', 'paracetamol 500 mg tablet', 'fever', .70, .85, 1.0, 12, 16, 24, 'tablet', LEPTO, '', 'ASSUMPTION: symptomatic fever relief'),
 ('Typhoid', 'azithromycin', 'azithromycin 500 mg tablet', 'uncomplicated', .30, .45, .60, 7, 7, 14, 'tablet', NAG, '500 mg daily x 7 days (after 1 g loading)', 'CONFIRMED 500 mg OD x 7 d step-down (PSMID 2017 copy, garbled text)'),
 ('Typhoid', 'cefixime', 'cefixime 200 mg capsule', 'uncomplicated (alternative)', .05, .15, .25, 14, 20, 28, 'capsule', NAG, '200 mg twice daily x 7-14 days', 'CONFIRMED 200 mg q12h step-down (PSMID 2017 copy)'),
 ('Typhoid', 'ciprofloxacin', 'ciprofloxacin 500 mg tablet', 'uncomplicated, if susceptible', .00, .05, .10, 14, 20, 28, 'tablet', WHO_T, 'fluoroquinolone resistance limits use', 'NOT CONFIRMED in PSMID 2017 copy; kept at low share'),
 ('Typhoid', 'ceftriaxone', 'ceftriaxone 1 g vial', 'severe / admitted', .20, .35, .50, 28, 35, 42, 'vial', NAG, '2-3 g IV once daily x 14 days (1 g vials)', 'CONFIRMED 2-3 g OD x 14 d first line (PSMID 2017 copy); v0 undercounted'),
 ('Typhoid', 'paracetamol', 'paracetamol 500 mg tablet', 'fever', .80, .90, 1.0, 12, 16, 24, 'tablet', WHO_T, '', 'ASSUMPTION: symptomatic fever relief'),
]
cat = list(csv.DictReader((ROOT / 'outputs/catalog_standardization_20261119/catalog_standardized_v2.csv').open(encoding='utf-8')))
def labels(g): return sorted({r['product_label'] for r in cat if (r['generic_inn'] or '').strip().lower() == g})
hdr = ['disease', 'generic', 'product', 'need', 'share_treated_low', 'share_treated_mid', 'share_treated_high', 'units_per_case_low',
       'units_per_case_mid', 'units_per_case_high', 'unit', 'source', 'note', 'verification', 'catalogue_status', 'catalogue_labels', 'status']
with (OUT / 'protocol_map_v0_1.csv').open('w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(hdr)
    for r in ROWS:
        L = labels(r[1]); w.writerow(list(r) + ['CARRIED' if L else 'NOT_CARRIED', '; '.join(L[:5]), 'SOURCE_CHECKED_NOT_CLINICALLY_REVIEWED'])
print('sha256', hashlib.sha256((OUT / 'protocol_map_v0_1.csv').read_bytes()).hexdigest())
for r in ROWS: print(f"{r[0]:13} {r[2]:55} {'CARRIED' if labels(r[1]) else 'NOT_CARRIED'} ({len(labels(r[1]))} labels)")
