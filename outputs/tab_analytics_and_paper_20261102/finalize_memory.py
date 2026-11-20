"""Record this turn's scoped presentation delivery and proposed paper companion."""
from datetime import datetime, timedelta, timezone
from pathlib import Path, PureWindowsPath
import hashlib
import json
import re
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
if sys.argv[1:] != ["--confirm-memory-write"]:
    raise SystemExit("Explicit --confirm-memory-write required.")
verification = json.loads((HERE / "verification.json").read_text())
if verification["status"] != "PASS":
    raise SystemExit("Passing delivery verification required.")
for entry in verification["files"]:
    path = ROOT / entry["path"]
    if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != entry["sha256"]:
        raise SystemExit("Verified delivery bytes changed: " + entry["path"])
cfg = json.loads((ROOT / ".codex/obsidian-memory.local.json").read_text(encoding="utf-8-sig"))
vault, relative = Path(cfg["vaultPath"]), PureWindowsPath(cfg["memoryFolder"])
if not (cfg["schemaVersion"] == 1 and vault.is_absolute() and vault.is_dir()
        and str(relative) and not relative.is_absolute()
        and not any(part in (".", "..") for part in relative.parts)):
    raise SystemExit("Invalid memory connection.")
memory = vault.joinpath(*relative.parts)
if not memory.is_dir() or not memory.resolve().is_relative_to(vault.resolve()):
    raise SystemExit("Invalid memory boundary.")
for path in [memory, *memory.parents]:
    if path == vault.parent:
        break
    if path.is_symlink() or path.is_junction():
        raise SystemExit("Memory path must be ordinary directories.")

def read(name):
    path = memory / name
    if not path.is_file() or not path.resolve().is_relative_to(memory.resolve()):
        raise RuntimeError("Unavailable memory note: " + name)
    for part in [path, *path.parents]:
        if part == memory.parent:
            break
        if part.is_symlink() or part.is_junction():
            raise RuntimeError("Memory link refused.")
    return path, path.read_text(encoding="utf-8-sig")

def write(path, before, after):
    if path.read_text(encoding="utf-8-sig") != before:
        raise RuntimeError("Concurrent memory edit detected.")
    path.write_text(after, encoding="utf-8")

note_name = "turns/2026-11-02-60993a34fd4b8523d120944a6e2b1ab30546ab6ebd1fea11776377a1f999adf2.md"
note, before = read(note_name)
marker = "<!-- analytics-tabs-paper-20261102 -->"
feature = f"[tab output contract]({(ROOT / 'docs/ANALYTICS_TAB_OUTPUTS.md').as_uri()})"
paper = f"[Chapter 1–5 proposed revision guide]({(ROOT / 'docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md').as_uri()})"
pdf = f"[18-page revision PDF]({(ROOT / 'output/pdf/MedShield_Chapter_1_to_5_Objective_Revision_Guide_2026-11-02.pdf').as_uri()})"
sections = {
    "Request": "Enhance analytics/output presentation on every dashboard tab and explain what Chapters 1–5 should retain, rewrite, remove or defer if the proposed five objectives replace the original wording. Workstreams: [Graphs](../workstreams/Graphs.md), [Pipeline](../workstreams/Pipeline.md), [Documentation](../workstreams/Documentation.md), [Paper](../workstreams/Paper.md).",
    "Outcome": f"Implemented nine source-guarded tab companions with current visible readouts, interpretation, native output shortcuts and displayed-summary JSON downloads. Delivered the {paper} and {pdf}, with section/page-specific decisions and replacement text. The original manuscript, objective register/scores, analytical calculations, data/models and publication decisions were preserved. Orchestrator accountable; separate BI/Technical Writer source audits supported frontend implementation.",
    "Changes and evidence": f"Changed frontend/services/api/analytics-output-hub.ts, hook integration, a stable Product export ID, focused browser tests, {feature} and documentation index; new paper companion/PDF and evidence packet are under outputs/tab_analytics_and_paper_20261102/. Nine final Chromium fixture tests pass in 32.6s; types, focused lint and isolated hook lifecycle pass. All 27 tab/viewport screenshots and 18 PDF pages were visually reviewed. Delivery verifier passes 16 checks and 38 local links; shared-file diffs retain prior content and 73 other pre-existing dirty source/document files match earlier bytes. Initial browser-cache/fixture/animation checks are retained with their recovery. No build/service restart or live authenticated/full-release verification occurred.",
    "Next action": "Adrian/frontend/QA reviews the new companions on the intended authenticated source/release. Study lead/adviser reviews the proposed objective wording, then writer assembles and verifies Chapters 1–5 using current evidence and actual UI captures. Earlier date-preset S1, data/model/operational and original-acceptance gates remain open. The guide is a proposed companion, not formal approval or a rewritten final thesis.",
}
if marker not in before:
    after = before
    for title, content in sections.items():
        pattern = rf"(?ms)(^## {re.escape(title)}\s*\n)(.*?)(?=^## |\Z)"
        match = re.search(pattern, after)
        if match:
            original = match.group(2).strip()
            replacement = content if original.startswith("Pending") else original + "\n\n" + content
            after = after[:match.start(2)] + "\n" + replacement + "\n\n" + after[match.end(2):]
        else:
            after = after.rstrip() + f"\n\n## {title}\n\n{content}\n"
    after = re.sub(r"(?m)^status:\s*[^\r\n]+", "status: pending", after, count=1)
    after = after.rstrip() + "\n\n" + marker + "\n"
    write(note, before, after)
    current = note.read_text(encoding="utf-8-sig")
    if not all(text in current for text in sections.values()):
        raise RuntimeError("Summary content readback failed.")
    write(note, current, re.sub(r"(?m)^status:\s*pending\s*$", "status: recorded", current, count=1))

entries = {
    "PROGRESS.md": f"Nine tab readout/output companions and the conditional {paper}/{pdf} are delivered. Bounded browser/type/lint/lifecycle and document checks pass; live-source/full-release and actual objective acceptance remain open. [Turn](turns/{Path(note_name).name}).",
    "TASKS.md": f"Frontend/QA next checks the new nine-tab companions against the intended authenticated source/release ({feature}). Study lead/adviser reviews proposed wording; writer then assembles the {paper}. Original date-preset/data/model/operational acceptance tasks remain separately open.",
    "workstreams/Graphs.md": f"Implemented nine compact decision/readout/output companions with visible-panel and source guards, existing native exports and a clearly limited displayed-summary download. The {feature} links exact implementation and isolated browser evidence. Current live-source/native complete-release review remains with Adrian/QA.",
    "workstreams/Pipeline.md": f"Presentation now mirrors current visible source-backed messages and preserves native export controls. New text-summary snapshots explicitly leave source identity unavailable and refer to source-specific exports for full provenance. No pipeline, numerical measure, data/model or publication change; see {feature}.",
    "workstreams/Documentation.md": f"The {feature}, documentation index and evidence packet record implemented presentation behavior, tests and limits. Product export gained only a stable DOM ID; earlier shared-file content is preserved. The {paper} and {pdf} remain conditional study companions.",
    "workstreams/Paper.md": f"The {paper} and {pdf} supply changes/replacement passages across all five chapters. Actual source pagination is 149 pages for the original Chapters 1–3 PDF and 42 for the local CP2 Chapters 4–5 PDF. Original manuscripts/objectives/scores were preserved; researcher/adviser owns scope decisions and later full-paper/citation assembly.",
}
updated = []
for name, text in entries.items():
    path, original = read(name)
    if marker in original:
        continue
    lines = original.splitlines(keepends=True)
    index = next(i for i, line in enumerate(lines) if line.startswith("# "))
    entry = f"\n{marker}\n## Analytics tab companions and proposed paper alignment - 2 November 2026\n\n{text}\n\n"
    write(path, original, "".join(lines[:index+1]) + entry + "".join(lines[index+1:]))
    updated.append(name)
final = note.read_text(encoding="utf-8-sig")
if not re.search(r"(?m)^status: recorded\s*$", final) or marker not in final:
    raise RuntimeError("Recorded status readback failed.")
result = {
    "recorded_at": datetime.now(timezone(timedelta(hours=8))).isoformat(),
    "status": "RECORDED", "turn_note_relative": note_name,
    "overview_notes_updated": updated, "workstreams": ["Graphs", "Pipeline", "Documentation", "Paper"],
    "application_change": "Frontend presentation only",
    "original_paper_objectives_data_models_and_publication_unchanged": True,
}
(HERE / "memory-finalization.json").write_text(json.dumps(result, indent=2)+"\n", encoding="utf-8")
print(json.dumps(result, indent=2))
