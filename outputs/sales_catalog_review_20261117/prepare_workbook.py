"""Join the frozen product review evidence one-to-one for the review workbook."""

from collections import Counter, defaultdict
import csv
import json
from pathlib import Path

from sales_scope import load_source


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


GENERIC_NAMES = {
    "ph_fda_brand_and_strength": "FDA brand and strength",
    "ph_fda_brand_candidate": "FDA brand lead",
    "local_catalog_brand_and_strength": "MedShield catalog brand and strength",
    "local_catalog_brand_candidate": "MedShield catalog brand lead",
    "secondary_registry_brand_and_strength": "Secondary registry brand and strength",
    "secondary_registry_brand_candidate": "Secondary registry brand lead",
    "generic_text_in_sales_label": "Ingredient in sales label",
    "prior_curated_family_candidate": "Prior researched family lead",
    "prior_curated_source_lead": "Prior source lead",
    "foreign_regulator_brand_and_strength": "Foreign regulator brand and strength",
    "ingredient_candidates_conflict": "Ingredient conflict",
    "ingredient_formulation_conflict": "Formulation conflict",
    "brand_strength_or_form_unresolved": "Strength or form unresolved",
    "non_drug_category": "Non-drug category",
    "medicine_generic_unresolved": "Medicine ingredient unresolved",
    "category_and_generic_unresolved": "Category and ingredient unresolved",
}

UNIT_NAMES = {
    "recorded price available; historical billing unresolved": "Price checked, unit unresolved",
    "form or container only; historical billing unresolved": "Form or container only",
    "no eligible price or unit wording": "No eligible price or unit wording",
    "pack count wording only; outer unit unresolved": "Pack count wording only",
    "conflicting or ambiguous title wording": "Ambiguous unit wording",
    "unit word in title; historical billing unresolved": "Unit word in title",
    "user confirmed in recorded HOSPITAL scope": "Confirmed HOSPITAL scope",
    "service wording; review service unit": "Service unit needs review",
    "package stated in title; historical billing unresolved": "Package stated in title",
    "prior box example and price evidence in scoped QUEZON series": "Prior QUEZON box example",
    "withheld source rows only": "Withheld source rows only",
}


def rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def receipt(name):
    return json.loads((HERE / name).read_text(encoding="utf-8-sig"))


def natural(value):
    return int(value) if value not in (None, "") else None


def price(value):
    return float(value) if value not in (None, "") else None


def vocab(status):
    return GENERIC_NAMES.get(status, status.replace("_", " ").capitalize())


def compress_values(values, separator=" | "):
    return separator.join(dict.fromkeys(value.strip() for value in values if value and value.strip()))


def generic_record(matches):
    present = {r["generic_candidate"].casefold() for r in matches if r["generic_candidate"]}
    statuses = {r["generic_status"] for r in matches}
    if len(present) > 1 or len(statuses) > 1:
        generic_status = "Review spellings with different evidence"
    else:
        generic_status = vocab(matches[0]["generic_status"])
    generic = compress_values(r["generic_candidate"] for r in matches) if len(present) == 1 else ""
    reference = compress_values(
        " · ".join(filter(None, (r["registration_evidence"], r["public_or_catalog_source"])))
        for r in matches
    )
    caveat = compress_values(
        " · ".join(filter(None, (r["reference_presentation"], r["reference_package"], r["generic_evidence_note"])))
        for r in matches
    )
    return generic, generic_status, reference, caveat


def package_and_unit(unit):
    recorded_examples = {
        "user_confirmed_scope": "Box of 1 ampoule",
        "prior_example_and_price_supported_scope": "Box, prior scoped example",
    }
    scope = unit.get("historical_billed_unit_scope")
    example = unit.get("historical_billed_unit_example")
    return recorded_examples.get(scope, example or None)


def main():
    # Load the same source adapter so the join cannot silently drop a withheld label.
    _, coverage = load_source()
    labels = coverage["labels"]
    generic_rows = rows(HERE / "generic_evidence_labels.csv")
    unit_rows = rows(HERE / "unit_evidence_labels.csv")
    price_rows = rows(HERE / "price_list_evidence.csv")
    generic_groups = defaultdict(list)
    for row in generic_rows:
        generic_groups[row["normalized_product"]].append(row)
    unit_by_label = {row["normalized_product"]: row for row in unit_rows}
    price_by_label = {row["raw_product"]: row for row in price_rows}
    assert set(generic_groups) == set(labels), "Generic rows do not cover the source label registry"
    assert len(unit_by_label) == len(unit_rows) and set(unit_by_label) <= set(labels)
    assert len(price_by_label) == len(price_rows) and set(price_by_label) <= set(labels)
    assert all(label in unit_by_label or not entry["itemized_records"] for label, entry in labels.items())
    assert sum(row["itemized_records"] for row in labels.values()) == coverage["whole_scope"]["itemized"]["records"]

    prior_path = ROOT / "outputs/unit_inference_20261114/client_confirmation_sheet.csv"
    meeting_labels = {row["recorded_label"] for row in rows(prior_path)}
    meeting_families = {row["family"] for row in rows(prior_path)}
    products = []
    for label, source in sorted(labels.items(),
                                key=lambda pair: (-pair[1]["net_eligible_records"], pair[0])):
        matches = generic_groups[label]
        unit = unit_by_label.get(label, {})
        catalog = price_by_label.get(label, {})
        generic, generic_status, generic_ref, caveat = generic_record(matches)
        scope = " · ".join(filter(None, (
            unit.get("historical_billed_unit_example"),
            str(unit["confirmed_scope_records"]) + " scoped lines" if natural(unit.get("confirmed_scope_records")) else "",
            unit.get("scope_evidence"),
        )))
        pattern = " · ".join(filter(None, (
            unit.get("price_signal"),
            unit.get("comparison_cp_php"),
            unit.get("later_document_counts"),
            ("Repeated CP (₱): " + unit["safe_repeated_cp_modes_php"]) if unit.get("safe_repeated_cp_modes_php") else "",
        )))
        candidate_note = compress_values([
            unit.get("candidate_unit_basis"), unit.get("title_container_format"),
            unit.get("title_container_size"), caveat,
        ])
        family = compress_values(r["family_candidate"] for r in matches)
        products.append([
            label, (source["product_category"] or matches[0]["product_category"] or "unclassified"),
            generic or None, generic_status, package_and_unit(unit),
            UNIT_NAMES[unit.get("unit_status") or "withheld source rows only"],
            unit.get("candidate_outer_unit") or catalog.get("catalog_pack") or unit.get("title_unit") or None,
            natural(unit.get("candidate_pack_count")) if unit.get("candidate_pack_count") else
            natural(unit.get("title_pack_count")) if unit.get("title_pack_count") else natural(catalog.get("count")),
            (unit.get("candidate_contained_unit") or unit.get("title_contained_unit")
             or unit.get("title_container_format") or catalog.get("container") or None),
            catalog.get("price_list_status") or None, pattern or None,
            natural(unit.get("cp_priced_records")) or 0,
            source["itemized_records"], source["net_eligible_records"], source["withheld_labeled_records"],
            source["first_delivery"], source["last_delivery"], generic_ref or None,
            scope or None,
            catalog.get("ref") or None, candidate_note or None,
            compress_values(source["exact_labels"]), family or None,
            "Yes" if label in meeting_labels or family in meeting_families else None,
        ])
    for row in products:
        assert len(row) == 24
    shown_prices = [[
        p["raw_product"], p["catalog_pack"], p["container"], natural(p["count"]), price(p["each_cp"]),
        p["price_list_status"], natural(p["compared_lines"]), natural(p["months"]),
        price(p["pack_cp"]), price(p["median_cp"]), natural(p["near_single"]), natural(p["near_pack"]),
        p["ref"], p["description"],
    ] for p in sorted(price_rows, key=lambda r: (-int(r["compared_lines"]), r["raw_product"]))]

    itemized = coverage["whole_scope"]["itemized"]
    controls = coverage["label_controls"]
    unit_counts = Counter(row[5] for row in products)
    generic_counts = Counter(row[3] for row in products)
    unit_receipt = receipt("unit_validation.json")
    catalog_receipt = receipt("price_list_coverage.json")
    observations = [
        ["Product labels reviewed", len(labels)],
        ["Itemized lines", itemized["records"]],
        ["Eligible itemized lines", itemized["eligible_records"]],
        ["Withheld named line occurrences", controls["withheld_labeled_records"]],
        ["Contract summaries counted separately", coverage["whole_scope"]["contracts"]["records"]],
        ["Physical source lines screened", coverage["physical_lines"]],
        ["Months with itemized sales", coverage["observed_itemized_months"]],
        ["Product labels with a generic name or lead", sum(bool(r[2]) for r in products)],
        ["Formula-checked selling prices", unit_receipt["price_record_dispositions"]["checked positive recorded CP"]],
    ]
    # Keep the two compact overview columns readable. The Products table retains every status.
    top_statuses = sorted(unit_counts.items(), key=lambda item: (-item[1], item[0]))
    unit_display = [[status, count] for status, count in top_statuses]
    if len(unit_display) > 11:
        unit_display = unit_display[:10] + [["Other unit evidence", sum(row[1] for row in unit_display[10:])]]
    generic_display = [list(x) for x in generic_counts.most_common()]
    if len(generic_display) > 13:
        generic_display = generic_display[:12] + [["Other generic evidence", sum(x[1] for x in generic_display[12:])]]
    years = [[r["year"], r["records"], r["eligible_records"], price(r["eligible_signed_net_php"]), r["observed_months"]]
             for r in coverage["annual_delivery_controls"]]
    data = {
        "overview": {
            "coverage": observations,
            "units": unit_display,
            "generics": generic_display,
            "catalog": [
                ["Catalog presentation matches", catalog_receipt["strict_label_matches"]],
                ["Qualifying 2026 price comparisons", catalog_receipt["compared_lines"]],
                ["Comparisons with multiple items per pack", catalog_receipt["multi_container_compared_lines"]],
                ["Labels with a repeated single price match", catalog_receipt["label_results"].get(
                    "Repeated near catalog single price", 0)],
                ["Labels with a repeated pack price match", catalog_receipt["label_results"].get(
                    "Repeated near catalog pack price", 0)],
                ["New confirmed billed units", unit_receipt["new_verified_billed_units"]],
            ],
            "years": years,
            "notes": [
                "Products preserves the recorded label and its spellings. Use column filters for a product, source, or status.",
                "CP is the recorded selling price per billed quantity. Acquisition prices only enter paired comparisons after a separate arithmetic check.",
                "A package in a title, catalog, or registry describes a presentation. The billed-unit column carries only scoped project evidence.",
                "A price near the listed single or pack price is a clue. Prices can differ by year, buyer channel, and order size.",
                "The delivery-year totals use eligible itemized signed net sales. Contract summaries are counted separately.",
                "October through December 2026 are outside the supplied history. Earlier months missing from the itemized source remain unobserved.",
            ],
        },
        "products": {
            "headers": [
                "Recorded product label", "Reporting category", "Generic name or lead", "Generic evidence",
                "Scoped billed-unit evidence", "Unit evidence", "Package or unit wording", "Containers per pack",
                "Contained item or form", "2026 catalog price evidence", "Within-sales price evidence", "CP lines",
                "Itemized lines", "Eligible net lines", "Withheld named lines", "First delivery", "Last delivery",
                "Generic source and CPR", "Billed unit scope and reference", "Catalog row", "Presentation and caveats",
                "Exact source spellings", "Candidate family", "November unit list",
            ],
            "rows": products,
        },
        "prices": {
            "headers": [
                "Recorded product label", "Catalog packaging", "Catalog container", "Containers per pack",
                "List price per item (₱)", "2026 price comparison", "Compared sales lines", "Delivery months",
                "List price per pack (₱)", "Median observed CP (₱)", "Near single price", "Near pack price",
                "Catalog row", "Catalog presentation",
            ],
            "rows": shown_prices,
        },
    }
    (HERE / "workbook_data.json").write_text(json.dumps(data, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({
        "product_labels": len(products),
        "generic_leads": sum(bool(r[2]) for r in products),
        "unit_status": unit_counts,
        "generic_status": generic_counts,
        "price_comparisons": len(shown_prices),
        "prior_unit_worksheet_labels_present": sum(label in labels for label in meeting_labels),
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
