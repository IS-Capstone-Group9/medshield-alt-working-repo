"""Finalize this turn's required local memory; run only with approved vault access."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from pathlib import Path, PureWindowsPath
import json
import re
import sys

PACKET = Path(__file__).resolve().parent
ROOT = PACKET.parents[1]
if sys.argv[1:] != ["--confirm-memory-write"]:
    raise SystemExit("Explicit --confirm-memory-write required; this script writes the configured vault.")
verification = json.loads((PACKET / "verification.json").read_text(encoding="utf-8"))
if verification["status"] != "PASS":
    raise SystemExit("Assessment verification must pass before memory finalization.")

config = json.loads((ROOT / ".codex/obsidian-memory.local.json").read_text(encoding="utf-8-sig"))
vault = Path(config["vaultPath"])
relative = PureWindowsPath(config["memoryFolder"])
if not (config["schemaVersion"] == 1 and vault.is_absolute() and vault.is_dir()
        and str(relative) and not relative.is_absolute()
        and not any(p in (".", "..") for p in relative.parts)):
    raise SystemExit("Invalid memory connection.")
memory = vault.joinpath(*relative.parts)
if not memory.is_dir() or not memory.resolve().is_relative_to(vault.resolve()):
    raise SystemExit("Memory boundary invalid.")
for parent in [memory, *memory.parents]:
    if parent == vault.parent:
        break
    if parent.is_symlink() or parent.is_junction():
        raise SystemExit("Memory path must be ordinary directories.")

note_name = "turns/2026-11-02-78a81542008b3d9ce1a8759b96bce58a27c1a34ebd1524f74ae3dcabc793e741.md"
report_uri = (PACKET / "IMPLEMENTATION_PLAN_AND_FEASIBILITY.md").as_uri()
report_link = f"[assessment and phased plan]({report_uri})"
marker = "<!-- study-feasibility-20261102 -->"
stamp = datetime.now(timezone(timedelta(hours=8))).isoformat()


def safe_read(relative_name):
    file = memory / relative_name
    if not file.is_file() or not file.resolve().is_relative_to(memory.resolve()):
        raise RuntimeError(f"Missing/out-of-bound memory note: {relative_name}")
    for part in [file, *file.parents]:
        if part == memory.parent:
            break
        if part.is_symlink() or part.is_junction():
            raise RuntimeError("Linked memory note refused.")
    return file, file.read_text(encoding="utf-8-sig")


def write_if_unchanged(file, before, after):
    # Re-read immediately before writing to preserve user/concurrent edits.
    if file.read_text(encoding="utf-8-sig") != before:
        raise RuntimeError(f"Concurrent edit detected; preserve and review: {file.name}")
    file.write_text(after, encoding="utf-8")


note, old_note = safe_read(note_name)
old_body = old_note.split("---", 2)[-1] if old_note.startswith("---") else old_note
summary = f"""

{marker}
## Implementation plan and feasibility assessment — 2 November 2026

Recorded at {stamp}.

### Request and workstreams

Assess the five supplied MedShield study objectives against current data, implementation and model evidence, and deliver a phased plan with owners and acceptance criteria. Affected: [Graphs](../workstreams/Graphs.md), [Pipeline](../workstreams/Pipeline.md), [Documentation](../workstreams/Documentation.md), [Paper](../workstreams/Paper.md). The assessment uses the supplied objective wording; older original-clause scores remain separately scoped.

### Outcome and changes

Delivered the {report_link}, three supporting audits, a sanitized working-tree context receipt and an executable verification receipt under outputs/study_feasibility_20261102/. Recorded-sales diagnostics, bounded retrospective forecasting and entered-input scenario methods are implemented and verified within their stated populations. Prioritization comparison and integrated study acceptance retain specific closeout work. No application, environment, data/model, serving release, manuscript, approval or original-objective score change.

### Actual verification and limitations

Fresh focused checks: 6 STL, 34 ABC/pilot/tournament and 60 planning tests passed; five isolated UI-contract commands passed; 3,644 independent saved-model assertions passed. Supplemental backend HTTP attempts passed 9/10 and 38/42; localhost fetch failures and interrupted escalated retries leave those route checks incomplete. Retained-source aggregation reconciles financial/calendar controls. Final assessment verifier passes {len(verification['checks'])} checks, {verification['local_link_count']} local links and {verification['line_citation_count']} line citations; the 76 initial changed source/document files retain their bytes. Services were inspected and preserved; no build/restart, new fit, cloud write, live warehouse extraction or full signed-in browser/role/recovery recertification occurred. Existing checkpoint content is preserved as received, not relabelled as fresh evidence.

### Next action and owner

Proposed first package S1: frontend/backend and analyst bind the January 2017–September 2026 study preset and coherent source/coverage/export metadata. Model owner finalizes fair ABC comparative scope and forecast evidence; analyst/scenario owner assembles the existing scenario casebook; QA/release owner verifies a named integrated delivery. Source/external owners retain conditional identity, historical-vintage and operational-input gates. Study lead/adviser reconciles manuscript wording with older commitments; no manuscript edit or implementation authorization is inferred from this planning report.
"""
if marker not in old_note:
    pending = re.sub(r"(?m)^status:\s*[^\r\n]+", "status: pending", old_note, count=1)
    if pending == old_note and not re.search(r"(?m)^status:", old_note):
        raise RuntimeError("Turn note has no status field.")
    pending = pending.rstrip() + summary + "\n"
    write_if_unchanged(note, old_note, pending)
    written = note.read_text(encoding="utf-8-sig")
    if marker not in written or "### Actual verification and limitations" not in written:
        raise RuntimeError("Summary write/readback failed.")
    recorded = re.sub(r"(?m)^status:\s*pending\s*$", "status: recorded", written, count=1)
    write_if_unchanged(note, written, recorded)

entries = {
    "PROGRESS.md": f"Prepared the comprehensive {report_link} with separate source/model/planning audits and fresh bounded verification. This is a completed planning deliverable; no source/model/release or objective-score change. Current study-scope and integrated acceptance work remain with S1–S8 owners. [Turn](turns/{Path(note_name).name}).",
    "TASKS.md": f"Proposed next package S1: frontend/backend + analyst align the current study preset through September 2026 and bind common source/coverage/export metadata. Then model owner closes ABC comparative reporting and forecast evidence, scenario owner assembles existing cases, and QA verifies a named integrated delivery. Follow the {report_link}; wider data/operational and older acceptance tasks remain separately open.",
    "workstreams/Graphs.md": f"The audit identifies a concrete old 2017–2025 study-preset/date/export contract requiring alignment with the requested September 2026 scope. Installed modules and isolated contracts were inspected; no UI edit or fresh live walkthrough. Frontend/backend + QA own S1/S7 in the {report_link}.",
    "workstreams/Pipeline.md": f"The {report_link} separates supported recorded-sales/label/pilot evaluations from incomplete identity, external-vintage and operational extensions. No new source query, fit, model activation or publication occurred. Analyst/model/data owners retain S2–S5 and the conditional source gates; exact controls and metrics remain linked in the report.",
    "workstreams/Documentation.md": f"The {report_link}, three audit handoffs, context and verifier are saved under outputs/study_feasibility_20261102/. Repository role/skill and canonical evidence contracts informed the plan. Existing canonical objective registers and application files were preserved; proposed packages have owners, dependencies and observable checks.",
    "workstreams/Paper.md": f"The {report_link} evaluates the five supplied objectives and keeps older original-paper clause scores separate. Study lead/writer/adviser owns wording reconciliation and later source-to-result/figure integration. This turn changed no manuscript, academic approval or original objective score.",
}
updated = []
for relative_name, paragraph in entries.items():
    file, before = safe_read(relative_name)
    if marker in before:
        continue
    lines = before.splitlines(keepends=True)
    title_index = next((i for i, line in enumerate(lines) if line.startswith("# ")), None)
    if title_index is None:
        raise RuntimeError(f"No title in {relative_name}")
    insertion = f"\n{marker}\n## Study feasibility report prepared — 2 November 2026\n\n{paragraph}\n\n"
    after = "".join(lines[:title_index + 1]) + insertion + "".join(lines[title_index + 1:])
    after = re.sub(r"(?m)^updated:\s*\d{4}-\d{2}-\d{2}\s*$", "updated: 2026-11-02", after, count=1)
    write_if_unchanged(file, before, after)
    if marker not in file.read_text(encoding="utf-8-sig"):
        raise RuntimeError("Overview readback failed.")
    updated.append(relative_name)

final_note = note.read_text(encoding="utf-8-sig")
if not (re.search(r"(?m)^status: recorded\s*$", final_note)
        and marker in final_note and old_body in final_note):
    raise RuntimeError("Turn status/summary/preserved-content readback failed.")
receipt = {
    "recorded_at": stamp,
    "timezone": "Asia/Manila",
    "status": "RECORDED",
    "turn_note_relative": note_name,
    "existing_checkpoint_body_preserved": True,
    "overview_notes_updated": updated,
    "workstreams": ["Graphs", "Pipeline", "Documentation", "Paper"],
    "scope": "concise sanitized planning outcome, actual checks/limits and next owners",
    "no_application_data_model_release_manuscript_or_approval_change": True,
}
(PACKET / "memory-finalization.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
print(json.dumps(receipt, indent=2))
