"""Typeset the proposed chapter-revision companion; preserve original manuscripts."""
from pathlib import Path
from datetime import datetime, timezone, timedelta
from html import escape
import hashlib
import importlib.util
import json
from reportlab.platypus import Frame, KeepTogether, NextPageTemplate, PageBreak, PageTemplate, Paragraph, Spacer
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.lib.styles import ParagraphStyle

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SOURCE = ROOT / "docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md"
OUT = ROOT / "output/pdf/MedShield_Chapter_1_to_5_Objective_Revision_Guide_2026-11-02.pdf"
spec = importlib.util.spec_from_file_location("plan_layout", ROOT / "outputs/study_feasibility_20261102/pdf/build_detailed_plan.py")
layout = importlib.util.module_from_spec(spec)
spec.loader.exec_module(layout)

def header(c, doc):
    c.saveState()
    c.setStrokeColor(layout.LINE)
    c.line(layout.LEFT, layout.PAGE_H - 44, layout.PAGE_W - layout.RIGHT, layout.PAGE_H - 44)
    c.setFont("MedSans-Bold", 8)
    c.setFillColor(layout.TEAL)
    c.drawString(layout.LEFT, layout.PAGE_H - 35, "MEDSHIELD  /  PAPER ALIGNMENT")
    c.setFillColor(layout.MUTED)
    c.setFont("MedSans", 7.4)
    c.drawRightString(layout.PAGE_W - layout.RIGHT, layout.PAGE_H - 35, "PROPOSED REVISION  |  02 NOVEMBER 2026")
    c.line(layout.LEFT, 38, layout.PAGE_W - layout.RIGHT, 38)
    c.drawString(layout.LEFT, 27, "Chapters 1–5 · preserve dated evidence and original approval records")
    c.drawRightString(layout.PAGE_W - layout.RIGHT, 27, str(doc.page))
    c.restoreState()

def build():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    document = layout.PlanDocument(str(OUT), pagesize=layout.A4, leftMargin=layout.LEFT,
        rightMargin=layout.RIGHT, topMargin=layout.TOP, bottomMargin=layout.BOTTOM,
        title="MedShield Chapter 1 to 5 Objective Revision Guide",
        author="MedShield Study Documentation", subject="Proposed chapter changes and replacement passages")
    frame = Frame(layout.LEFT, layout.BOTTOM, layout.WIDTH, layout.PAGE_H-layout.TOP-layout.BOTTOM,
        leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0, id="body")
    document.addPageTemplates([PageTemplate(id="Body", frames=[frame], onPage=header)])
    story = [
        Spacer(1, 45),
        Paragraph("Objective revision guide", layout.styles["cover_title"]),
        Paragraph("What to retain, rewrite, remove or defer<br/>across Chapters 1–5", layout.styles["cover_sub"]),
        Spacer(1, 18),
        layout.para("**Proposed working companion · 2 November 2026**"),
        layout.para("This guide uses the five evidence-bounded objectives from the implementation assessment as the proposed revised scope. It includes chapter-specific change decisions, replacement paragraphs, results/conclusions and assembly checklists."),
        layout.para("The original manuscript, objective register, historical scores and approval records remain intact. Actual adviser/client decisions and final manuscript integration are separate work."),
        layout.para("The current source PDFs have different pagination from some older uploaded versions. The guide cites the locally inspected 149-page Chapters 1–3 source and 42-page Chapters 4–5 source."),
        PageBreak(), layout.heading("Contents", 1),
    ]
    toc = TableOfContents()
    toc.levelStyles = [ParagraphStyle("revision-toc", fontName="MedSans", fontSize=9.5,
        leading=14, spaceBefore=0, textColor=layout.NAVY)]
    toc.dotsMinLevel = 0
    story += [toc, PageBreak()]
    story += layout.markdown(SOURCE.read_text(encoding="utf-8"), SOURCE.parent)
    story += [PageBreak(), layout.heading("Source register", 2)]
    for key in layout.reference_order:
        item = layout.references[key]
        group = [
            Paragraph(f'<a name="ref_{item["id"]}"/><b>[{item["id"]}]</b> '+escape(item["path"]), layout.styles["small"]),
            Paragraph("Cited as: "+escape("; ".join(item["labels"])), layout.styles["small"]),
        ]
        if item["sha256"]:
            group.append(Paragraph("SHA-256: "+item["sha256"], layout.styles["small"]))
        group.append(Spacer(1, 5))
        story.append(KeepTogether(group))
    document.multiBuild(story)
    result = {
        "generated_at": datetime.now(timezone(timedelta(hours=8))).isoformat(),
        "pdf": OUT.relative_to(ROOT).as_posix(),
        "source": SOURCE.relative_to(ROOT).as_posix(),
        "source_sha256": hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
        "pdf_sha256": hashlib.sha256(OUT.read_bytes()).hexdigest(),
        "references": len(layout.reference_order),
        "source_links": layout.link_occurrences,
        "scope": "Proposed chapter-revision companion; no original manuscript or objective approval change.",
    }
    (HERE / "paper-pdf-manifest.json").write_text(json.dumps(result, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    build()
