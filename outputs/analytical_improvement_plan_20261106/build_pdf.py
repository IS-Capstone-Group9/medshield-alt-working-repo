"""Builds the analytical improvement plan PDF from the text below and retained figures.

Run from the repository root, after build_charts.py:
    python -X utf8 outputs/analytical_improvement_plan_20261106/build_pdf.py
"""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as rl_canvas
from reportlab.platypus import (BaseDocTemplate, CondPageBreak, Frame, Image, KeepTogether, NextPageTemplate, PageBreak,
                                PageTemplate, Paragraph, Spacer, Table, TableStyle)
from reportlab.platypus.tableofcontents import TableOfContents

ROOT = Path.cwd()
HERE = ROOT / 'outputs/analytical_improvement_plan_20261106'
FIG = HERE / 'figures'
OUT = ROOT / 'output/pdf/MedShield_Analytical_Improvement_Plan_2026-11-06.pdf'

pdfmetrics.registerFont(TTFont('Body', 'C:/Windows/Fonts/segoeui.ttf'))
pdfmetrics.registerFont(TTFont('Body-Bold', 'C:/Windows/Fonts/segoeuib.ttf'))
pdfmetrics.registerFont(TTFont('Body-Italic', 'C:/Windows/Fonts/segoeuii.ttf'))
pdfmetrics.registerFont(TTFont('Semi', 'C:/Windows/Fonts/seguisb.ttf'))
pdfmetrics.registerFontFamily('Body', normal='Body', bold='Body-Bold', italic='Body-Italic', boldItalic='Body-Bold')

NAVY = colors.HexColor('#0f2133')
INK = colors.HexColor('#1f2d3a')
MUTED = colors.HexColor('#566372')
LINE = colors.HexColor('#d6dbe2')
WASH = colors.HexColor('#f3f5f8')
AMBER = colors.HexColor('#d98a00')
AMBER_WASH = colors.HexColor('#fdf5e6')
BLUE_WASH = colors.HexColor('#eaf2fb')

W, H = A4
MARGIN = 19 * mm
CONTENT = W - 2 * MARGIN

S = dict(
    body=ParagraphStyle('body', fontName='Body', fontSize=9.7, leading=14.2, textColor=INK, spaceAfter=6, alignment=TA_LEFT),
    lead=ParagraphStyle('lead', fontName='Body', fontSize=10.6, leading=15.4, textColor=INK, spaceAfter=7),
    h1=ParagraphStyle('h1', fontName='Body-Bold', fontSize=16.5, leading=21, textColor=NAVY, spaceBefore=2, spaceAfter=8),
    h2=ParagraphStyle('h2', fontName='Semi', fontSize=11.4, leading=15, textColor=NAVY, spaceBefore=10, spaceAfter=4),
    h3=ParagraphStyle('h3', fontName='Semi', fontSize=9.8, leading=13.4, textColor=NAVY, spaceBefore=6, spaceAfter=2),
    cell=ParagraphStyle('cell', fontName='Body', fontSize=8, leading=10.9, textColor=INK),
    cellb=ParagraphStyle('cellb', fontName='Semi', fontSize=8, leading=10.9, textColor=NAVY),
    head=ParagraphStyle('head', fontName='Semi', fontSize=8, leading=10.6, textColor=colors.white),
    cap=ParagraphStyle('cap', fontName='Body', fontSize=8, leading=11, textColor=MUTED, spaceAfter=8),
    figt=ParagraphStyle('figt', fontName='Semi', fontSize=9.4, leading=12.6, textColor=NAVY, spaceBefore=6, spaceAfter=3),
    bullet=ParagraphStyle('bullet', fontName='Body', fontSize=9.7, leading=14, textColor=INK, leftIndent=11, bulletIndent=1, spaceAfter=3.5),
    call=ParagraphStyle('call', fontName='Body', fontSize=9.2, leading=13.2, textColor=INK),
    tilev=ParagraphStyle('tilev', fontName='Body-Bold', fontSize=15, leading=19, textColor=NAVY),
    tilel=ParagraphStyle('tilel', fontName='Body', fontSize=7.9, leading=10.6, textColor=MUTED),
    title=ParagraphStyle('title', fontName='Body-Bold', fontSize=28, leading=33, textColor=NAVY, spaceAfter=10),
    sub=ParagraphStyle('sub', fontName='Body', fontSize=13, leading=18.5, textColor=MUTED, spaceAfter=20),
    eyebrow=ParagraphStyle('eyebrow', fontName='Semi', fontSize=10, leading=13, textColor=AMBER, spaceAfter=10),
    meta=ParagraphStyle('meta', fontName='Body', fontSize=9.2, leading=13.4, textColor=INK),
    toc=ParagraphStyle('toc', fontName='Body', fontSize=9.8, leading=17, textColor=INK),
)


def P(text, style='body'):
    return Paragraph(text, S[style])


def B(items, style='bullet'):
    return [Paragraph(t, S[style], bulletText='•') for t in items]


def table(rows, widths, head=True, first_bold=True, repeat=1, zebra=False):
    total = sum(widths)
    widths = [w / total * CONTENT for w in widths]
    data = []
    for i, row in enumerate(rows):
        out = []
        for j, c in enumerate(row):
            if head and i == 0:
                out.append(Paragraph(c, S['head']))
            elif j == 0 and first_bold:
                out.append(Paragraph(c, S['cellb']))
            else:
                out.append(Paragraph(c, S['cell']))
        data.append(out)
    t = Table(data, colWidths=widths, repeatRows=repeat if head else 0)
    st = [('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5),
          ('TOPPADDING', (0, 0), (-1, -1), 3.6), ('BOTTOMPADDING', (0, 0), (-1, -1), 4.2),
          ('LINEBELOW', (0, 0), (-1, -1), .45, LINE), ('LINEBEFORE', (0, 0), (0, -1), .45, LINE),
          ('LINEAFTER', (-1, 0), (-1, -1), .45, LINE), ('LINEABOVE', (0, 0), (-1, 0), .45, LINE)]
    if head:
        st += [('BACKGROUND', (0, 0), (-1, 0), NAVY)]
    t.setStyle(TableStyle(st))
    return t


def brief(rows):
    return table(rows, [22, 78], head=False)


def callout(title, text, wash=BLUE_WASH, bar=NAVY):
    t = Table([[[Paragraph(title, S['h3']), Paragraph(text, S['call'])]]], colWidths=[CONTENT])
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), wash), ('LINEBEFORE', (0, 0), (0, -1), 2.6, bar),
                           ('LEFTPADDING', (0, 0), (-1, -1), 10), ('RIGHTPADDING', (0, 0), (-1, -1), 9),
                           ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 8)]))
    return t


def tiles(items):
    n = len(items)
    cell = []
    for value, label in items:
        cell.append([Paragraph(value, S['tilev']), Paragraph(label, S['tilel'])])
    t = Table([cell], colWidths=[CONTENT / n] * n)
    t.setStyle(TableStyle([('BOX', (0, 0), (-1, -1), .45, LINE), ('INNERGRID', (0, 0), (-1, -1), .45, LINE),
                           ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 7),
                           ('RIGHTPADDING', (0, 0), (-1, -1), 6), ('TOPPADDING', (0, 0), (-1, -1), 6),
                           ('BOTTOMPADDING', (0, 0), (-1, -1), 8), ('BACKGROUND', (0, 0), (-1, -1), WASH)]))
    return t


def figure(name, title, caption, width=None):
    from PIL import Image as PILImage
    path = FIG / name
    w, h = PILImage.open(path).size
    width = width or CONTENT
    img = Image(str(path), width=width, height=width * h / w)
    return KeepTogether([Paragraph(title, S['figt']), img, Spacer(1, 2), Paragraph(caption, S['cap'])])


class Numbered(rl_canvas.Canvas):
    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self._saved = []

    def showPage(self):
        self._saved.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        total = len(self._saved)
        for state in self._saved:
            self.__dict__.update(state)
            if self._pageNumber > 1:
                self.setFont('Body', 7.8)
                self.setFillColor(MUTED)
                self.drawString(MARGIN, 11 * mm, 'Proposed plan, 6 November 2026. No model activated; no accuracy improvement claimed.')
                self.drawRightString(W - MARGIN, 11 * mm, f'Page {self._pageNumber} of {total}')
            super().showPage()
        super().save()


def later(c, doc):
    c.saveState()
    c.setFont('Semi', 7.8)
    c.setFillColor(MUTED)
    c.drawString(MARGIN, H - 12.5 * mm, 'MedShield DSS')
    c.setFont('Body', 7.8)
    c.drawRightString(W - MARGIN, H - 12.5 * mm, 'Analytical Improvement and Model Accuracy Plan')
    c.setStrokeColor(LINE)
    c.setLineWidth(.5)
    c.line(MARGIN, H - 14.5 * mm, W - MARGIN, H - 14.5 * mm)
    c.restoreState()


class Doc(BaseDocTemplate):
    def afterFlowable(self, flowable):
        if isinstance(flowable, Paragraph) and flowable.style.name == 'h1':
            text = flowable.getPlainText()
            key = f'h{self.seq.nextf("h")}'
            self.canv.bookmarkPage(key)
            self.canv.addOutlineEntry(text, key, 0, 0)
            self.notify('TOCEntry', (0, text, self.page, key))


doc = Doc(str(OUT), pagesize=A4, leftMargin=MARGIN, rightMargin=MARGIN, topMargin=20 * mm, bottomMargin=17 * mm,
          title='MedShield Analytical Improvement and Model Accuracy Plan',
          author='MedShield capstone team', subject='Implementation plan for descriptive, diagnostic, predictive and prescriptive analytics',
          creator='MedShield analytical plan build script')
from reportlab.lib.sequencer import Sequencer

doc.seq = Sequencer()
frame = Frame(MARGIN, 17 * mm, CONTENT, H - 37 * mm, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
cover_frame = Frame(MARGIN, 20 * mm, CONTENT, H - 45 * mm, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
doc.addPageTemplates([PageTemplate(id='cover', frames=[cover_frame]), PageTemplate(id='main', frames=[frame], onPage=later)])

s = []

# ---------- Cover
s += [Spacer(1, 30 * mm), P('MEDSHIELD DSS  ·  IMPLEMENTATION PLAN', 'eyebrow'),
      P('Analytical Improvement and Model Accuracy Plan', 'title'),
      P('How to assess and improve the descriptive, diagnostic, predictive and prescriptive analytics with the data already in the system, under the proposed objectives SO1–SO5.', 'sub')]
s.append(table([
    ['Date and version', '6 November 2026 · Version 1.0'],
    ['Written for', 'The MedShield capstone team: model owner, data steward, catalog owner, backend, frontend and QA leads. Sections 1, 2 and 10 are also suitable for the adviser and the client.'],
    ['Data basis', 'Original itemized sales, Contracts excluded. Dataset e87cae21…ff10, Delta version 0, January 2017–September 2026, 107 of 117 calendar months observed.'],
    ['Accountable role', 'Orchestrator, with Data Analyst, BI Specialist and Business Analyst responsibilities performed sequentially. Self-reviewed; no independent reviewer.'],
], [24, 76], head=False))
s += [Spacer(1, 7 * mm), callout('Status of this document',
      'This is a plan. It fits no forecasting or classification model and activates nothing. Its new numbers come from a read-only profile of already inspected data and are hypotheses to test, not accuracy results. The proposed objectives still await an adviser decision, so original-objective coverage stays at 12.5/33 = 37.9%. The 25/25 proposed-scope score is delivery credit and is a separate scale.',
      AMBER_WASH, AMBER)]
s += [NextPageTemplate('main'), PageBreak()]

# ---------- TOC
s.append(Paragraph('Contents', ParagraphStyle('tocH', parent=S['h1'], spaceAfter=10)))
toc = TableOfContents()
toc.levelStyles = [S['toc']]
toc.dotsMinLevel = 0
s += [toc, PageBreak()]

# ---------- 1 Summary
s.append(P('1. Summary', 'h1'))
s.append(P('MedShield’s models are well tested and honestly reported, but none is accurate enough to plan from yet. On 6 November, 75 new comparisons across 15 series-and-lead combinations found no method that beats a plain three- or six-month average. Trying more model families on the same monthly series is unlikely to change that, so this plan does something else.', 'lead'))
s.append(tiles([
    ('0 of 75', 'candidate comparisons met the win rule on 6 November'),
    ('2.6% → 44.6%', '231 large documents, 2.6% of all documents, carry 44.6% of net sales'),
    ('48% → 98%', 'share of workbook-stated sales in the models’ series, 2024–25 against 2026'),
    ('35–61%', 'of each year’s A-class labels had no sales the year before'),
]))
s.append(Spacer(1, 7))
s.append(P('A read-only profile of the sales ledger, made for this plan, shows where the error comes from:'))
s += B([
    '<b>A few large documents drive the swings.</b> About 77% of the month-to-month variation comes from how large the average delivery document is. Only 10% comes from how many documents there are. Removing the GOVERNMENT label alone barely helps, because HOSPITAL is just as lumpy.',
    '<b>The sales series changed under the models.</b> The itemized series behind the forecasts holds about 48% of workbook-stated sales in 2024 and 2025, but 98.5% in 2026. The rest is contract rows and rows with no product label. So the “2024 dip” and much of the “2026 jump” are recording effects. A consistent series cuts 2026 bias from −27.7% to −0.5%, though it does not lower WAPE. All of 2026 is also still unreviewed.',
    '<b>Product labels break the ABC history.</b> A label that sold well last year often does not reappear under the same text. No classifier that learns from history can detect a label with no history. A rough brand grouping cuts the unseen share to 20–39%, which suggests much of the churn is naming, not new products.',
])
s.append(P('The plan therefore makes three moves, in this order:'))
s.append(table([
    ['Move', 'What changes', 'Why it should work'],
    ['1. Fix the inputs', 'Agree one consistent sales series, review 2026 and the 651 no-product rows, and build a reviewed product-family map.', 'Models learn from and score against these inputs. Consistency removes most recent bias, and product identity sets the ABC ceiling.'],
    ['2. Forecast what can be forecast', 'Separate base sales from large documents, report multi-month totals, publish ranges, and treat large documents as events with a size and a likelihood.', 'Base sales are calmer: 38.4% WAPE against 49.7% for the company at one month, and 27.5% for a 3-month total.'],
    ['3. Turn error into a decision', 'Every layer ends in a named review action, an owner and a stated limit. Planning scenarios read a demand range, not one number.', 'A wide range is still useful if the reader knows what to do with it. A single number with hidden error is not.'],
], [21, 44, 35]))
s.append(Spacer(1, 7))
s.append(callout('What this plan does not promise',
    'A month-level error of 10–15% is not reachable with the current data. On 6 November, 0 of 12 series-and-horizon cells reached WAPE ≤15% with bias within ±5%. The closest were QUEZON 12-month totals (18.7%) and QUEZON 6-month and BATANGAS 3-month totals (both 19.9%). In this plan, improvement means beating a named baseline under a rule fixed in advance, or producing a calibrated range. A claim about future accuracy needs outcomes nobody has seen yet, and the first of those arrives when January 2027 closes.'))
s.append(P('First decisions needed', 'h3'))
s.append(P('Six decisions are listed in Section 15. Two matter most this week. <b>Adrian and the adviser</b> need to confirm the error-target wording: per-target error bands instead of one global 10–15% goal. <b>Adrian, the client and the source steward</b> need to choose which sales series is the official target: itemized only, or all recorded rows. Everything in the predictive section depends on that answer.'))

# ---------- 2 Objectives
s.append(PageBreak())
s.append(P('2. New objectives and what “better” means', 'h1'))
s.append(P('This plan follows the proposed objectives in the Chapter 1–5 objective guide and the evidence matrix. They shift the study from guaranteeing demand and wastage outcomes to evaluating what the recorded data can support. <b>Adviser approval is not recorded</b> (gate G1), so the original objectives stay in force and are not reinterpreted here.'))
s.append(P('<b>Proposed general objective.</b> To develop and evaluate a decision-support dashboard for MedShield that integrates recorded-sales diagnostics, product and delivery-area prioritization, historical forecast-performance evaluation, and explicitly assumed procurement planning scenarios to support evidence-based sales and inventory-planning review.'))
s.append(table([
    ['ID', 'Proposed objective (shortened)', 'Layers', 'What this plan adds'],
    ['SO1', 'Analyze recorded sales, 2017 to September 2026, using financial summaries, matched-period comparisons and STL, to identify trends, seasonal patterns and delivery-area differences.', 'Descriptive, diagnostic', 'Source trust, document-size view, count-and-size bridge, level-shift finding'],
    ['SO2', 'Identify products and delivery areas for commercial review using sales, contribution, matched growth, Pareto and descriptive ABC, supported by baseline versus XGBoost ABC evaluation.', 'Descriptive, predictive, some diagnostic', 'Reviewed family grain, revenue-capture metric, in-year watchlist'],
    ['SO3', 'Evaluate baseline, statistical and machine-learning forecasts on supported sales series and a product-unit pilot, using time-ordered evaluation, error metrics and external variables where valid.', 'Predictive', 'Decision-matched targets, base-plus-event forecast, ranges, one pooled ML test, external test if gated inputs clear'],
    ['SO4', 'Develop and evaluate procurement scenarios from entered assumptions using EOQ, ROP, weighted integer-pack allocation and dated feasibility, comparing budget, coverage and expiry exposure.', 'Prescriptive', 'Range-driven scenarios, error-to-decision translation, real-data review priority, large-order stress test'],
    ['SO5', 'Integrate the five modules into a dashboard with filters, provenance, availability notices, exports and evidence-based review recommendations.', 'All four', 'A plain-language result card for every output, with sample size and next action'],
], [6, 49, 15, 30]))
s.append(P('What “accuracy” means in each layer', 'h2'))
s.append(P('A single accuracy number cannot cover all four layers. Each one answers a different question, so each needs its own measure. The “now” column uses recorded evidence. The “aim” column is proposed by this plan and is not an approved target.'))
s.append(table([
    ['Layer', 'Question', 'Measure of quality', 'Now', 'Aim by end of plan'],
    ['Descriptive', 'What happened, and can we trust it?', 'Reconciliation to control totals; share of value in unreviewed records', 'Totals reconcile to ₱638,015,351.53 and to workbook totals. 22.0% of net value (₱140.4M) is unreviewed. Itemized coverage runs from 48% to over 99% by year.', 'Every queue item has a disposition, or stays listed as unverified with its owner.'],
    ['Diagnostic', 'Why did it happen?', 'Change reconciled to the total; share of major swings with a documented reason', 'Contributions reconcile. 0 of 5 surge months have a confirmed business cause.', 'All 5 surge months classified as confirmed, hypothesis or unresolved.'],
    ['Predictive', 'What is likely next, and how wrong could it be?', 'Paired WAPE gain against the reference, bias, range coverage, A recall, revenue captured', '0 of 75 forecast comparisons won; 0 ABC policies won; 0 of 4 interval methods calibrated.', 'A registered win on at least one decision target, or a documented negative. A range that passes the coverage rule, or a stated reason it does not.'],
    ['Prescriptive', 'What should we review or compare?', 'Mathematical correctness, feasibility, decision trade-offs under stated assumptions', 'Solvers agree on 42 cases; 44-case casebook passes. Verified operating inputs: none.', 'Scenarios read a range. One ranked review list built on real data. One verified-input pilot if the client supplies inputs.'],
], [12, 18, 24, 23, 23]))
s.append(Spacer(1, 6))
s.append(P('<b>Keep the evidence classes separate.</b> Every output stays labelled as observed, derived, proxy, forecast or scenario. Recorded revenue is an observation. A mapped area is derived. A forecast is an evaluated estimate. A planning input is an assumption. Peso revenue is never treated as medicine demand in units, and a passing check never counts as business approval.'))

# ---------- 3 Data
s.append(P('3. Data available in the system', 'h1'))
s.append(P('“Available data” decides what can be improved. The sales ledger is rich enough for the first two layers. It has no inventory side, which limits the fourth. No new data source is required for the priority work in this plan.'))
s.append(table([
    ['Asset', 'What it holds', 'Use now', 'Limit'],
    ['Sales ledger', '40,171 itemized records. Delivery date, DR number, area or channel label, product label, quantity, CP, discount, Net CP, TP, gross margin.', 'All four layers', 'Contracts excluded; company coverage unknown; 3,343 records unreviewed; 10 months absent before 2020.'],
    ['Contract rows', '352 rows, ₱118.3M: ₱10.5M in 2020, ₱21.8M in 2024, ₱85.4M in 2025, ₱0.7M in 2026.', 'Financial totals, through the existing scope control', 'No product detail (reported NDA constraint). 42 rows are dated December 31, so month timing is weak. Overlap with itemized rows is unverified.'],
    ['Withheld rows', '651 rows with a net value but no product label, ₱32.3M, mostly GOVERNMENT, from the 2023–2025 files. Also 95 possible-duplicate rows, ₱1.7M, across 2023–2026.', 'Company totals, once reviewed', 'Not in the Gold candidates. The no-product rows are not in the 6 November review queues.'],
    ['Delivery documents', 'DR number on every eligible row in the 2020–2026 window: 8,750 positive documents, a median of 103 per month.', 'New document-size analysis', 'A DR is a delivery document, not a verified order or customer.'],
    ['Accepted product categories', 'Medicine, medical supply, medical equipment, non-medical, unclassified.', 'Category splits', 'Category only. Not a SKU, strength or pack.'],
    ['Price list and product review', '2026 list: 96 presentation rows, 87 with complete prices. 265 brand-text candidate labels already queued.', 'Leads for product-family review', '2026 only, no effective date. Cannot be a historical feature. Brand-only joins are unsafe.'],
    ['Delivery-area mapping', 'Nine supported delivery labels with coverage.', 'Area review and area forecasts', 'GOVERNMENT and HOSPITAL are channels, not places, and they hold 81.7% of net sales. MIMAROPA and Bicol have too few eligible months.'],
    ['BUPIRIGHT 4 mL pilot', 'User-confirmed ampoules, HOSPITAL channel. 461 training and 250 evaluation ampoules.', 'Unit forecasts and policy replay', 'Two labels only. Not a general unit approval.'],
    ['DOH, PAGASA, NASA POWER', 'DOH 2018–2026 candidate (2026 partial); PAGASA 2017–2024 (2025 absent); NASA monthly January 2021–December 2025 for nine territory points.', 'Historical context today', 'Joins unreviewed, no issue-time vintages. Fixture metrics are workflow evidence only. NASA stays labelled as a proxy.'],
    ['Not available', 'Stock, batches and expiry, supplier lead times, ordering and holding costs, stable account IDs, dated orders and tenders, approved SKU and pack fields.', 'Assumptions only', 'Planning inputs stay entered and labelled. Requested from the client, never estimated.'],
], [17, 37, 17, 29]))

# ---------- 4 Assessment
s.append(P('4. Model assessment', 'h1'))
s.append(P('This table assesses each method on its recorded evidence. <b>Keep</b> means retain as it is. <b>Fix</b> means the method is sound but its input needs repair. <b>Extend</b> means add to it. <b>Resolve</b> means settle an open status once. <b>Stop</b> means no further tuning.'))
s.append(table([
    ['Method', 'Recorded evidence', 'Verdict', 'Next step'],
    ['DESCRIPTIVE', '', '', ''],
    ['Financial summaries, paired margin', 'Reconciled to ₱638,015,351.53. Gross margin 59.03% on margin-eligible rows (91.6% of records).', 'Keep', 'Add margin by document size.'],
    ['Matched-period YoY', 'Arithmetic is correct on common observed months, but company comparisons across 2023–2026 mix different itemized coverage.', 'Fix', 'Add a coverage notice; offer all-recorded totals (DS1).'],
    ['Pareto and descriptive ABC', 'Arithmetic verified, but on exact labels that change from year to year.', 'Fix', 'Report at reviewed family grain (DS2).'],
    ['DIAGNOSTIC', '', '', ''],
    ['Signed contributions', 'Reconcile to totals; five surge months traced by label and product.', 'Extend', 'Add count-and-size bridge (DG1).'],
    ['STL and seasonality check', 'Company strength 0.19; Kruskal–Wallis p = 0.31; Quezon 0; Batangas 0.07. No stable seasonal pattern.', 'Keep', 'Report the negative. Run the sector split (DG4). Do not use seasonal features.'],
    ['Residual anomaly ledgers', '5 CALABARZON flags; 863 source rows reconciled. No cause established.', 'Extend', 'Add business reasons (DG2).'],
    ['Price-volume-mix', 'Only for BUPIRIGHT: 14 rows, bridge reconciles.', 'Keep', 'Do not extend until units are reviewed.'],
    ['PREDICTIVE', '', '', ''],
    ['mean_3, mean_6', 'Reference model in all 15 rolling cells. Company one-month WAPE 49.7%, bias −10.8%.', 'Keep', 'Reference for all new tests.'],
    ['Seasonal naive', 'Never the reference in the rolling study; lowest MAE on ampoules (13.17 and 9.75, on 6 and 4 cases).', 'Keep', 'Comparator only.'],
    ['ETS, SARIMA, ridge, HistGBDT, quantile', 'Company WAPE 33–96% across scored rows. Development winner stayed best in 1 of 12 later windows.', 'Stop', 'No tuning on single series. One pooled test only (PD6).'],
    ['Robust, combination, bias-corrected recipes', '0 of 75 comparisons won. Company median and combination recipes underforecast by 19–26%.', 'Stop', 'Keep as recorded negatives.'],
    ['Prophet', 'Scored only on 24 October, on a different target, window and metric (MAPE). None qualified. Absent from the current tournament.', 'Resolve', 'Run once like-for-like or exclude in writing (PD7).'],
    ['Prior-year ABC', 'A recall 20–39% by year. Retained because nothing beats it.', 'Fix', 'Retest at family grain (PD4).'],
    ['XGBoost ABC', '2025 accuracy 63.6% against 60.7%, A detected 6/19 against 8/19, p = 0.34.', 'Fix', 'One fixed recipe at family grain (PD4).'],
    ['Rank policies R1–R3', 'R3 pooled macro-F1 +0.026, but failed A recall in 2024 and the 2025 confirmation.', 'Fix', 'Retest only at family grain.'],
    ['Prediction intervals', 'Four methods; none calibrated. Best covered 76.8% on average, with 11 of 15 cells in band.', 'Extend', 'One registered volatility-scaled retry (PD3).'],
    ['External variables', 'Synthetic fixture only. No real cohort has been evaluated.', 'Resolve', 'Gated by decision D4 (PD8).'],
    ['PRESCRIPTIVE', '', '', ''],
    ['EOQ and ROP', 'Hand-solved and enumerated; 44-case casebook, 190 assertions.', 'Keep', 'Feed demand ranges (PS2).'],
    ['Weighted integer-pack allocation', 'Exact enumeration, gateway, SciPy and PuLP agree on all 42 cases.', 'Keep', 'Rerun parity after any change.'],
    ['Dated feasibility', 'Late receipts, expiry timing and reserves behave explicitly.', 'Keep', 'None.'],
    ['Policy simulation', 'BUPIRIGHT, 27,000 runs: fill 94.35 / 97.28 / 97.61%, turnover 9.70 / 4.82 / 4.73 for P0, P1, P2. All assumed inputs.', 'Extend', 'Add a range-based policy (PS3).'],
    ['AHP and MCDA', 'Run only on a 15-item synthetic fixture.', 'Extend', 'Run on real products (PS4).'],
], [24, 44, 9, 23], repeat=1))
s.append(Spacer(1, 7))
s.append(callout('Overall verdict',
    'The portfolio is reproducible and honest, and it contains strong baselines. No model is strong enough to activate. The evidence points away from model choice as the main limit: more than a dozen recipe families have now been tried on the same monthly series. The limits are the signal in the data, the consistency of the target, the size of the test set, and the quality of the inputs. That is why the next sections work on targets and inputs before models.'))

# ---------- 5 Signal
s.append(P('5. Where the error comes from', 'h1'))
s.append(P('This section reports a new read-only profile of the ledger. It fits no model. All outcomes were already inspected by earlier studies, so these findings are hypotheses for pre-registered tests. As an independent check, the profile reproduced the 6 November company mean_6 WAPE (49.67%) and every yearly A recall from Phase 3. Method details are in Appendix C.'))
s.append(figure('f1_monthly_split.png', 'Figure 1. Large documents supply the monthly spikes',
                'Eligible signed net sales per month, January 2020–September 2026. Bars are stacked. A document is the sum of rows sharing a DR number in a month. Observed. The ₱500,000 line is a fixed round number chosen before looking at results, and needs business confirmation.'))
s.append(P('5.1 Size, not count, drives the swings', 'h2'))
s.append(P('Monthly sales equal the number of documents times their average value. Splitting the variance of log sales gives 77% to average document value, 10% to document count and 12% to their interaction. MedShield serves a fairly steady number of deliveries each month, around 103. What moves is whether a few very large ones land. The top 1% of documents hold 24.8% of positive net value and the top 5% hold 60.3%. The median document is ₱9,000.'))
s.append(P('Documents of ₱500,000 or more appear in 54 of 81 months. They are 59.0% GOVERNMENT and 35.6% HOSPITAL by value, and 72.7% medicine. Their paired gross margin is 55.4%, against 59.0% for smaller documents, measured only on rows eligible for margin. Their value rose from ₱6.8M in 2024 to ₱43.5M in 2025 and ₱84.4M in the first nine months of 2026, but read that rise with care: contract rows are outside this split, so Section 5.2 applies.'))
s.append(P('5.2 The models’ series covers different shares of sales each year', 'h2'))
s.append(P('Each source workbook states its own net sales total. No earlier reconciliation record in the repository uses those totals, so this plan checked them. For 2020–2026, every stated total reconciles to rows already in the system, to the peso, once contract rows and rows withheld for review are counted. However, forecasts and ABC use only the itemized part, and that part covers very different shares by year.'))
s.append(figure('f2_series_coverage.png', 'Figure 2. The itemized series holds under half of stated sales in 2024 and 2025',
                'Net sales by source workbook. Stated totals are source figures, not audited ones. The three parts sum to the stated total. Whether contract or withheld rows overlap itemized rows is unverified.'))
s.append(table([
    ['Workbook', 'Stated', 'Itemized', 'Contract rows', 'Withheld rows', 'Itemized share'],
    ['2020', '₱63.61M', '₱53.08M', '₱10.51M', '₱0.01M', '83.4%'],
    ['2021', '₱78.19M', '₱77.86M', 'none', '₱0.33M', '99.6%'],
    ['2022', '₱63.42M', '₱63.23M', 'none', '₱0.18M', '99.7%'],
    ['2023', '₱74.88M', '₱62.23M', 'none', '₱12.65M', '83.1%'],
    ['2024', '₱58.73M', '₱28.47M', '₱21.79M', '₱8.47M', '48.5%'],
    ['2025', '₱185.40M', '₱88.35M', '₱85.36M', '₱11.69M', '47.7%'],
    ['2026, Jan–Sep', '₱142.60M', '₱140.42M', '₱0.67M', '₱1.49M', '98.5%'],
], [20, 16, 16, 16, 16, 16]))
s.append(Spacer(1, 6))
s.append(P('<b>What this means.</b> The “2024 dip” is mainly contract and no-product rows left out of the itemized series: stated sales were ₱58.7M, not ₱28.5M. In 2026, contract rows nearly disappear (2 rows, against 223 in 2025) and itemized coverage jumps to 98.5%. One likely reading is that 2026 itemizes business that earlier years booked as contract rows. That is a hypothesis for the source steward to confirm. Either way, company year-over-year growth on the itemized series compares unlike populations from 2023 through 2026, and the dashboard’s default scope is itemized.'))
s.append(P('<b>Stated sales still rose sharply.</b> They went from ₱58.7M in 2024 to ₱185.4M in 2025, then ₱142.6M in nine months of 2026. So a real rise is possible, and DG3 must explain it. All of 2026 is also in the unreviewed export: the six unreviewed buckets sum exactly to the 2026 total, plus 16 records dated 2025 (₱220,236).'))
s.append(P('5.3 A consistent series fixes bias, not WAPE', 'h2'))
s.append(P('To measure how much this matters, the same mean_6 baseline was scored on an all-recorded series: itemized rows, contract rows and dated no-product rows. This is an arithmetic sensitivity, not a corrected total, and it selects nothing.'))
s.append(table([
    ['Target period', 'Cases', 'Itemized WAPE', 'Itemized bias', 'All-recorded WAPE', 'All-recorded bias'],
    ['All, 2022–2026', '57', '49.7%', '−10.8%', '53.3%', '−7.9%'],
    ['2022–2024', '36', '61.5%', '+13.8%', '70.6%', '+0.3%'],
    ['2025', '12', '45.3%', '−26.6%', '41.7%', '−22.2%'],
    ['2026, Jan–Sep', '9', '39.5%', '−27.7%', '44.3%', '−0.5%'],
], [22, 10, 17, 17, 17, 17]))
s.append(Spacer(1, 6))
s.append(P('This separates two problems that earlier studies treated as one. <b>Bias</b> falls to almost nothing in two of the three periods, which points to the inconsistent target as a main cause of the recent underforecast. The 2025 bias stays large, which fits a real rise that year. <b>WAPE</b> does not improve, and worsens in two of three periods, because contract rows are lumpy and 42 of them are dated December 31. A consistent series makes forecasts honest about the level. It does not make them precise. Precision is the document-size problem in Section 5.1.'))
s.append(P('5.4 Separating base sales gives a calmer series, not a free gain', 'h2'))
s.append(P('Base sales means the sum of documents under ₱500,000. On the same 57 cases, its one-month mean_6 WAPE is 38.4% with −6.4% bias, against 49.7% and −10.8% for the company. Over 3-month totals, it is 27.5% against 33.4%. This is a better number to plan routine supply from. Two cautions apply. First, splitting alone does not improve the company total: a sum of same-window averages equals the average of the sum, as the 6 November bottom-up test showed. Gains need a different treatment for large documents. Second, excluding GOVERNMENT does not do the same job (48.2%), because the issue is document size, not one channel.'))
s.append(figure('f3_error_by_target.png', 'Figure 3. Error depends heavily on what is being forecast',
                'Retrospective WAPE on inspected outcomes, using transparent baselines only: six-month average for one-month targets, trailing total for multi-month totals. Cases per bar range from 41 to 57. These are reference values for planning experiments, not achieved accuracy and not targets.'))
s.append(P('5.5 Monthly forecasts at product-label level cannot work', 'h2'))
s.append(P('Of 4,775 labels with positive sales in 2020–2026, 2,756 appear in a single month and hold 19.9% of value. Using the standard Syntetos–Boylan pattern classes, only 245 labels are smooth (9.7% of value), while lumpy labels hold 43.9%. Only 107 labels sold in 24 or more months, covering 19.1% of value. This matches the failed product-occurrence study, whose WAPE ran from 336% to 1,293%.'))
s.append(figure('f4_abc_cold_start.png', 'Figure 4. Many A-class labels have no history under the same text',
                'Left: share of actual A-class labels with no sales in the prior year. Right: A recall of the prior-year list. Retrospective. The brand grouping uses the first brand-like word in the label and exists only to size the problem. It is not a product identity: NORBIT, for example, spans two molecules in the price list.'))
s.append(P('5.6 ABC is limited by identity, not by the classifier', 'h2'))
s.append(P('If 46% of 2025’s A-class labels had no sales in 2024, then no model using prior-year history can exceed 54% recall in 2025. The ceiling was 39% in 2023. The prior-year A list captures just 25–46% of the next year’s revenue, while the true A class holds 80%. Removing punctuation and spacing changes almost nothing, so this is not a spelling problem. A rough brand grouping shrinks 4,821 keys to 2,219 and lifts revenue captured to 33–53%. That is why family review (DS2) comes before any further classifier work.'))
s.append(P('5.7 Within-month pace is possible but lower priority', 'h2'))
s.append(P('Sales arrive late in the month: a median of 18% by day 10 and 41% by day 15. Simple straight-line pacing gives WAPE of 67.7%, 43.7% and 28.8% at days 10, 15 and 20. A pacing tool would need records available during the month, and the delivery date is not a known-at date. This stays as an idea for later (see Appendix B).'))

# ---------- 6 Descriptive
s.append(P('6. Descriptive analytics plan', 'h1'))
s.append(brief([
    ['Business question', 'What did we actually sell, where and to which channel, and can we trust the number?'],
    ['Used by', 'CEO and COO, sales lead, analyst.'],
    ['Decision supported', 'Which sales level to plan from, and which months, areas and products can be relied on.'],
    ['Objectives', 'SO1 and SO2. Evidence class: observed.'],
]))
s.append(Spacer(1, 6))
s.append(table([
    ['ID', 'Work', 'Business meaning', 'Done when'],
    ['DS1', '<b>Reconcile and define one sales series.</b> Show stated, itemized, contract and withheld totals for every workbook. Review the 651 no-product rows (₱32.3M). Then work the existing queues: 5 net-measure exclusions, 87 financial, 32 quantity and 292 date checks, the 77 withheld 2026 lines, 16 backfill candidates, and the 10 absent plus 3 thin months.', 'Management gets one defensible sales figure per year, and learns whether 2025–2026 is growth or a change in recording. Every model and year-over-year comparison depends on this.', 'Reconciliation shows on the Data Source page with zero residual. Each item has a disposition, owner and date. D2 is recorded. Corrections enter as a new candidate snapshot; pinned Gold is not edited.'],
    ['DS2', '<b>Build a reviewed product-family map.</b> Rank label groups by revenue and review from the top, using the accepted master, price list and 265 existing leads. Keep different strengths and forms apart. Record reviewer, date and evidence.', 'Product rankings stop changing because a label was retyped. The team can say “this product” and mean it.', 'Reviewed families cover at least 80% of 2020–2026 positive net (proposed). Totals conserve to ₱0.01. Family is stored separately from any SKU or unit approval.'],
    ['DS3', '<b>Add a document-size view.</b> Monthly base sales and large documents, concentration, and channel split. Gateway calculation from Gold, with the ₱500,000 line as a stated parameter.', 'Separates business as usual from one-off volume. Shows how exposed a month is to a few deliveries.', 'API, chart, table and CSV agree and sum to the company total. A missing month shows as unavailable, not zero. Failed source clears the panel.'],
    ['DS4', '<b>Add stability labels.</b> Show months active and pattern class (smooth, erratic, intermittent, lumpy, single month) on the Product page.', 'Tells the reader which lines can be planned from history and which need a person to judge.', 'Hand-checked examples match. Wording states a financial pattern, not clinical importance.'],
    ['DS5', '<b>Report margin by document size.</b> Paired gross margin for base and large documents, by channel and year.', 'Shows whether large orders earn their working capital. The profile suggests they run about 3.6 points lower.', 'Numerator and denominator share one eligible population. Zero denominator shows as unavailable. Wording says gross margin, not net profit.'],
], [6, 40, 27, 27]))
s.append(P('<b>What this layer can then say.</b> “Recorded sales for January–September 2026 were X, confirmed against Y; base sales were Z; N large documents made up the rest.” <b>What it still cannot say:</b> that the ledger is complete company sales, or that recorded sales equal market demand. Sales record what was delivered, not what was needed.'))

# ---------- 7 Diagnostic
s.append(P('7. Diagnostic analytics plan', 'h1'))
s.append(brief([
    ['Business question', 'Why did sales move, and how strong is the evidence for that explanation?'],
    ['Used by', 'Sales lead, COO, analyst.'],
    ['Decision supported', 'Whether to treat a change as a one-off, a new level or a data issue, and who follows up.'],
    ['Objectives', 'SO1, supporting SO2. Evidence class: observed for accounting results; hypothesis for reasons.'],
]))
s.append(Spacer(1, 6))
s.append(table([
    ['ID', 'Work', 'Business meaning', 'Done when'],
    ['DG1', '<b>Count-and-size bridge.</b> Split any sales change between two periods: ΔS = (N<sub>1</sub> − N<sub>0</sub>)·A<sub>0</sub> + (A<sub>1</sub> − A<sub>0</sub>)·N<sub>0</sub> + (N<sub>1</sub> − N<sub>0</sub>)(A<sub>1</sub> − A<sub>0</sub>), where N is documents and A is average document value. Needs no unit data, so it works where price-volume-mix cannot.', '“Did we serve more deliveries, or bigger ones?” is a question the sales team can act on.', 'Reconciles to the change within ₱0.01 for every period and area. Interaction is shown separately. Wording says documents, not orders or customers.'],
    ['DG2', '<b>Large-document event ledger.</b> For each large-document group: month, channel, top products, value, margin, source locator and status. Start with the 5 surge months, then all 20 months in 2025–2026 with large documents. Add a known-at date where the owner can supply one.', 'Turns “a big month” into a list of events the business can confirm. Known-at dates are also what would unlock order-informed forecasts later.', 'All 5 surge months are classified confirmed, hypothesis or unresolved. Ledger reconciles to the large-document total. No reason is recorded without evidence.'],
    ['DG3', '<b>Level-shift finding.</b> Separate recording effects from real change, using stated totals, contract rows, and channel and product mix for 2024–2026. Test the hypothesis that 2026 itemizes business once booked as contract rows.', 'Decides whether old averages still apply, and whether the 2025 rise is real. If it is, history before 2025 understates the present.', 'A written finding of real growth, recording change or unresolved, confirmed by the source steward and linked to DS1.'],
    ['DG4', '<b>Sector seasonality.</b> Run the tested seasonality helper on each sector series, once, with the pre-declared rule.', 'Tells planners if any segment has a reliable seasonal pattern, even though the company has none.', 'Sector verdicts recorded with no variant picking. Needs the aggregate export already drafted for the data operator.'],
    ['DG5', '<b>Evidence levels on findings.</b> Mark each finding as recorded, accounting explanation, business hypothesis or causal conclusion, following DIAGNOSTIC_ANALYTICS.md.', 'Stops a correlation from being read as a reason in a management meeting.', 'Each material finding has an investigation record. The Sales Diagnostic page shows the level.'],
], [6, 40, 27, 27]))
s.append(P('<b>What this layer can then say.</b> “April 2026 was above its six-month average mainly because of N large documents in two channels; the owner confirmed M of them as a tender.” <b>What it still cannot say:</b> that disease or weather caused a change. That needs reviewed joins and a design that addresses timing and alternatives.'))

# ---------- 8 Predictive
s.append(P('8. Predictive analytics plan', 'h1'))
s.append(brief([
    ['Business question', 'What is likely next, how wrong could it be, and is this better than a simple rule?'],
    ['Used by', 'Sales planner, procurement planner, analyst.'],
    ['Decision supported', 'Which planning number and range to use, and when a forecast should not be relied on at all.'],
    ['Objectives', 'SO2 and SO3. Evidence class: forecast, retrospective until new outcomes exist.'],
]))
s.append(P('8.1 Match each target to a decision', 'h2'))
s.append(P('The company one-month forecast stays as a reported benchmark, but it should not be the main planning number. Each decision gets the target that suits it. Values are retrospective reference points on inspected outcomes.'))
s.append(table([
    ['Decision', 'Target', 'Reference', 'WAPE', 'Bias', 'Cases'],
    ['Quarterly supply outlook', 'Base sales, 3-month total', 'Trailing total', '27.5%', '−6.0%', '55'],
    ['Half-year budget review', 'Base sales, 6-month total', 'Trailing total', '29.2%', '−3.3%', '52'],
    ['Area planning', 'BATANGAS, 3-month total', 'Trailing total', '19.9%', '−0.3%', '55'],
    ['Area planning', 'QUEZON, 6-month total', 'Trailing total', '19.9%', '−5.9%', '47'],
    ['Monthly run-rate check', 'Base sales, one month', 'mean_6', '38.4%', '−6.4%', '57'],
    ['Company outlook (benchmark)', 'Company, 3-month total', 'Trailing total', '33.4%', '−10.5%', '55'],
    ['Company benchmark', 'Company, one month', 'mean_6', '49.7%', '−10.8%', '57'],
    ['Target check', 'Company, all recorded rows, one month', 'mean_6', '53.3%', '−7.9%', '57'],
    ['Large-order readiness', 'Count and size of large documents', 'Not a point forecast', 'n/a', 'n/a', '81 months'],
    ['Product review list', 'A list at family grain', 'Prior-year list', 'A recall 20–39% today', 'n/a', '4 years'],
    ['Unit pilot', 'BUPIRIGHT ampoules', 'Seasonal naive', 'MAE 13.17 and 9.75', 'n/a', '6 and 4'],
], [25, 27, 16, 15, 8, 9]))
s.append(P('8.2 Rules for every experiment', 'h2'))
s += B([
    '<b>Register first.</b> Target, cases, comparator, win rule and stop rule are written and hashed before any fit.',
    '<b>Origin-safe.</b> Every input, threshold and scale uses only data at or before the forecast origin. A mutation test proves that changing later data cannot change a forecast.',
    '<b>Same cases.</b> Candidates and references are compared on identical cases and denominators.',
    '<b>Forecast win rule.</b> The 95% moving-block bootstrap interval of the paired WAPE difference lies below zero, normalized bias is within ±5%, and the point gain has the same sign in both halves (targets to December 2024, and from January 2025).',
    '<b>One attempt.</b> A failed candidate is recorded and not adjusted on the same outcomes. Every candidate tried is counted and reported.',
    '<b>Correct label.</b> All of these outcomes are already inspected, so results are development evidence. Only outcomes that do not exist yet can support a claim about future accuracy.',
])
s.append(P('8.3 Work items', 'h2'))
s.append(table([
    ['ID', 'Priority', 'Work', 'Business meaning', 'Depends on'],
    ['PD0', 'First', '<b>Measurement contract and target check.</b> Extend <font name="Body">rolling_accuracy.py</font> to any target and horizon, add forecast value added against the reference, score references on both the itemized and the all-recorded series, and keep one running count of all candidates tried.', 'One honest scoreboard across every study, and a clear view of how much of any error comes from the target itself.', 'Nothing'],
    ['PD1', 'High', '<b>Base-plus-event forecast.</b> Base sales use a short window; large documents use a long window. This is the only form that differs from mean_6, which a same-window split would simply reproduce.', 'A routine number plus a stated allowance for large orders, instead of one number that chases spikes.', 'PD0, D2, D3'],
    ['PD2', 'High', '<b>Multi-month totals with a level check.</b> For base sales, BATANGAS and QUEZON totals, compare trailing total with one fixed growth-adjusted reference, shrunk halfway.', 'Better quarterly and half-year numbers on the series that behave best.', 'PD0'],
    ['PD3', 'High', '<b>Volatility-scaled ranges.</b> One registered recalibration, scaled by recent error spread, on company and base series. The earlier rule stands: mean coverage 75–85% and at least 12 of 15 cells within 70–90%.', 'A planner sees a low and high figure that can be trusted, which feeds scenarios directly.', 'PD0'],
    ['PD4', 'High', '<b>ABC at family grain.</b> Rerun prior-year, R3 and one fixed depth-2 XGBoost at reviewed family grain. Report warm and cold labels separately, with the history-only ceiling. Add revenue captured at a fixed review capacity.', 'A shorter, steadier review list that captures more revenue. Answers the XGBoost part of SO2 properly.', 'DS2'],
    ['PD5', 'Medium', '<b>In-year watchlist.</b> At the end of March, June and September, rank products on year-to-date sales plus prior history, judged on the rest of the year.', 'Catches new fast movers during the year, which a prior-year list cannot do by construction.', 'DS2'],
    ['PD6', 'Medium', '<b>Pooled machine-learning test.</b> One fixed HistGBDT fitted across recurring channels and areas with lagged features. Earlier ML models had 24–63 training rows; pooling gives several hundred. Time-boxed to 3 days.', 'Settles whether ML adds value here, which SO3 asks the study to evaluate.', 'PD0'],
    ['PD7', 'Medium', '<b>Prophet closure.</b> One fixed configuration on the same cases and metric in an isolated environment, or a written exclusion if it cannot be installed.', 'Closes a known open item in the experiment register.', 'D5'],
    ['PD8', 'Gated', '<b>External ablation.</b> Sales-only against sales plus DOH or weather on identical cases, for the CALABARZON series, with an explicit publication-lag assumption. Retrospective only.', 'A tested answer on whether disease or weather signals add anything, in place of an assumption.', 'D4, reviewed mapping'],
    ['PD9', 'Calendar', '<b>Prospective ledger.</b> Freeze the winning or reference recipe, issue on 1–3 December with verified history through November, hash it, and score after January 2027 closes.', 'The first real out-of-sample result. One case proves little, so the ledger continues monthly.', 'November snapshot'],
    ['PD10', 'Ongoing', '<b>Unit pilot.</b> Continue the registered ampoule scoring workflow. No new fits. Do not rank methods on 6 or 4 cases.', 'Keeps a working units path for when more labels are approved.', 'October snapshot'],
], [6, 10, 40, 30, 14]))
s.append(P('Appendix A gives the hypothesis, comparator, win rule and stop rule for each experiment. Appendix B lists studies that must not be repeated.'))
s.append(P('8.4 What each result would mean', 'h2'))
s.append(table([
    ['If this happens', 'Then the honest conclusion is', 'And the system does'],
    ['A candidate passes its win rule', 'It beat its reference on inspected history. This is development evidence only.', 'Freeze it for prospective issue. No activation. Labelled candidate.'],
    ['Nothing passes', '“Baselines established, improvement not shown.” This is a valid, defensible finding under SO3.', 'Keep the transparent reference. Report the range.'],
    ['A range passes the coverage rule', 'Ranges are calibrated on inspected history at that lead.', 'Feed PS2 scenarios, labelled forecast range.'],
    ['D2 selects the all-recorded series', 'Bias should shrink, but WAPE will not, and contract month timing stays weak.', 'Rerun the references on that series. Earlier itemized results stay as dated evidence.'],
    ['D2 keeps itemized only', 'The recent underforecast remains and has a known cause.', 'Show a coverage notice beside every multi-year figure and forecast.'],
    ['DG3 confirms real growth from 2025', 'History before 2025 understates the current level.', 'Report the level-shift caution. Change windows only through a registered test.'],
], [28, 42, 30]))

# ---------- 9 Prescriptive
s.append(P('9. Prescriptive analytics plan', 'h1'))
s.append(brief([
    ['Business question', 'Given what we know and do not know, what should we review first, and what would each planning option cost and cover?'],
    ['Used by', 'Procurement planner, COO, sales lead.'],
    ['Decision supported', 'Which products and areas to review, and which budget and reorder options to compare. It never issues a purchase instruction.'],
    ['Objectives', 'SO4, supported by SO2 and SO5. Evidence class: scenario. Inputs are assumptions unless verified.'],
]))
s.append(Spacer(1, 6))
s.append(P('The solvers are correct. The weak points are what goes into them and how their results are read. Improving this layer means better connections, not new optimizers. Procurement execution stays out of scope until approved model and data contracts and verified inventory, supplier, lead-time and expiry inputs exist.'))
s.append(table([
    ['ID', 'Work', 'Business meaning', 'Done when'],
    ['PS1', '<b>Translate error into decision units.</b> Show each error in the unit the planner uses. For BUPIRIGHT, seasonal-naive MAE of 13.17 ampoules equals about 10.4 days of mean demand, or about ₱2,175 at the derived acquisition value. For PHP targets, show the peso band.', '“33% WAPE” means little to a buyer. “About 10 days of supply” means something.', 'Forecast and Planning show the translation, labelled derived, with the note that it is not actual stockout days.'],
    ['PS2', '<b>Range-driven scenarios.</b> Run EOQ, ROP and allocation at low, expected and high demand, side by side, comparing budget use, coverage and expiry exposure. Use PD3 ranges if calibrated; otherwise label them “uncalibrated”.', 'Shows how far a plan shifts if demand is wrong, which is the real planning risk at this error level.', 'Three-case comparison works in API, UI and CSV. Blank inputs stay blank. Solver parity reruns and passes.'],
    ['PS3', '<b>Add a range-based policy to the replay.</b> Add policy P3, with reorder point set from the upper range, to P0–P2 using the same seeds and sweep: 1,000 replicates across 9 cells.', 'Shows the fill-versus-turnover trade-off a safer rule buys. Higher fill has so far come with lower turnover.', 'Lot and day conservation holds in every run. A frontier is reported with no declared winner. Zero simulated expiry is not read as avoided loss.'],
    ['PS4', '<b>Review priority on real data.</b> Run the AHP and MCDA job on actual products using C1 (12-month contribution) and C2 (matched growth). C3, the disease link, stays unavailable, so this is a labelled two-criterion version. Probe weights by ±20%.', 'Gives the sales lead a defensible “review these first” list with reasons, instead of a synthetic demonstration.', 'Spearman ρ of at least 0.85 under the weight probes, or instability is stated. Top-10 overlap is reported. Financial rank is not presented as clinical priority.'],
    ['PS5', '<b>Large-order stress test.</b> Scenario presets at the 50th, 80th and 95th percentiles of past large-document size, using origin-known values, to test budget and coverage.', 'Answers “could we fill a large government order next month, and what would it tie up?”', 'Results labelled scenario. Feasible and infeasible cases both shown. No forecast claim is made.'],
    ['PS6', '<b>Review rules.</b> Short trigger-action rules, such as “A-class family with a matched decline: commercial review” or “lumpy label: do not rely on a monthly forecast”. Thresholds are proposed; the business owner sets them.', 'Delivers the evidence-based review recommendations in SO5.', 'Each rule has a trigger, action, owner and evidence class. The UI says “suggested review”, not an instruction.'],
    ['PS7', '<b>Verified-input pilot.</b> If the client supplies stock, lead time, cost and expiry for one product, rerun it with real inputs. Otherwise the assumption labels stay.', 'The first step from method demonstration toward operational use (gate G5).', 'Inputs have source and date. Measured outcomes stay a separate gate.'],
], [6, 42, 26, 26]))
s.append(P('<b>What this layer can then say.</b> “Under these stated assumptions, option A covers X% of the demand range for ₱Y, and it fails if the high case occurs.” <b>What it still cannot say:</b> that procurement is optimized, that expiry loss falls, or that wastage reaches 5%. Those need measured operating outcomes.'))

# ---------- 10 Worked example
s.append(P('10. One month through all four layers', 'h1'))
s.append(P('April 2026 shows how the layers connect and where each one must stop. The figures are from retained evidence. This month sits in the unreviewed 2026 export, so all of them are subject to DS1. GOVERNMENT is a recorded channel label, not a verified customer.'))
s.append(table([
    ['Layer', 'What it says about April 2026', 'Action', 'What it cannot say'],
    ['Descriptive', 'Recorded net sales were ₱19.16M. Base sales were ₱4.85M; 13 large documents of 101 carried ₱14.30M.', 'Confirm the month against a control total (DS1).', 'That this is complete company sales or true demand.'],
    ['Diagnostic', 'GOVERNMENT ran ₱8.40M above its own six-month average. SPEEDA added ₱7.92M at product level.', 'Ask the owner what these documents were (DG2).', 'Why it happened, until the owner confirms it.'],
    ['Predictive', 'mean_6 forecast ₱8.85M, an underforecast of ₱10.31M, or 53.8% of actual. A base-plus-event view would have shown a run-rate plus a large-order allowance.', 'Report the miss with its range. Keep the case in the score.', 'That any model would have predicted this order. No dated order information exists.'],
    ['Prescriptive', 'A stress scenario tests whether a large order of this size fits the entered budget and pack limits.', 'Compare options and flag for review (PS5, PS6).', 'That anyone should buy anything. The inputs are assumptions.'],
], [12, 42, 24, 22]))
s.append(Spacer(1, 4))
s.append(P('The business value lies in the chain itself. One unusual month becomes a confirmed event, a disclosed forecast miss, a tested scenario and a named follow-up, and each statement stays inside what its evidence supports.'))

# ---------- 11 Dashboard
s.append(P('11. Making outputs meaningful in the dashboard', 'h1'))
s.append(P('SO5 asks for evidence-based review recommendations, so every output needs to answer “so what?” Each analytical card follows one presentation contract. This extends the Phase 1 UI clarity work finished on 6 November, and its wording is checked by contract specs.'))
s.append(table([
    ['Card element', 'Rule', 'Example'],
    ['Finding', 'One plain sentence stating the result, not the method.', 'Base sales were ₱9.5M in July.'],
    ['Size of evidence', 'Show n beside every error figure.', 'Past 3-month totals missed by about 28% (55 checks).'],
    ['Evidence class', 'Observed, derived, proxy, forecast or scenario.', 'Forecast, retrospective.'],
    ['Meaning', 'What it implies for the reader’s decision.', 'Plan routine supply on the base figure.'],
    ['Next action', 'A suggested review, with its owner.', 'Sales lead confirms the 12 large documents.'],
    ['Limit', 'What it does not show.', 'Not unit demand. 2026 unreviewed.'],
], [18, 42, 40]))
s.append(P('Changes by page', 'h2'))
s.append(table([
    ['Page', 'New output', 'Items'],
    ['Overview', 'Base sales and large-document tiles; coverage notice on multi-year comparisons; unreviewed notice on 2026 values.', 'DS1, DS3'],
    ['Sales Diagnostic', 'Count-and-size bridge, event ledger, evidence-level tags, level-shift note.', 'DG1, DG2, DG3, DG5'],
    ['Product', 'Family-grain Pareto and ABC, stability labels, margin by document size, in-year watchlist if PD5 succeeds.', 'DS2, DS4, DS5, PD4, PD5'],
    ['Area', 'Priority list with reasons; channel labels kept separate from places.', 'PS4'],
    ['Forecast', 'Decision-target panel, scoreboard including all failed candidates, ranges with n, translated error.', 'PD0–PD3, PS1'],
    ['Planning', 'Low, expected and high scenario comparison, stress presets, assumption labels.', 'PS2, PS5'],
    ['Data Source', 'Workbook reconciliation table, review-queue progress and candidate snapshot status.', 'DS1'],
], [18, 62, 20]))
s.append(Spacer(1, 6))
s.append(callout('Dependency: Forecast tab reliability',
    'Phase 2 of the system improvement plan is partly done. Later on 6 November, shared monthly sources and a bounded connection retry gave 40 of 40 matching API responses, and five browser Forecast loads succeeded on every active route in about 10.8–13.5 seconds. This is a bounded local result. Phase 2 stays open for the retired-panel decision, an agreed load target and full query-plan checks. New Forecast panels add read load, so each must pass those same checks. That work stays with Backend/QA and is not replaced by this plan.'))

# ---------- 12 Architecture
s.append(P('12. Architecture, security and impact', 'h1'))
s.append(P('The plan adds no new platform or runtime path. Databricks Gold stays the analytical system of record, the TypeScript gateway stays the only server boundary, and Python stays offline.'))
s.append(table([
    ['Area', 'Impact', 'Control'],
    ['Business', 'Adds review actions and clearer limits. Changes no approval.', 'Approvals stay with the named owners in Section 15.'],
    ['Architecture', 'Offline Python studies, then gateway calculations on Gold inputs. No Flask service or model training during a dashboard request.', 'Follows decisions 001–007 in DECISIONS.md. Inline handlers stay listed in DASHBOARD_GLOBAL_HANDLERS and bridged to window.'],
    ['Data and database', 'DS3, DS5 and DG1 are read-only aggregations on existing Gold fields. Family map, corrections and any all-recorded series are new candidate artifacts with versions, because withheld rows are not in Gold today.', 'No write to pinned Gold. Any new Delta write needs a named approval. Dataset ID, policy and candidate labels are preserved. Decision 009 on financial scope still applies.'],
    ['Analytics', 'Pre-registered experiments and new metrics.', 'Rules in Section 8.2. Independent recomputation for every study.'],
    ['Security', 'New endpoints sit behind existing gateway authentication.', 'No credentials in code, files, notes or NEXT_PUBLIC_* variables. Anonymous access returns 401. No substitute values on failure.'],
    ['Operations', 'Extra read load on an already tight Forecast path.', 'Depends on Phase 2. Cache shared sources. Do not run a build while next dev is running.'],
    ['QA', 'New contract, numeric and browser checks.', 'Section 14.'],
], [14, 45, 41]))
s.append(P('Files in scope', 'h2'))
s.append(P('Names marked “new” are proposals. Allowed paths apply to each assigned worker; unrelated uncommitted edits in the tree must be preserved.'))
s.append(table([
    ['Area', 'Paths', 'Owner'],
    ['Offline analytics', 'services/analytics_service/: rolling_accuracy.py, abc_rank_policy.py, seasonality_diagnostics.py, unit_planning_pilot.py, inventory_simulation.py; new document_split.py and family_grain.py; matching tests in services/tests/', 'Data Analyst'],
    ['Gateway', 'backend/src/: salesDiagnostics.ts, so1Diagnostics.ts, abcResearch.ts, rollingResearch.ts, tournamentResearch.ts, planningScenario.ts, weightedPlanning.ts, areaPriorityReview.ts; tests in backend/tests/', 'Backend Engineer'],
    ['Dashboard', 'frontend/services/api/: diagnostic-panel.ts, sales-diagnostics-runtime.ts, descriptive-products-runtime.ts, product-commercial-runtime.ts, tournament-research.ts, prescriptive-planning-runtime.ts, analytics-output-hub.ts; specs in frontend/e2e/', 'Frontend Engineer, BI Specialist'],
    ['Evidence', 'New dated folders under outputs/, each with registration, results, verification and README', 'Each study owner'],
    ['Documents', 'docs/CURRENT_STATE.md, API.md, ANALYTICS_EVIDENCE_MATRIX.md, REFINED_OBJECTIVE_EXPERIMENT_REGISTER.md, OBJECTIVE_EVIDENCE_REGISTER.md, CHAPTER_4_5_EVIDENCE_PLAN.md', 'Technical Writer'],
], [15, 68, 17]))

# ---------- 13 Roadmap
s.append(P('13. Roadmap', 'h1'))
s.append(P('Dates are proposed and assume work starts on Monday 9 November, with about one person-week per phase per owner. Team capacity is not recorded in the repository, so please adjust these to the real calendar. Phases 1, 2 and 3 can run in parallel. Everything needing DS1 or DS2 will move if those reviews move.'))
s.append(figure('f5_roadmap.png', 'Figure 5. Proposed schedule, with the only fixed date marked',
                'The December 1–3 issue window comes from the existing registered forecast calendar. It needs verified history through November. Dates are proposals, not commitments.'))
s.append(table([
    ['Phase', 'Owner', 'Deliverable', 'Exit check'],
    ['0. Decisions and contract, Nov 9–13', 'Orchestrator, Data Analyst, Adrian', 'D1–D3 answered or defaulted; PD0 harness; registrations written; input requests sent if Adrian chooses.', 'Hashes exist before any fit. Harness reproduces the 49.67% WAPE. Mutation test passes.'],
    ['1. Source trust and identity, Nov 9–27', 'Data steward, catalog owner', 'DS1 reconciliation and queues; DS2 family map, top value first.', 'Every item has a disposition. Totals conserve.'],
    ['2. Descriptive and diagnostic, Nov 16–27', 'Data Analyst, Backend, BI', 'DS3–DS5, DG1–DG5 offline and contract-tested.', 'Bridge reconciles within ₱0.01. Ledger reconciles to the large-document total.'],
    ['3. Predictive, Nov 16–Dec 4', 'Data Analyst', 'PD1–PD3 first, PD4–PD5 after DS2, PD6–PD7 time-boxed, PD8 if gated inputs clear. PD9 issue, Dec 1–3.', 'All candidates reported. Independent recomputation agrees within 1e-10.'],
    ['4. Prescriptive, Nov 30–Dec 11', 'Data Analyst, Backend', 'PS1–PS6; PS7 if inputs arrive.', 'Solver parity, conservation and stability checks pass.'],
    ['5. Integration, Dec 7–18', 'Frontend, Backend, QA', 'Dashboard cards and panels, measured against the open Phase 2 checks.', 'API, chart, table and CSV parity. Unavailable states. 390 and 1440 px checks. Types and lint.'],
    ['6. Documentation, Dec 14–23', 'Technical Writer, Adrian', 'Register, matrix, Chapter 4–5 evidence and limitation wording, dated negatives.', 'Every claim traces from objective to evidence to limitation. Links resolve.'],
    ['7. Prospective, Feb 2027', 'Data operator, model owner', 'Score January 2027 actuals from a separate controlled snapshot.', 'Issue hash predates actuals. First real outcome recorded.'],
], [22, 18, 34, 26]))
s.append(P('Parallel work and sub-agents', 'h2'))
s.append(P('If workers are used, these groups are independent once PD0 is frozen: (a) offline forecast experiments, (b) ABC work after DS2, (c) prescriptive simulation, and (d) UI work after the gateway contracts exist. Each worker needs a role, required skill paths, allowed files, dependencies and acceptance checks. The primary owner integrates and verifies.'))

# ---------- 14 Acceptance
s.append(P('14. Acceptance criteria and verification', 'h1'))
s.append(table([
    ['No.', 'Criterion', 'How it is checked'],
    ['AC1', 'Every plan item traces to a proposed objective, decision and limit.', 'Evidence matrix updated; trace reviewed item by item.'],
    ['AC2', 'Workbook reconciliation holds and review status is visible.', 'Stated total equals kept plus withheld rows, within ₱1 for 2018–2026. Queue counts reconcile to 416 priority, 77 withheld and 651 no-product items.'],
    ['AC3', 'Family map conserves totals and rejects ambiguous joins.', 'Tests for many-to-one mapping and duplicates; totals within ₱0.01.'],
    ['AC4', 'Document split conserves company sales for all 81 months.', 'Independent recomputation against retained monthly totals.'],
    ['AC5', 'Count-and-size bridge reconciles for every period.', 'Hand-solved fixture plus reconciliation within ₱0.01.'],
    ['AC6', 'Each experiment was registered before fitting.', 'Registration hash predates results; all candidates reported.'],
    ['AC7', 'No experiment leaks future data.', 'Mutation test changes later data and asserts an identical forecast.'],
    ['AC8', 'Metrics are independently recomputed.', 'Separate standard-library script from saved predictions, tolerance 1e-10.'],
    ['AC9', 'ABC results state their ceiling and grain.', 'Warm, cold and ceiling reported; baseline compared at the same grain.'],
    ['AC10', 'Prescriptive outputs stay scenario-labelled and correct.', 'Solver parity on the 42 cases and casebook rerun; no purchase wording.'],
    ['AC11', 'API, chart, table and export agree for one sampled value per new output.', 'Parity checks; screenshots alone do not count.'],
    ['AC12', 'Failure states are honest.', 'See below.'],
    ['AC13', 'No result is overstated.', 'Wording review: no “accuracy improved”, “optimized” or “reduced waste” without its required evidence.'],
], [7, 50, 43]))
s.append(P('Failure checks', 'h2'))
s += B([
    '<b>Missing versus zero.</b> An absent month stays unavailable. A label absent within a captured month adds nothing to totals but is not stated as zero demand.',
    '<b>Partial periods.</b> 2026 comparisons use matched months only. Partial 2026 is never compared with a full year.',
    '<b>Version mismatch.</b> A new candidate snapshot invalidates dependent results, and those results are marked stale, not reused.',
    '<b>Incompatible units.</b> Quantities are not pooled across packs or forms. Peso errors are not converted to units outside the confirmed pilot.',
    '<b>Unavailable source.</b> The gateway returns an explicit error, the panel clears, exports disable and no local value appears.',
    '<b>Zero denominators.</b> Rates show as unavailable, never as 0%.',
    '<b>Infeasible plans.</b> Infeasible inputs stay visible and produce no allocation.',
])

# ---------- 15 Risks and decisions
s.append(P('15. Risks, decisions and open gates', 'h1'))
s.append(P('Risks', 'h2'))
s.append(table([
    ['Risk', 'Likelihood', 'Impact', 'Response'],
    ['Target series is redefined after D2', 'Medium', 'High', 'Good to learn early. Issue a new candidate snapshot and re-score the affected series. The plan puts DS1 and D2 first for this reason.'],
    ['Source owner is not available before December', 'Medium', 'High', 'Run PD1–PD3 with a visible “unreviewed 2026” label, and run a sensitivity without 2026 outcomes.'],
    ['Family review is slower than planned', 'High', 'Medium', 'Review by value: the top labels give most of the benefit. Report the coverage reached.'],
    ['No candidate passes any rule', 'Medium', 'Low', 'A valid SO3 finding. The value is in ranges, decisions and reporting.'],
    ['Repeated looks at the same outcomes inflate a result', 'Medium', 'High', 'One attempt per candidate, a running count of all tries, and no claim without new outcomes.'],
    ['The ₱500,000 line is arbitrary', 'High', 'Low', 'Report two lines (₱500,000 and ₱1,000,000), have the business confirm one, and do not tune it on error.'],
    ['November snapshot arrives late', 'Medium', 'Medium', 'The issue window is missed and the ledger starts a month later. It is never backdated.'],
    ['Adviser narrows or rejects the objectives', 'Low to medium', 'Medium', 'Plan items still serve original SO2 and SO3 clauses. Scores change only through a recorded decision.'],
    ['New panels worsen Forecast loading', 'Medium', 'Medium', 'Repeat the five-load Forecast check after each new panel. Keep the numerical fingerprint comparison.'],
], [33, 11, 9, 47]))
s.append(P('Decisions needed', 'h2'))
s.append(table([
    ['ID', 'Decision', 'Recommendation', 'Owner', 'If no answer by Nov 13'],
    ['D1', 'Error-target wording for SO3', 'Per-target error bands with ranges, in place of a global 10–15% goal.', 'Adrian, adviser', 'Report bands as proposed. Do not claim the goal.'],
    ['D2', 'Which sales series is the reporting and forecast target?', 'Keep itemized for product and ABC work. Report all-recorded totals at company level, labelled, once rows are reviewed. Leave frozen results unchanged.', 'Adrian, client, source steward', 'Keep itemized, with a visible coverage notice.'],
    ['D3', 'Large-document line', 'Provisional ₱500,000; report ₱1,000,000 as a check.', 'Business owner', 'Use ₱500,000, labelled provisional.'],
    ['D4', 'May external data be tested with assumed publication lags?', 'Yes, as retrospective research on the CALABARZON series only, using the amendment memo wording.', 'Adviser, Adrian', 'PD8 stays blocked.'],
    ['D5', 'Prophet: run or exclude?', 'Run once like-for-like. Exclude in writing if it cannot be installed.', 'Model owner', 'Exclude with a stated reason.'],
    ['D6', 'Retired predictive-research panel', 'Retire it and stop the request.', 'Adrian', 'Keep the panel and its console 503.'],
], [5, 26, 33, 13, 23]))
s.append(P('Gates this plan does not close', 'h2'))
s.append(table([
    ['Gate', 'What closes it', 'Owner'],
    ['G1 Objective acceptance', 'An attributable, clause-by-clause adviser decision. The request is drafted but not sent.', 'Research team, adviser'],
    ['G2 Source and identity', 'Completeness, dispositions and reviewed mappings. DS1 and DS2 advance this.', 'Data steward, catalog owner'],
    ['G3 Integrated verification', 'Fresh checks after each affected change.', 'QA'],
    ['G4 Model evidence and publication', 'New correctly timed outcomes and a release review. PD9 starts this.', 'Model owner'],
    ['G5 Operating inputs and outcomes', 'Verified stock, supplier, lead-time and expiry inputs, plus a measured outcome period.', 'Operations'],
    ['G6 Client understanding', 'Attributable responses to the client walkthrough tasks. Currently deferred.', 'Facilitator, client'],
    ['G7 Manuscript alignment', 'Findings integrated with correct labels.', 'Writer, research team'],
], [26, 56, 18]))

# ---------- Appendices
s.append(PageBreak())
s.append(P('Appendix A. Experiment register', 'h1'))
s.append(P('All entries are proposals. Each becomes binding only when its registration is written and hashed before fitting. W1 is the forecast win rule from Section 8.2. W2 is the ABC rule: pooled macro-F1 gain of at least 0.02 with a lower interval bound above zero, A recall at or above baseline pooled and in each development year, and no loss in the 2025 confirmation year.'))
s.append(table([
    ['ID', 'Hypothesis', 'Cases and comparator', 'Win rule', 'Stop rule', 'Effort'],
    ['PD1', 'A short-window base plus a long-window large-document term beats mean_3 or mean_6 on the company total.', 'Same 57, 55, 52 rolling cases; leads 1, 3, 6. Primary line ₱500,000; origin-local 98th percentile as a declared secondary.', 'W1', 'One recipe per window pair, three pairs at most. Stop after one run.', '3 days'],
    ['PD2', 'A halfway-shrunk growth adjustment beats the trailing total on stable totals.', 'Base, BATANGAS, QUEZON at 3, 6 and 12 months. Block length equals horizon.', 'W1 per cell, with overlap disclosed', 'One adjustment only.', '3 days'],
    ['PD3', 'Scaling by trailing error spread calibrates 80% ranges better than conformal.', 'Same 15 cells, plus base series reported apart.', 'Mean coverage 75–85% and at least 12 of 15 cells in 70–90%', 'One method. No relaxing after results.', '2 days'],
    ['PD4', 'Family grain improves ABC persistence and revenue captured.', 'Target years 2022–2024, confirmation 2025, at reviewed family grain. Baseline at same grain.', 'W2, plus revenue captured reported', 'Prior-year, R3 and one fixed XGBoost only.', '4 days'],
    ['PD5', 'An in-year list beats the prior-year list on rest-of-year revenue.', 'Cut-offs at March, June and September, 2022–2025. Same list length as prior-year.', 'Revenue captured gain with a cluster-bootstrap lower bound above zero in pooled years, and no loss in 2025', 'One scoring rule.', '3 days'],
    ['PD6', 'Pooling across series gives ML enough data to beat the per-series reference.', 'Recurring labels with at least 60 months; same rolling cases; lags only.', 'W1 on at least the company-level sum', 'One fixed HistGBDT. Three days at most.', '3 days'],
    ['PD7', 'Prophet is competitive when scored like-for-like.', 'Same cases and WAPE as the rolling study.', 'W1', 'One fixed configuration, or a written exclusion.', '1 day'],
    ['PD8', 'Lagged DOH or weather improves on sales-only.', 'Identical complete cases for CALABARZON; feature date no later than origin minus the assumed lag.', 'W1 against the no-external model', 'One lag policy. Blocked until D4 and mapping review.', '5 days'],
    ['PD9', 'The frozen recipe holds on unseen outcomes.', 'Issue December 1–3, target January 2027, then monthly.', 'Reported only. One case supports no claim.', 'Continues until the study closes.', 'Monthly'],
], [6, 25, 26, 18, 15, 10]))
s.append(P('Appendix B. Studies not to repeat', 'h1'))
s.append(P('These are recorded results. Repeating them on the same outcomes adds noise, not evidence. Where an idea is rejected for a stated reason, the reason is also listed.'))
s.append(table([
    ['Study, date', 'Result', 'Implication'],
    ['Rolling candidates, 6 Nov', 'median_6, winsorized mean, two combinations and bias_mean_6 on 15 cells: 0 of 75 won.', 'Do not test more robust averages.'],
    ['Interval recalibration, 6 Nov', 'Four methods; best 76.8% mean coverage and 11 of 15 cells.', 'Only the one PD3 retry.'],
    ['Coarser horizons, 6 Nov', 'Company 33, 42, 52%; 0 of 12 cells at the target.', 'Use as references in PD2.'],
    ['ABC rank policies, 6 Nov', 'R1, R2, R3: no win on exact labels.', 'Retest only at a new grain.'],
    ['Calendar scaling, 5 Nov', 'Day and weekday scaling raised WAPE in all three windows.', 'Stop.'],
    ['Seasonal candidates, 5 Nov', 'All 14 PHP and ABC development checks rejected.', 'Stop. Seasonality is weak.'],
    ['Product occurrence (TSB, SBA), 1 Nov', 'Development WAPE 336–1,293%.', 'No product-label intermittent models.'],
    ['Company TSB rate and calibration, 1 Nov', 'One recipe passed development, then regressed: 60.17% and 70.02% later.', 'Stop. Retained as a research note.'],
    ['Grouped label selectors, 1 Nov', 'Development WAPE 75.79–91.97%.', 'Stop. PD1 splits by document size, a different hypothesis.'],
    ['Category forecasts, 1 Nov', 'Best 60.44%, but −21.85% bias; audit worse.', 'Stop.'],
    ['Lagged activity features, 31 Oct', '12 recipes: no pass. Ridge 153–225%.', 'Only the pooled PD6 test remains.'],
    ['Signed components, 31 Oct', 'Corrections are 0.30% of sales; 0.03-point gain.', 'Stop.'],
    ['Adaptive ensembles, 31 Oct', 'Some gains at leads 3 and 6, beaten by baselines on audit.', 'Stop.'],
    ['Within-month pacing', 'Not tested. No known-at dates; the current files arrive as period exports, not during the month.', 'Deferred until records can be dated.'],
], [31, 42, 27]))
s.append(P('Appendix C. Signal profile method', 'h1'))
s.append(P('<b>Source.</b> The local canonical reparse of the ten source files, using the same Silver parser and accepted category release as the 6 November source review. Control: 40,171 records and eligible net ₱638,015,351.53, matched exactly. Source-file hashes were unchanged after the run. Window for profiles: January 2020–September 2026, 81 months, ₱513,642,188.42.'))
s.append(P('<b>Definitions.</b> Document: sum of eligible net for one DR number in one month. Variance split: log(monthly sales) = log(count) + log(mean value), using positive documents. Baselines: the same origin rule as the 6 November study, with at least 24 months of history. Pattern classes: ADI 1.32 and CV² 0.49 cut-offs on positive monthly value by exact label. ABC: the same 80/95 rule as the Phase 3 protocol. Cold label: an A-class label with no positive sales in the prior year.'))
s.append(P('<b>Workbook controls.</b> Each file’s stated Net CP total was read from its footer row, or its header row for 2026; 2017 has none. Rows were then summed by parser disposition. Stated total minus kept rows minus withheld rows gives a residual of ₱0.00 for 2020–2026, −₱0.04 for 2018 and −₱0.08 for 2019. The all-recorded series adds contract rows and dated no-product rows to the itemized series, by delivery month.'))
s.append(P('<b>Limits.</b> Outcomes were already inspected. The ₱500,000 and ₱1,000,000 lines were fixed before results but not reviewed by the business. A DR is not a verified order or customer. The brand grouping is a sizing device only. 2026 values are unreviewed. Exact labels carry identity status needs_review. Aggregates only: no DR numbers, buyer names or row-level records are retained.'))
s.append(P('<b>Reproduce.</b> From the repository root, run signal_profile.py, then the _followup, _composition, _controls and _gaps scripts, in outputs/analytical_improvement_plan_20261106/, each with <font name="Body">python -X utf8</font>. verify_plan_numbers.py rechecks the cited figures.'))
s.append(P('Appendix D. Evidence used', 'h1'))
s.append(table([
    ['Record', 'Used for'],
    ['docs/REFINED_OBJECTIVE_SCOPE_SHEET.md, REFINED_OBJECTIVE_EXPERIMENT_REGISTER.md', 'Scope, definitions, experiment status (both proposed drafts)'],
    ['docs/ANALYTICS_EVIDENCE_MATRIX.md, chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md', 'Objective wording, layer mapping, gates G1–G7'],
    ['outputs/model_accuracy_run_20261106/', 'Rolling study, intervals, horizons, ABC rank policies'],
    ['outputs/objective_model_assessment_20261106/', 'Scores, uncertainty, seasonality, adviser and input drafts'],
    ['outputs/system_assessment_20261106/, improvement_step1_20261106/, improvement_step2_20261106/, improvement_step3_20261106/', 'Gateway findings, baselines, Phase 1 UI work, Phase 2 gateway work'],
    ['outputs/source_review_20261106/, local_data_model_validation_20261105/', 'Source queues, unreviewed buckets, coverage, control totals'],
    ['outputs/forecast_error_concentration_20261101/, surge_signal_investigation_20261101/', 'April 2026 and other surge months'],
    ['outputs/wp11_unit_planning_pilot_20261030/, wp4_unit_error_consequences_20261030/, wp9_capacity_budget_frontier_20261030/, wp10_ahp_mcda_sensitivity_20261030/, system_first_20261102/planning/', 'Prescriptive method evidence'],
    ['databricks_updated_2/CONTRACT_RETENTION_ANALYSIS.md, medshield_project_csv/', 'Contract rows; workbook-stated totals'],
    ['outputs/analytical_improvement_plan_20261106/', 'New signal profile, workbook reconciliation and this plan’s verification'],
], [62, 38], first_bold=False))
s.append(P('Appendix E. Glossary', 'h1'))
s.append(table([
    ['Term', 'Meaning'],
    ['WAPE', 'Weighted absolute percentage error: total absolute error divided by total actual sales. It is an error, not a percent-correct score. 100 minus WAPE is not accuracy.'],
    ['Bias', 'Total forecast minus actual, divided by total actual. Negative means underforecasting.'],
    ['Stated total', 'The net sales total printed in a source workbook. A source figure, not an audited one.'],
    ['Itemized series', 'Eligible signed net sales from itemized rows, Contracts excluded. The series behind current forecasts and ABC.'],
    ['All-recorded series', 'Itemized plus contract rows and dated no-product rows. An arithmetic sensitivity from this plan, not a corrected total.'],
    ['Base sales', 'Net sales from delivery documents under ₱500,000. A working term from this plan.'],
    ['Large document', 'One DR number in a month with eligible net of ₱500,000 or more. Not a verified order.'],
    ['A recall', 'Share of actual A-class items that a method identified.'],
    ['Macro-F1', 'The average of F1 scores across classes, so small classes count equally.'],
    ['Cold label', 'An item with no sales history under the same label in the prior year.'],
    ['Origin', 'The month a forecast is made. Nothing after it may be used.'],
    ['Lead', 'How many months ahead the target is.'],
    ['Pre-registration', 'Writing and hashing the plan for a test before running it.'],
    ['Inspected outcome', 'A result any earlier study has already looked at. It cannot serve as an untouched test.'],
    ['Win rule', 'The pass condition fixed before a test runs.'],
    ['EOQ, ROP', 'Economic order quantity; reorder point.'],
    ['Evidence class', 'Observed, derived, proxy, forecast or scenario.'],
], [20, 80]))

story = []
for item in s:
    if isinstance(item, Paragraph) and item.style.name == 'h1':
        story.append(CondPageBreak(75 * mm))
    elif isinstance(item, Paragraph) and item.style.name == 'h2':
        story.append(CondPageBreak(45 * mm))
    story.append(item)
doc.multiBuild(story, canvasmaker=Numbered)
print('built', OUT)
