"""Protocol map v1 clinical review pack (G04 preparation; disease-preparedness Phase 3). 27 November 2026.

Builds a row-level pack for a qualified clinical reviewer. It extends protocol v0.1 (dengue, leptospirosis, typhoid) with
the candidate groups from the system-mapping specification: influenza-like illness / SARI, water-borne diarrhoea, and
animal bite. For every candidate medicine it reports only facts MedShield holds:
  - whether the generic appears in catalog v2 (exact generic_inn), with its labels, strengths, forms and ATC codes
  - MedShield's own demand pattern (ingredient segments v1: ABC, pattern, large-order-led) and the preparation reading
  - for v0.1 rows, the existing source/verification text
Every clinical field (indication wording, dose, units per case, share treated, guideline edition/section) is left BLANK for
the reviewer. This script writes no dose, share or quantity of its own and changes no served table. Candidate generics are
the specification's proposal for review, not a clinical recommendation.
Run from repo root: python -B -X utf8 outputs/protocol_v1_review_pack_20261127/build.py
"""
import csv, hashlib, json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
CATALOG = ROOT / 'outputs/catalog_standardization_20261119/catalog_standardized_v2.csv'
SEGMENTS = ROOT / 'outputs/ingredient_segments_20261120/ingredient_segments.csv'
V01 = ROOT / 'outputs/disease_outlook_20261123/protocol_map_v0_1.csv'

# Candidate groups and generics proposed in the system-mapping specification (for review; not a recommendation).
CANDIDATES = {
    'Influenza-like illness / SARI': ['paracetamol', 'carbocisteine', 'lagundi', 'dextromethorphan', 'cetirizine', 'salbutamol', 'amoxicillin', 'co-amoxiclav', 'ceftriaxone'],
    'Water-borne diarrhoea / cholera': ['oral rehydration salts', 'zinc', 'azithromycin', 'cefixime', 'ceftriaxone'],
    'Animal bite / rabies exposure': ['rabies vaccine', 'tetanus toxoid', 'tetanus antitoxin', 'equine rabies immunoglobulin', 'human rabies immunoglobulin'],
}
READING = {'forecast': 'Prepare from the routine forecast', 'buffer': 'Forecast with a larger buffer', 'on_demand': 'Order on demand and review',
           'readiness': 'Large orders lead: tender readiness', 'too_few': 'Too few MedShield sales'}
BLANK = {k: '' for k in ['reviewer_indication', 'reviewer_dose_and_unit', 'reviewer_units_per_case_low_mid_high', 'reviewer_share_treated_low_mid_high',
                         'reviewer_guideline_edition_section', 'reviewer_exact_presentation_ok', 'reviewer_decision', 'reviewer_name_date']}

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
norm = lambda s: ' '.join(str(s or '').lower().split())

cat = defaultdict(list)
for r in csv.DictReader(CATALOG.open(encoding='utf-8')):
    if r['generic_inn']: cat[norm(r['generic_inn'])].append(r)
seg = {norm(r['ingredient']): r for r in csv.DictReader(SEGMENTS.open(encoding='utf-8'))}

def reading(s):
    if not s: return ''
    if s['large_order_led_W2'] == 'True': return 'readiness'
    return {'smooth': 'forecast', 'erratic': 'buffer', 'intermittent': 'on_demand', 'lumpy': 'on_demand'}.get(s['pattern_W2'], 'too_few')

def facts(generic):
    rows, s = cat.get(norm(generic), []), seg.get(norm(generic))
    rd = reading(s)
    return {'in_catalog_v2': 'yes' if rows else 'no', 'catalog_labels': '; '.join(sorted({r['product_label'] for r in rows})[:6]),
            'catalog_strengths': '; '.join(sorted({r['strength_from_label'] for r in rows if r['strength_from_label']})[:6]),
            'catalog_forms': '; '.join(sorted({r['dosage_form_from_label'] for r in rows if r['dosage_form_from_label']})[:6]),
            'atc_codes': '; '.join(sorted({r['atc_code'] for r in rows if r['atc_code']})),
            'medshield_abc': s['abc_W2'] if s else '', 'medshield_pattern': s['pattern_W2'] if s else '',
            'medshield_preparation': READING.get(rd, '') if s else 'Not in ingredient segments'}

out = []
for r in csv.DictReader(V01.open(encoding='utf-8')):
    out.append({'protocol_version': 'v0.1 (existing)', 'disease_group': r['disease'], 'generic': r['generic'], 'v01_product': r['product'],
                'v01_source': r['source'], 'v01_verification': r['verification'], **facts(r['generic']), **BLANK})
for group, generics in CANDIDATES.items():
    for g in generics:
        out.append({'protocol_version': 'v1 candidate (new)', 'disease_group': group, 'generic': g, 'v01_product': '', 'v01_source': '', 'v01_verification': '',
                    **facts(g), **BLANK})

fields = list(out[0])
with (OUT / 'protocol_v1_review_pack.csv').open('w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields); w.writeheader(); w.writerows(out)
summary = {'rows': len(out), 'v01_rows': sum(r['protocol_version'].startswith('v0.1') for r in out), 'v1_candidate_rows': sum(r['protocol_version'].startswith('v1') for r in out),
           'candidates_in_catalog': sum(r['in_catalog_v2'] == 'yes' for r in out if r['protocol_version'].startswith('v1')),
           'candidates_not_in_catalog': sorted({r['generic'] for r in out if r['protocol_version'].startswith('v1') and r['in_catalog_v2'] == 'no'}),
           'inputs_sha256': {'catalog_v2': sha(CATALOG), 'ingredient_segments': sha(SEGMENTS), 'protocol_v0_1': sha(V01)},
           'clinical_fields_filled_by_script': 0, 'status': 'awaiting_clinical_review'}
(OUT / 'summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
print(json.dumps(summary, indent=1))
