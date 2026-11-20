"""Finalize only this PDF request's configured MedShield memory records."""
from datetime import datetime, timedelta, timezone
from pathlib import Path, PureWindowsPath
import hashlib
import json
import re
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
if sys.argv[1:] != ["--confirm-memory-write"]:
    raise SystemExit("Explicit --confirm-memory-write required.")
receipt = json.loads((HERE / "pdf-verification.json").read_text())
pdf = ROOT / receipt["pdf"]
if receipt["status"] != "PASS" or hashlib.sha256(pdf.read_bytes()).hexdigest() != receipt["pdf_sha256"]:
    raise SystemExit("Verified final PDF required.")
cfg = json.loads((ROOT / ".codex/obsidian-memory.local.json").read_text(encoding="utf-8-sig"))
vault, relative = Path(cfg["vaultPath"]), PureWindowsPath(cfg["memoryFolder"])
if not (cfg["schemaVersion"] == 1 and vault.is_absolute() and vault.is_dir()
        and str(relative) and not relative.is_absolute()
        and not any(x in (".", "..") for x in relative.parts)):
    raise SystemExit("Invalid memory connection.")
memory = vault.joinpath(*relative.parts)
if not memory.is_dir() or not memory.resolve().is_relative_to(vault.resolve()):
    raise SystemExit("Invalid memory boundary.")
for path in [memory, *memory.parents]:
    if path == vault.parent:
        break
    if path.is_symlink() or path.is_junction():
        raise SystemExit("Memory directory link refused.")

def read(name):
    path = memory / name
    if not path.is_file() or not path.resolve().is_relative_to(memory.resolve()):
        raise RuntimeError("Unavailable memory note: " + name)
    for part in [path, *path.parents]:
        if part == memory.parent:
            break
        if part.is_symlink() or part.is_junction():
            raise RuntimeError("Memory file link refused.")
    return path, path.read_text(encoding="utf-8-sig")

def write(path, before, after):
    if path.read_text(encoding="utf-8-sig") != before:
        raise RuntimeError("Concurrent edit detected; preserve and review.")
    path.write_text(after, encoding="utf-8")

note_name = "turns/2026-11-02-aa5a72b51d7b8af5aadfc7e7c676d871834f323dd725be1b91ede21b3a62386a.md"
note, original = read(note_name)
link = f"[detailed implementation PDF]({pdf.as_uri()})"
marker = "<!-- detailed-pdf-20261102 -->"
sections = {
    "Request": "Expand the evidence-backed MedShield implementation plan into a detailed PDF. Primary workstreams: [Documentation](../workstreams/Documentation.md) and [Paper](../workstreams/Paper.md); [Graphs](../workstreams/Graphs.md) and [Pipeline](../workstreams/Pipeline.md) supply the assessed implementation/data context.",
    "Outcome": f"Created the {link}: 43 pages, approximately 14,074 words, eight expanded work packages, proposed sequencing, owners, contracts, scenario/acceptance cases, risk and review tools, linked contents and 75 source references. Technical Writer accountable; repository documentation/technology/analytics/testing guidance and PDF skill applied.",
    "Changes and evidence": "Final PDF is under output/pdf/. Editable execution backlog, renderer, build/source manifest, verifier and retained visual-review sheets are under outputs/study_feasibility_20261102/pdf/. All 21 document checks pass; 43 pages rendered and visually inspected; 178 internal navigation links resolve; currency/text and source hashes check correctly. Earlier assessment/source bytes remain unchanged. Application/model tests were not rerun; earlier HTTP failures and live/operational/approval limits remain. No application, environment, data/model, publication, manuscript or objective-score change.",
    "Next action": "Adrian/research team reviews and uses the PDF. The first proposed executable package remains S1 study/source/period consistency, owned by frontend/backend and analyst; QA owns later named-release integration. The proposed four-week sequence is an assumption, and implementation/actual academic or business acceptance is not inferred from this document.",
}
if marker not in original:
    updated = original
    for title, content in sections.items():
        pattern = rf"(?ms)(^## {re.escape(title)}\s*\n)(.*?)(?=^## |\Z)"
        match = re.search(pattern, updated)
        if match:
            old = match.group(2).strip()
            replacement = content if old.startswith("Pending") else old + "\n\n" + content
            updated = updated[:match.start(2)] + "\n" + replacement + "\n\n" + updated[match.end(2):]
        else:
            updated = updated.rstrip() + f"\n\n## {title}\n\n{content}\n"
    updated = re.sub(r"(?m)^status:\s*[^\r\n]+", "status: pending", updated, count=1)
    updated = updated.rstrip() + "\n\n" + marker + "\n"
    write(note, original, updated)
    reread = note.read_text(encoding="utf-8-sig")
    if not all(value in reread for value in sections.values()):
        raise RuntimeError("Summary readback failed.")
    recorded = re.sub(r"(?m)^status:\s*pending\s*$", "status: recorded", reread, count=1)
    write(note, reread, recorded)

entries = {
    "PROGRESS.md": f"The {link} is ready with expanded task-level delivery detail and checked PDF layout/navigation. Assessment/source/model facts and acceptance gates remain unchanged. [Turn](turns/{Path(note_name).name}).",
    "TASKS.md": f"Use the {link} for the proposed S1-S8 delivery backlog. Next implementation owner remains frontend/backend + analyst for S1; current source/model and human acceptance tasks remain open.",
    "workstreams/Documentation.md": f"Produced and verified the {link}; editable backlog, renderer, manifests and visual proof are retained under outputs/study_feasibility_20261102/pdf/. No canonical/application code or assessment source was changed.",
    "workstreams/Paper.md": f"The {link} is a shareable planning/evidence reference. Study lead/adviser retains later wording reconciliation and manuscript integration; no manuscript, score or academic acceptance changed.",
}
changed = []
for name, content in entries.items():
    path, before = read(name)
    if marker in before:
        continue
    lines = before.splitlines(keepends=True)
    title = next(i for i, line in enumerate(lines) if line.startswith("# "))
    entry = f"\n{marker}\n## Detailed implementation PDF delivered - 2 November 2026\n\n{content}\n\n"
    after = "".join(lines[:title+1]) + entry + "".join(lines[title+1:])
    write(path, before, after)
    changed.append(name)

final = note.read_text(encoding="utf-8-sig")
if not re.search(r"(?m)^status: recorded\s*$", final) or marker not in final:
    raise RuntimeError("Recorded-status readback failed.")
result = {
    "recorded_at": datetime.now(timezone(timedelta(hours=8))).isoformat(),
    "status": "RECORDED", "turn_note_relative": note_name,
    "updated_overviews": changed, "pdf_sha256": receipt["pdf_sha256"],
    "workstreams": ["Documentation", "Paper", "Graphs/context", "Pipeline/context"],
    "source_application_model_release_unchanged": True,
}
(HERE / "memory-finalization.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
print(json.dumps(result, indent=2))
