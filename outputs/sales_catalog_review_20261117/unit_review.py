"""Review the historical billed unit of every itemized product label.

Run python -B -X utf8 outputs/sales_catalog_review_20261117/unit_review.py.
The script emits an offline review, preserves the original recorded quantity,
and uses document data only in memory. A price ratio is a diagnostic. It does
not assign a sale unit or permit quantity conversion.
"""
from collections import Counter, defaultdict
from datetime import date
from decimal import Decimal
from itertools import combinations
import csv
import hashlib
import json
from pathlib import Path
import re
import statistics
import sys


ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
PARSER = ROOT / "databricks_updated_2/medshield_project/product_review_rules.py"
sys.path.insert(0, str(PARSER.parent))
from product_review_rules import proposal_attributes

LOW_TRUST = {
    "2017_LOW_TRUST_SOURCE",
    "2017_QUANTITY_CANDIDATES_DISAGREE",
    "SOURCE_YEAR_MISMATCH",
}
COMMON_PACKS = (2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 25, 30, 40, 48, 50,
                60, 90, 100, 120, 200, 250, 500, 1000)
PRICE_TOLERANCE = Decimal("0.075")
FORMULA_TOLERANCE = Decimal("0.02")
PRICE_TIER_SPREAD = Decimal("0.06")
TRAIN_PER_TIER = 3
HOLDOUT_PER_TIER = 2
BUPIRIGHT = "outputs/wp4_territorial_research_20261031/source/unit-confirmation.json"
TRIVASC = "outputs/trivasc_box_forecast_20261025/results.json"
TRIVASC_SCOPE = "outputs/original_medicine_screen_20261027/source.json"
OUTERS = {"Box", "Pack", "Kit", "Set", "Strip", "Blister", "Bag", "Carton", "Case", "Bundle", "Tray"}
OPTION_CONFLICTS = {
    "ambiguous_options_or_assortment", "multiple_outer_packages_require_review",
    "conflicting_or_invalid_pack_counts", "bundle_contents_require_review",
}
EXTRA_OUTERS = (
    (r"STRIPS?", "Strip"), (r"BLISTERS?", "Blister"), (r"BAGS?", "Bag"),
    (r"CARTONS?", "Carton"), (r"CASES?", "Case"), (r"BUNDLES?", "Bundle"),
    (r"TRAYS?", "Tray"),
)
CONTAINERS = (
    (r"PRE[- ]?FILLED\s+SYRINGES?|PFS", "Prefilled syringe"),
    (r"VIALS?", "Vial"), (r"AMPOULES?|AMPULES?|AMPS?", "Ampoule"),
    (r"BOTTLES?|BTL|BOT", "Bottle"), (r"SACHETS?", "Sachet"),
    (r"TUBES?", "Tube"), (r"TABLETS?|TABS?", "Tablet"),
    (r"CAPSULES?|CAPS?", "Capsule"), (r"ROLLS?(?!\s+BY\b)", "Roll"),
    (r"CARTRIDGES?", "Cartridge"),
)
DIRECT_PACKAGE = re.compile(
    r"(?<![A-Z\d.,/×-])([1-9]\d{0,2}(?:,\d{3})+|[1-9]\d*)\s*"
    r"(PIECES?|PCS?|PAIRS?|TABLETS?|TABS?|CAPSULES?|CAPS?|VIALS?|SHEETS?)?\s*/\s*"
    r"(BOX(?:ES)?|BXS?|PACKS?|PK|STRIPS?|BLISTERS?)\b"
)


def plain(value):
    return " ".join(str(value or "").split()).upper()


def decimal(value):
    return Decimal(str(value)) if value is not None else None


def money(value):
    return str(value.quantize(Decimal("0.01"))) if value is not None else ""


def near(value, target, tolerance=PRICE_TOLERANCE):
    return abs(value - target) <= target * tolerance


def unit_cues(label, category):
    administrations = re.compile(
        r"\b(?:INFUSION|TRANSFUSION|ADMINISTRATION|INTRAVENOUS|SCALP VEIN)\s+SET\b"
    )
    administration_set = bool(administrations.search(label))
    package_label = administrations.sub(" ", label)
    # The delivery set is the product. Drop factors are device specifications.
    package_label = re.sub(r"\b\d+(?:\s*ML)?\s*(?:(?:MACRO|MICRO)\s*)?"
                           r"(?:DROPS?|GTT)(?:\s*/\s*ML)?\b", " ", package_label)
    cues = proposal_attributes(package_label, category_context=category)
    outer = cues["packaging_unit"]
    count = int(cues["pack_count"]) if cues["pack_count"] else None
    outer_extra = {
        value for pattern, value in EXTRA_OUTERS
        if re.search(r"\b(?:" + pattern + r")\s+OF\s+\d|(?:\bPER\s+|[/])(?:" + pattern
                     + r")\b|\(\s*(?:" + pattern + r")\s*\)", package_label)
    }
    if outer in OUTERS:
        outer_extra.add(outer)
    containers = {value for pattern, value in CONTAINERS
                  if re.search(r"\b(?:" + pattern + r")\b", package_label)}
    if category != "medicine" and not (cues["strength"] or cues["concentration"]):
        # TAB and CAP alone can refer to non-medical product components.
        if not re.search(r"\bTABLETS?\b", package_label):
            containers.discard("Tablet")
        if not re.search(r"\bCAPSULES?\b", package_label):
            containers.discard("Capsule")
    if administration_set:
        containers.add("Administration set")
    container = next(iter(containers)) if len(containers) == 1 else ""
    # Match only the explicit "strip of N" spelling for units the repository
    # parser does not cover. A bare number, size, dimension, or strength is insufficient.
    supplemental = {int(match[1].replace(",", "")) for pattern, _ in EXTRA_OUTERS
                    for match in re.finditer(r"\b(?:" + pattern + r")\s+OF\s+([1-9]\d{0,2}(?:,\d{3})+|[1-9]\d*)\b(?!\s*[/.,]?\s*\d|[-/])", package_label)}
    inner_unit_names = {"PCS": "Piece", "PIECES": "Piece", "PIECE": "Piece", "PC": "Piece",
                        "PAIRS": "Pair", "PAIR": "Pair", "SHEET": "Sheet", "SHEETS": "Sheet",
                        "TABLET": "Tablet", "TABLETS": "Tablet", "TAB": "Tablet", "TABS": "Tablet",
                        "CAPSULE": "Capsule", "CAPSULES": "Capsule", "CAP": "Capsule", "CAPS": "Capsule",
                        "VIAL": "Vial", "VIALS": "Vial"}
    inner = {cues["contained_unit"]} - {""}
    for match in DIRECT_PACKAGE.finditer(package_label):
        supplemental.add(int(match[1].replace(",", "")))
        if match[2]:
            inner.add(inner_unit_names[match[2]])
        package_unit = match[3]
        if package_unit.startswith(("BOX", "BX")):
            outer_extra.add("Box")
        elif package_unit.startswith(("PACK", "PK")):
            outer_extra.add("Pack")
        elif package_unit.startswith("STRIP"):
            outer_extra.add("Strip")
        else:
            outer_extra.add("Blister")
    if count:
        supplemental.add(count)
    count = next(iter(supplemental)) if len(supplemental) == 1 else None
    outer = next(iter(outer_extra)) if len(outer_extra) == 1 else ""
    ambiguous = bool(OPTION_CONFLICTS.intersection(cues["warnings"])) or any(
        len(choices) > 1 for choices in (outer_extra, supplemental, inner))
    explicit_unit = bool(
        outer or re.search(r"\bPER\s+(?:PIECES?|PCS?|VIALS?|AMPOULES?|AMPULES?|BOTTLES?|TABLETS?|TABS?|CAPSULES?|PAIRS?|ROLLS?|SACHETS?)\b"
                           r"|\(\s*(?:PIECES?|PCS?|PAIRS?)\s*\)", label)
    )
    recorded_cue = outer or (cues["packaging_unit"] if explicit_unit else "") or (container if explicit_unit else "")
    return dict(title_unit=recorded_cue, title_pack_count=count if count is not None else "",
                title_contained_unit=next(iter(inner)) if len(inner) == 1 else "", title_container_format=container,
                title_container_size=cues["container_size"],
                packaging_ambiguous=ambiguous, service_cue=cues["item_kind"] == "service")


def quantity_band(quantity):
    if quantity != quantity.to_integral_value():
        return "fractional"
    if quantity == 1:
        return "one"
    if quantity < 10:
        return "2–9"
    if quantity < 50:
        return "10–49"
    return "50+"


def price_fields(row):
    qty = decimal(row["recorded_quantity"])
    cp = decimal(row["unit_selling_price"])
    gross = decimal(row["gross_sales"])
    if not row["is_net_sales_technically_eligible"] or row.get("is_signed_net_adjustment"):
        return None, None, "missing/ineligible or signed adjustment"
    if any(value is None or value <= 0 for value in (qty, cp, gross)):
        return None, None, "missing or nonpositive selling inputs"
    codes = set(row["quality_rule_codes"])
    if (not row["is_gross_sales_technically_eligible"]
            or abs(qty * cp - gross) > FORMULA_TOLERANCE
            or "2017_QUANTITY_CANDIDATES_DISAGREE" in codes):
        return None, None, "selling formula or quantity conflict"
    tp = decimal(row["unit_acquisition_cost"])
    cost = decimal(row["acquisition_cost"])
    if (tp is None or cost is None or tp <= 0 or cost <= 0
            or not row["is_acquisition_cost_technically_eligible"]
            or "SALES_AND_COST_QUANTITIES_DIFFER" in codes
            or abs(qty * tp - cost) > FORMULA_TOLERANCE):
        tp = None
    return cp, tp, "checked positive recorded CP"


def pack_multiple(low, high, title_count):
    ratio = high / low
    if title_count and title_count > 1 and near(ratio, title_count):
        return title_count
    choices = [pack for pack in COMMON_PACKS if near(ratio, pack)]
    return choices[0] if len(choices) == 1 else None


def discover_tiers(prices):
    clusters = []
    for price in sorted(prices):
        if not clusters or price > clusters[-1][0] * (1 + PRICE_TIER_SPREAD):
            clusters.append([])
        clusters[-1].append(price)
    return [statistics.median(cluster) for cluster in clusters if len(cluster) >= TRAIN_PER_TIER]


def repeat_signals(documents, title_count=None):
    """Estimate in earlier documents and check the same tiers in later documents."""
    if len(documents) < 2 * (TRAIN_PER_TIER + HOLDOUT_PER_TIER):
        return []
    docs = sorted(documents, key=lambda observation: observation[0])
    split_on = docs[(len(docs) * 2) // 3][0]
    train = [cp for when, cp, _ in docs if when < split_on]
    held_out = [(cp, tp) for when, cp, tp in docs if when >= split_on]
    tiers = discover_tiers(train)
    signals = []
    for low, high in combinations(tiers, 2):
        factor = pack_multiple(low, high, title_count)
        if factor is None:
            continue
        holding_low = [tp for cp, tp in held_out if near(cp, low, PRICE_TIER_SPREAD)]
        holding_high = [tp for cp, tp in held_out if near(cp, high, PRICE_TIER_SPREAD)]
        if min(len(holding_low), len(holding_high)) < HOLDOUT_PER_TIER:
            continue
        tp_low = [tp for tp in holding_low if tp is not None]
        tp_high = [tp for tp in holding_high if tp is not None]
        acquired = (bool(min(len(tp_low), len(tp_high)) >= HOLDOUT_PER_TIER)
                    and near(statistics.median(tp_high) / statistics.median(tp_low),
                             factor, Decimal("0.10")))
        signals.append(dict(low=low, high=high, factor=factor, acquired=acquired,
                            held_out_low=len(holding_low), held_out_high=len(holding_high)))
    return signals


def collapse_document(entries):
    """Reject internally mixed prices so a document can support at most one tier."""
    if len({cp for _, cp, _ in entries}) != 1:
        return None
    when = min(when for when, _, _ in entries)
    cp = entries[0][1]
    tp = {tp for _, _, tp in entries}
    return when, cp, next(iter(tp)) if len(tp) == 1 else None


def history_fingerprint(record, delivery_date):
    return (record["source_workbook"], delivery_date, *(decimal(record[field]) for field in
            ("recorded_quantity", "gross_sales", "net_sales", "acquisition_cost")))


def check_trivasc_scope(rows, retained):
    scoped_rows = [
        row for row in rows if row["normalized_product"] == "TRIVASC 35MG MR"
        and plain(row["area"]) == "QUEZON" and row["source_data_status"] == "ORIGINAL_SOURCE_EXPORT"
        and date(2021, 1, 1) <= row["date_delivered"] <= date(2023, 6, 30)
    ]
    numbers = Counter(history_fingerprint(row, row["date_delivered"].isoformat()) for row in scoped_rows)
    captured = Counter(history_fingerprint(row, row["date"]) for row in retained)
    assert numbers == captured, "TRIVASC dates, quantities or financial values differ from the retained scope"
    receipt_keys = {(row["source_record_id"], row["source_file_sha256"], row["date"]) for row in retained}
    current_keys = {(row["source_record_id"], row["source_file_sha256"], row["date_delivered"].isoformat())
                    for row in scoped_rows}
    assert len(receipt_keys) == len(current_keys) == len(scoped_rows)
    return dict(
        records=len(scoped_rows),
        matched_source_id_file_hash_and_date=len(current_keys & receipt_keys),
        reminted_source_ids=len(current_keys - receipt_keys),
        dates_quantities_and_financial_values_match=True,
        first_date=min(row["date_delivered"] for row in scoped_rows).isoformat(),
        last_date=max(row["date_delivered"] for row in scoped_rows).isoformat(),
    )


def historical_scope(label, rows, bupiright):
    known = [row for row in rows if plain(row["area"]) == bupiright["applied_raw_area"]]
    if label in bupiright["exact_labels"] and known:
        return ("user_confirmed_hospital_scope", "Box of 1 ampoule", len(known), BUPIRIGHT)
    if label == "TRIVASC 35MG MR":
        known = [row for row in rows if plain(row["area"]) == "QUEZON"
                 and row["source_data_status"] == "ORIGINAL_SOURCE_EXPORT"
                 and date(2021, 1, 1) <= row["date_delivered"] <= date(2023, 6, 30)]
        if known:
            return ("prior_example_and_price_supported_scope", "Box (tablets per box unknown)", len(known), TRIVASC)
    return ("", "", 0, "")


def output_path_hash(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def evaluate(label, rows, record, bupiright, counts):
    cues = unit_cues(label, record["product_category"])
    doc_prices = defaultdict(list)
    signal_cells = defaultdict(lambda: defaultdict(list))
    priced = paired = provisional = 0
    for row in rows:
        cp, tp, diagnosis = price_fields(row)
        counts[diagnosis] += 1
        if cp is None:
            continue
        priced += 1
        paired += tp is not None
        accepted_source = (row["source_data_status"] == "ORIGINAL_SOURCE_EXPORT"
                           and not LOW_TRUST.intersection(row["quality_rule_codes"]))
        provisional += not accepted_source
        area = plain(row["area"])
        if not row["dr_number"]:
            continue
        when = row["date_delivered"]
        doc = (row["source_workbook"], area, row["dr_number"])
        doc_prices[doc].append((when, cp, tp))
        if accepted_source and area and area != "UNKNOWN_AREA" and when:
            cell = when.year, area, quantity_band(decimal(row["recorded_quantity"]))
            signal_cells[cell][doc].append((when, cp, tp))
    price_mode = Counter(prices[1] for entries in doc_prices.values()
                         if (prices := collapse_document(entries)) is not None)
    reusable_modes = [(cp, n) for cp, n in price_mode.most_common(3) if n >= 3]
    title_count = cues["title_pack_count"] if not cues["packaging_ambiguous"] else None
    # Each context is separate. For a label with several supported multiples,
    # retain the disagreement rather than picking the closest or most frequent.
    signals = []
    for cell, entries in signal_cells.items():
        docs = [document for group in entries.values() if (document := collapse_document(group))]
        counts["comparable_contexts_with_full_split_minimum"] += len(docs) >= 10
        signals.extend(dict(signal, year=cell[0], band=cell[2]) for signal in repeat_signals(docs, title_count))
    factors = {signal["factor"] for signal in signals}
    factor = next(iter(factors)) if len(factors) == 1 else None
    best = (max(signals, key=lambda s: (s["acquired"], min(s["held_out_low"], s["held_out_high"])))
            if factor else None)
    title_match = factor is not None and title_count == factor
    signal_text = ""
    if title_match:
        signal_text = "matches title count"
    elif factor and title_count:
        signal_text = "numeric ratio differs from stated title count"
    elif factor:
        signal_text = "numeric ratio only"
    elif factors:
        signal_text = "different multiples across comparisons"
    if best and best["acquired"]:
        signal_text += "; paired acquisition price also aligns"
    if not signal_text and len(reusable_modes) > 1:
        signal_text = "multiple repeated prices; no validated integer ratio"
    elif not signal_text and reusable_modes:
        signal_text = "at least one repeated price; billed unit unresolved from price"
    scope, billed, n, evidence = historical_scope(label, rows, bupiright)
    candidates = dict(candidate_outer_unit="", candidate_contained_unit="", candidate_pack_count="",
                      candidate_unit_basis="")
    if not rows:
        unit_status = "withheld source rows only"
    elif scope == "user_confirmed_hospital_scope":
        unit_status = "user confirmed in recorded HOSPITAL scope"
        candidates.update(candidate_outer_unit="Box", candidate_contained_unit="Ampoule",
                          candidate_pack_count=1, candidate_unit_basis="scoped user confirmation")
    elif scope == "prior_example_and_price_supported_scope":
        unit_status = "prior box example and price evidence in scoped QUEZON series"
        candidates.update(candidate_outer_unit="Box", candidate_contained_unit="Tablet",
                          candidate_unit_basis="prior user example and scoped price evidence")
    elif cues["service_cue"]:
        unit_status = "service wording; review service unit"
    elif cues["packaging_ambiguous"]:
        unit_status = "conflicting or ambiguous title wording"
    elif cues["title_unit"] and title_count:
        unit_status = "package stated in title; historical billing unresolved"
        candidates.update(candidate_outer_unit=cues["title_unit"], candidate_pack_count=title_count,
                          candidate_contained_unit=cues["title_contained_unit"] or cues["title_container_format"],
                          candidate_unit_basis="title wording" + (" and repeated price ratio" if title_match else ""))
    elif cues["title_unit"]:
        unit_status = "unit word in title; historical billing unresolved"
        candidates.update(candidate_outer_unit=cues["title_unit"], candidate_unit_basis="title wording")
    elif title_count:
        unit_status = "pack count wording only; outer unit unresolved"
        candidates.update(candidate_pack_count=title_count, candidate_contained_unit=cues["title_container_format"],
                          candidate_unit_basis="title pack count only")
    elif cues["title_container_format"] or cues["title_container_size"]:
        unit_status = "form or container only; historical billing unresolved"
    elif priced:
        unit_status = "recorded price available; historical billing unresolved"
    else:
        unit_status = "no eligible price or unit wording"
    if best:
        support_docs = f"{best['held_out_low']} low / {best['held_out_high']} high"
        comparison_prices = f"{money(best['low'])} / {money(best['high'])}"
    else:
        support_docs = comparison_prices = ""
    return dict(normalized_product=label, unit_status=unit_status, **candidates, **cues,
                itemized_records=len(rows), withheld_labeled_records=record["withheld_labeled_records"],
                cp_priced_records=priced,
                tp_paired_records=paired, low_trust_or_unreviewed_priced_records=provisional,
                safe_repeated_cp_modes_php=" | ".join(f"{money(cp)} ({n} docs)" for cp, n in reusable_modes),
                price_signal=signal_text, price_multiple=factor or "",
                comparison_cp_php=comparison_prices, comparison_year=best["year"] if best else "",
                comparison_quantity_band=best["band"] if best else "", later_document_counts=support_docs,
                confirmed_scope_records=n, historical_billed_unit_scope=scope,
                historical_billed_unit_example=billed, scope_evidence=evidence)


def check_method():
    def examples(steps):
        return [(date(2024, 1, day), Decimal(cp), Decimal(tp)) for day, (cp, tp) in enumerate(steps, 1)]
    stable_prices = ((100, 60), (500, 300)) * 6
    changed_prices = stable_prices[:8] + ((100, 60), (900, 540)) * 2
    acquisition_disagrees = ((100, 60), (500, 120)) * 6
    assert repeat_signals(examples(stable_prices), 5)[0]["acquired"]
    assert not repeat_signals(examples(changed_prices), 5)
    assert repeat_signals(examples(stable_prices), 1)[0]["factor"] == 5
    assert not repeat_signals(examples(acquisition_disagrees), 5)[0]["acquired"]
    assert not repeat_signals(examples(((100, 60), (100, 60)) * 6), 1)
    assert unit_cues("EXAMPLE CANNULA 22G X 25MM", "medical_supply")["title_pack_count"] == ""
    assert unit_cues("EXAMPLE 500MG/5ML VIAL", "medicine")["title_unit"] == ""
    assert unit_cues("EXAMPLE CAPSULE 500MG STRIP OF 10", "medicine")["title_pack_count"] == 10
    assert unit_cues("EXAMPLE 50 PAIRS/BOX SIZE 7", "medical_supply")["title_pack_count"] == 50
    assert unit_cues("EXAMPLE TEST STRIP", "medical_supply")["title_unit"] == ""
    assert unit_cues("INFUSION SET MACROSET 20DROPS 25'S", "medical_supply")["title_unit"] == ""
    assert unit_cues("INFUSION SET MACROSET 20DROPS 25'S", "medical_supply")["title_pack_count"] == 25
    assert unit_cues("SOLUTION ADMINISTRATION SET 20 DROPS INDOPLAS", "medical_supply")["title_pack_count"] == ""
    assert unit_cues("FOLDER W/ TAB LEGAL 100'S/PACK", "non_medical")["title_container_format"] == ""
    assert unit_cues("CLIP BACKFOLD 50MM 12PCS/BOX", "non_medical")["title_pack_count"] == 12


def main():
    from sales_scope import load_source

    check_method()
    rows, coverage = load_source()
    items = defaultdict(list)
    for row in rows:
        items[row["normalized_product"]].append(row)
    bupiright = json.loads((ROOT / BUPIRIGHT).read_text(encoding="utf-8-sig"))
    assert bupiright["status"] == "USER_CONFIRMED_PRODUCT_AND_BILLED_UNIT"
    trivasc_review = json.loads((ROOT / TRIVASC_SCOPE).read_bytes())
    trivasc_reference = [
        source
        for source in trivasc_review["queries"]["trivasc_detail"]["rows"]
        if source["normalized_product"] == "TRIVASC 35MG MR" and source["raw_area"] == "QUEZON"
        and source["source_data_status"] == "ORIGINAL_SOURCE_EXPORT"
        and "2021-01-01" <= source["date"] <= "2023-06-30"
    ]
    trivasc_scope = check_trivasc_scope(rows, trivasc_reference)
    counts = Counter()
    registry = coverage["labels"]
    reviewed = [evaluate(label, items.get(label, []), entry, bupiright, counts)
                for label, entry in sorted(registry.items())]
    assert {row["normalized_product"] for row in reviewed} == set(registry)
    assert sum(row["itemized_records"] for row in reviewed) == len(rows)
    scoped = {row["normalized_product"]: row["confirmed_scope_records"]
              for row in reviewed if row["historical_billed_unit_scope"]}
    prior_trivasc = json.loads((ROOT / TRIVASC).read_text(encoding="utf-8-sig"))["reconciliation"]["rows"]
    assert scoped.get("TRIVASC 35MG MR") == prior_trivasc, scoped
    assert len(trivasc_reference) == prior_trivasc
    assert {k for k in scoped if k != "TRIVASC 35MG MR"} == set(bupiright["exact_labels"])
    assert sum(row["cp_priced_records"] for row in reviewed) == counts["checked positive recorded CP"]
    assert all(row["candidate_unit_basis"] != "" for row in reviewed if row["candidate_pack_count"] != "")

    with (OUT / "unit_evidence_labels.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(reviewed[0]))
        writer.writeheader()
        writer.writerows(reviewed)
    summary = {
        "status": "offline_documentary_and_price_diagnostics",
        "source_labels": len(reviewed), "itemized_records": len(rows),
        "itemized_labels": len(items), "withheld_only_labels": len(registry) - len(items),
        "by_unit_status": dict(Counter(record["unit_status"] for record in reviewed)),
        "price_record_dispositions": dict(counts),
        "labels_positive_formula_checked_cp": sum(record["cp_priced_records"] > 0 for record in reviewed),
        "labels_repeated_cp": sum(bool(record["safe_repeated_cp_modes_php"]) for record in reviewed),
        "records_paired_cp_and_tp": sum(record["tp_paired_records"] for record in reviewed),
        "records_low_trust_or_unreviewed_priced": sum(record["low_trust_or_unreviewed_priced_records"] for record in reviewed),
        "labels_later_documents_reproduce_ratio": sum(bool(record["price_multiple"]) for record in reviewed),
        "labels_price_ratio_matches_stated_title_pack_count": sum(
            record["price_signal"].startswith("matches title count") for record in reviewed),
        "labels_acquisition_price_also_aligns": sum(
            "acquisition price also aligns" in record["price_signal"] for record in reviewed),
        "historical_examples_or_confirmations_scoped": scoped,
        "trivasc_retained_scope_reconciliation": trivasc_scope,
        "new_verified_billed_units": 0,
        "method_checks": "Distinct document chronological check, synthetic losing second tier, CP/TP disagreement, "
                        "single-price box-of-one ambiguity, dimensions, container wording, and title count passed.",
        "method": "Exact product label, year, recorded area and broad amount-ordered quantity band. Positive source-reported "
                  "CP (Qty × CP agrees with gross within 0.02 PHP); independent TP only when the same Qty agrees with "
                  "acquisition total. A band needs three earlier and two later distinct documents. Retain only a unique "
                  "candidate multiple within 7.5%; held-out CP bands within 6%. TP alignment within 10%. 2017 low trust "
                  "and the unreviewed 2026 export contribute to descriptive repeated prices only. A price ratio does not "
                  "prove a pack factor or a historical billed unit.",
        "hashes": {str(path.relative_to(ROOT)): output_path_hash(path)
                   for path in (Path(__file__).resolve(), PARSER, ROOT / BUPIRIGHT, ROOT / TRIVASC,
                                ROOT / TRIVASC_SCOPE, OUT / "sales_scope.py", OUT / "unit_evidence_labels.csv")},
    }
    (OUT / "unit_validation.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False))


if __name__ == "__main__":
    main()
