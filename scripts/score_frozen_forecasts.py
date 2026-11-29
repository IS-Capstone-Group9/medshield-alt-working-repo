"""Score the frozen September-cutoff forecasts against actuals loaded after turnover.

Usage (repo root):
    python scripts/score_frozen_forecasts.py --actuals path/to/actuals.json [--out report.json]

The script never edits the frozen packet. It refuses to score if forecasts.json no
longer matches forecasts.sha256. Targets without an actual are reported as PENDING,
never dropped. Results are first prospective observations, not a validation
(see outputs/frozen_forecasts_20261127/README.md).

actuals.json shape (all keys optional; supply what has been loaded):
{
  "routine_receipts_month": 101,
  "routine_receipts_quarter": 315,
  "routine_php_quarter": 21000000.0,
  "total_php_quarter": 48000000.0,
  "segment_receipts_quarter": {"private_accounts": 130, ...},
  "government_large_order_month": 2500000.0,
  "disease_cases_month": {"PH-PROVINCE-BATANGAS|Dengue": 240, ...},
  "source": "free text: Gold table / refresh run id the actuals came from"
}
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

PACKET = Path(__file__).resolve().parent.parent / "outputs" / "frozen_forecasts_20261127"


def verify_hash(packet: Path) -> str:
    data = (packet / "forecasts.json").read_bytes()
    actual = hashlib.sha256(data).hexdigest()
    expected = (packet / "forecasts.sha256").read_text(encoding="utf-8").split()[0].lower()
    if actual != expected:
        raise SystemExit(f"HASH MISMATCH: forecasts.json is {actual}, registered {expected}. Prospective test void.")
    return actual


def _row(name, target, actual, point, low, high, range_label="80%"):
    row = {"forecast": name, "target": target, "point": point, "low": low, "high": high,
           "range": range_label, "actual": actual}
    if actual is None:
        row["status"] = "PENDING"
        return row
    row["abs_error"] = abs(actual - point) if point is not None else None
    row["pct_error"] = (actual - point) / actual * 100 if point is not None and actual else None
    row["inside_range"] = low <= actual <= high
    row["status"] = "INSIDE" if row["inside_range"] else ("ABOVE" if actual > high else "BELOW")
    return row


def score(frozen: dict, actuals: dict) -> list[dict]:
    f = frozen["forecasts"]
    rows = []
    for key in ("routine_receipts_month", "routine_receipts_quarter", "routine_php_quarter", "total_php_quarter"):
        v = f[key]
        rows.append(_row(key, v["target"], actuals.get(key), v["point"], v["low_80"], v["high_80"]))
    seg_actuals = actuals.get("segment_receipts_quarter") or {}
    for s in f["segment_receipts_quarter"]:
        rows.append(_row(f"segment_receipts_quarter:{s['segment']}", s["target"], seg_actuals.get(s["segment"]),
                         s["point"], s["low_80"], s["high_80"]))
    g = f["government_large_order_month"]
    rows.append(_row("government_large_order_month", g["target"], actuals.get("government_large_order_month"),
                     None, g["p10_php"], g["p90_php"], "P10-P90"))
    dis_actuals = actuals.get("disease_cases_month") or {}
    for p in f["disease_cases_month"]["provinces"]:
        k = f"{p['province']}|{p['disease']}"
        rows.append(_row(f"disease_cases_month:{k}", f["disease_cases_month"]["target"], dis_actuals.get(k),
                         p["mid"], p["low"], p["high"], "low-high"))
    return rows


def summarize(rows: list[dict]) -> dict:
    scored = [r for r in rows if r["status"] != "PENDING"]
    inside = sum(1 for r in scored if r["inside_range"])
    return {"targets": len(rows), "scored": len(scored), "pending": len(rows) - len(scored),
            "inside_range": inside, "outside_range": len(scored) - inside}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--actuals", required=True, type=Path)
    ap.add_argument("--packet", type=Path, default=PACKET)
    ap.add_argument("--out", type=Path)
    a = ap.parse_args(argv)

    digest = verify_hash(a.packet)
    frozen = json.loads((a.packet / "forecasts.json").read_text(encoding="utf-8"))
    actuals = json.loads(a.actuals.read_text(encoding="utf-8"))
    rows = score(frozen, actuals)
    report = {
        "schema": "medshield_prospective_score_v1",
        "frozen_sha256": digest,
        "frozen_at": frozen["frozen_at"],
        "sales_cutoff": frozen["sales_cutoff"],
        "actuals_source": actuals.get("source"),
        "summary": summarize(rows),
        "rows": rows,
        "interpretation": "First prospective observations only; not a validation. "
                          "Registered retests need 12 new months. Not forecast or procurement approval.",
        "forecast_approved": False,
        "procurement_approved": False,
    }
    text = json.dumps(report, indent=2, ensure_ascii=False)
    if a.out:
        a.out.write_text(text + "\n", encoding="utf-8")
    for r in rows:
        print(f"{r['status']:8} {r['forecast']:60} actual={r['actual']} range=[{r['low']:.4g}, {r['high']:.4g}]")
    print(json.dumps(report["summary"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
