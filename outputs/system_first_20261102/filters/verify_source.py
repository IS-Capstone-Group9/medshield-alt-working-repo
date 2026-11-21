"""Independent retained aggregate verification; no runtime or warehouse writes."""
import hashlib
import json
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
area_path = ROOT / "outputs/so1_regional_connection_20261027/source.json"
regional_path = ROOT / "outputs/so1_regional_stl_20261028/source.json"
area = json.loads(area_path.read_text(encoding="utf-8"))
regional = json.loads(regional_path.read_text(encoding="utf-8"))
retained = json.loads(Path(__file__).with_name("source-reconciliation.json").read_text())
assert len(area["rows"]) == 1032
for name, expected in retained["controls"].items():
    total = sum((Decimal(str(row[name])) for row in area["rows"] if row[name] is not None), Decimal(0))
    assert total == Decimal(expected) == Decimal(str(regional["company"][name]))
calendar = {f"{year}-{month:02}" for year in range(2017, 2027) for month in range(1, 13)
            if f"{year}-{month:02}" <= "2026-09"}
observed = {row["period"] for row in area["rows"]}
assert len(calendar) == 117 and len(observed) == 107
assert sorted(calendar - observed) == retained["missing_months"]
assert sum(month.startswith("2026") for month in observed) == 9
assert sum(Decimal(row["net_sales_php"]) for row in regional["area_summaries"]) == Decimal(retained["controls"]["net_sales_php"])
for path in [area_path, regional_path]:
    key = str(path.relative_to(ROOT)).replace("/", "\\")
    assert hashlib.sha256(path.read_bytes()).hexdigest() == retained["inputs_sha256"][key]
print("PASS: independent Decimal financial/area controls, source hashes, 117/107 calendar and partial 2026")
