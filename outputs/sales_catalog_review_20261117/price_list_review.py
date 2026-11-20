"""Compare formula-checked sales prices with the 2026 MedShield catalog.

Rules fixed before data inspection: exact catalog brand plus dose signature
and compatible container volume, unique presentation, reconciled catalog
CP = count × CP/UNIT, and 2026 source lines only. A line is considered near
a printed price within 10%. A repeated signal needs at least three matched
lines, at least two delivery months, and at least 80% directional agreement
among all qualifying price observations. These are screening rules.
"""

import csv
from collections import Counter, defaultdict
from decimal import Decimal, InvalidOperation
from hashlib import sha256
import json
from pathlib import Path
import re
from statistics import median

from sales_scope import load_source


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
EXTRACT = ROOT / "outputs/catalog_preparation/product_evidence/price_list_tables.json"
CATALOG_YEAR = 2026
CENT = Decimal("0.01")
NEAR = Decimal("0.10")
DOSE = re.compile(
    r"(?<![\d.])(\d[\d,]*(?:\.\d+)?)\s*(MCG|MG|G|I\.?U\.?|MEQ|%)"
    r"(?![A-Z])(?:\s*/\s*(?:(\d[\d,]*(?:\.\d+)?)\s*)?(ML|L)\b)?"
)
VOLUME = re.compile(r"(?<![\d.])(\d[\d,]*(?:\.\d+)?)\s*(ML|L)\b")
FORM = re.compile(r"\b(?:CAPS?|CAPSULES?|TABS?|TABLETS?|GFS|DROPS|SYRUP)\b")
ROUTE = re.compile(r"\b(I\.?V\.?|I\.?M\.?|S\.?C\.?|I\.?D\.?)\b")
CONTAINER = re.compile(r"\b(AMPOULES?|AMPULES?|AMPULS?|AMPS?|VIALS?|BOTTLES?|SYRINGES?)\b")


def number(x):
    if x is None:
        return None
    try:
        result = Decimal(re.sub(r"[\s,₱]", "", str(x)))
        return result if result.is_finite() else None
    except InvalidOperation:
        return None


def normalized(text):
    return re.sub(r"\s+", " ", re.sub(r"[-–—_]", " ", text.upper())).strip()


def presentation(text):
    text = text.upper()
    doses, denominator_spans, total_volumes = Counter(), set(), set()
    for match in DOSE.finditer(text):
        magnitude, unit, denominator, denominator_unit = match.groups()
        magnitude = number(magnitude)
        unit = unit.replace(".", "")
        if magnitude is None:
            continue
        if unit == "G":
            unit, magnitude = "MG", magnitude * 1000
        parenthetical_total = (
            text[:match.start()].rstrip().endswith("(")
            and text[match.end():].lstrip().startswith(")")
        )
        if denominator_unit:
            factor = number(denominator) if denominator else Decimal(1)
            if not factor:
                continue
            magnitude /= factor * (1000 if denominator_unit == "L" else 1)
            unit += "/ML"
            if denominator:
                denominator_spans.add(match.start(3))
                if parenthetical_total:
                    total_volumes.add(factor * (1000 if denominator_unit == "L" else 1))
        dose = (magnitude, unit)
        if not (denominator_unit and parenthetical_total and doses[dose]):
            doses[dose] += 1
    volumes = {
        number(m.group(1)) * (1000 if m.group(2) == "L" else 1)
        for m in VOLUME.finditer(text)
        if m.start(1) not in denominator_spans and number(m.group(1)) is not None
    }
    return doses, volumes | total_volumes


def diluent(text):
    if re.search(r"\b(?:W/O|WITHOUT)\s+DILUENT\b", text):
        return "without"
    if re.search(r"\b(?:W/|WITH)\s+DILUENT\b", text):
        return "with"
    return None


def route_codes(text):
    return {m.replace(".", "") for m in ROUTE.findall(text)}


def container_codes(text):
    return {"AMP" if m.startswith("AMP") else m.rstrip("S") for m in CONTAINER.findall(text)}


def match_presentation(label, brand, row):
    suffix = label[len(brand):].strip()
    indication = row["description"].upper()
    catalog_form = (row["container"] or "").upper()
    if FORM.search(suffix):
        return False
    local_doses, local_volumes = presentation(suffix)
    list_doses, list_volumes = presentation(indication)
    if not local_doses or not list_doses or local_doses != list_doses:
        return False
    if list_volumes and local_volumes != list_volumes:
        return False
    catalog_diluent, label_diluent = diluent(indication), diluent(suffix)
    if catalog_diluent and label_diluent and catalog_diluent != label_diluent:
        return False
    catalog_route, label_route = route_codes(catalog_form), route_codes(suffix)
    if catalog_route and label_route and not label_route <= catalog_route:
        return False
    catalog_container, label_container = container_codes(catalog_form), container_codes(suffix)
    if catalog_container and label_container and not label_container <= catalog_container:
        return False
    return True


def get_catalog_rows(data):
    by_brand = defaultdict(list)
    excluded, accepted = Counter(), 0
    for page, tables in enumerate(data, 1):
        for table, rows in enumerate(tables, 1):
            for line, row in enumerate(rows, 1):
                if len(row) != 7 or not row[1] or row[1] == "BRAND NAME":
                    continue
                indication, brands, form, pack, count, box_cp, each_cp = row
                count, box_cp, each_cp = map(number, (count, box_cp, each_cp))
                if not indication or not presentation(indication)[0]:
                    excluded["no explicit catalog dose"] += 1
                    continue
                if not (count and box_cp and each_cp and 1 <= count <= 1000 and
                        count == int(count) and min(box_cp, each_cp) > 0):
                    excluded["no usable printed price and count"] += 1
                    continue
                if abs(box_cp - count * each_cp) > CENT:
                    excluded["printed pack and single price fail reconciliation"] += 1
                    continue
                row_id = f"PL2026-P{page}-T{table}-R{line}"
                record = dict(ref=row_id, page=page, description=" ".join(indication.split()),
                              catalog_pack=pack, container=form, count=int(count),
                              pack_cp=box_cp, each_cp=each_cp)
                accepted += 1
                for brand in brands.split("/"):
                    if alias := normalized(brand):
                        by_brand[alias].append(record)
    return dict(by_brand), accepted, excluded


def valid_price(row):
    quantity = row["recorded_quantity"]
    gross = row["gross_sales"]
    cp = row["unit_selling_price"]
    if not row["is_net_sales_technically_eligible"] or row.get("is_signed_net_adjustment"):
        return None
    if any(x is None or x <= 0 for x in (cp, quantity, gross)):
        return None
    return cp if abs(cp * quantity - gross) <= Decimal("0.02") else None


def near(price, reference):
    return abs(price - reference) <= NEAR * reference


def describe_alignment(rows, reference):
    observations = []
    for row in rows:
        if row["date_delivered"].year != CATALOG_YEAR:
            continue
        if (price := valid_price(row)) is not None:
            each = near(price, reference["each_cp"])
            pack = near(price, reference["pack_cp"])
            result = "both" if pack and each else "pack" if pack else "single" if each else "neither"
            observations.append((row["date_delivered"].strftime("%Y-%m"), price, result))
    votes = Counter(result for _, _, result in observations)
    n = len(observations)
    months = len({month for month, _, _ in observations})
    if reference["count"] == 1:
        status = "One container per catalog pack"
    elif not n:
        status = "No qualifying 2026 price"
    elif n < 3 or months < 2:
        status = "Too few comparable 2026 observations"
    else:
        status = "No consistent match to printed prices"
        for side, wording in (("single", "Repeated near catalog single price"),
                              ("pack", "Repeated near catalog pack price")):
            supporting_months = {month for month, _, result in observations if result == side}
            if votes[side] >= 3 and 5 * votes[side] >= 4 * n and len(supporting_months) >= 2:
                status = wording
                break
    median_cp = median(price for _, price, _ in observations) if n >= 3 else None
    return dict(price_list_status=status, compared_lines=n, months=months, median_cp=median_cp,
                near_single=votes["single"], near_pack=votes["pack"], near_both=votes["both"],
                near_neither=votes["neither"])


def main():
    rows, _ = load_source()
    tables = json.loads(EXTRACT.read_text(encoding="utf-8-sig"))
    catalog, accepted, excluded = get_catalog_rows(tables)
    labels = defaultdict(list)
    for row in rows:
        if row["normalized_product"]:
            labels[row["normalized_product"]].append(row)
    brand_keys = sorted(catalog, key=len, reverse=True)
    display, resolution = [], Counter()
    for raw, history in sorted(labels.items()):
        label = normalized(raw)
        brand = next((key for key in brand_keys if label == key or label.startswith(key + " ")), None)
        if not brand:
            continue
        matches = [r for r in catalog[brand] if match_presentation(label, brand, r)]
        if len(matches) != 1:
            resolution["ambiguous presentation" if matches else "brand only or incompatible presentation"] += 1
            continue
        ref = matches[0]
        result = dict(raw_product=raw, matched_brand=brand, **ref,
                      **describe_alignment(history, ref))
        display.append(result)
        resolution[result["price_list_status"]] += 1

    assert display and len({r["raw_product"] for r in display}) == len(display)
    assert all(r["compared_lines"] == sum(r[k] for k in ("near_single", "near_pack", "near_both", "near_neither"))
               for r in display)
    output = HERE / "price_list_evidence.csv"
    with output.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(display[0]))
        writer.writeheader()
        writer.writerows(display)
    result = dict(reference_path=str(EXTRACT.relative_to(ROOT)),
                  reference_sha256=sha256(EXTRACT.read_bytes()).hexdigest(),
                  catalog_year=CATALOG_YEAR, accepted_reference_rows=accepted,
                  excluded_reference_rows=excluded, label_results=resolution,
                  strict_label_matches=len(display),
                  compared_lines=sum(r["compared_lines"] for r in display),
                  multi_container_compared_lines=sum(r["compared_lines"] for r in display if r["count"] > 1),
                  multi_container_compared_labels=sum(r["compared_lines"] > 0 for r in display if r["count"] > 1))
    (HERE / "price_list_coverage.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
