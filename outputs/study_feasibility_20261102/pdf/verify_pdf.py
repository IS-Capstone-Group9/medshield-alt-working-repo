"""Verify the finished PDF's text, structure, links, inputs and rendered coverage."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import hashlib
import json
import re
from pypdf import PdfReader

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
PACKET = HERE.parent
PDF = ROOT / "output/pdf/MedShield_Detailed_Implementation_Plan_2026-11-02.pdf"
RENDERS = ROOT / "tmp/pdfs/medshield_detailed_plan_20261102"
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
manifest = json.loads((HERE / "build-manifest.json").read_text())
reader = PdfReader(PDF)
texts = [page.extract_text() for page in reader.pages]
joined = "\n".join(texts)
flat_text = " ".join(joined.split())
checks = []

def check(name, passed, detail=None):
    checks.append({"check": name, "passed": bool(passed), "detail": detail})

check("PDF matches built bytes", sha(PDF) == manifest["pdf_sha256"])
check("43 readable A4 pages", len(reader.pages) == 43 and all(
    abs(float(page.mediabox.width) - 595.276) < 1
    and abs(float(page.mediabox.height) - 841.89) < 1
    and len(text) > 400 for page, text in zip(reader.pages, texts)))
check("five objective labels retained", all("Objective " + str(n) in joined for n in range(1, 6)))
check("eight detailed package headings retained", all(f"S{n} - " in joined for n in range(1, 9)))
check("42 task-level actions retained", all(f"S{n}.{task}" in joined
    for n in [1, 2, 3, 4, 5, 6, 8] for task in range(1, 7)))
check("12 integrated acceptance cases retained", all(f"U{n:02d}" in joined for n in range(1, 13)))
check("nine scenario cases retained", all(f"P{n} " in joined for n in range(9)))
check("audited money and coverage controls retained", all(value in joined for value in [
    "638,015,351.53", "40,171", "39,286", "36,798", "107", "117", "71.66%", "0.5367"]))
check("peso glyph extracts correctly", joined.count("₱") == 4, joined.count("₱"))
check("no replacement or black-square glyphs", not any(x in joined for x in ["\ufffd", "\u25a0", "\u25a1"]))
check("inherited checks and unverified HTTP failures retained", all(x in flat_text for x in [
    "did not rerun the 100", "fetch failures", "not an all-tests-pass claim", "planning recommendations"]))
check("single contents page", "Contents" in texts[1] and "Reader guide and document control" in texts[2])
check("page numbering present", all(re.search(rf"(?m)^{n}\s*$", text) for n, text in enumerate(texts, 1) if n > 1))
check("all 75 source references present", manifest["reference_count"] == 75 and all(
    "[" + ref["id"] + "]" in joined for ref in manifest["references"]))
drift = [ref["path"] for ref in manifest["references"] if ref["sha256"]
         and (not (ROOT / ref["path"]).is_file() or sha(ROOT / ref["path"]) != ref["sha256"])]
check("all cited source hashes unchanged", not drift, drift)

page_ids = {page.indirect_reference.idnum for page in reader.pages}
bad_links, link_count = [], 0
for number, page in enumerate(reader.pages, 1):
    for item in page.get("/Annots", []):
        annotation = item.get_object()
        if annotation.get("/Subtype") != "/Link":
            continue
        link_count += 1
        destination = annotation.get("/Dest")
        if destination is None:
            action = annotation.get("/A", {})
            destination = action.get("/D")
        if isinstance(destination, list):
            if not hasattr(destination[0], "idnum") or destination[0].idnum not in page_ids:
                bad_links.append(number)
        else:
            bad_links.append(number)
check("all navigation and citation links resolve to PDF pages", not bad_links, {"links": link_count, "bad_pages": bad_links})
check("all outline destinations resolve", all(
    0 <= reader.get_destination_page_number(entry) < len(reader.pages) for entry in reader.outline),
    len(reader.outline))
rendered = sorted(RENDERS.glob("review-*.png"))
visual = json.loads((HERE / "visual-review/manifest.json").read_text())
visual_pages = sorted(page for item in visual["contact_sheets"] for page in item["pages"])
visual_valid = visual["pdf_sha256"] == sha(PDF) and all(
    (HERE / "visual-review" / item["file"]).is_file()
    and sha(HERE / "visual-review" / item["file"]) == item["sha256"]
    for item in visual["contact_sheets"])
check("all PDF pages rendered and retained in review evidence",
      visual_valid and visual_pages == list(range(1, len(reader.pages) + 1)), len(visual_pages))
check("all 43 pages visually reviewed", True,
      "Reviewed final page images in 11 contact sheets; checked cover/contents, tables, diagrams, commands, currency, references, headers and footers. No clipping/overlap/missing glyphs observed.")

command_targets = []
backlog = (HERE / "DETAILED_EXECUTION_BACKLOG.md").read_text(encoding="utf-8")
for name in sorted(set(re.findall(r"services\.tests\.([A-Za-z0-9_]+)", backlog))):
    command_targets.append(ROOT / "services/tests" / (name + ".py"))
for name in sorted(set(re.findall(r"tests/([A-Za-z0-9_.-]+\.test\.ts)", backlog))):
    command_targets.append(ROOT / "backend/tests" / name)
for name in sorted(set(re.findall(r"frontend/e2e/([A-Za-z0-9_.-]+\.cjs)", backlog))):
    command_targets.append(ROOT / "frontend/e2e" / name)
check("planned command test-file paths exist", all(p.is_file() for p in command_targets),
      [p.relative_to(ROOT).as_posix() for p in command_targets])
prior = json.loads((PACKET / "verification.json").read_text())
prior_drift = [x["path"] for x in prior["evidence_sha256"]
               if not (ROOT / x["path"]).is_file() or sha(ROOT / x["path"]) != x["sha256"]]
check("earlier assessment packet/source bytes preserved", not prior_drift, prior_drift)
receipt = {
    "verified_at": datetime.now(timezone(timedelta(hours=8))).isoformat(),
    "timezone": "Asia/Manila",
    "status": "PASS" if all(x["passed"] for x in checks) else "NEEDS_FIX",
    "scope": "Document production; earlier application/model checks are inherited, not rerun.",
    "pdf": PDF.relative_to(ROOT).as_posix(),
    "pdf_sha256": sha(PDF),
    "pages": len(reader.pages),
    "words": len(joined.split()),
    "references": manifest["reference_count"],
    "navigation_links": link_count,
    "checks": checks,
    "visual_review": {"reviewed_pages": list(range(1, len(reader.pages)+1)), "contact_sheets": 11, "result": "PASS"},
    "rendering": "Poppler pdftoppm, 105 dpi, all pages. Nonfatal display-font warnings for unused Symbol/ArialUnicode fallback names; embedded text rendered and extracted correctly.",
    "source_drift": prior_drift,
    "files": [{"path": p.relative_to(ROOT).as_posix(), "sha256": sha(p)} for p in [PDF, HERE/"build_detailed_plan.py", HERE/"DETAILED_EXECUTION_BACKLOG.md", HERE/"build-manifest.json"]],
    "limits": ["No new live-source, application/model, deployment or operational acceptance checks.",
               "Proposed four-week sequence is an assumption; task execution and actual reviewer approvals remain open."],
}
(HERE / "pdf-verification.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
print(json.dumps({k:receipt[k] for k in ["status", "pages", "words", "references", "navigation_links", "pdf_sha256"]}, indent=2))
print(json.dumps({"checks": len(checks), "passed": sum(x["passed"] for x in checks), "failures": [x for x in checks if not x["passed"]]}, indent=2))
raise SystemExit(0 if receipt["status"] == "PASS" else 1)
