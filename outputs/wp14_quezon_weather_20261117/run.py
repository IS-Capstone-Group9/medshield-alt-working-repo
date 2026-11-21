"""Exploratory WP14 weather check fixed before first scoring, 17 November 2026.

Use PAGASA Tayabas 2017–2020 daily rainfall to fix a nearest-rank P95 for
each calendar month. Treat trace as below threshold and missing as unknown.
At each 2021–2024 month close, flag rain above P95 on a day within a PAGASA
cyclone's recorded PAR presence. Any P95 rain and any PAR presence are
descriptive sensitivity comparisons. All rain days must be observed to
classify that month. PAR dates identify national presence, not local impacts.

Outcome: next-calendar-month Quezon recorded itemized net PHP exceeds the
nearest-rank P90 of the 12 consecutive months ending at the origin.
Exclude incomplete histories and missing targets. Compare precision with
the same eligible months' event rate. For the primary comparison only,
permute all four weather year blocks against fixed sales outcomes, keeping
the months aligned. Use the one-sided exact rank of precision among all 24
permutations. A candidate requires lift >= 1.5 and p <= 0.05.
The historical months were previously inspected in other work.
"""

import argparse
import calendar
import csv
from datetime import date, datetime, timedelta
from decimal import Decimal
from hashlib import sha256
from itertools import permutations
import json
from pathlib import Path

import openpyxl


ROOT = Path(__file__).resolve().parents[2]
STATION = Path("data/PAGASA 2017-2024")
CALIBRATION = STATION / "2017-2020/Tayabas Daily Data.csv"
EVALUATION = STATION / "2021-2024/Tayabas Daily Data.csv"
PAR = Path("datasources/raw/pagasa/PAR_0km_2021_2024.xlsx")
GOLD = Path("outputs/model_scorecard_20261107/live-gold.json")
GOLD_ID = "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10"
YEARS = tuple(range(2021, 2025))


def weather(path, first, last):
    readings = {}
    with (ROOT / path).open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            day = date(*(int(row[key]) for key in ("YEAR", "MONTH", "DAY")))
            if day in readings or not first <= day.year <= last:
                raise ValueError(f"Unexpected station date: {day}")
            amount = Decimal(row["RAINFALL"]) if row["RAINFALL"].strip() else None
            if amount == -1:
                amount = Decimal("0.05")
            elif amount == -999:
                amount = None
            if amount is not None and (not amount.is_finite() or amount < 0):
                raise ValueError(f"Unexpected rainfall encoding: {day}")
            readings[day] = amount
    return readings


def days(year, month):
    return [date(year, month, day) for day in range(1, calendar.monthrange(year, month)[1] + 1)]


def percentile(values, percent):
    return sorted(values)[(len(values) * percent + 99) // 100 - 1]


def par_days():
    result = set()
    records = set()
    with (ROOT / PAR).open("rb") as source:
        book = openpyxl.load_workbook(source, read_only=True, data_only=True)
        try:
            rows = iter(book["Summary"].values)
            header = next(rows)
            indexes = [header.index(field) for field in ("TC_NAME", "PAR BEG", "PAR END")]
            for row in rows:
                name, begin, end = (row[i] for i in indexes)
                if not name:
                    continue
                if not isinstance(begin, datetime) or not isinstance(end, datetime):
                    raise ValueError(f"Missing PAR date for {name}")
                if not 0 <= (end.date() - begin.date()).days <= 31:
                    raise ValueError(f"Invalid PAR interval for {name}")
                records.add((name, begin.date(), end.date()))
                result.update(begin.date() + timedelta(days=i) for i in range((end.date() - begin.date()).days + 1))
        finally:
            book.close()
    return result, len(records)


def shift_month(year, month, step):
    year, zero_month = divmod(year * 12 + month - 1 + step, 12)
    return year, zero_month + 1


def quezon_sales():
    source = json.loads((ROOT / GOLD).read_text(encoding="utf-8-sig"))
    if source["source_identity"]["dataset_id"] != GOLD_ID or source["source_identity"]["fact_version"] != 0:
        raise ValueError("Expected the retained original itemized sales candidate, Delta 0")
    expected_fields = ["series", "month", "source_records", "eligible_records", "net_php"]
    if source["fields"] != expected_fields:
        raise ValueError("Unexpected aggregate receipt schema")
    sales = {}
    periods = set()
    for area, label, _, eligible, net in source["rows"]:
        if area != "QUEZON":
            continue
        period = date.fromisoformat(label + "-01")
        key = (period.year, period.month)
        if key in periods:
            raise ValueError(f"Duplicate Quezon month: {label}")
        periods.add(key)
        if int(eligible) > 0 and net is not None:
            value = Decimal(net)
            if not value.is_finite():
                raise ValueError(f"Invalid Quezon total: {label}")
            sales[key] = value
    return sales


def measures(pairs):
    tp = sum(signal and event for signal, event in pairs)
    fp = sum(signal and not event for signal, event in pairs)
    fn = sum(not signal and event for signal, event in pairs)
    tn = len(pairs) - tp - fp - fn
    precision = tp / (tp + fp) if tp + fp else None
    baseline = (tp + fn) / len(pairs) if pairs else None
    return dict(
        tp=tp, fp=fp, fn=fn, tn=tn, precision=precision, base_rate=baseline,
        recall=tp / (tp + fn) if tp + fn else None,
        false_alarm_rate=fp / (fp + tn) if fp + tn else None,
        lift=precision / baseline if precision is not None and baseline else None,
    )


def evaluate():
    calibration = weather(CALIBRATION, 2017, 2020)
    observed = weather(EVALUATION, 2021, 2024)
    cyclone_days, cyclone_records = par_days()
    sales = quezon_sales()
    thresholds = {}
    for month in range(1, 13):
        dates = [day for year in range(2017, 2021) for day in days(year, month)]
        values = [calibration[day] for day in dates if calibration.get(day) is not None]
        if len(values) < len(dates) * 0.9:
            raise ValueError(f"Insufficient calibration observations: month {month}")
        thresholds[month] = percentile(values, 95)

    outcomes = {}
    signals = {}
    excluded = {}
    for year in YEARS:
        for month in range(1, 13):
            key = (year, month)
            dates = days(year, month)
            if any(observed.get(day) is None for day in dates):
                raise ValueError(f"Incomplete rainfall: {year}-{month:02}; whole-year comparison unavailable")
            extremes = [day for day in dates if observed[day] > thresholds[month]]
            signals[key] = {
                "rain_and_par": any(day in cyclone_days for day in extremes),
                "rain_only_rule": bool(extremes),
                "par_only_rule": any(day in cyclone_days for day in dates),
            }
            target = shift_month(year, month, 1)
            trailing = [sales.get(shift_month(year, month, step)) for step in range(-11, 1)]
            if target not in sales:
                excluded[key] = "target unavailable"
            elif any(value is None for value in trailing):
                excluded[key] = "12-calendar-month baseline incomplete"
            else:
                outcomes[key] = sales[target] > percentile(trailing, 90)

    combined = measures([(signals[key]["rain_and_par"], event) for key, event in outcomes.items()])
    permuted = []
    for order in permutations(YEARS):
        match = dict(zip(YEARS, order))
        pairs = [(signals[(match[year], month)]["rain_and_par"], event) for (year, month), event in outcomes.items()]
        permuted.append(measures(pairs)["precision"])
    if combined["precision"] is None or combined["lift"] is None or any(p is None for p in permuted):
        raise ValueError("The primary comparison needs both alerts and outcomes")
    p_value = sum(p >= combined["precision"] for p in permuted) / len(permuted)
    combined.update(p_value=p_value, permutations=len(permuted), supported=p_value <= 0.05 and combined["lift"] >= 1.5)
    return {
        "evidence": "exploratory retrospective; no operational approval",
        "source_identity": {"gold_dataset_id": GOLD_ID, "delta_version": 0, "series": "QUEZON"},
        "input_sha256": {path.as_posix(): sha256((ROOT / path).read_bytes()).hexdigest() for path in (CALIBRATION, EVALUATION, PAR, GOLD)},
        "runner_sha256": sha256(Path(__file__).read_bytes()).hexdigest(),
        "calibration_days_observed": sum(value is not None for value in calibration.values()),
        "evaluation_days_observed": sum(value is not None for value in observed.values()),
        "calendar_month_rain_p95_mm": {month: str(value) for month, value in thresholds.items()},
        "par_records": cyclone_records,
        "primary": combined,
        "comparison_rules": {rule: measures([(signals[key][rule], event) for key, event in outcomes.items()])
                             for rule in ("rain_only_rule", "par_only_rule")},
        "cases": [dict(origin=f"{year}-{month:02}", **signals[(year, month)],
                       sales_event=outcomes.get((year, month)), excluded=excluded.get((year, month)))
                  for year, month in signals],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    result = json.dumps(evaluate(), indent=2, allow_nan=False) + "\n"
    if args.out is None:
        print(result, end="")
    else:
        with args.out.open("x", encoding="utf-8", newline="\n") as stream:
            stream.write(result)


if __name__ == "__main__":
    main()
