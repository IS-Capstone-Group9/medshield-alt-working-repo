"""Rebuild the candidate sales scope locally and export aggregate controls only."""

import csv
from collections import Counter, defaultdict
from datetime import date
from decimal import Decimal
from hashlib import sha256
import importlib.util
import json
from pathlib import Path


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PROJECT = ROOT / "databricks_updated_2"
SOURCE = PROJECT / "medshield_project_csv"
PARSER = PROJECT / "medshield_project/original_source_20261026/02_original_sales_silver_20261026.py"
CATEGORY = PROJECT / "category_releases/category_b160d6aad4376d64"
SEPTEMBER = ROOT / "outputs/sales_close_202609_verified_20261117"
GOLD_RECEIPT = ROOT / "outputs/original_layers_20261026/gold-user-output.json"
TECHNICAL_RECEIPT = ROOT / "outputs/source_review_20261106/verification.json"
ANALYSIS_START = date(2017, 1, 1)
ANALYSIS_END = date(2026, 9, 30)
ZERO = Decimal(0)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def module_at(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def profile(rows):
    eligible = [row for row in rows if row["is_net_sales_technically_eligible"]]
    positive = [row["net_sales"] for row in eligible if row["net_sales"] > ZERO]
    negative = [row["net_sales"] for row in eligible if row["net_sales"] < ZERO]
    paired = [row for row in rows if row["is_gross_margin_technically_eligible"]]
    return {
        "records": len(rows),
        "eligible_records": len(eligible),
        "excluded_net_records": len(rows) - len(eligible),
        "positive_eligible_net_records": len(positive),
        "negative_eligible_net_records": len(negative),
        "zero_eligible_net_records": len(eligible) - len(positive) - len(negative),
        "eligible_signed_net_php": format(sum(positive, ZERO) + sum(negative, ZERO), "f"),
        "eligible_positive_net_php": format(sum(positive, ZERO), "f"),
        "eligible_negative_net_php": format(sum(negative, ZERO), "f"),
        "margin_eligible_records": len(paired),
        "paired_margin_basis_php": format(sum((row["net_sales"] for row in paired), ZERO), "f"),
        "paired_gross_margin_php": format(sum((row["gross_margin_amount"] for row in paired), ZERO), "f"),
        "source_status_counts": dict(sorted(Counter(row["source_data_status"] for row in rows).items())),
    }


def label_registry(assessed, itemized, contract_label, category_by_label):
    registry = defaultdict(lambda: {
        "exact_labels": set(),
        "itemized_records": 0,
        "net_eligible_records": 0,
        "withheld_labeled_records": 0,
        "first_delivery": None,
        "last_delivery": None,
    })
    for row in itemized:
        entry = registry[row["normalized_product"]]
        entry["exact_labels"].add(row["product_raw"])
        entry["itemized_records"] += 1
        entry["net_eligible_records"] += row["is_net_sales_technically_eligible"]
        observed = row["date_delivered"].isoformat()
        entry["first_delivery"] = min(entry["first_delivery"] or observed, observed)
        entry["last_delivery"] = max(entry["last_delivery"] or observed, observed)

    for row in assessed:
        if row["is_analysis_candidate"] or not row["product"] or contract_label(row["product"]):
            continue
        label = " ".join(row["product"].split()).upper()
        entry = registry[label]
        entry["exact_labels"].add(row["product_raw"])
        entry["withheld_labeled_records"] += 1

    return {
        label: dict(
            entry,
            exact_labels=sorted(entry["exact_labels"]),
            product_category=category_by_label.get(label),
        )
        for label, entry in sorted(registry.items())
    }


def inventory_signals(rows):
    """Describe input completeness before any packaging inference."""
    return {
        "positive_source_cp_records": sum(row["unit_selling_price"] is not None and row["unit_selling_price"] > ZERO for row in rows),
        "nonpositive_source_cp_records": sum(row["unit_selling_price"] is not None and row["unit_selling_price"] <= ZERO for row in rows),
        "missing_source_cp_records": sum(row["unit_selling_price"] is None for row in rows),
        "positive_recorded_quantity_records": sum(row["recorded_quantity"] is not None and row["recorded_quantity"] > ZERO for row in rows),
        "nonpositive_recorded_quantity_records": sum(row["recorded_quantity"] is not None and row["recorded_quantity"] <= ZERO for row in rows),
        "missing_recorded_quantity_records": sum(row["recorded_quantity"] is None for row in rows),
        "gross_formula_mismatch_records": sum("GROSS_VALUE_FORMULA_MISMATCH" in row["quality_rule_codes"] for row in rows),
        "acquisition_formula_mismatch_records": sum("TRANSFER_VALUE_FORMULA_MISMATCH" in row["quality_rule_codes"] for row in rows),
        "disagreement_between_sales_and_cost_quantity_records": sum("SALES_AND_COST_QUANTITIES_DIFFER" in row["quality_rule_codes"] for row in rows),
        "legacy_quantity_candidates_disagree_records": sum("2017_QUANTITY_CANDIDATES_DISAGREE" in row["quality_rule_codes"] for row in rows),
    }


def check_partition(grouped, full):
    for field in ("records", "eligible_records", "margin_eligible_records", "negative_eligible_net_records"):
        require(sum(group[field] for group in grouped) == full[field], f"Record control differs for {field}")
    for field in ("eligible_signed_net_php", "eligible_positive_net_php", "eligible_negative_net_php",
                  "paired_margin_basis_php", "paired_gross_margin_php"):
        actual = sum((Decimal(group[field]) for group in grouped), ZERO)
        require(actual == Decimal(full[field]), f"Financial control differs for {field}")


def load_source():
    """Return (itemized, coverage). Only the CLI's aggregate coverage is written.

    Itemized rows keep the Gold contract and selected original Silver fields in
    memory. Coverage additionally holds a normalized label registry. Source row
    IDs, delivery references, and raw product variants are for in-process use.
    """
    canonical = module_at("catalog_source_canonical", PARSER)
    september = module_at("catalog_source_september", SEPTEMBER / "verify.py")
    prior_close = json.loads((SEPTEMBER / "verification.json").read_bytes())
    prior_gold = json.loads(GOLD_RECEIPT.read_bytes())["output"]
    prior_trace = json.loads(TECHNICAL_RECEIPT.read_bytes())
    with (CATEGORY / "accepted_product_master.csv").open(encoding="utf-8-sig", newline="") as stream:
        master = list(csv.DictReader(stream))
    decision_receipt = json.loads((CATEGORY / "category_acceptance.json").read_bytes())
    contract = json.loads((CATEGORY / "publication_contract.json").read_bytes())
    canonical.validate_inputs(master, decision_receipt, contract)

    bundle = canonical.original_bundle(SOURCE)
    assessed = canonical.assess_bundle(bundle["raw"])
    candidates = canonical.gold_candidates(assessed, decision_receipt, bundle["files"])
    assessed_by_id = {row["source_record_id"]: row for row in assessed}
    source_hashes = {file["source_workbook"]: file["source_file_sha256"] for file in bundle["files"]}
    require(source_hashes == prior_close["source_file_sha256"] == prior_trace["source_hashes_unchanged"],
            "Source bytes differ from the existing local reconciliations")
    require(digest(PARSER) == prior_close["parser_sha256"] == prior_trace["canonical_parser_sha256"],
            "Canonical parser differs from the existing local reconciliations")
    require(bundle["dataset_id"] == prior_trace["local_byte_dataset_id"], "Unexpected local byte dataset ID")
    require(prior_gold["dataset_id"] == prior_trace["bound_runtime_dataset_id"], "Supplied receipts bind different datasets")
    require(len(bundle["files"]) == prior_gold["source_files"] == len(source_hashes) == 10, "Expected exactly ten source CSVs")
    require(len(assessed_by_id) == len(assessed) == len(bundle["raw"]) == prior_gold["physical_lines"],
            "Physical-line conservation failed")

    itemized = candidates["itemized"]
    for row in itemized:
        original = assessed_by_id[row["source_record_id"]]
        for field in ("product_raw", "unit_selling_price", "unit_acquisition_cost", "disposition",
                      "quality_rule_codes", "source_layout", "quantity_primary_candidate",
                      "quantity_secondary_candidate", "net_value_source"):
            row[field] = original[field]
        row["is_signed_net_adjustment"] = bool(row["is_net_sales_technically_eligible"] and row["net_sales"] < ZERO)
    require(min(row["date_delivered"] for row in itemized) >= ANALYSIS_START, "Itemized dates precede the study window")
    require(max(row["date_delivered"] for row in itemized) == ANALYSIS_END, "Latest itemized date differs from September close")

    controls = {scope: profile(records) for scope, records in candidates.items()}
    for scope, actual in controls.items():
        expected = prior_gold[scope]
        require(actual["records"] == expected["records"], f"{scope} row count differs from Gold receipt")
        require(actual["eligible_records"] == expected["technically_eligible_records"], f"{scope} eligible count differs from Gold receipt")
        require(Decimal(actual["eligible_signed_net_php"]) == Decimal(expected["technically_eligible_net_php"]),
                f"{scope} signed net differs from Gold receipt")
    check_partition((controls["itemized"], controls["contracts"]), controls["financial"])
    require(all(row["physical_quantity"] is None and row["recorded_quantity"] is None for row in candidates["contracts"]),
            "Contract totals gained an itemized quantity")

    september_capture = SEPTEMBER / "live.json"
    require(digest(september_capture) == prior_close["live_capture_sha256"], "September capture hash changed")
    september_checks = september.compare(
        [september.aggregate(itemized, month) for month in september.MONTHS],
        json.loads(september_capture.read_bytes()),
    )
    require(september_checks == prior_close["checked_live_field_comparisons"], "September reconciliation field count changed")

    physical_by_file = defaultdict(Counter)
    outside_date_dispositions = Counter()
    for row in assessed:
        physical_by_file[row["source_workbook"]][row["disposition"]] += 1
        if row["date_delivered"] is not None and not ANALYSIS_START <= row["date_delivered"] <= ANALYSIS_END:
            outside_date_dispositions[row["disposition"]] += 1
    all_dispositions = sum(physical_by_file.values(), Counter())
    require(sum(all_dispositions.values()) == len(assessed), "Disposition counts do not sum to physical lines")

    by_file = defaultdict(list)
    by_year = defaultdict(list)
    by_month = defaultdict(list)
    contracts_by_year = defaultdict(list)
    for row in itemized:
        by_file[row["source_workbook"]].append(row)
        by_year[row["date_delivered"].year].append(row)
        by_month[row["date_delivered"].isoformat()[:7]].append(row)
    for row in candidates["contracts"]:
        contracts_by_year[row["date_delivered"].year].append(row)
    years = [
        {"year": year, "observed_months": sum(key.startswith(str(year)) for key in by_month),
         **profile(by_year[year]), "price_inputs": inventory_signals(by_year[year]), "contracts": profile(contracts_by_year[year])}
        for year in range(ANALYSIS_START.year, ANALYSIS_END.year + 1)
    ]
    months = [
        f"{year}-{month:02d}" for year in range(ANALYSIS_START.year, ANALYSIS_END.year + 1)
        for month in range(1, (ANALYSIS_END.month if year == ANALYSIS_END.year else 12) + 1)
    ]
    observed_months = [{"month": month, **profile(by_month[month])} for month in sorted(by_month)]
    check_partition(years, controls["itemized"])
    check_partition(observed_months, controls["itemized"])
    check_partition([year["contracts"] for year in years], controls["contracts"])

    raw_files = []
    for file in bundle["files"]:
        path = file["source_workbook"]
        physical = physical_by_file[path]
        require(sum(physical.values()) == file["raw_lines"], f"Physical-line conservation failed for {path}")
        raw_files.append({
            "source_workbook": path,
            "source_file_sha256": file["source_file_sha256"],
            "source_data_status": file["source_data_status"],
            "physical_lines": file["raw_lines"],
            "dispositions": dict(sorted(physical.items())),
            "itemized": profile(by_file[path]),
        })
    check_partition([entry["itemized"] for entry in raw_files], controls["itemized"])

    category_by_label = {row["normalized_product"]: row["product_category"] for row in decision_receipt["decisions"]}
    registry = label_registry(assessed, itemized, canonical.silver_namespace()["is_contract_parent_label"], category_by_label)
    require(sum(entry["itemized_records"] for entry in registry.values()) == controls["itemized"]["records"],
            "Label registry lost itemized records")
    require(sum(entry["net_eligible_records"] for entry in registry.values()) == controls["itemized"]["eligible_records"],
            "Label registry lost net-eligible records")
    eligible_labels = sum(entry["net_eligible_records"] > 0 for entry in registry.values())
    prior_family_study = ROOT / "outputs/product_family_draft_20261111/summary.json"
    require(eligible_labels == json.loads(prior_family_study.read_bytes())["labels"],
            "Net-eligible label population differs from prior family study")

    coverage = {
        "status": "OFFLINE_ORIGINAL_SOURCE_CANDIDATE_SCOPE_RECONCILED",
        "local_byte_dataset_id": bundle["dataset_id"],
        "bound_runtime_dataset_id_from_prior_receipts": prior_gold["dataset_id"],
        "source_representation_differences_from_prior_trace": prior_trace["representation_differences"],
        "parser_sha256": digest(PARSER),
        "accepted_category_master_sha256": digest(CATEGORY / "accepted_product_master.csv"),
        "scope_start": ANALYSIS_START.isoformat(),
        "scope_end": ANALYSIS_END.isoformat(),
        "first_itemized_delivery": min(row["date_delivered"] for row in itemized).isoformat(),
        "last_itemized_delivery": max(row["date_delivered"] for row in itemized).isoformat(),
        "physical_lines": len(assessed),
        "physical_dispositions": dict(sorted(all_dispositions.items())),
        "outside_scope_parsed_date_dispositions": dict(sorted(outside_date_dispositions.items())),
        "observed_itemized_months": len(observed_months),
        "scope_months": len(months),
        "months_without_itemized_records": [month for month in months if month not in by_month],
        "file_controls": raw_files,
        "whole_scope": controls,
        "price_inputs": inventory_signals(itemized),
        "monthly_delivery_controls": observed_months,
        "annual_delivery_controls": years,
        "label_controls": {
            "registry_labels": len(registry),
            "itemized_labels": sum(entry["itemized_records"] > 0 for entry in registry.values()),
            "net_eligible_labels": eligible_labels,
            "withheld_only_labels": sum(entry["itemized_records"] == 0 for entry in registry.values()),
            "withheld_labeled_records": sum(entry["withheld_labeled_records"] for entry in registry.values()),
            "exact_itemized_spelling_variants": len({row["product_raw"] for row in itemized}),
        },
        "verification": {
            "gold_receipt": str(GOLD_RECEIPT.relative_to(ROOT)),
            "gold_receipt_sha256": digest(GOLD_RECEIPT),
            "technical_receipt": str(TECHNICAL_RECEIPT.relative_to(ROOT)),
            "technical_receipt_sha256": digest(TECHNICAL_RECEIPT),
            "september_receipt": str((SEPTEMBER / "verification.json").relative_to(ROOT)),
            "september_receipt_sha256": digest(SEPTEMBER / "verification.json"),
            "september_captured_live_comparisons": september_checks,
            "independent_fresh_warehouse_read": False,
        },
        "labels": registry,
    }
    require(source_hashes == {name: digest(SOURCE / name) for name in source_hashes},
            "Source bytes changed while assembling the profile")
    return itemized, coverage


def main():
    _, coverage = load_source()
    aggregate_only = {key: value for key, value in coverage.items() if key != "labels"}
    evidence = HERE / "source_coverage.json"
    evidence.write_text(json.dumps(aggregate_only, indent=2) + "\n", encoding="utf-8")
    itemized = coverage["whole_scope"]["itemized"]
    print(f"{coverage['physical_lines']:,} physical lines. {itemized['records']:,} itemized candidate records, "
          f"{itemized['eligible_records']:,} net eligible. {coverage['label_controls']['itemized_labels']:,} itemized labels. "
          f"Wrote {evidence.name}.")


if __name__ == "__main__":
    main()
