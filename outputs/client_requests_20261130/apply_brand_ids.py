"""Apply researcher identifications for the top-45 brand lookup (decision 060), 30 November 2026.

Only labels already in the medicine category are changed, so Gold v1's stored categories stay valid. The three
category changes found in the same review (OMERLIFE and SCILIN 30 to medicine, MARINE 3/4 to non-medical) are recorded
in brand_ids_20261130.csv as proposals for the next classification release. Run with --apply to write the catalog.
"""
import csv
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
F = ROOT / 'outputs/catalog_standardization_20261119/catalog_standardized_v2.csv'
L1 = {'A': 'A Alimentary Tract And Metabolism', 'B': 'B Blood And Blood Forming Organs', 'C': 'C Cardiovascular System',
      'D': 'D Dermatologicals', 'J': 'J Antiinfectives For Systemic Use', 'N': 'N Nervous System', 'S': 'S Sensory Organs'}
L3 = {'J07B': 'Viral Vaccines', 'A02B': 'Drugs For Peptic Ulcer And Gastro-Oesophageal Reflux Disease (Gord)',
      'A11B': 'Multivitamins, Plain', 'C02D': 'Arteriolar Smooth Muscle, Agents Acting On', 'J01M': 'Quinolone Antibacterials',
      'S01A': 'Antiinfectives', 'C01C': 'Cardiac Stimulants Excl. Cardiac Glycosides', 'A12A': 'Calcium',
      'B03A': 'Iron Preparations', 'D01A': 'Antifungals For Topical Use', 'J01D': 'Other Beta-Lactam Antibacterials',
      'N01B': 'Anesthetics, Local'}
BUSINESS = {'Vaccines & immune sera': 'Vaccines & biologics', 'Vitamins & minerals': 'Vitamins & supplements',
            'Iron & anti-anemia': 'Vitamins & supplements'}
IDS = [  # label, generic, ATC, therapeutic group, confidence, evidence
    ('GENVAC-PEPIA', 'hepatitis b vaccine', 'J07BC01', 'Vaccines & immune sera', 'high', 'GENVAC family: GENVAC-B 10MCG/0.5ML pediatric is hepatitis B vaccine'),
    ('XOPRAZOLE', 'omeprazole', 'A02BC01', 'Gastrointestinal', 'high', 'XOPRAZOLE PLUS 40MG is omeprazole'),
    ('MULTI-GROW 120ML', 'multivitamins', 'A11BA', 'Vitamins & minerals', 'high', 'Same product as MULTI GROW 120ML (multivitamins)'),
    ('HYDRA ZL 20MG/ML', 'hydralazine', 'C02DB02', 'Cardiovascular & antithrombotic', 'high', '20MG/ML injection is the hydralazine ampoule strength; catalog has HYDRALAZINE 20MG'),
    ('CEPROTRON 500MG TAB', 'ciprofloxacin', 'J01MA02', 'Anti-infectives', 'high', 'CEPROTRON 500MG is ciprofloxacin'),
    ('OPTRYL EYE OINTMENT', 'erythromycin', 'S01AA17', 'Eye & ear', 'high', 'OPTRYL 5MG/G (0.5%) 5G is erythromycin eye ointment'),
    ('DOPTREX 40MG/ML (200MG/5ML) 5ML', 'dopamine', 'C01CA04', 'Cardiovascular & antithrombotic', 'high', '40MG/ML (200MG/5ML) is the dopamine ampoule signature, as MYOCARD (decision 046)'),
    ('MULTIVIT PLUS', 'multivitamins', 'A11BA', 'Vitamins & minerals', 'medium', 'MULTIVIT stem; catalog MULTIVITA is multivitamins'),
    ('OSCIVIT', 'calcium carbonate + colecalciferol', 'A12AX', 'Vitamins & minerals', 'medium', 'OSCIVIT 1250MG/250IU labels: calcium carbonate with vitamin D'),
    ('SANOVIZ OB PLUS CAP', 'folic acid + iron + multivitamins', 'B03AE', 'Iron & anti-anemia', 'medium', 'OB PLUS prenatal capsule: multivitamins with iron and folic acid'),
    ('SANOVIZ OB PLUS', 'folic acid + iron + multivitamins', 'B03AE', 'Iron & anti-anemia', 'medium', 'Same product as SANOVIZ OB PLUS CAP'),
    ('DESTRIMOLE 10MG/G (1% W/W) 15G', 'clotrimazole', 'D01AC01', 'Dermatologicals', 'medium', '-TRIMOLE stem with 1% topical strength'),
    ('KEEF - 250 250MG/5ML', 'cefalexin', 'J01DB01', 'Anti-infectives', 'medium', 'KEF stem as in Keflex; 250MG/5ML is the cefalexin suspension strength'),
    ('LOCAINE 50ML', 'lidocaine', 'N01BB02', 'Anesthetics', 'medium', '-LOCAINE stem; 50 mL multidose local-anaesthetic vial'),
]
DEFERRED = [  # category changes need a new classification release (Gold v1 is create-only)
    ('OMERLIFE', 'unclassified -> medicine', 'omeprazole', 'A02BC01', 'medium', 'OMER stem'),
    ('SCILIN 30', 'unclassified -> medicine', 'insulin human (biphasic 30/70)', 'A10AD01', 'high', 'SCILIN R in the catalog is human insulin; 30 = 30/70 premix'),
    ('MARINE 3/4', 'unclassified -> non_medical', '', '', 'medium', 'Reads as 3/4-inch marine plywood (construction material)'),
]

c = pd.read_csv(F, dtype=str, keep_default_na=False)
changed = 0
for label, generic, atc, group, conf, evidence in IDS:
    m = c.product_label == label
    assert m.sum() == 1, label
    row = c[m].iloc[0]
    assert row.reporting_category == 'medicine', label
    assert row.generic_inn.strip() == '', f'{label} already has a generic'
    c.loc[m, ['generic_inn', 'atc_code', 'atc_level1', 'atc_level3', 'therapeutic_group', 'generic_evidence_tier']] = [
        generic, atc, L1[atc[0]], f'{atc[:4]} {L3[atc[:4]]}', group, 'inferred_label']
    c.loc[m, 'business_category'] = BUSINESS.get(group, 'Medicines (Rx & OTC)')
    c.loc[m, 'business_subcategory'] = group
    c.loc[m, 'status'] = 'generic proposed by researcher 2026-11-30 (decision 060); awaiting owner verification'
    c.loc[m, 'research_note'] = c.loc[m, 'research_note'].map(lambda x: (x + '; ' if x else '') + f'2026-11-30 decision 060: {conf} confidence; {evidence}')
    changed += 1
out = Path(__file__).parent / 'brand_ids_20261130.csv'
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['product_label', 'action', 'proposed_generic', 'atc_code', 'confidence', 'evidence'])
    for label, generic, atc, group, conf, evidence in IDS: w.writerow([label, 'applied (generic and ATC)', generic, atc, conf, evidence])
    for label, action, generic, atc, conf, evidence in DEFERRED: w.writerow([label, f'deferred: {action} needs a new classification release', generic, atc, conf, evidence])
if '--apply' in sys.argv:
    c.to_csv(F, index=False, lineterminator='\r\n')
print('applied' if '--apply' in sys.argv else 'dry run', changed, 'labels;', len(DEFERRED), 'deferred')
