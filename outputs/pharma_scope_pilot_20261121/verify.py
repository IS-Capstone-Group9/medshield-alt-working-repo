"""Independently reconstruct the offline historical pilot from its retained CSV inputs."""

import csv
import json
import random
from collections import Counter, defaultdict
from decimal import Decimal
from hashlib import sha256
from itertools import product
from pathlib import Path


HERE = Path(__file__).resolve().parent
SALES = HERE.parent / "forecast_second_chance_20261118" / "cells.csv"
CATALOG = HERE.parent / "catalog_standardization_20261119" / "catalog_standardized_v2.csv"
METHODS = ("last_value", "seasonal_naive_12", "mean_3", "mean_6", "ses_0_30")
CATEGORIES = ("medicine", "medical_supply")
TEST_MONTHS = tuple(range(48, 81))
DEV_MONTHS = tuple(range(24, 48))
SENSITIVITY_START = 72
MONEY_TOLERANCE = Decimal("0.000001")
RATIO_TOLERANCE = Decimal("0.000001")


def records(path):
    with path.open(newline="", encoding="utf-8-sig") as source:
        return list(csv.DictReader(source))


def month_index(text):
    year, month = text.split("-")
    assert len(year) == 4 and len(month) == 2 and 1 <= int(month) <= 12
    return (int(year) - 2020) * 12 + int(month) - 1


def checked_amount(actual, expected, context, tolerance=MONEY_TOLERANCE):
    if expected is None:
        assert actual is None or actual == "", (context, actual, expected)
        return
    assert actual is not None and actual != "", (context, actual, expected)
    amount = Decimal(str(actual))
    assert amount.is_finite() and abs(amount - expected) <= tolerance, (context, amount, expected)


def read_source():
    catalog = {}
    for row in records(CATALOG):
        label = row["product_label"].strip().upper()
        assert label and label not in catalog
        catalog[label] = row["reporting_category"]
    by_category, routine_labels = defaultdict(dict), defaultdict(dict)
    cells = set()
    net_total, line_count = Decimal(0), 0
    manifest = json.loads((SALES.parent / "input_manifest.json").read_text(encoding="utf-8"))
    for row in records(SALES):
        month = month_index(row["period"])
        label = row["normalized_product"].strip().upper()
        large = row["large"]
        key = month, label, large
        amount = Decimal(row["net_php"])
        assert label in catalog and large in {"0", "1"} and key not in cells and amount.is_finite()
        cells.add(key)
        net_total += amount
        line_count += int(row["lines"])
        if not 0 <= month <= TEST_MONTHS[-1]:
            continue
        category = catalog[label]
        series = by_category[category, "all_itemized"]
        series[month] = series.get(month, 0) + amount
        if large == "0":
            series = by_category[category, "routine"]
            series[month] = series.get(month, 0) + amount
            routine_labels[category, label][month] = amount
    assert manifest["fact_version"] == 0 and manifest["rows"] == len(cells) and line_count == 39286
    assert digest(SALES) == manifest["cells_sha256"] and net_total == Decimal(str(manifest["total_net_php"]))
    return by_category, routine_labels


def build_shortlist(routine_labels):
    for category in CATEGORIES:
        eligible = []
        for (label_category, label), history in routine_labels.items():
            if label_category != category:
                continue
            development = [history.get(month, Decimal(0)) for month in DEV_MONTHS]
            if sum(amount > 0 for amount in development) >= 18:
                eligible.append((label, sum(development)))
        eligible.sort(key=lambda pair: (-pair[1], pair[0]))
        for label, _ in eligible[:10]:
            yield category, label


def rolling_cases(history, months=TEST_MONTHS):
    """Track level and complete run directly as the calendar advances."""
    consecutive = []
    level = None
    for month in range(months[-1] + 1):
        observed = history.get(month)
        if month in months:
            predictions = (
                history.get(month - 1),
                history.get(month - 12),
                sum(consecutive[-3:]) / 3 if len(consecutive) >= 3 else None,
                sum(consecutive[-6:]) / 6 if len(consecutive) >= 6 else None,
                level if len(consecutive) >= 6 else None,
            )
            if observed is None:
                status = "no_actual"
            elif None in predictions:
                status = "incomplete_history"
            else:
                status = "matched"
            yield month, status, observed, predictions
        if observed is None:
            consecutive.clear()
            level = None
        else:
            consecutive.append(observed)
            level = observed if level is None else (3 * observed + 7 * level) / 10


def expected_cases(by_category, routine_labels):
    series = {
        ("category", category, order_scope, ""): by_category[category, order_scope]
        for category, order_scope in product(CATEGORIES, ("routine", "all_itemized"))
    }
    series.update({("shortlist", category, "routine", label): routine_labels[category, label]
                   for category, label in build_shortlist(routine_labels)})
    return {
        (*key, month): (status, actual, predictions)
        for key, history in series.items()
        for month, status, actual, predictions in rolling_cases(history)
    }


def verify_case_csv(expected):
    seen = set()
    for row in records(HERE / "monthly_cases.csv"):
        key = (row["scope"], row["category"], row["order_scope"], row["product"], month_index(row["month"]))
        assert key in expected and key not in seen, key
        seen.add(key)
        status, actual, predicted = expected[key]
        assert row["status"] == status, (key, row["status"], status)
        checked_amount(row["actual"], actual, (*key, "actual"))
        for method, amount in zip(METHODS, predicted, strict=True):
            checked_amount(row[method], amount, (*key, method))
    assert seen == expected.keys(), len(expected.keys() - seen)


def paired_interval(differences):
    assert len(differences) == len(TEST_MONTHS)
    blocks = [sum(differences[start:start + 3]) for start in range(31)]
    rng = random.Random(20261117)
    samples = sorted(sum(blocks[rng.randrange(31)] for _ in range(11)) / 33 for _ in range(2000))
    return tuple(samples[low] + weight * (samples[low + 1] - samples[low])
                 for low, weight in ((24, Decimal("0.9875")), (1974, Decimal("0.0125"))))


def summarize(cases, audit_guards=False):
    matched = [(actual, forecasts) for status, actual, forecasts in cases if status == "matched"]
    denominator = sum(abs(actual) for actual, _ in matched)
    reference_errors = [abs(forecasts[3] - actual) for actual, forecasts in matched]
    metrics, guards = {}, {}
    for index, method in enumerate(METHODS):
        errors = [forecast[index] - actual for actual, forecast in matched]
        absolute_errors = list(map(abs, errors))
        absolute_total = sum(absolute_errors)
        bias = sum(errors) * 100 / denominator if denominator else None
        metrics[method] = {
            "cases": len(matched),
            "expected": len(cases),
            "wape": absolute_total * 100 / denominator if denominator else None,
            "mae": absolute_total / len(matched) if matched else None,
            "bias": bias,
        }
        if audit_guards and index != 3 and len(matched) == len(TEST_MONTHS):
            differences = [a - b for a, b in zip(absolute_errors, reference_errors, strict=True)]
            interval = paired_interval(differences)
            halves = (sum(differences[:16]), sum(differences[16:]))
            guards[method] = {
                "interval": interval,
                "halves": halves,
                "pass": interval[1] < 0 and bias is not None and abs(bias) <= 5 and max(halves) < 0,
            }
    return metrics, guards


def verify_summary(actual, relevant_cases, key, audit_guards=False):
    cases = [row for _, row in relevant_cases]
    states = Counter(row[0] for row in cases)
    for state in ("matched", "no_actual", "incomplete_history"):
        assert actual["status_counts"][state] == states[state], (key, state)

    metrics, guards = summarize(cases, audit_guards=audit_guards)
    sensitivity, _ = summarize([row for case_key, row in relevant_cases if case_key[-1] >= SENSITIVITY_START])
    for metrics_key, scores in (("metrics", metrics), ("sensitivity_2026", sensitivity)):
        assert set(actual[metrics_key]) == set(METHODS), (key, metrics_key)
        for method, score in scores.items():
            observed = actual[metrics_key][method]
            for field in ("cases", "expected"):
                assert observed[field] == score[field], (key, metrics_key, method, field)
            for field in ("wape", "bias", "mae"):
                checked_amount(observed[field], score[field], (key, metrics_key, method, field), RATIO_TOLERANCE)

    assert actual["guards"].keys() == guards.keys(), key
    for method, guard in guards.items():
        observed = actual["guards"][method]
        assert observed["pass"] is guard["pass"], (key, method, "pass")
        for field in ("interval", "halves"):
            for actual_amount, expected_amount in zip(observed[field], guard[field], strict=True):
                checked_amount(actual_amount, expected_amount, (key, method, field))


def verify_shortlist(routine_labels):
    rows = records(HERE / "shortlist.csv")
    expected = list(build_shortlist(routine_labels))
    assert [(row["category"], row["normalized_product"]) for row in rows] == expected
    ranks = Counter()
    for row, (category, label) in zip(rows, expected, strict=True):
        ranks[category] += 1
        development = {month: amount for month, amount in routine_labels[category, label].items()
                       if month in DEV_MONTHS}
        assert int(row["rank"]) == ranks[category]
        assert int(row["routine_positive_months_dev"]) == sum(amount > 0 for amount in development.values())
        assert int(row["routine_observed_months_dev"]) == len(development)
        checked_amount(row["routine_signed_net_php_dev"], sum(development.values()), (category, label))
    return rows


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def verify_results(expected, shortlist):
    results = json.loads((HERE / "results.json").read_text(encoding="utf-8"))
    assert results["source"] == json.loads((SALES.parent / "input_manifest.json").read_text(encoding="utf-8"))
    assert results["protocol_sha256"] == digest(HERE / "PROTOCOL.md")
    assert results["catalog_sha256"] == digest(CATALOG)
    assert results["shortlist_sha256"] == digest(HERE / "shortlist.csv")
    assert tuple(map(month_index, results["assessment"])) == TEST_MONTHS
    assert results["status"] == "retrospective"
    assert results["forecast_approved"] is False and results["stock_policy_approved"] is False

    scopes = sorted(expected.items())
    assert set(results["category_scopes"]) == {f"{category}:{order_scope}" for scope, category, order_scope, _ in
                                              (key[:-1] for key in expected) if scope == "category"}
    for scope, summary in results["category_scopes"].items():
        category, order = scope.split(":")
        target = ("category", category, order, "")
        verify_summary(summary, [(key, data) for key, data in scopes if key[:-1] == target], target, audit_guards=True)

    assert set(results["shortlist_scopes"]) == set(CATEGORIES)
    for category, summary in results["shortlist_scopes"].items():
        target = ("shortlist", category, "routine")
        verify_summary(summary, [(key, data) for key, data in scopes if key[:3] == target], target)

    for summary, row in zip(results["shortlist_labels"], shortlist, strict=True):
        assert summary["shortlist"] == row
        target = ("shortlist", row["category"], "routine", row["normalized_product"])
        verify_summary(summary, [(key, data) for key, data in scopes if key[:-1] == target], target)


def verify_mapped_results(routine_labels, shortlist):
    path = HERE / "mapped_medicine_results.json"
    results = json.loads(path.read_text(encoding="utf-8"))
    assert results["source"] == json.loads((SALES.parent / "input_manifest.json").read_text(encoding="utf-8"))
    assert results["catalog_sha256"] == digest(CATALOG)
    assert results["shortlist_sha256"] == digest(HERE / "shortlist.csv")
    assert results["status"] == "post_hoc_retrospective_sensitivity" and results["forecast_approved"] is False

    presentations = {
        (row["reporting_category"], row["product_label"].strip().upper()): row["standard_product_label"].strip().upper()
        for row in records(CATALOG)
    }
    anchored, unmapped = defaultdict(list), Counter()
    for row in shortlist:
        category, label = row["category"], row["normalized_product"]
        group = presentations[category, label]
        if not group:
            unmapped[category] += 1
        else:
            anchored[category, group].append(label)
    assert results["unmapped_anchors"] == dict(unmapped) == {"medical_supply": 1}

    members = defaultdict(list)
    for (category, label), group in presentations.items():
        if (category, group) in anchored:
            members[category, group].append(label)
    assert len(anchored) == len(members) == len(results["mapped_groups"]) == 9
    assert set(results["mapped_scopes"]) == {"medicine"}

    pooled = []
    seen = set()
    for summary in results["mapped_groups"]:
        category, group = summary["category"], summary["presentation"]
        key = category, group
        assert category == "medicine" and key not in seen
        seen.add(key)
        assert summary["anchors"] == anchored[key]
        assert summary["catalog_members"] == len(members[key])
        by_month = defaultdict(Decimal)
        for label in members[key]:
            for month, amount in routine_labels.get((category, label), {}).items():
                by_month[month] += amount
        cases = [((*key, month), (status, actual, forecasts))
                 for month, status, actual, forecasts in rolling_cases(by_month)]
        verify_summary(summary, cases, key)
        pooled.extend(cases)
    assert seen == anchored.keys()
    verify_summary(results["mapped_scopes"]["medicine"], pooled, ("medicine",))
    print(f"Verified {len(pooled)} mapped medicine group-months across {len(seen)} presentations, metrics, and 2026 slices.")
    return path


def unit_probes():
    history = {month: Decimal(month) for month in range(25)}
    del history[17]
    history[20] = Decimal(0)
    cases = {month: (status, actual, forecast) for month, status, actual, forecast in rolling_cases(history, tuple(range(12, 25)))}
    assert cases[17][:2] == ("no_actual", None)
    assert cases[20][:2] == ("incomplete_history", Decimal(0))
    assert cases[23][0] == "incomplete_history"
    assert cases[24][2][:4] == (Decimal(23), Decimal(12), Decimal(22), Decimal(103) / 6)
    assert paired_interval([Decimal(-1)] * 33) == (Decimal(-1), Decimal(-1))


def main():
    unit_probes()
    by_category, routine_labels = read_source()
    expected = expected_cases(by_category, routine_labels)
    verify_case_csv(expected)
    shortlist = verify_shortlist(routine_labels)
    verify_results(expected, shortlist)
    print(f"Verified {len(expected)} monthly records, {len(shortlist)} shortlist ranks, all metrics, 2026 slices, and guards.")
    mapped = verify_mapped_results(routine_labels, shortlist)
    for path in (SALES, CATALOG, HERE / "monthly_cases.csv", HERE / "results.json", mapped):
        print(f"{path.name} SHA-256 {digest(path)}")


if __name__ == "__main__":
    main()
