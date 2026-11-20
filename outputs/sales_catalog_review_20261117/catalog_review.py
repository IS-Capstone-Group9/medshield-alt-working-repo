"""Screen historical MedShield product labels against retained catalog evidence."""

from collections import Counter, defaultdict
import csv
from decimal import Decimal
from hashlib import sha256
import json
from pathlib import Path
import re

from sales_scope import load_source

DIR = Path(__file__).resolve().parent
ROOT = DIR.parents[1]
FAMILY = ROOT / "outputs/product_family_draft_20261111/family_mapping_v1_1_candidate.csv"
PRIOR = ROOT / "research_notes/MedShield product names"
MASTER = ROOT / "databricks_updated_2/medshield_reference_csv/product_master_review.csv"
PRICE_LIST = ROOT / "outputs/catalog_preparation/product_evidence/price_list_tables.json"
SNAPSHOT = DIR / "public_generic_index.json"
PRESENTATIONS = DIR / "public_presentation_capture.jsonl"
NON_DRUG = {"non_medical", "medical_supply", "medical_equipment"}

UNITS = {
    "g": ("mg", Decimal(1000)),
    "mg": ("mg", Decimal(1)),
    "mcg": ("mg", Decimal(".001")),
    "ug": ("mg", Decimal(".001")),
    "µg": ("mg", Decimal(".001")),
    "μg": ("mg", Decimal(".001")),
    "iu": ("iu", Decimal(1)),
    "miu": ("iu", Decimal(1000000)),
    "%": ("pct", Decimal(1)),
    "meq": ("meq", Decimal(1)),
    "ml": ("ml", Decimal(1)),
    "l": ("ml", Decimal(1000)),
}
NUMBER = r"(?:\d+(?:\.\d+)?|\.\d+)"
AMOUNT = re.compile(r"(" + NUMBER + r")\s*(miu|mcg|[µμu]g|mg|meq|ml|iu|g|l|%)(?![a-z])", re.I)
CLEAN_IU = re.compile(r"\bi\s*\.\s*u\s*\.?", re.I)
FORM = {
    "injection": r"\b(?:inj(?:ection)?|iv|im|sc|iv/im|intra(?:muscular|venous)|vial|ampoule|ampule|amp|pre[- ]?filled syringe)\b",
    "tablet": r"\b(?:tablets?|tabs?)\b",
    "capsule": r"\b(?:capsules?|caps?)\b",
    "suspension": r"\b(?:suspension|susp|syrup)\b",
    "drops": r"\b(?:drops?|ophthalmic|eye drops?|otic)\b",
    "cream": r"\b(?:cream|creme)\b",
    "gel": r"\bgel\b",
    "ointment": r"\b(?:ointment|oint)\b",
    "inhalation": r"\b(?:inhaler|inhalation|nebulizing|nebules?|nebuliser|nebulizer)\b",
    "suppository": r"\b(?:suppositor(?:y|ies)|supp)\b",
    "patch": r"\bpatch(?:es)?\b",
    "sachet": r"\bsachets?\b",
    "gargle": r"\b(?:gargle|mouthwash)\b",
}
FORM_RX = {kind: re.compile(rx, re.I) for kind, rx in FORM.items()}
END_FORM = re.compile(
    r"\s+(?:film[- ]coated tablets?|tablets?|tabs?|capsules?|caps?|solution for injection|"
    r"injections?|inj|ampou?les?|amps?|vials?|suspension|susp|syrup|drops?|"
    r"cream|gel|ointment|oint|inhaler|suppositories|patch(?:es)?|sachets?|bottle|box|pack|"
    r"vial/ampou?le|iv|im|sc)\b.*$",
    re.I,
)


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def csv_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def normalize(value):
    return re.sub(r"[^a-z0-9]", "", value.casefold())


def clean(value):
    return " ".join((value or "").split())


def canonical(value):
    return clean(value).upper()


def prepare_amount(text):
    return CLEAN_IU.sub("iu", text.lower().replace(",", ""))


def cues(text):
    text = prepare_amount(text)
    matches = list(AMOUNT.finditer(text))
    measures, denominators = set(), set()
    for match in matches:
        value, unit = match.groups()
        base, multiplier = UNITS[unit.lower()]
        token = base, Decimal(value) * multiplier
        if base == "ml":
            if re.search(r"(?:/|\bper)\s*$", text[:match.start()]):
                denominators.add(token)
        else:
            measures.add(token)
    if measures and re.search(r"(?:/|\bper)\s*ml\b", text):
        denominators.add(("ml", Decimal(1)))
    if measures and re.search(r"(?:/|\bper)\s*l\b", text):
        denominators.add(("ml", Decimal(1000)))
    forms = {kind for kind, rx in FORM_RX.items() if rx.search(text)}
    if "injection" in forms:
        forms -= {"suspension"}
    if "drops" in forms and "suspension" in forms:
        forms.remove("suspension")
    return measures, denominators, forms


def brand_keys(label, family):
    compact = normalize(label)
    result = [(compact, "exact_full_label")]
    base = prepare_amount(label)
    specimen = AMOUNT.search(base)
    if specimen:
        head = base[:specimen.start()]
        head = re.sub(r"\s*[/(:-]+\s*$", "", head)
        result.append((normalize(END_FORM.sub("", head)), "before_strength"))
    result.append((normalize(END_FORM.sub("", label)), "before_dosage_form"))
    for alias in re.findall(r"\(([^()]+)\)", label):
        if not cues(alias)[0]:
            result.append((normalize(alias), "explicit_parenthesis"))
    alias = normalize(family)
    if len(alias) >= 4 and compact.startswith(alias):
        result.append((alias, "draft_family_exact_brand"))
    return list(dict((a, b) for a, b in reversed(result) if len(a) >= 4).items())[::-1]


def signature(name):
    """Collapse spelling punctuation and the parenthetical 'as' modifier."""
    names = re.split(r"\s*\+\s*", name.casefold())
    return tuple(sorted(normalize(re.sub(r"\bas\b", "", item)) for item in names))


def by_weak_signature(name):
    """Keep oral/IV ingredient salts available, while recognizing a common base name."""
    name = name.casefold()
    if "rabies vaccine" in name and "vero" in name:
        return ("rabiesvaccineverocell",)
    if re.search(r"\btetanus antitoxin\b|\banti\s*tetanus serum\b", name):
        return ("tetanusantitoxin",)
    if "bupivacaine" in name and "dextrose" in name:
        return ("bupivacaine", "dextrose")
    name = re.sub(r"\s*\(as\s+[^)]+\)", "", name, flags=re.I)
    name = re.sub(r"\s*(?:w/|with(?:out)?)\s*diluent\b.*$", "", name, flags=re.I)
    name = re.sub(r"\bcarboprost\s+(?:trometamol|tromethamine)\b", "carboprost", name)
    return signature(name)


def distinct_salts(items):
    salts = set()
    for item in items:
        for word in re.findall(
            r"\b(?:axetil|sodium|hydrochloride|phosphate|bitartrate|trometamol|tromethamine|"
            r"besilate|besylate|monohydrate|dihydrate)\b",
            item["generic"].casefold(),
        ):
            salts.add({"tromethamine": "trometamol", "besylate": "besilate"}.get(word, word))
    return salts


def record(brand, generic, presentation, registration, source, kind, grouping="", package=""):
    return {
        "brand": clean(brand),
        "generic": clean(generic),
        "presentation": clean(presentation),
        "registration": clean(registration),
        "source": source,
        "kind": kind,
        "grouping": grouping,
        "package": clean(package),
    }


def load_reference():
    brands = defaultdict(list)
    ingredients = defaultdict(set)
    materialized_brands = set()
    counts = Counter()
    index = read_json(SNAPSHOT)
    for item in index["entries"]:
        if len(normalize(item["generic"])) >= 5:
            ingredients[normalize(item["generic"])].add(item["generic"])

    if PRESENTATIONS.exists():
        for line in PRESENTATIONS.read_text(encoding="utf-8-sig").splitlines():
            page = json.loads(line)
            counts[page["status"]] += 1
            for row in page.get("rows", []):
                key = normalize(row["brand"])
                if len(key) < 4 or key in {"nobrandname", "generic", "none", "notspecified"}:
                    continue
                if not row["generic"] or not row["presentation"]:
                    continue
                materialized_brands.add((key, page["slug"]))
                brands[key].append(record(
                    row["brand"], row["generic"], row["presentation"], row["registration"], page["url"],
                    "secondary_registry_product", page["slug"], row["package"],
                ))

    for item in index["entries"]:
        page = "https://www.renalcarematters.com/drugs/" + item["slug"] + "/"
        for brand in item["brands"]:
            key = normalize(brand)
            if len(key) >= 4 and (key, item["slug"]) not in materialized_brands:
                brands[key].append(record(brand, item["generic"], "", "", page, "secondary_registry_index", item["slug"]))
    for entry in read_json(PRIOR / "fda_snapshot_candidates.json")["families"]:
        for hit in entry["candidates"]:
            if normalize(entry["family"]) == "vaxigriptetra" and "diphtheria" in hit["generic_name"].lower():
                continue
            brands[normalize(hit["brand_name"])].append(record(
                hit["brand_name"], hit["generic_name"], hit.get("dosage_strength_form", ""),
                hit["registration_number"], hit["source_url"], "secondary_registry_product",
                hit["source_url"].rstrip("/").rsplit("/", 1)[-1],
            ))

    for entry in read_json(PRIOR / "fda_exact.json")["families"]:
        for hit in entry["records"]:
            if hit.get("match") not in {"exact", "formula_suffix"} or not hit.get("generic_name") or not hit.get("brand_name"):
                continue
            presentation = hit.get("dosage_strength_form") or clean(" ".join(
                hit.get(k) or "" for k in ("dosage_strength", "dosage_form")
            ))
            brands[normalize(hit["brand_name"])].append(record(
                hit["brand_name"], hit["generic_name"], presentation, hit.get("registration_number", ""),
                hit["query_url"], "prior_ph_fda_" + hit["source_kind"], package=hit.get("packaging", ""),
            ))

    for item in read_json(DIR / "public_primary_spot_checks.json"):
        brands[normalize(item["brand"])].append(record(**item))

    for page_no, tables in enumerate(read_json(PRICE_LIST), 1):
        for table_no, rows in enumerate(tables, 1):
            for row_no, row in enumerate(rows, 1):
                if not row or len(row) < 5:
                    continue
                generic, brand, form, package, _count = row[:5]
                if not generic or not brand or brand == "BRAND NAME":
                    continue
                presentation = clean(" ".join(v or "" for v in (generic, form)))
                strength = AMOUNT.search(generic)
                abbreviated_name = clean(generic[:strength.start()] if strength else generic).rstrip(" (,-")
                for alias in re.split(r"\s*/\s*", brand):
                    key = normalize(alias)
                    if len(key) < 4 or not abbreviated_name:
                        continue
                    brands[key].append(record(
                        alias, abbreviated_name, presentation, "",
                        f"outputs/catalog_preparation/product_evidence/price_list_tables.json#p{page_no}-t{table_no}-r{row_no}",
                        "local_injectable_price_list", package=package,
                    ))
    return brands, ingredients, index, counts


def comparability(label_cues, item):
    strength, denominator, forms = label_cues
    offered_strength, offered_denominator, offered_form = cues(item["presentation"])
    has_amount = bool(strength)
    has_form = bool(forms - {"sachet"})
    if strength and offered_strength and not strength.issubset(offered_strength):
        return "dose_conflict"
    if denominator and offered_denominator and not denominator.issubset(offered_denominator):
        return "dose_conflict"
    if has_form and offered_form and not forms.intersection(offered_form):
        return "form_conflict"
    if has_amount and strength.issubset(offered_strength) and denominator.issubset(offered_denominator) and (
        not has_form or forms.intersection(offered_form)
    ):
        return "strength_compatible"
    if not has_amount and has_form and forms.intersection(offered_form):
        return "form_compatible_only"
    return "brand_only"


def source_order(item):
    kind = item["kind"]
    if kind == "prior_ph_fda_cdrr":
        return 0
    if kind.startswith("prior_ph_fda_"):
        return 1
    if kind.startswith("fresh_ph_fda_") or kind == "retained_foreign_regulator":
        return 1
    if kind == "local_injectable_price_list":
        return 2
    if kind == "secondary_registry_product":
        return 3
    return 4


def summarise(selected):
    if not selected:
        return "", "", "", "", ""
    rows = sorted(selected, key=lambda row: (source_order(row), row["registration"], row["presentation"], row["generic"]))

    def items(field, limit):
        return " | ".join(list(dict.fromkeys(row[field] for row in rows if row[field]))[:limit])

    return items("source", 6), items("registration", 12), items("presentation", 6), items("brand", 6), items("package", 6)


def review(label, family, category, brands, ingredients, curated):
    clues = cues(label)
    strengths, denominators, forms = clues
    supported = []
    for key, basis in brand_keys(label, family):
        candidates = list(brands.get(key, ()))
        if not candidates:
            continue
        supported.extend((row, basis, comparability(clues, row)) for row in candidates)

    if category in NON_DRUG:
        collisions = [row for row, _, comparison in supported if comparison == "strength_compatible"]
        if collisions:
            return "non_drug_category_registry_collision", "", collisions, "Historical category and external brand/strength require review."
        return "non_drug_category", "", [], "Category evidence identifies a supply, equipment or nonmedical item."

    # A name explicitly printed in the original title is preserved independently
    # of whether it resolves to an exact branded historical SKU.
    printed = set()
    for key, basis in brand_keys(label, family):
        if basis != "draft_family_exact_brand" and (basis == "exact_full_label" or strengths or forms):
            printed.update(ingredients.get(key, ()))
    if len(printed) == 1:
        name = next(iter(printed))
        exact_print = [row for row, _, comparison in supported if comparison == "strength_compatible"]
        src = [{
            "source": "https://www.renalcarematters.com/drugs/search-index.json",
            "kind": "literal_source_label",
            "registration": "", "presentation": "", "brand": "", "package": "", "generic": name,
        }]
        return "generic_text_in_sales_label", name, src + exact_print, "Ingredient wording appears in the original title."

    eligible = [(r, b, c) for r, b, c in supported if c in {"strength_compatible", "form_compatible_only", "brand_only"}]
    if eligible:
        comparative_order = {"strength_compatible": 0, "form_compatible_only": 1, "brand_only": 2}
        chosen = min(comparative_order[c] for _, _, c in eligible)
        selected = [r for r, _, c in eligible if comparative_order[c] == chosen]
        strictly_incompatible = [r for r, _, c in supported if c in {"dose_conflict", "form_conflict"}]
        generations = {by_weak_signature(row["generic"]) for row in selected}
        if len(generations) > 1:
            return "ingredient_candidates_conflict", "", selected, "Multiple ingredient descriptions need identity review: " + " | ".join(dict.fromkeys(r["generic"] for r in selected))[:300]
        primary = min(selected, key=source_order)
        chosen_name = primary["generic"]
        if len(generations) == 1 and len(distinct_salts(selected)) > 1 and not "+" in chosen_name and " in " not in chosen_name.lower():
            base_name = re.sub(r"\s*\(as\s+[^)]+\)", "", chosen_name, flags=re.I)
            base_name = re.sub(r"\s+(?:hydrochloride|phosphate|sodium|axetil)$", "", base_name, flags=re.I)
            return "ingredient_formulation_conflict", base_name, selected, "Ingredient base is shared. The matched sources disagree on the stated formulation."
        if chosen == 0:
            kind = primary["kind"]
            if kind.startswith(("prior_ph_fda_", "fresh_ph_fda_")):
                status = "ph_fda_brand_and_strength"
            elif kind == "retained_foreign_regulator":
                status = "foreign_regulator_brand_and_strength"
            elif kind == "local_injectable_price_list":
                status = "local_catalog_brand_and_strength"
            else:
                status = "secondary_registry_brand_and_strength"
            return status, chosen_name, selected, "Brand and strength or concentration agree with the cited presentation."
        if strengths and strictly_incompatible:
            return "brand_strength_or_form_unresolved", "", strictly_incompatible, "A brand hit exists for a different recorded strength or form."
        review_note = "Candidate ingredient for the brand. Exact historical presentation needs confirmation."
        if not primary["presentation"]:
            return "secondary_registry_brand_candidate", chosen_name, selected, review_note
        if primary["kind"].startswith(("prior_ph_fda_", "fresh_ph_fda_")):
            return "ph_fda_brand_candidate", chosen_name, selected, review_note
        if primary["kind"] == "retained_foreign_regulator":
            return "foreign_regulator_brand_candidate", chosen_name, selected, review_note
        if primary["kind"] == "local_injectable_price_list":
            return "local_catalog_brand_candidate", chosen_name, selected, review_note
        return "secondary_registry_brand_candidate", chosen_name, selected, review_note

    if supported:
        return "brand_strength_or_form_unresolved", "", [row for row, _, _ in supported], "A brand hit exists for a different recorded strength or form."
    if curated.get("generic") and curated.get("status") == "Source lead" and not curated["family"] == "CEFZIME":
        kind = "prior_curated_source_lead"
        src = record(family, curated["generic"], "", "", curated.get("source") or "", kind)
        return kind, curated["generic"], [src], "Inherited research lead. Confirmation for the Philippine historical product is pending."
    if curated.get("generic") and curated["status"] not in {"Unresolved", "Source lead"} and not (
        strengths or forms
    ):
        kind = "prior_curated_family_candidate"
        src = record(family, curated["generic"], "", "", curated.get("source") or "", kind)
        return kind, curated["generic"], [src], f"Inherited family research lead ({curated['status']})."
    return "medicine_generic_unresolved" if category == "medicine" else "category_and_generic_unresolved", "", [], "Product document or registration is needed."


def main():
    itemized, coverage = load_source()
    registry = coverage["labels"]
    families = {canonical(row["recorded_label"]): row for row in csv_rows(FAMILY)}
    accepted = {
        canonical(row["raw_product"]): row["product_category"]
        for row in csv_rows(MASTER)
        if row["category_status"] == "approved" and row["product_category"] != "unclassified"
    }
    previous = {canonical(row["family"]): row for row in read_json(PRIOR / "crosswalk.json")["generic"]}
    brands, ingredients, snapshot, pages = load_reference()
    item_exact = Counter(row["product_raw"] for row in itemized)
    net_exact = Counter(row["product_raw"] for row in itemized if row["is_net_sales_technically_eligible"])
    exact = {}
    for key, detail in registry.items():
        v = families.get(key, {})
        family = v.get("family_v1", "")
        approved = accepted.get(key)
        category = approved or v.get("product_category") or "unclassified"
        category_evidence = "accepted_master" if approved else ("draft_family_classification" if v else "unclassified")
        for label in detail["exact_labels"]:
            if label in exact and exact[label]["normalized_product"] != key:
                raise ValueError("one exact source name maps ambiguously to different normalized labels")
            status, generic, selected, note = review(label, family, category, brands, ingredients, previous.get(family, {}))
            src, regs, forms, source_brands, packaging = summarise(selected)
            exact[label] = {
                "raw_product": label,
                "normalized_product": key,
                "family_candidate": family,
                "category_evidence": category_evidence,
                "product_category": category,
                "itemized_records": item_exact[label],
                "net_eligible_records": net_exact[label],
                "generic_status": status,
                "generic_candidate": generic,
                "public_or_catalog_source": src,
                "registration_evidence": regs,
                "reference_brand": source_brands,
                "reference_presentation": forms,
                "reference_package": packaging,
                "generic_evidence_note": note,
            }

    assert set(exact) == {label for detail in registry.values() for label in detail["exact_labels"]}
    assert sum(row["itemized_records"] for row in exact.values()) == len(itemized)
    assert sum(row["net_eligible_records"] for row in exact.values()) == sum(net_exact.values())
    assert all(not row["generic_candidate"] for row in exact.values() if row["product_category"] in NON_DRUG)
    csv_path = DIR / "generic_evidence_labels.csv"
    with csv_path.open("w", encoding="utf-8-sig", newline="") as handle:
        w = csv.DictWriter(handle, fieldnames=list(next(iter(exact.values()))))
        w.writeheader()
        w.writerows(exact.values())
    counts = Counter(row["generic_status"] for row in exact.values())
    coverage = {
        "exact_labels_screened": len(exact),
        "normalized_labels_screened": len(registry),
        "exact_labels_with_net_eligible_records": len(net_exact),
        "itemized_records_screened": len(itemized),
        "product_name_status_by_exact_label": dict(counts),
        "product_name_status_by_itemized_record": dict(Counter({
            k: sum(row["itemized_records"] for row in exact.values() if row["generic_status"] == k)
            for k in counts
        })),
        "exact_labels_with_a_generic_candidate": sum(bool(row["generic_candidate"]) for row in exact.values()),
        "exact_labels_with_net_eligible_records_and_generic_candidate": sum(
            row["net_eligible_records"] > 0 and bool(row["generic_candidate"]) for row in exact.values()
        ),
        "normalized_labels_with_a_generic_candidate": len({
            row["normalized_product"] for row in exact.values() if row["generic_candidate"]
        }),
        "exact_labels_by_category": dict(Counter(row["product_category"] for row in exact.values())),
        "exact_labels_with_generic_candidate_by_category": dict(Counter(
            row["product_category"] for row in exact.values() if row["generic_candidate"]
        )),
        "secondary_index": {
            "source": snapshot["url"], "retrieved_at": snapshot["retrieved_at"], "sha256": snapshot["sha256"],
            "generic_entries": len(snapshot["entries"]),
            "brand_alias_entries": sum(len(x["brands"]) for x in snapshot["entries"]),
            "presentation_page_states": dict(pages),
        },
        "input_hashes": {
            str(p.relative_to(ROOT)).replace("\\", "/"): digest(p)
            for p in (FAMILY, MASTER, PRICE_LIST, PRIOR / "crosswalk.json", PRIOR / "fda_exact.json",
                      PRIOR / "fda_snapshot_candidates.json", SNAPSHOT, PRESENTATIONS,
                      DIR / "public_primary_spot_checks.json")
            if p.exists()
        },
        "output_sha256": digest(csv_path),
        "limitations": [
            "Secondary snapshot brands, compositions and registrations are public reference leads. CPR date validity and historical item identity require separate checks.",
            "A brand with a documented compatible reference strength is still an offline presentation candidate, including an exact Philippine FDA record.",
            "An unresolved row includes partial registry coverage and input identity gaps rather than evidence that the item lacks registration.",
            "Medicine ingredient candidates do not establish the sold package or historical sales units.",
        ],
    }
    (DIR / "generic_coverage.json").write_text(json.dumps(coverage, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({k: v for k, v in coverage.items() if k not in {"limitations", "input_hashes"}}, ensure_ascii=False))


if __name__ == "__main__":
    main()
