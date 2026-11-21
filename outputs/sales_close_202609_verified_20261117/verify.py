"""Reconcile the September close from original files to the saved live aggregates."""

import csv
from collections import Counter
from decimal import Decimal
from hashlib import sha256
import importlib.util
import json
from pathlib import Path


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PROJECT = ROOT / "databricks_updated_2"
SOURCE = PROJECT / "medshield_project_csv"
CODE = PROJECT / "medshield_project/original_source_20261026/02_original_sales_silver_20261026.py"
CATEGORY = PROJECT / "category_releases/category_b160d6aad4376d64"
MONTHS = ("2025-09", "2026-09")
MONEY = ("net_php", "margin_basis_php", "gross_profit_php")
WAREHOUSE_FIELDS = ("net_records", "margin_records", "latest_delivery", *MONEY)
DATASET = "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10"


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def original_rows():
    spec = importlib.util.spec_from_file_location("canonical_sales", CODE)
    canonical = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(canonical)
    with (CATEGORY / "accepted_product_master.csv").open(encoding="utf-8-sig", newline="") as stream:
        master = list(csv.DictReader(stream))
    receipt = json.loads((CATEGORY / "category_acceptance.json").read_bytes())
    contract = json.loads((CATEGORY / "publication_contract.json").read_bytes())
    canonical.validate_inputs(master, receipt, contract)
    bundle = canonical.original_bundle(SOURCE)
    assessed = canonical.assess_bundle(bundle["raw"])
    gold = canonical.gold_candidates(assessed, receipt, bundle["files"])
    return assessed, gold["itemized"]


def aggregate(items, month):
    rows = [row for row in items if row["date_delivered"].isoformat()[:7] == month]
    net = [row for row in rows if row["is_net_sales_technically_eligible"]]
    margin = [row for row in rows if row["is_gross_margin_technically_eligible"]]
    return {
        "month": month,
        "all_records": len(rows),
        "net_records": len(net),
        "margin_records": len(margin),
        "unreviewed_records": sum(row["source_data_status"] == "UNREVIEWED_SOURCE_EXPORT" for row in rows),
        "latest_delivery": max(row["date_delivered"] for row in rows).isoformat(),
        "net_php": sum(row["net_sales"] for row in net),
        "margin_basis_php": sum(row["net_sales"] for row in margin),
        "gross_profit_php": sum(row["gross_margin_amount"] for row in margin),
    }


def compare(local, live):
    identity = live["source"]
    if identity["dataset_id"] != DATASET or identity["delta_version"] != 0:
        raise ValueError("Live Gold identity changed")
    for pop in ("original", "warehouse"):
        if [row["month"] for row in live[pop]] != list(MONTHS):
            raise ValueError(f"Unexpected September/latest-month coverage for {pop}")
    checks = 0
    for row, original, release in zip(local, live["original"], live["warehouse"], strict=True):
        if original["mismatched_records"] != "0":
            raise ValueError("Out-of-scope source rows")
        for source, fields in ((original, row.keys()), (release, ("month", *WAREHOUSE_FIELDS))):
            for field in fields:
                actual = Decimal(source[field]) if field in MONEY else str(source[field])
                expected = row[field] if field in MONEY else str(row[field])
                if actual != expected:
                    raise ValueError(f"Sales close mismatch: {row['month']} {field}")
                checks += 1
    return checks


def amount(value):
    return str(value.quantize(Decimal("0.01")))


def main():
    before = {f.name: digest(f) for f in sorted(SOURCE.glob("medshield_data_*.csv"))}
    assessed, itemized = original_rows()
    dated = [row for row in assessed if row["date_delivered"] is not None]
    latest_candidate = max(row["date_delivered"] for row in dated if row["is_analysis_candidate"]).isoformat()
    latest_itemized = max(row["date_delivered"] for row in itemized).isoformat()
    if (latest_candidate, latest_itemized) != ("2026-09-30", "2026-09-30"):
        raise ValueError("Original CSV coverage changed")
    later_withheld = Counter(
        f"{row['source_workbook']} | {row['date_delivered']:%Y-%m} | {row['disposition']}"
        for row in dated if row["date_delivered"].isoformat() > latest_candidate
    )
    local = [aggregate(itemized, month) for month in MONTHS]
    captured = HERE / "live.json"
    live = json.loads(captured.read_bytes())
    checks = compare(local, live)
    if before != {f.name: digest(f) for f in sorted(SOURCE.glob("medshield_data_*.csv"))}:
        raise ValueError("Input files changed during source reconstruction")

    base, current = local
    change = current["net_php"] - base["net_php"]
    margin_rates = [row["gross_profit_php"] / row["margin_basis_php"] * 100 for row in local]
    result = {
        "status": "TECHNICALLY_RECONCILED_SOURCE_REVIEW_PENDING",
        "checked_at_utc": live["checked_at_utc"],
        "source_file_sha256": before,
        "parser_sha256": digest(CODE),
        "live_capture_sha256": digest(captured),
        "checked_live_field_comparisons": checks,
        "latest_candidate_delivery": latest_candidate,
        "latest_itemized_delivery": latest_itemized,
        "later_withheld_date_fields": dict(later_withheld),
        "monthly": [dict(row, **{key: amount(row[key]) for key in MONEY},
                         paired_gross_margin_pct=amount(rate))
                    for row, rate in zip(local, margin_rates, strict=True)],
        "change_net_php": amount(change),
        "change_net_pct": amount(change / base["net_php"] * 100),
        "change_paired_margin_pp": amount(margin_rates[1] - margin_rates[0]),
        "current_margin_basis_coverage_pct": amount(current["margin_basis_php"] / current["net_php"] * 100),
    }
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
