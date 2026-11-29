"""Business taxonomy v2 and category corrections (decision 064), 30 November 2026.

Adds corrected_category to catalog_standardized_v2.csv and recomputes business_category / business_subcategory for every
label. reporting_category is left unchanged because it must equal the category stored in Gold v1 (decision 055); the
warehouse marts use corrected_category. Corrections come from an item-by-item review of the 929 non-medical and 250
unclassified labels (CORRECTIONS below, with reasons). Business categories:

  medical      Medicines (Rx & OTC) · Vitamins & minerals · Supplements & nutrition · Vaccines & biologics ·
               IV fluids & electrolytes · Antiseptics & disinfectants · Medical & surgical supplies ·
               Laboratory & diagnostic supplies · Patient care & hygiene · Medical equipment & devices ·
               Equipment repairs & services
  non-medical  Office & printing supplies · Food & beverages · Household & cleaning · Furniture, appliances & IT ·
               Clothing & merchandise · Signage & fixtures · Personal care & toiletries · Construction & hardware ·
               Events, gifts & awards · Pest & vector control · Vehicle parts · Services & fees · Other non-medical goods
  other        Unclassified · Not a product (record label)
Run with --apply to write the catalog.
"""
import json
import re
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
F = ROOT / 'outputs/catalog_standardization_20261119/catalog_standardized_v2.csv'

# label -> (corrected_category, business_category, reason). Generic names are not invented here.
MED, SUP, EQ, NON, UNC = 'medicine', 'medical_supply', 'medical_equipment', 'non_medical', 'unclassified'
CORRECTIONS = {
    # non-medical -> medical (item review; includes the 18 decision-063 overrides)
    'MAXXIVIT PLUS': (MED, 'Vitamins & minerals', 'multivitamin'), 'MAXXI-VIT PLUS': (MED, 'Vitamins & minerals', 'multivitamin'),
    'SANOMAX - FA': (MED, 'Vitamins & minerals', 'FA = folic acid; iron + folic acid preparation'),
    'SANOMAX-FA': (MED, 'Vitamins & minerals', 'FA = folic acid; iron + folic acid preparation'),
    'APCELAC': (MED, 'Supplements & nutrition', 'herbal food supplement'), 'APCELAC 500MG': (MED, 'Supplements & nutrition', 'herbal food supplement'),
    'APCELAC 500MG HERBAL FOOD SUPPLEMENT': (MED, 'Supplements & nutrition', 'herbal food supplement'),
    'ANMUM 180GX24': (MED, 'Supplements & nutrition', 'maternal nutrition supplement'), 'ANMUM MATERNA CHOCO 180G X 24': (MED, 'Supplements & nutrition', 'maternal nutrition supplement'),
    'ANMUM MATERNA PLAIN 180G': (MED, 'Supplements & nutrition', 'maternal nutrition supplement'), 'ANMUM MATERNA PLAIN 180G X 24': (MED, 'Supplements & nutrition', 'maternal nutrition supplement'),
    'ANMUM PLAIN': (MED, 'Supplements & nutrition', 'maternal nutrition supplement'),
    'ECG THERMAL PAPER': (SUP, 'Laboratory & diagnostic supplies', 'ECG recording paper'), 'ECG THERMAL PAPER SIMPLEX 80MMX20MM': (SUP, 'Laboratory & diagnostic supplies', 'ECG recording paper'),
    'ECG THERMAL PAPER 80MMX20M (SIMPLEX)': (SUP, 'Laboratory & diagnostic supplies', 'ECG recording paper'),
    'THERMAL PAPER 110MMX20M (SONY)': (SUP, 'Laboratory & diagnostic supplies', 'ultrasound printer media'), 'THERMAL PAPER': (SUP, 'Laboratory & diagnostic supplies', 'likely ECG/monitor paper'),
    'XRAY ENVELOPE 11X14': (SUP, 'Laboratory & diagnostic supplies', 'radiology film envelope'), 'XRAY ENVELOPE 14X14': (SUP, 'Laboratory & diagnostic supplies', 'radiology film envelope'),
    'XRAY ENVELOPE 14X17': (SUP, 'Laboratory & diagnostic supplies', 'radiology film envelope'), 'X RAY ENVELOPE 11X14 BROWN 100\'S': (SUP, 'Laboratory & diagnostic supplies', 'radiology film envelope'),
    'X RAY ENVELOPE 14X14 BROWN 100\'S': (SUP, 'Laboratory & diagnostic supplies', 'radiology film envelope'),
    'CHROMOGENIC ENZYME SUBSTRATE TEST (COLIKAT RAPID)': (SUP, 'Laboratory & diagnostic supplies', 'coliform water test'),
    'SAMPLE VESSELS 120ML WITH SODIUM THIOSULFATE': (SUP, 'Laboratory & diagnostic supplies', 'water-sample vessel'),
    'LYSOL PROFESSIONAL DISINFECTANT LIQUID 5L': (SUP, 'Antiseptics & disinfectants', 'disinfectant'), 'LYSOL 340G': (SUP, 'Antiseptics & disinfectants', 'disinfectant'),
    'LYSOL 510G': (SUP, 'Antiseptics & disinfectants', 'disinfectant'), 'LYSOL 1GALLON': (SUP, 'Antiseptics & disinfectants', 'disinfectant'),
    'LYSOL 1GAL': (SUP, 'Antiseptics & disinfectants', 'disinfectant'), 'DISINFECTANT SPRAY 170G 227ML (LYSOL)': (SUP, 'Antiseptics & disinfectants', 'disinfectant'),
    'JACKIE DISINFECT SPRAY 500ML': (SUP, 'Antiseptics & disinfectants', 'disinfectant'), 'HYPOSOL': (SUP, 'Antiseptics & disinfectants', 'hypochlorite disinfectant'),
    'CAUTERY PENCIL (ORMED)': (SUP, 'Medical & surgical supplies', 'electrosurgical pencil'), 'CAUTERY PENCIL (ELECTRO SURGICAL PRODUCTS)': (SUP, 'Medical & surgical supplies', 'electrosurgical pencil'),
    'ANSELL EXCEL': (SUP, 'Medical & surgical supplies', 'Ansell surgical gloves'), 'BABY WIPES (HEXACARE)': (SUP, 'Patient care & hygiene', 'as other wipes and diapers'),
    'MEDICAL GRADE HEPA MACHINE 38SQM 7410I (BLUEAIR)': (EQ, 'Medical equipment & devices', 'medical-grade air purifier'),
    'MEDICAL GRADE HEPA MACHINE 62SQM 7710I (BLUEAIR)': (EQ, 'Medical equipment & devices', 'medical-grade air purifier'),
    'BP - BULB': (EQ, 'Medical equipment & devices', 'blood-pressure apparatus part'), 'WRISTBAND BP W/ BATTERY': (EQ, 'Medical equipment & devices', 'wrist BP monitor'),
    'NEURO HAMMER (REFLEX)': (EQ, 'Medical equipment & devices', 'reflex hammer'),
    # unclassified -> medicine
    **{k: (MED, 'Medicines (Rx & OTC)', 'drug brand / analgesic or other medicine by name') for k in [
        'ESSPRIN PEDIA 20ML', 'ESSPRIN ADULT 20ML', 'ESSPRIN ADULT', 'ESSPRIN PEDIA', 'PENCHLOR 1MG/800MCG', 'GOTRAM', 'PROCARV', 'CETOCIN', 'PRAMIDE',
        'KETRON', 'LEVICLOX', 'ONDEX', 'OMERLIFE', 'AZFED', 'CEFUCAPH', 'EMACEF', 'FEBSTAT', 'FORTDIME', 'KINGFLOXACIN', 'MABEFLOX', 'MEDICHLOR 500MG',
        'MONTEDUAL', 'MUCOLIFE', 'MUDOXY', 'NEVIBOL', 'QUETINOL', 'SITIDIME', 'SPIRODED', 'XYLODEN', 'ZANTRACID', 'ZICEF', 'PREDTOR', 'E DOL',
        'ALVICA TRAUMA RECOVERY GEL ICE', 'ALVICA INTENSE 70ML', 'ALVICA INTENSE SPRAY 70ML', 'ALVICA TRAUMA RECOVERY GEL KIDS', 'ALVICA GEL - ICE',
        'ALVICA INTENSE', 'INTENSE SPRAY', 'GREEN METHYL SALICYLATE', 'WHITE FLOWER 1.5ML', 'HONELLE HONEY SALVE']},
    'SCILIN 30': (MED, 'Medicines (Rx & OTC)', 'human insulin (SCILIN R in catalog)'), 'SCILLIN 30': (MED, 'Medicines (Rx & OTC)', 'human insulin'),
    'SCILLIN R': (MED, 'Medicines (Rx & OTC)', 'human insulin'), 'SCILLIN': (MED, 'Medicines (Rx & OTC)', 'human insulin'),
    'TETOX': (MED, 'Vaccines & biologics', 'tetanus toxoid'), 'CA - GLUCO': (MED, 'IV fluids & electrolytes', 'calcium gluconate'),
    'CA-GLUCO 10%': (MED, 'IV fluids & electrolytes', 'calcium gluconate 10% injection'),
    **{k: (MED, 'Vitamins & minerals', 'vitamin / mineral brand') for k in [
        'SANOMAX FA', 'KIDDIREL 120ML', 'KIDDIREL 15ML', 'C-ZEIT', 'C ZETTE', 'BIFERON', 'ENOCCE', 'LEMZINE', 'NERVAMIN', 'RAPH C', 'VONWELT', 'PREVEN',
        'SANOVIZ', 'SANOVIZ DB - PLUS']},
    **{k: (MED, 'Supplements & nutrition', 'food supplement by name') for k in [
        'EVE PRIME', 'EVENING PRIMEROSE', 'FLORA 200', 'BD-FLORA', 'FORTIFLEX', 'LIVER GOLD', 'MAXBONE', 'NATURALLE', 'ROSEANNE']},
    # unclassified -> antiseptics, supplies, equipment
    **{k: (SUP, 'Antiseptics & disinfectants', 'antiseptic or disinfectant') for k in [
        'BETADINE POVIDONE IODINE 10% GAL', 'HAVIDONE - POVIDONE IODINE - 10%', 'POVIDONE IODINE DRY POWDER SPRAY 55G (BETADINE)', 'AGUA OXIGENADA',
        'HYDROGEN PEROXIDE 3% 10VOL 120ML (GREATSTAR)', 'HYDROGEN PEROXIDE (RHEA)', 'HYDROGEN PEROXIDE 3% 10VOL (AGUAPER)', 'HYDROGEN PEROXIDE AGUAPER',
        'HYDROGEN SOLUTION - 1LITER', 'J. CHEMIE HYDROGEN PEROXIDE 120ML', 'J. CHEMIE HYDROGEN PEROXIDE 60ML', 'J CHEMIE', 'GREATSTAR', 'CHIEMIE 15ML',
        'HYCLENS SPRAY', 'BACTISTAT', 'ACIURTECT SAMPLE 60ML']},
    **{k: (SUP, 'Medical & surgical supplies', 'medical supply') for k in [
        'NIPPLE & CUT CONNECTOR', 'HAPPY COTTON 10MG', 'INDOPLAS', 'ORMED', 'GIGIL SAW WIRE #20', 'TRIANGULAR']},
    'ACETIC ACID 5%': (SUP, 'Laboratory & diagnostic supplies', 'VIA screening reagent'),
    'OXYCAN 5 LITERS': (EQ, 'Medical equipment & devices', 'portable oxygen canister'),
    # unclassified -> non-medical
    **{k: (NON, 'Personal care & toiletries', 'toiletry') for k in [
        'BABY OIL 50ML (JOHNSON)', 'BODYWASH PURE WHITE 450ML (SAFEGUARD)', 'JOHNSON NB BABY WASH 50ML', 'SAFEGUARD 130G', 'BABY OIL 25ML (JOHNSON)',
        'BABY OIL 50', 'BABY WASH 50ML', 'BIODERM 90G', 'CHARMEE RED', 'CHARMEE VIOLET', 'HER CHOICE', 'MOUTH WASH 250ML COOLMINT LISTERINE',
        'MOUTH WASH ORAL CARE 500ML (LISTERINE)', 'SAFEGUARD 90G', 'SAFEGUARD BODY WASH 450ML']},
    'MYGEL RED': (NON, 'Office & printing supplies', 'gel pen'), 'CLIP': (NON, 'Office & printing supplies', 'clip'), 'FBRT 300SHTS125': (NON, 'Office & printing supplies', 'paper'),
    'MARINE 3/4': (NON, 'Construction & hardware', '3/4-inch marine plywood'), 'SWITCH SET': (NON, 'Construction & hardware', 'electrical'),
    'DECORATIVE SCREW: BOLT SCREW': (NON, 'Construction & hardware', 'screw'), 'TIRE': (NON, 'Vehicle parts', 'tire'), 'ROTOR DISC': (NON, 'Vehicle parts', 'brake rotor'),
    'CARBON DIOXIDE REFILL BIG': (NON, 'Other non-medical goods', 'CO2 refill'), 'TOKEN': (NON, 'Events, gifts & awards', 'token'),
    'PULL UP BANNER: ROLL UP WITH STANDEE': (NON, 'Signage & fixtures', 'banner'),
    **{k: (NON, 'Signage & fixtures', 'base/stand for signage') for k in ['BASE 10\'\'HX63\'\'W', 'BASE 10\'\'H X 63\'\'W', 'BASE 12\'\'HX74.8\'\'W', 'BASE 6\'\'HX31\'\'W', 'BASE 6\'\'HX36\'\'W']},
}
# Room and office names ordered as signs (as the ACRYLIC room signs): non-medical signage.
SIGN_WORDS = r'^(METERS |OFFICE OF THE |CHIEF OF |HEAD HUMAN|HUMAN RESOURCE|BILLING|CASHIER SECTION|CLAIMS|BENEFITS EVALUATION|HEALTH INSURANCE|INFORMATION TECHNOLOGY|LEGAL OFFICE|MARKETING UNIT|MEDICAL SOCIAL|QUALITY ASSURANCE|RECEIVING|RELEASING|SETTLEMENT|UPDATING|PHIC ELIGIBILITY|PROJECT ILOOP|COMPOUNDING AREA|CONFERENCE ROOM|COUNSELLING AREA|DOCTORS CLINIC|EXAMINATION AREA|INCOMING|OUTGOING CHART|ONCOLOGY UNIT|NEONATAL INTENSIVE|PANTRY|BREASTFEEDING|COMPENSATION AND BENEFITS|LICENSING & COMPLIANCE|RECRUITMENT AND TRAINING|PCSO )'

NON_MEDICAL_SUB = {'Office & printing': 'Office & printing supplies', 'Food & groceries': 'Food & beverages', 'Cleaning & household': 'Household & cleaning',
                   'Furniture, appliances & machinery': 'Furniture, appliances & IT', 'Clothing & linen': 'Clothing & merchandise',
                   'Signage & fixtures': 'Signage & fixtures', 'Personal care': 'Personal care & toiletries', 'Services & fees': 'Services & fees'}
OTHER_RULES = [  # for 'Other non-medical' labels, first match wins
    ('Personal care & toiletries', r'BABY WASH|BABY OIL|LOTION'),
    ('Household & cleaning', r'DOORMAT'),
    ('Signage & fixtures', r'BANNER'),
    ('Pest & vector control', r'INSECTICIDE|BAYGON|BIFENTHRIN|METOFLUTHRIN|SPACE SPRAY|INSECT KILLER'),
    ('Events, gifts & awards', r'BOUQUET|FLOWER|ORCHID|MEDAL|CERTIFICATE|PLAQUE|TROPH|BALLOON|CORSAGE|CENTER PIECE|VEIL|WEDDING|SASH|TOKEN|WATCH|FANCY RING|INVITATION|PICTURE|FRUIT BASKET|PHILIPPINE FLAG|TOASTING'),
    ('Construction & hardware', r'SCREW|WIRE|PAINT|PLYWOOD|LUMBER|GI SHEET|ENAMEL|PRIMER|LATEX WHITE|DRILL|CUTTING DISC|OUTLET|LOCKSET|FAUCET|MOULDING|MOLDING|ELECTRIC TAPE|ELECTRICAL TAPE|LADDER|WHEEL BARROW|CONCRETE|ANGULAR|EPOXY|ROLLER BRUSH|PAINT BRUSH|\bTOX|STEEL MATTING|RECEPTACLE|AC \(|GLUE|NYLON|HOSE|FASTENER|MURIATIC'),
    ('Vehicle parts', r'BRAKE|OIL FILTER|WIPER|EARLY WARNING DEVICE'),
    ('Services & fees', r'CLEANING OF AIRCON|AIRCON CLEANING|LOAD \d|LOAD TALK'),
    ('Furniture, appliances & IT', r'\bTV\b|AIRCON|AIRCONDITION|SPLIT TYPE|WINDOW TYPE|LAPTOP|DESKTOP|COMPUTER|CORE I5|FLASH DRIVE|FLASH DRVE|USB|HARD DRIVE|MOUSE|SPEAKER|CAMERA|PROJECTOR|POWER SUPPLY|OVEN|STOVE|PHOTOCOPIER|BATTERY|CHARGER|KINGEVER|ENERGIZER|DRY CELL|LAMP|LED|BULB|FLOURE|ECOLUM|PRESSURE WASHER|\bBED\b|MATTRESS|FOAM|DINNING|TABLE|CHAIR|STORAGE BOX|PRIVACY SCREEN|CORKBOARD|MAT\b|PUZZLE|CALL BELL|BUTANE|CARRIER A/C|DOUBLE OUTLET|TELEPHONE'),
    ('Office & printing supplies', r'MYGEL|BALLPEN|MARKER|\bPEN\b|SIGNPEN|TAPE|FOLDER|CLIP|PUNCHER|STAPLE|NOTEPAD|STICKY|STICK ON|HIGHLIGHTER|CORRECTION|PAPER|HARD COPY|CLEAR BOOK|FILE|STAMP PAD|RULER|ERASER|CALCULATOR|CHALK|BOARD|ID CARD|ID-HOLDER|LAID|VELLUM|DEVELOPER|DRUM FOR|EPSON|TONER|SHARPENER|CUTTER|PUSH PINS|LEAFLETS|MAGAZINE FILE|FLAG STICKY|HOLDER|BINDER|ARCH FILE|BROWN BAG|SAFETY PINS|BOBBY PINS'),
    ('Food & beverages', r'TUNA|CEREAL|CORN|BEEF|MEAT|SAUSAGE|BEANS|VINEGAR|SEASONING|CREAMER|FRUIT|MUSHROOM|TAUSI|PINEAPPLE|BREAD|MARMALADE|WINE|SPAGHETTI|SOFTDRINK|WATER|DISTILLED|COFFEE'),
    ('Clothing & merchandise', r'JACKET|SHOES|SHORTS|SOCKS|PANTS|RAIN COAT|SKIRT|UMBRELLA|BEDDINGS|ECO BAG|TELABAG|BAG WITH|GOGGLES|ROLL-UP BANNER'),
    ('Household & cleaning', r'WALIS|DUST PAN|TOILET|SPONGE|SCOURING|BASIN|PAIL|PLASTIC BAG|SANDO BAG|ZIPLOCK|FOIL|CLING WRAP|CONTAINER|MICROWAVABLE|FOOD KEEPER|BENTO|FORK|SPOON|KNIFE|WOK|CUP|GLASSES|TUMBLER|DOORMAT|GLASS CLEANER|DOMEX|CHAMPION|SPRAYER|SPRAY BOTTLE|HOUSEHOLD|GLOVES|BABY WASH|BOTTLE|THERMOMETER|HYDROMETER|WHISTLE'),
]
SUPPLEMENT = r'HERBAL|SUPPLEMENT|PRIMROSE|PROBIOTIC|FLORA|GLUCOSAMINE|MATERNA|ANMUM|LIVER GOLD|OMEGA|FISH OIL|MALUNGGAY|SPIRULINA|COLLAGEN'


def business(row, cat):
    label, tg, sub = row.product_label.upper(), row.therapeutic_group, row.product_subcategory
    if cat == 'medicine':
        if tg == 'Vaccines & immune sera': return 'Vaccines & biologics', tg
        if tg == 'IV fluids & electrolytes': return 'IV fluids & electrolytes', tg
        if tg == 'Antiseptics': return 'Antiseptics & disinfectants', tg
        if re.search(SUPPLEMENT, label): return 'Supplements & nutrition', tg or 'Supplements'
        if tg in ('Vitamins & minerals', 'Iron & anti-anemia'): return 'Vitamins & minerals', tg
        return 'Medicines (Rx & OTC)', tg or 'Therapeutic class not yet identified'
    if cat == 'medical_supply':
        if sub == 'Antiseptics & disinfectants': return 'Antiseptics & disinfectants', sub
        if sub == 'Lab & specimen': return 'Laboratory & diagnostic supplies', sub
        if sub == 'Hygiene & incontinence': return 'Patient care & hygiene', sub
        return 'Medical & surgical supplies', sub or 'Other supplies'
    if cat == 'medical_equipment':
        return ('Equipment repairs & services', sub) if sub == 'Repairs & maintenance' else ('Medical equipment & devices', sub or 'Other equipment')
    if cat == 'non_medical':
        if re.search(SIGN_WORDS, label): return 'Signage & fixtures', 'Room and office signs'
        if 'REPAIR' in label or 'MAINTENANCE' in label: return 'Services & fees', 'Repairs and maintenance'
        if sub in NON_MEDICAL_SUB: return NON_MEDICAL_SUB[sub], sub
        for name, pat in OTHER_RULES:
            if re.search(pat, label): return name, name
        return 'Other non-medical goods', 'Other non-medical'
    if re.fullmatch(r'\d+', label.strip()): return 'Not a product (record label)', 'Numeric code in the product column'
    return 'Unclassified', 'Needs registry or client lookup'


c = pd.read_csv(F, dtype=str, keep_default_na=False)
before = c[[x for x in c.columns if x not in ('corrected_category', 'business_category', 'business_subcategory', 'category_correction_reason')]].copy()
missing = [k for k in CORRECTIONS if k not in set(c.product_label)]
assert not missing, f'Correction labels not in catalog: {missing}'
c['corrected_category'] = c.reporting_category
c['category_correction_reason'] = ''
for label, (cat, _, reason) in CORRECTIONS.items():
    m = c.product_label == label
    c.loc[m, 'corrected_category'] = cat
    c.loc[m, 'category_correction_reason'] = f'decision 064: {reason}'
# Room and office names in unclassified are signage orders, as their non-medical counterparts.
sign = (c.corrected_category == 'unclassified') & c.product_label.str.upper().str.match(SIGN_WORDS.replace('(', '(?:', 1))
c.loc[sign, 'corrected_category'] = 'non_medical'
c.loc[sign, 'category_correction_reason'] = 'decision 064: room or office name ordered as a sign'
bc = [business(r, r.corrected_category) for r in c.itertuples()]
c['business_category'] = [b for b, _ in bc]
c['business_subcategory'] = [s for _, s in bc]
for label, (cat, bus, _) in CORRECTIONS.items():  # the reviewed business category wins
    c.loc[c.product_label == label, 'business_category'] = bus
assert before.equals(c[before.columns]), 'Unexpected change outside the taxonomy columns'
if '--apply' in sys.argv:
    c.to_csv(F, index=False, lineterminator='\r\n')
changed = c[c.corrected_category != c.reporting_category]
summary = {'labels': len(c), 'category_corrections': int(len(changed)),
           'corrections_by_move': changed.groupby(['reporting_category', 'corrected_category']).size().rename(lambda x: f'{x[0]} -> {x[1]}' if isinstance(x, tuple) else x).to_dict(),
           'business_categories': c.business_category.value_counts().to_dict(), 'applied': '--apply' in sys.argv}
summary['corrections_by_move'] = {f'{a} -> {b}': int(n) for (a, b), n in changed.groupby(['reporting_category', 'corrected_category']).size().items()}
(Path(__file__).parent / 'summary.json').write_text(json.dumps(summary, indent=1) + '\n', encoding='utf-8')
changed[['product_label', 'reporting_category', 'corrected_category', 'business_category', 'category_correction_reason']].to_csv(
    Path(__file__).parent / 'category_corrections.csv', index=False, lineterminator='\r\n', encoding='utf-8-sig')
print(json.dumps(summary, indent=1))
