"""Read-only assessment checks; writes only this packet's verification receipt."""
from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from pathlib import Path
import hashlib
import json
import re
from urllib.parse import unquote

PACKET = Path(__file__).resolve().parent
ROOT = PACKET.parents[1]
checks = []


def check(name, actual, expected=True):
    passed = actual == expected
    checks.append({"check": name, "passed": passed, "actual": actual, "expected": expected})
    return passed


def read_json(relative):
    return json.loads((ROOT / relative).read_text(encoding="utf-8-sig"))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


context = json.loads((PACKET / "audit-context.json").read_text(encoding="utf-8"))
drift = []
for record in context["existing_changed_source_files"]:
    file = ROOT / record["path"]
    if not file.is_file() or digest(file) != record["sha256"]:
        drift.append(record["path"])
check("pre-existing changed source/document bytes preserved", drift, [])

required = [
    "IMPLEMENTATION_PLAN_AND_FEASIBILITY.md",
    "audit-data-sales.md",
    "audit-models-priority.md",
    "audit-planning-dashboard.md",
]
for name in required:
    check("deliverable exists: " + name, (PACKET / name).is_file())

missing_links = []
invalid_lines = []
source_paths = set()
link_count = 0
line_count = 0
for name in required:
    path = PACKET / name
    if not path.is_file():
        continue
    body = path.read_text(encoding="utf-8-sig")
    for label, target in re.findall(r"\[([^\]]+)\]\(([^)]+)\)", body):
        target = unquote(target.strip("<>"))
        if re.match(r"(?:https?|mailto|file|codex):", target) or target.startswith("#"):
            continue
        target = target.split("#")[0]
        if not target:
            continue
        file = (path.parent / target).resolve()
        link_count += 1
        # Receipt is generated at the end of this command.
        if file == PACKET / "verification.json":
            continue
        if not file.is_file():
            missing_links.append({"document": name, "target": target})
            continue
        source_paths.add(file)
        line_match = re.search(r":(\d+)(?:[–-](\d+))?$", label)
        if line_match:
            line_count += 1
            max_line = int(line_match.group(2) or line_match.group(1))
            total = len(file.read_text(encoding="utf-8-sig").splitlines())
            if not 1 <= int(line_match.group(1)) <= max_line <= total:
                invalid_lines.append({"document": name, "target": target, "line": max_line})
    # Supporting handoffs use repository-relative path:line citations in prose.
    pattern = r"(?<![\w/])((?:backend|frontend|services|docs|databricks_updated_2)/[\w./-]+\.(?:ts|py|md|cjs|csv|json)):(\d+)"
    for relative, line in re.findall(pattern, body):
        file = ROOT / relative
        line_count += 1
        if not file.is_file():
            missing_links.append({"document": name, "target": relative})
        elif int(line) > len(file.read_text(encoding="utf-8-sig").splitlines()):
            invalid_lines.append({"document": name, "target": relative, "line": int(line)})
        else:
            source_paths.add(file)
check("local assessment links resolve", missing_links, [])
check("cited source line numbers exist", invalid_lines, [])

source = read_json("outputs/original_so1_20261027/input/source.json")
rows = source["queries"]["monthly_control"]["rows"]
monthly = defaultdict(lambda: {"records": 0, "eligible": 0, "net": Decimal(0)})
for row in rows:
    # The extract stores SQL month-start dates; the study calendar uses YYYY-MM.
    group = monthly[str(row["month"])[:7]]
    group["records"] += int(row["records"])
    group["eligible"] += int(row["eligible_records"])
    group["net"] += Decimal(row["revenue"] or "0")
check("retained monthly aggregate rows", len(rows), 1032)
check("retained source records", sum(v["records"] for v in monthly.values()), 40171)
check("retained net-eligible records", sum(v["eligible"] for v in monthly.values()), 39286)
check("retained signed net sales PHP", str(sum((v["net"] for v in monthly.values()), Decimal(0)).quantize(Decimal(".01"))), "638015351.53")
calendar = [f"{year:04d}-{month:02d}" for year in range(2017, 2027)
            for month in range(1, 13) if year < 2026 or month <= 9]
missing = sorted(set(calendar) - set(monthly))
check("study calendar slots", len(calendar), 117)
check("observed company months", len(monthly), 107)
check("explicit missing company months", missing, [
    "2017-05", "2017-06", "2017-07", "2017-08", "2017-10",
    "2018-01", "2018-02", "2019-10", "2019-11", "2019-12",
])

regional = read_json("outputs/so1_regional_stl_20261028/source.json")
identity = source["release"]["original_itemized"]
check("regional and company dataset identity", regional["source"]["dataset_id"], identity["dataset_id"])
check("regional and company fact table identity", regional["source"]["fact_table"], identity["source_table"])
check("regional mapped label count", regional["coverage"]["confirmed_labels"], 9)
check("regional unresolved label count", len(regional["unallocated_labels"]), 13)
check("regional mapped record count", regional["coverage"]["mapped_records"], 19455)
check("regional company retained records", regional["company"]["records"], 40171)
check("paired-margin support", regional["company"]["margin_eligible_records"], 36798)
check("complete-company approval remains false", identity["complete_company_sales"], False)
check("financial publication approval remains false", identity["financial_release_approved"], False)

tournament = read_json("outputs/wp4_new_tournament_20261030/results.json")
check("tournament dataset matches retained company", tournament["source_identity"]["dataset_id"], identity["dataset_id"])
check("tournament attempted predictions", len(tournament["predictions"]), 1980)
check("tournament supported predictions", sum(x["prediction"] is not None for x in tournament["predictions"]), 1170)
check("tournament reported groups", len(tournament["reports"]), 117)
pilot = read_json("outputs/bupiright_research_connection_20261027/artifact.json")
check("pilot retained prediction count", len(pilot["results"]["cases"]), 40)
check("pilot retained metric groups", len(pilot["results"]["metrics"]), 8)
check("pilot operational forecast approval remains false", pilot["operational_forecasting_approved"], False)

source_paths.update(ROOT / p for p in [
    "outputs/original_so1_20261027/input/source.json",
    "outputs/so1_regional_stl_20261028/source.json",
    "outputs/wp4_new_tournament_20261030/results.json",
    "outputs/bupiright_research_connection_20261027/artifact.json",
    "outputs/wp6_abc_classifier_evaluation_20261030/inherited/results.json",
])
source_paths.update(PACKET / name for name in required)
source_paths.update([Path(__file__).resolve(), PACKET / "finalize_project_memory.py"])
hashes = [
    {"path": p.relative_to(ROOT).as_posix(), "sha256": digest(p)}
    for p in sorted(source_paths) if p.is_file() and p.is_relative_to(ROOT)
]
receipt = {
    "checked_at": datetime.now(timezone(timedelta(hours=8))).isoformat(),
    "timezone": "Asia/Manila",
    "status": "PASS" if all(c["passed"] for c in checks) else "NEEDS_FIX",
    "head": context["head"],
    "working_tree": "HEAD plus existing dirty files; relevant source hashes retained",
    "checks": checks,
    "local_link_count": link_count,
    "line_citation_count": line_count,
    "preserved_initial_source_file_count": len(context["existing_changed_source_files"]),
    "source_drift": drift,
    "initial_attempt": "verification-initial.json; pending worker files and a month-start-date/calendar-key mismatch in this verifier, corrected before the final pass",
    "evidence_sha256": hashes,
    "fresh_runtime_checks": {
        "regional_stl_tests": 6,
        "abc_pilot_tournament_tests": 34,
        "planning_backend_tests": 60,
        "isolated_ui_contract_commands": 5,
        "independent_model_assertions": 3644,
        "supplemental_backend_http_attempts": [
            {"passed": 9, "failed": 1, "status": "localhost fetch failure; escalated rerun interrupted"},
            {"passed": 38, "failed": 4, "status": "localhost fetch failures; escalated rerun interrupted"},
        ],
        "evidence": "commands/results in supporting audit handoffs; not rerun by this verifier",
    },
    "limits": [
        "Retained-source/calendar reconciliation; no fresh Databricks extraction.",
        "No live authenticated browser, production CI, deployment, operational measurement or new model fitting.",
        "Line/link/hash consistency does not itself prove analytical correctness or business/academic acceptance.",
        "Project-memory finalization is recorded separately after this receipt and requires its own readback.",
    ],
}
(PACKET / "verification.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
print(json.dumps({
    "status": receipt["status"],
    "checks_passed": sum(c["passed"] for c in checks),
    "checks_total": len(checks),
    "local_links": link_count,
    "line_citations": line_count,
    "preserved_source_files": len(context["existing_changed_source_files"]),
    "source_drift": drift,
    "failures": [c for c in checks if not c["passed"]],
}, indent=2))
raise SystemExit(0 if receipt["status"] == "PASS" else 1)
