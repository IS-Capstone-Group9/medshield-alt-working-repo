"""Verify recovered evidence and arithmetic without rewriting dated receipts."""
import hashlib
import json
from fractions import Fraction
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


manifest = read(HERE / "recovery-manifest.json")
for row in manifest["files"]:
    path = ROOT / row["path"]
    assert path.is_file(), row["path"]
    if row["status"] != "existing_different_preserved":
        assert digest(path) == row["source_sha256"], row["path"]

current = read(ROOT / "outputs/objective_progress_20261030/assessment.json")
prior = read(ROOT / "outputs/objective_progress_20261027/assessment.json")
assert current["rubric"] == prior["rubric"]
assert current["weights"] == prior["weights"]
assert len(current["clauses"]) == 33
assert [(c["id"], c["requirement"], c["maximum"]) for c in current["clauses"]] == [
    (c["id"], c["requirement"], c["maximum"]) for c in prior["clauses"]
]
changed = {c["id"] for c, p in zip(current["clauses"], prior["clauses"])
           if c["score"] != p["score"]}
assert changed == {"O4.04", "O4.05"}
scores = {c["id"]: Fraction(str(c["score"])) for c in current["clauses"]}
assert all(s in (0, Fraction(1, 2), 1) for s in scores.values())
assert sum(scores.values()) == Fraction(25, 2)
assert (current["aggregate"]["points"], current["aggregate"]["maximum"],
        current["aggregate"]["percentage"]) == (12.5, 33, 37.9)
for kind in ("objectives", "analytics"):
    for group in current[kind].values():
        total = sum(scores[key] for key in group["clauses"])
        assert total == Fraction(str(group["points"]))
        assert round(float(total / group["maximum"] * 100), 1) == group["percentage"]
for clause in current["clauses"]:
    assert clause["owner"] and clause["rationale"] and clause["remaining_exit"]
    assert clause["whole_objective_accepted"] is False
    assert all((ROOT / name).is_file() for name in clause["evidence"])

drift = []
for name, expected in current["source_sha256"].items():
    assert (ROOT / name).is_file(), name
    if digest(ROOT / name) != expected:
        drift.append(name)
print(json.dumps({
    "recovery_and_arithmetic": "PASS",
    "manifest_files": len(manifest["files"]),
    "restored_files": sum(r["status"] == "restored" for r in manifest["files"]),
    "clauses": 33, "points": 12.5, "maximum": 33, "percentage": 37.9,
    "historical_bound_files": len(current["source_sha256"]),
    "historical_hash_matches": len(current["source_sha256"]) - len(drift),
    "historical_hash_drift": drift,
    "current_runtime_certified": False,
    "new_tests_or_acceptance_claimed": False,
}, indent=2))
