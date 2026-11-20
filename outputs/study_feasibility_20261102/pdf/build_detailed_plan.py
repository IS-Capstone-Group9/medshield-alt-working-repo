"""Build a typeset PDF from the bound assessment and detailed execution backlog."""
from datetime import datetime, timedelta, timezone
from html import escape
from pathlib import Path
import hashlib
import json
import re
import textwrap
from urllib.parse import unquote
from reportlab import rl_config
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import BaseDocTemplate, CondPageBreak, Flowable, Frame, KeepTogether, LongTable, NextPageTemplate, PageBreak, PageTemplate, Paragraph, Spacer, TableStyle
from reportlab.platypus.tableofcontents import TableOfContents

HERE = Path(__file__).resolve().parent
PACKET = HERE.parent
ROOT = PACKET.parents[1]
BASE = PACKET / "IMPLEMENTATION_PLAN_AND_FEASIBILITY.md"
BACKLOG = HERE / "DETAILED_EXECUTION_BACKLOG.md"
OUTPUT = ROOT / "output/pdf/MedShield_Detailed_Implementation_Plan_2026-11-02.pdf"
PAGE_W, PAGE_H = A4
LEFT = RIGHT = 17 * mm
TOP, BOTTOM = 23 * mm, 18 * mm
WIDTH = PAGE_W - LEFT - RIGHT
NAVY, TEAL, INK, MUTED, LIGHT, LINE = [colors.HexColor(x) for x in ["#122D3A", "#117C80", "#233A46", "#58707B", "#EEF5F6", "#CBDCDF"]]
TICK = chr(96)
fonts = Path("C:/Windows/Fonts")
for name, file in [("MedSans", "segoeui.ttf"), ("MedSans-Bold", "segoeuib.ttf"), ("MedSans-Italic", "segoeuii.ttf"), ("MedSans-BoldItalic", "segoeuiz.ttf")]:
    pdfmetrics.registerFont(TTFont(name, str(fonts / file)))
pdfmetrics.registerFontFamily("MedSans", normal="MedSans", bold="MedSans-Bold", italic="MedSans-Italic", boldItalic="MedSans-BoldItalic")
pdfmetrics.registerFont(TTFont("MedMono", str(fonts / ("consola.ttf" if (fonts / "consola.ttf").exists() else "segoeui.ttf"))))
rl_config.warnOnMissingFontGlyphs = 1
styles = {
    "body": ParagraphStyle("body", fontName="MedSans", fontSize=9.5, leading=14.2, textColor=INK, spaceAfter=6.5, splitLongWords=True, allowWidows=0, allowOrphans=0),
    "h1": ParagraphStyle("h1", fontName="MedSans-Bold", fontSize=24, leading=29, textColor=NAVY, spaceBefore=8, spaceAfter=15, keepWithNext=True),
    "h2": ParagraphStyle("h2", fontName="MedSans-Bold", fontSize=16.5, leading=21, textColor=NAVY, spaceBefore=13, spaceAfter=10, keepWithNext=True),
    "h3": ParagraphStyle("h3", fontName="MedSans-Bold", fontSize=11.3, leading=16, textColor=TEAL, spaceBefore=10, spaceAfter=6, keepWithNext=True),
    "cell": ParagraphStyle("cell", fontName="MedSans", fontSize=8.5, leading=12.4, textColor=INK, splitLongWords=True, allowWidows=1, allowOrphans=1),
    "th": ParagraphStyle("th", fontName="MedSans-Bold", fontSize=8.6, leading=12.3, textColor=colors.white, splitLongWords=True),
    "small": ParagraphStyle("small", fontName="MedSans", fontSize=8, leading=11.6, textColor=MUTED, spaceAfter=6, splitLongWords=True),
    "code": ParagraphStyle("code", fontName="MedMono", fontSize=7.6, leading=10.8, textColor=NAVY, backColor=LIGHT, borderPadding=8, spaceBefore=4, spaceAfter=9, splitLongWords=True),
    "cover_title": ParagraphStyle("cover_title", fontName="MedSans-Bold", fontSize=34, leading=40, textColor=NAVY, spaceAfter=17),
    "cover_sub": ParagraphStyle("cover_sub", fontName="MedSans", fontSize=15, leading=23, textColor=MUTED, spaceAfter=18),
    "cover_note": ParagraphStyle("cover_note", fontName="MedSans", fontSize=10.5, leading=17, textColor=INK, spaceAfter=12),
}
styles["bullet"] = ParagraphStyle("bullet", parent=styles["body"], leftIndent=13, firstLineIndent=0, bulletIndent=1, spaceAfter=5)
references, reference_order = {}, []
heading_index = link_occurrences = 0

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def reference(target, parent, label):
    global link_occurrences
    link_occurrences += 1
    raw = unquote(target.strip("<>"))
    if re.match(r"https?://", raw):
        key, path = raw, None
    else:
        path = (parent / raw.split("#", 1)[0]).resolve()
        if not path.is_file() or not path.is_relative_to(ROOT):
            raise ValueError("Unresolved source: " + target)
        key = path.relative_to(ROOT).as_posix()
    if key not in references:
        references[key] = {"id": f"E{len(reference_order)+1:03}", "path": key, "labels": [], "sha256": sha(path) if path else None}
        reference_order.append(key)
    entry = references[key]
    if label not in entry["labels"]:
        entry["labels"].append(label)
    return entry["id"]

def inline(text, parent):
    saved = []
    def link(match):
        label, target = match.groups()
        eid = reference(target, parent, label)
        token = f"ZZLINKTOKEN{len(saved)}ZZ"
        display = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", escape(label))
        saved.append(f'<link href="#ref_{eid}" color="#117C80">{display} [{eid}]</link>')
        return token
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", link, text)
    result = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", escape(text))
    result = re.sub(TICK + "([^" + TICK + "]+)" + TICK, r'<font name="MedMono" size="8.4">\1</font>', result)
    for i, value in enumerate(saved):
        result = result.replace(f"ZZLINKTOKEN{i}ZZ", value)
    return result

def para(text, parent=PACKET, style="body"):
    return Paragraph(inline(text, parent), styles[style])

def heading(text, level=2):
    global heading_index
    heading_index += 1
    p = Paragraph(escape(text), styles["h1" if level == 1 else "h2" if level == 2 else "h3"])
    p.bookmark, p.heading_level, p.heading_text = f"section_{heading_index}", level, text
    return p

class DependencyDiagram(Flowable):
    def __init__(self):
        Flowable.__init__(self)
        self.width, self.height = WIDTH, 233
    def draw(self):
        c = self.canv
        c.setFillColor(LIGHT)
        c.roundRect(0, 0, self.width, self.height, 8, fill=1, stroke=0)
        c.setFont("MedSans-Bold", 10)
        c.setFillColor(NAVY)
        c.drawString(14, 213, "DELIVERY DEPENDENCIES")
        nodes = [(151,166,190,31,"S1  Study / source identity"),(16,105,106,32,"S2  Sales"),(132,105,106,32,"S3  ABC / priority"),(248,105,106,32,"S4  Forecast"),(364,105,106,32,"S6  Scenarios"),(151,56,190,31,"S7  Integrated verification"),(151,12,190,30,"S8  Study review packet")]
        c.setStrokeColor(TEAL)
        c.setLineWidth(1)
        c.line(246,166,246,151)
        c.line(69,151,417,151)
        for x in (69,185,301,417):
            c.line(x,151,x,138)
            c.line(x,105,x,96)
        c.line(69,96,417,96)
        c.line(246,96,246,87)
        c.line(246,56,246,42)
        for x,y,w,h,label in nodes:
            strong = label.startswith(("S1","S7","S8"))
            c.setFillColor(TEAL if strong else colors.white)
            c.roundRect(x,y,w,h,5,fill=1,stroke=1)
            c.setFillColor(colors.white if strong else NAVY)
            c.setFont("MedSans-Bold",8.7)
            c.drawCentredString(x+w/2,y+h/2-3,label)
        c.setFillColor(MUTED)
        c.setFont("MedSans",7.6)
        for y,label in [(65,"S5 external lane:"),(53,"conditional on admissible"),(41,"source / as-of evidence")]:
            c.drawString(352,y,label)

class CoverageDiagram(Flowable):
    def __init__(self):
        Flowable.__init__(self)
        self.width, self.height = WIDTH,129
    def draw(self):
        c=self.canv
        c.setFillColor(LIGHT)
        c.roundRect(0,0,self.width,self.height,8,fill=1,stroke=0)
        c.setFont("MedSans-Bold",9)
        c.setFillColor(NAVY)
        c.drawString(12,109,"OBSERVED COMPANY-MONTH COVERAGE")
        missing={2017:{5,6,7,8,10},2018:{1,2},2019:{10,11,12}}
        for ix,year in enumerate(range(2017,2027)):
            x=15+ix*47
            c.setFillColor(NAVY)
            c.setFont("MedSans-Bold",7.6)
            c.drawCentredString(x+14,89,str(year))
            for month in range(1,13):
                r,col=divmod(month-1,3)
                color=TEAL if month not in missing.get(year,set()) else colors.HexColor("#D5A24E")
                if year==2026 and month>9:color=colors.HexColor("#DCE4E7")
                c.setFillColor(color)
                c.roundRect(x+col*9,72-r*11,7,7,1,fill=1,stroke=0)
            count=12-len(missing.get(year,set())) if year<2026 else 9
            c.setFont("MedSans",7.1)
            c.setFillColor(MUTED)
            c.drawCentredString(x+13,27,f"{count}/{'12' if year<2026 else '9'}")
        for x,label,color in [(14,"Observed month",TEAL),(157,"Missing source month",colors.HexColor("#D5A24E")),(337,"Outside study cutoff",colors.HexColor("#DCE4E7"))]:
            c.setFillColor(color);c.rect(x,10,7,7,fill=1,stroke=0)
            c.setFillColor(MUTED);c.setFont("MedSans",7.6);c.drawString(x+11,10,label)

def table(rows,parent):
    n=len(rows[0])
    ratios={2:[.29,.71],3:[.20,.42,.38],4:[.18,.23,.29,.30]}.get(n,[1/n]*n)
    data=[[Paragraph(inline(cell.strip(),parent),styles["th" if i==0 else "cell"]) for cell in row] for i,row in enumerate(rows)]
    t=LongTable(data,colWidths=[WIDTH*r for r in ratios],repeatRows=1,hAlign="LEFT",splitByRow=1,splitInRow=1,spaceAfter=11,cornerRadii=[4,4,0,0])
    t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),NAVY),("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white,LIGHT]),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),8),("RIGHTPADDING",(0,0),(-1,-1),8),("TOPPADDING",(0,0),(-1,-1),8),("BOTTOMPADDING",(0,0),(-1,-1),8),("LINEBELOW",(0,0),(-1,0),.5,NAVY),("LINEBELOW",(0,1),(-1,-1),.25,LINE)]))
    return t

def markdown(body,parent,backlog=False):
    flow=[];lines=body.splitlines();i=0
    while i<len(lines):
        line=lines[i].strip()
        if not line:i+=1;continue
        if line.startswith(("~~~",TICK*3)):
            fence,language=line[:3],line[3:].strip();block=[];i+=1
            while i<len(lines) and not lines[i].strip().startswith(fence):block.append(lines[i]);i+=1
            if language=="mermaid":flow += [CondPageBreak(250),DependencyDiagram(),Spacer(1,10)]
            else:
                for raw in block:
                    if raw:
                        wrapped=textwrap.wrap(raw,width=104,subsequent_indent="    ",break_long_words=True,break_on_hyphens=False) or [""]
                        flow.append(Paragraph("<br/>".join(escape(x).replace(" ","&nbsp;") for x in wrapped),styles["code"]))
            i+=1;continue
        match=re.match(r"^(#{1,4})\s+(.+)$",line)
        if match:
            level,text=len(match[1]),match[2]
            if level==1:i+=1;continue
            if backlog and level==2 and re.match(r"(?:9|1[0-6])\.",text):flow.append(CondPageBreak(240))
            elif level==2:flow.append(CondPageBreak(140))
            flow.append(heading(text,level));i+=1;continue
        if line.startswith("|"):
            rows=[]
            while i<len(lines) and lines[i].strip().startswith("|"):
                cells=lines[i].strip().strip("|").split("|")
                if not all(re.fullmatch(r"\s*:?-+:?\s*",c) for c in cells):rows.append(cells)
                i+=1
            if rows:flow.append(table(rows,parent))
            continue
        bullet=re.match(r"^[-*]\s+(.+)$",line);ordered=re.match(r"^(\d+)\.\s+(.+)$",line)
        if bullet:p=Paragraph(inline(bullet[1],parent),styles["bullet"],bulletText="•")
        elif ordered:p=Paragraph(inline(ordered[2],parent),styles["bullet"],bulletText=ordered[1]+".")
        else:
            content=[line]
            pattern=r"^(?:#|\||~~~|"+TICK*3+r"|[-*]\s|\d+\.\s)"
            while i+1<len(lines) and lines[i+1].strip() and not re.match(pattern,lines[i+1].strip()):i+=1;content.append(lines[i].strip())
            p=para(" ".join(content),parent)
        flow.append(p);i+=1
    return flow

class PlanDocument(BaseDocTemplate):
    def afterFlowable(self,f):
        if hasattr(f,"bookmark"):
            self.canv.bookmarkPage(f.bookmark)
            if f.heading_level<=2 and f.heading_text!="Contents":
                self.canv.addOutlineEntry(f.heading_text,f.bookmark,level=0,closed=False)
                self.notify("TOCEntry",(0,f.heading_text,self.page,f.bookmark))

def body_page(c,doc):
    c.saveState();c.setStrokeColor(LINE);c.setLineWidth(.6)
    c.line(LEFT,PAGE_H-15.8*mm,PAGE_W-RIGHT,PAGE_H-15.8*mm)
    c.setFillColor(TEAL);c.setFont("MedSans-Bold",8);c.drawString(LEFT,PAGE_H-12.7*mm,"MEDSHIELD")
    c.setFillColor(MUTED);c.setFont("MedSans",7.6);c.drawRightString(PAGE_W-RIGHT,PAGE_H-12.7*mm,"IMPLEMENTATION PLAN  |  02 NOVEMBER 2026")
    c.line(LEFT,13.6*mm,PAGE_W-RIGHT,13.6*mm);c.drawString(LEFT,9.5*mm,"Study scope: recorded sales, 2017 to September 2026")
    c.drawRightString(PAGE_W-RIGHT,9.5*mm,str(doc.page));c.restoreState()

def cover_page(c,doc):
    c.saveState();c.setFillColor(LIGHT);c.rect(0,0,PAGE_W,PAGE_H,fill=1,stroke=0)
    c.setFillColor(TEAL);c.rect(0,PAGE_H-13*mm,PAGE_W,13*mm,fill=1,stroke=0)
    c.setFillColor(NAVY);c.setFont("MedSans-Bold",11);c.drawString(LEFT,PAGE_H-34*mm,"MEDSHIELD  /  STUDY DELIVERY")
    c.setFillColor(TEAL);c.rect(LEFT,31*mm,42,3,fill=1,stroke=0)
    c.setFillColor(MUTED);c.setFont("MedSans",8.2);c.drawString(LEFT,24*mm,"Prepared 2 November 2026  |  Version 1.1  |  Repository-grounded planning")
    c.restoreState()

def build():
    OUTPUT.parent.mkdir(parents=True,exist_ok=True)
    prior=json.loads((PACKET/"verification.json").read_text())
    drift=[x["path"] for x in prior["evidence_sha256"] if not (ROOT/x["path"]).is_file() or sha(ROOT/x["path"])!=x["sha256"]]
    if drift:raise ValueError("Bound evidence drift: "+repr(drift))
    base=BASE.read_text(encoding="utf-8").replace("### Fresh checks performed for this assessment","### Retained checks from the earlier assessment")
    backlog=BACKLOG.read_text(encoding="utf-8")
    doc=PlanDocument(str(OUTPUT),pagesize=A4,leftMargin=LEFT,rightMargin=RIGHT,topMargin=TOP,bottomMargin=BOTTOM,title="MedShield Detailed Implementation Plan and Feasibility Assessment",author="MedShield Study Planning",subject="Five-objective feasibility, detailed work packages and verification",pageCompression=1,allowSplitting=1)
    frame=Frame(LEFT,BOTTOM,WIDTH,PAGE_H-TOP-BOTTOM,leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0,id="main")
    doc.addPageTemplates([PageTemplate(id="Cover",frames=[frame],onPage=cover_page),PageTemplate(id="Body",frames=[frame],onPage=body_page)])
    story=[Spacer(1,95),Paragraph("Detailed<br/>implementation plan",styles["cover_title"]),Paragraph("Feasibility assessment and delivery roadmap<br/>for the MedShield study",styles["cover_sub"]),Spacer(1,18),Paragraph("<b>Five objectives. Eight work packages.</b><br/>A practical route from existing implementation to a traceable, evaluated decision-support study.",styles["cover_note"]),Spacer(1,18),table([["Study window","Evidence basis","Execution scope"],["2017 to September 2026","Current repository, retained source/model artifacts and bounded checks","Diagnostics, prioritization, forecasting, scenarios and dashboard closeout"]],PACKET),Spacer(1,14),Paragraph("Includes task-level actions, dependencies, owners, proposed sequencing, data contracts, scenario cases, acceptance criteria, risks and source references.",styles["cover_note"]),NextPageTemplate("Body"),PageBreak(),heading("Contents",1)]
    toc=TableOfContents()
    toc.levelStyles=[ParagraphStyle("toc0",fontName="MedSans",fontSize=9.3,leading=13.5,textColor=NAVY,spaceBefore=0,leftIndent=0,firstLineIndent=0)]
    toc.dotsMinLevel=0
    story += [toc,PageBreak(),heading("Reader guide and document control",2)]
    story += [
        para("This PDF expands the earlier repository-grounded assessment into an implementable study delivery plan. Technical Writer is accountable for this document; the earlier assessment retains its Orchestrator and supporting-worker ownership."),
        para("The factual baseline and earlier test results are retained from the 2 November 2026 assessment. This PDF creation did not rerun the 100 passing core tests, repair the supplemental HTTP failures, query live sources, fit models or change application code. Fresh document checks cover source hashes, references, PDF structure/text and rendered-page layout."),
        para("Sections 1-7 contain the assessed feasibility and original closeout roadmap. Sections 8-20 provide the expanded execution backlog and reviewer tools. All schedules, new contract examples and proposed tasks are planning recommendations; they are not implementation receipts."),
        CoverageDiagram(),Spacer(1,10),
        para("The source register at the end contains repository-relative file/data citations and hash identities where available. Bracketed E-reference links jump to those entries. The original working directory is C:/Users/Adrian/projects/medshield-dss-migration-20261030."),
        para("The supplied five-objective wording controls this plan. Older original-paper clause scorecards remain separately scoped. Test success, a candidate result and an entered scenario retain their individual acceptance limits."),
        PageBreak(),heading("Study objectives - supplied wording",2)]
    objectives=[
        "To analyze MedShield's recorded sales performance from 2017 to September 2026 using financial summaries, matched-period year-over-year comparisons, and STL decomposition where sufficient historical data are available, to identify sales trends, seasonal patterns, and regional differences through the Sales Diagnostic module.",
        "To identify products and delivery areas that warrant commercial review using recorded sales, revenue contribution, matched-period growth, Pareto analysis, and descriptive ABC classification, supported by a comparative evaluation of baseline and XGBoost ABC classifiers through the Product and Area Prioritization modules.",
        "To evaluate the forecasting performance of baseline and selected statistical and machine-learning models on supported sales series and a documented product-unit pilot using time-ordered historical evaluation, error metrics, and external variables where valid data are available, and to present the results and limitations through the Forecast Modeling module.",
        "To develop and evaluate procurement planning scenarios using explicitly entered inventory, demand, cost, lead-time, and expiry assumptions through EOQ, ROP, weighted integer-pack allocation, and dated supply-feasibility checks, to compare budget use, demand coverage, and potential expiry exposure through the Prescriptive Planning module.",
        "To integrate sales diagnostics, product prioritization, area prioritization, forecast evaluation, and prescriptive planning into a decision-support dashboard that provides filters, source provenance, data-availability notices, exportable results, and evidence-based review recommendations to support MedShield's sales and inventory planning."]
    for i,text in enumerate(objectives,1):story.append(para(f"**Objective {i}.** {text}"))
    story += [PageBreak(),heading("Part I - Feasibility and assessed baseline",1)]
    story += markdown(base,BASE.parent)
    story += [PageBreak(),heading("Part II - Detailed implementation work packages",1)]
    story += markdown(backlog,BACKLOG.parent,backlog=True)
    story += [PageBreak(),heading("Source and evidence register",2),para("References resolve to the inspected local repository. A code path shows implementation evidence; a retained JSON/CSV or verification receipt shows its particular dataset/run/check. A file hash binds bytes and does not itself establish analytical correctness. Local source paths may be unavailable when the PDF is opened on a different machine.",style="small")]
    for key in reference_order:
        item=references[key]
        group=[Paragraph(f'<a name="ref_{item["id"]}"/><b>[{item["id"]}]</b> '+escape(item["path"]),styles["small"]),
               Paragraph("Cited as: "+escape("; ".join(item["labels"])),styles["small"])]
        if item["sha256"]:group.append(Paragraph("SHA-256: "+item["sha256"],styles["small"]))
        group.append(Spacer(1,3))
        story.append(KeepTogether(group))
    story += [heading("Document production and limitations",2),
        para("This document was produced with the repository's Technical Writer/documentation, technology-stack, analytics and testing guidance and the PDF skill. Existing assessment sources and application files were preserved. The expanded backlog is proposed work."),
        para("The original audit retained 100 passing core tests, five passing isolated UI-contract commands, 3,644 independent model assertions and five supplemental temporary-localhost HTTP failures across two other runs. The failures and interrupted retries remain unresolved evidence. This PDF does not recertify the current live application, source, model, procurement, publication or academic acceptance."),
        para("PDF delivery checks: verify the generated page count, readable text/currency, navigation/references and render every page for visual review. A separate production receipt records actual completion of those checks after the PDF is built.")]
    doc.multiBuild(story)
    manifest={"generated_at":datetime.now(timezone(timedelta(hours=8))).isoformat(),"timezone":"Asia/Manila","output":str(OUTPUT),"pdf_sha256":sha(OUTPUT),"base_sha256":sha(BASE),"backlog_sha256":sha(BACKLOG),"prior_assessment_verification":prior["checked_at"],"bound_source_drift":drift,"reference_count":len(reference_order),"link_occurrences":link_occurrences,"references":[references[k] for k in reference_order],"application_tests_rerun_for_pdf":False,"runtime_dependencies":"reportlab 5.1.0; embedded Segoe UI; Poppler for subsequent rendering"}
    (HERE/"build-manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:manifest[k] for k in ["output","pdf_sha256","reference_count","link_occurrences","bound_source_drift"]},indent=2))

if __name__=="__main__":build()
