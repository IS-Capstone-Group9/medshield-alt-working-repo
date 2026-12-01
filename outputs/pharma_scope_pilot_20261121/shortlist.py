"""Build the retrospective pilot shortlist using development sales through 2023-12.

The November 2026 catalog is a retrospective label reference. Its category and
unit evidence are not reconstructed as of each historical forecast origin.
Eligibility and ranking use only the pinned development sales window. Unit
evidence is descriptive and no billable pack or piece quantity is calculated.
"""

import csv
import hashlib
import json
from collections import defaultdict
from decimal import Decimal
from pathlib import Path


HERE = Path(__file__).resolve().parent
GOLD_CAPTURE = HERE.parent / "forecast_second_chance_20261118"
CELLS_PATH = GOLD_CAPTURE / "cells.csv"
GOLD_MANIFEST_PATH = GOLD_CAPTURE / "input_manifest.json"
CATALOG_PATH = HERE.parent / "catalog_standardization_20261119" / "catalog_standardized_v2.csv"
CATALOG_SHA256 = "af7ec7969dcd6b5975957b5e8129ee73dd070af12f8c2f304c6fec80df118c61"
GOLD_DATASET_ID = "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10"
GOLD_FACT_VERSION = 0
DEVELOPMENT_START = "2022-01"
DEVELOPMENT_END = "2023-12"
MIN_POSITIVE_ROUTINE_MONTHS = 18
MAX_LABELS_PER_CATEGORY = 10
CATEGORY_REVIEW_NOTES = {
    "medicine": "Review exact SKU, strength, form and pack before physical planning.",
    "medical_supply": "Review exact SKU, specification and pack before physical planning.",
}
OUTPUT_FIELDS = (
    "category",
    "rank",
    "normalized_product",
    "routine_positive_months_dev",
    "routine_observed_months_dev",
    "routine_signed_net_php_dev",
    "large_signed_net_php_dev",
    "category_evidence",
    "generic_evidence_tier",
    "unit_evidence",
    "unit_source_status",
    "review_note",
)


def normalized_label(label):
    return label.strip().upper()


def read_catalog():
    if hashlib.sha256(CATALOG_PATH.read_bytes()).hexdigest() != CATALOG_SHA256:
        raise ValueError("Catalog v2 checksum does not match the pinned shortlist reference")

    catalog = {}
    with CATALOG_PATH.open(encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle):
            label = normalized_label(row["product_label"])
            if not label or label in catalog:
                raise ValueError("Catalog v2 contains a blank or duplicate normalized label")
            catalog[label] = row
    return catalog


def read_development_sales(catalog):
    manifest = json.loads(GOLD_MANIFEST_PATH.read_text(encoding="utf-8"))
    if manifest["dataset_id"] != GOLD_DATASET_ID or manifest["fact_version"] != GOLD_FACT_VERSION:
        raise ValueError("Gold manifest does not identify the pinned itemized fact")
    if hashlib.sha256(CELLS_PATH.read_bytes()).hexdigest() != manifest["cells_sha256"]:
        raise ValueError("Gold capture checksum does not match its manifest")

    routine = defaultdict(dict)
    large = defaultdict(Decimal)
    seen = set()
    net_total = Decimal(0)
    with CELLS_PATH.open(encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle):
            label = normalized_label(row["normalized_product"])
            period = row["period"]
            order_flag = row["large"]
            key = period, label, order_flag
            if key in seen or label not in catalog or order_flag not in {"0", "1"}:
                raise ValueError("Invalid or unmapped Gold period/product/order cell")
            seen.add(key)
            net_php = Decimal(row["net_php"])
            net_total += net_php
            if DEVELOPMENT_START <= period <= DEVELOPMENT_END:
                if order_flag == "0":
                    routine[label][period] = net_php
                else:
                    large[label] += net_php

    if len(seen) != manifest["rows"] or net_total != Decimal(str(manifest["total_net_php"])):
        raise ValueError("Gold capture does not reconcile to the manifest controls")
    return routine, large


def unit_evidence(source_status):
    if source_status.startswith(("approved for analysis", "accepted by Adrian")):
        return "approved for analysis (price-based, not client-verified)"
    if source_status.startswith("working estimate"):
        return "price estimate"
    if not source_status:
        return "unavailable"
    raise ValueError(f"Unexpected catalog unit status: {source_status}")


def build_shortlist():
    catalog = read_catalog()
    routine, large = read_development_sales(catalog)
    eligible = defaultdict(list)
    for label, monthly_sales in routine.items():
        category = catalog[label]["reporting_category"]
        positive_months = sum(amount > 0 for amount in monthly_sales.values())
        if category in CATEGORY_REVIEW_NOTES and positive_months >= MIN_POSITIVE_ROUTINE_MONTHS:
            eligible[category].append((label, positive_months, len(monthly_sales), sum(monthly_sales.values())))

    shortlist = []
    for category, review_note in CATEGORY_REVIEW_NOTES.items():
        ranked = sorted(eligible[category], key=lambda row: (-row[3], row[0]))
        for rank, (label, positive_months, observed_months, signed_net) in enumerate(
            ranked[:MAX_LABELS_PER_CATEGORY], start=1
        ):
            row = catalog[label]
            unit_status = row["unit_status"].strip()
            shortlist.append({
                "category": category,
                "rank": rank,
                "normalized_product": label,
                "routine_positive_months_dev": positive_months,
                "routine_observed_months_dev": observed_months,
                "routine_signed_net_php_dev": f"{signed_net:.2f}",
                "large_signed_net_php_dev": f"{large.get(label, Decimal(0)):.2f}",
                "category_evidence": "Catalog v2 reporting category (retrospective)",
                "generic_evidence_tier": row["generic_evidence_tier"],
                "unit_evidence": unit_evidence(unit_status),
                "unit_source_status": unit_status,
                "review_note": review_note,
            })
    return shortlist


def main():
    shortlist = build_shortlist()
    with (HERE / "shortlist.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=OUTPUT_FIELDS)
        writer.writeheader()
        writer.writerows(shortlist)

    for category in CATEGORY_REVIEW_NOTES:
        selected = sum(row["category"] == category for row in shortlist)
        print(f"{category}: {selected}/{MAX_LABELS_PER_CATEGORY} research labels selected")


if __name__ == "__main__":
    main()
