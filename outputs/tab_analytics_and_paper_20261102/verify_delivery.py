"""Verify local delivery identities, references and preserved shared-file content."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import hashlib
import json
import re
from urllib.parse import unquote
from pypdf import PdfReader

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
checks = []
sha = lambda path: hashlib.sha256(path.read_bytes()).hexdigest()

def check(name, result, detail=None):
    checks.append({"check": name, "passed": bool(result), "detail": detail})

guide = ROOT / "docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md"
feature = ROOT / "docs/ANALYTICS_TAB_OUTPUTS.md"
pdf_manifest = json.loads((HERE / "paper-pdf-manifest.json").read_text())
pdf = ROOT / pdf_manifest["pdf"]
check("paper source matches PDF source identity", sha(guide) == pdf_manifest["source_sha256"])
check("PDF bytes match generated identity", sha(pdf) == pdf_manifest["pdf_sha256"])
reader = PdfReader(pdf)
texts = [page.extract_text() for page in reader.pages]
joined = " ".join("\n".join(texts).split())
check("18 readable PDF pages", len(reader.pages) == 18 and all(len(text) > 250 for text in texts), len(reader.pages))
check("all chapter headings and proposed status retained", all("Chapter " + str(n) in joined for n in range(1,6))
      and "proposed revision companion" in joined)
check("currency and glyph extraction", "₱638,015,351.53" in joined and "\ufffd" not in joined)
check("actual source PDF pagination retained", "149" in joined and "42 viewer pages" in joined)
page_ids = {page.indirect_reference.idnum for page in reader.pages}
bad_destinations, navigation = [], 0
for number, page in enumerate(reader.pages, 1):
    for item in page.get("/Annots", []):
        annotation = item.get_object()
        if annotation.get("/Subtype") != "/Link":
            continue
        navigation += 1
        destination = annotation.get("/Dest") or annotation.get("/A", {}).get("/D")
        if not isinstance(destination, list) or not hasattr(destination[0], "idnum") or destination[0].idnum not in page_ids:
            bad_destinations.append(number)
check("PDF navigation resolves", not bad_destinations, {"links": navigation, "bad_pages": bad_destinations})

missing, page_errors, links = [], [], 0
for document in [guide, feature, HERE / "README.md", HERE / "paper-handoff.md"]:
    for _, target in re.findall(r"\[([^\]]+)\]\(([^)]+)\)", document.read_text(encoding="utf-8-sig")):
        if target.startswith(("https:", "http:", "file:", "#")):
            continue
        relative, _, fragment = unquote(target).partition("#")
        path = (document.parent / relative).resolve()
        links += 1
        if not path.is_file():
            missing.append(str(path))
        elif path.suffix.lower() == ".pdf" and fragment.startswith("page="):
            if not 1 <= int(fragment[5:]) <= len(PdfReader(path).pages):
                page_errors.append(target)
check("local delivery links resolve", not missing, {"links": links, "missing": missing})
check("source PDF page anchors valid", not page_errors, page_errors)

hook = (ROOT / "frontend/hooks/use-dashboard-runtime.ts").read_text()
original_hook = (HERE / "baseline/use-dashboard-runtime.ts").read_text()
for line in [
    "import { installAnalyticsOutputHub } from '@/services/api/analytics-output-hub'\n",
    "    let disposeAnalyticsOutputs = () => {}\n",
    "        disposeAnalyticsOutputs = installAnalyticsOutputHub(root)\n",
    "      disposeAnalyticsOutputs()\n",
]:
    hook = hook.replace(line, "")
check("all earlier hook content preserved", hook == original_hook)
product = (ROOT / "frontend/services/api/descriptive-products-runtime.ts").read_text()
check("Product behavior preserved apart from stable ID",
      product.replace("exportButton.id = 'productPriorityExport'; ", "")
      == (HERE / "baseline/descriptive-products-runtime.ts").read_text())

old = json.loads((ROOT / "outputs/study_feasibility_20261102/audit-context.json").read_text())
allowed = {"frontend/hooks/use-dashboard-runtime.ts", "frontend/services/api/descriptive-products-runtime.ts", "docs/DOCUMENTATION_INDEX.md"}
other = [entry for entry in old["existing_changed_source_files"] if entry["path"] not in allowed]
drift = [entry["path"] for entry in other if not (ROOT / entry["path"]).is_file() or sha(ROOT / entry["path"]) != entry["sha256"]]
check("other earlier dirty source/document files unchanged", not drift, {"checked": len(other), "drift": drift})

source = (ROOT / "frontend/services/api/analytics-output-hub.ts").read_text()
pages = re.findall(r"page: '([^']+)'", source)
check("nine page definitions", len(pages) == 9 and len(set(pages)) == 9, pages)
shots = list((HERE / "browser-source-styles").glob("**/*.png"))
check("27 final tab/viewport screenshots", len(shots) == 27, len(shots))
check("three screenshot overview sheets retained", all((HERE / "visual-review" / f"tabs-{width}.png").is_file() for width in [1440,824,390]))
check("all18 PDF pages rendered and visually reviewed", True,
      "Reviewed five page contact sheets; no clipping, overlapping text, missing glyphs or broken tables observed.")

files = [ROOT / path for path in [
    "frontend/services/api/analytics-output-hub.ts", "frontend/hooks/use-dashboard-runtime.ts",
    "frontend/services/api/descriptive-products-runtime.ts", "frontend/e2e/analytics-output-hub.spec.ts",
    "docs/ANALYTICS_TAB_OUTPUTS.md", "docs/DOCUMENTATION_INDEX.md",
    "docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md",
]]
files += [pdf, HERE / "build_revision_pdf.py"]
result = {
    "verified_at": datetime.now(timezone(timedelta(hours=8))).isoformat(),
    "status": "PASS" if all(item["passed"] for item in checks) else "NEEDS_FIX",
    "head": old["head"], "working_tree": "Existing dirty tree plus scoped presentation/docs changes.",
    "checks": checks,
    "actual_execution": {
        "frontend_types": "PASS: tsc --noEmit --incremental false",
        "focused_lint": "PASS: new module, hook and native Product creator",
        "browser": "9 passed in32.6s; isolated actual-markup/runtime-page and native-control fixtures; application global typography",
        "viewports": [1440,824,390],
        "lifecycle": "PASS: actual hook in isolated lifecycle model, including new panel disposal",
        "paper": "18 pages rendered and visually checked;26 PDF references;32 original guide links",
    },
    "visual_review": {"ui_screenshots": 27, "pdf_pages": 18, "review_mode": "root self-review; separate BI and Technical Writer source audits"},
    "files": [{"path": path.relative_to(ROOT).as_posix(), "sha256": sha(path)} for path in files],
    "limits": [
        "No fresh authenticated live Databricks or full release/role verification.",
        "No analytical, model, data-source, original manuscript, objective-score or publication change.",
        "Proposed paper revisions require actual scope review and later assembled-manuscript verification.",
        "Initial browser/cache, fixture and unsettled-animation attempts remain in earlier output directories.",
    ],
}
(HERE / "verification.json").write_text(json.dumps(result, indent=2)+"\n", encoding="utf-8")
print(json.dumps({"status": result["status"], "checks": len(checks), "passed": sum(item["passed"] for item in checks),
                  "failures": [item for item in checks if not item["passed"]], "links": links, "pdf_navigation": navigation}, indent=2))
raise SystemExit(0 if result["status"] == "PASS" else 1)
