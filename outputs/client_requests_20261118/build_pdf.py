"""Builds MedShield_Client_Questions_and_Data_Requests_20261118.pdf. Run from the repo root:
python -X utf8 outputs/client_requests_20261118/build_pdf.py"""
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

OUT = Path(__file__).resolve().parent / 'MedShield_Client_Questions_and_Data_Requests_20261118.pdf'
pdfmetrics.registerFont(TTFont('Body', 'C:/Windows/Fonts/segoeui.ttf'))
pdfmetrics.registerFont(TTFont('Bold', 'C:/Windows/Fonts/segoeuib.ttf'))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily('Body', normal='Body', bold='Bold', italic='Body', boldItalic='Bold')

NAVY, AMBER, GREY, LINE = colors.HexColor('#1E3A5F'), colors.HexColor('#B45309'), colors.HexColor('#5B6B7C'), colors.HexColor('#D5DFE9')
S = {
    'title': ParagraphStyle('t', fontName='Bold', fontSize=18, leading=23, textColor=NAVY, spaceAfter=4),
    'sub': ParagraphStyle('s', fontName='Body', fontSize=9.5, leading=13, textColor=GREY, spaceAfter=10),
    'h1': ParagraphStyle('h1', fontName='Bold', fontSize=13, leading=17, textColor=NAVY, spaceBefore=12, spaceAfter=4, keepWithNext=1),
    'note': ParagraphStyle('n', fontName='Body', fontSize=9, leading=12.5, textColor=GREY, spaceAfter=6, keepWithNext=1),
    'body': ParagraphStyle('b', fontName='Body', fontSize=9.5, leading=13.5, alignment=TA_LEFT),
    'cell': ParagraphStyle('c', fontName='Body', fontSize=8.8, leading=12),
    'cellb': ParagraphStyle('cb', fontName='Bold', fontSize=8.8, leading=12),
    'head': ParagraphStyle('hd', fontName='Bold', fontSize=8.5, leading=11, textColor=colors.white),
}
P = lambda t, s='cell': Paragraph(t, S[s])

def table(rows, widths):
    head = [P(h, 'head') for h in ('#', 'Question or request', 'Why we ask', 'Ask', 'Answer / notes')]
    data = [head] + [[P(str(n), 'cellb'), P(q), P(w), P(o), ''] for n, q, w, o in rows]
    t = Table(data, colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), NAVY), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('GRID', (0, 0), (-1, -1), 0.5, LINE), ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F5F8FB')]),
        ('LEFTPADDING', (0, 0), (-1, -1), 4), ('RIGHTPADDING', (0, 0), (-1, -1), 4), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 5)]))
    return t

W = [8 * mm, 61 * mm, 51 * mm, 24 * mm, 38 * mm]
n = 0
def section(title, note, items):
    global n
    rows = []
    for q, w, o in items:
        n += 1; rows.append((n, q, w, o))
    return [Paragraph(title, S['h1']), Paragraph(note, S['note']), table(rows, W)]

story = [
    Paragraph('MedShield: questions and data requests', S['title']),
    Paragraph('From the MedShield DSS capstone team · 18 November 2026 · Based on our review of the 2017–2026 sales files', S['sub']),
    Paragraph('Thank you for the sales files. We have finished reviewing 2017 to September 2026 and have questions about the data, '
              'questions that would make the forecasts more useful, and a short list of additional data. Please answer what is easiest; '
              'partial answers help. Items marked <b>Urgent</b> are time-sensitive. A short call is fine for anything easier to explain.', S['body']),
    Spacer(1, 4),
]
story += section('1. Urgent', 'Needed before 1 December 2026.', [
    ('<b>Urgent.</b> October and November 2026 sales exports, in the same format as the 2026 file.',
     'Starts measuring real forecast accuracy (the December forward test) and brings the dashboard up to date. Our data ends at September 2026.', 'Sales admin'),
    ('From now on, monthly sales exports within the first week of each month.', 'Keeps forecasts current; the day-20 month-end estimate only works with prompt data.', 'Sales admin'),
])
story += section('2. Errors and inconsistencies we found', 'Specific records to check in the files you sent.', [
    ('Four rows in the 2026 file have a <b>product name in the Doctor column</b>. Are these rows shifted by one column?', 'Shifted rows may put amounts in the wrong fields.', 'Sales admin'),
    ('<b>SHOES</b> shows a cost higher than its selling price (about −101% margin). Entry error or a real loss?', 'Affects margin results.', 'Finance'),
    ('Sixteen lines in the 2026 file are <b>dated December 2025</b>. Do they belong to 2025 or 2026?', 'Decides which year they count in.', 'Sales admin'),
    ('2026 <b>gross income total</b>: the total row says ₱75.3M but the lines add up to ₱78.5M. Which is correct, or are some rows excluded?', 'Net sales match exactly; only gross income differs.', 'Finance'),
    ('About 3,700 rows in the <b>2017 file show “#REF!”</b> instead of a product name. Is there a corrected 2017 report?', 'These rows cannot be assigned to products.', 'Sales admin'),
    ('No records for <b>May–Aug and Oct 2017, Jan–Feb 2018 and Oct–Dec 2019</b>; Sep, Nov and Dec 2017 have only 1–9 records. Left out of the export, or no sales?', 'We treat them as unknown, not zero; confirmation lets us use or exclude them properly.', 'Sales admin'),
])
story += section('3. What the columns mean', 'Every margin and sales figure depends on these definitions.', [
    ('Is <b>CP</b> the selling price to the customer and <b>TP</b> your purchase cost? Is <b>Net Income</b> net CP minus total TP, before operating expenses?', 'Confirms how we calculate margin.', 'Finance'),
    ('Is the <b>Discount</b> column a peso amount or a percentage, and which customers receive discounts?', 'Explains margin differences between buyers.', 'Finance'),
    ('Do <b>negative lines</b> mean returns, credit memos or corrections?', 'Separates real returns from corrections.', 'Finance'),
    ('What unit is <b>Quantity</b> in (box, vial, piece)? Is it the same for all years?', 'Needed before quantities can be compared or forecast.', 'Finance'),
    ('Many 2019–2020 lines have <b>no TP (cost)</b>, about a third of 2019 sales. Was cost not recorded, or is it stored elsewhere?', 'Missing cost limits margin results for those years.', 'Finance'),
])
story += section('4. Area and buyer labels', 'Area results depend on knowing what each label means.', [
    ('What do <b>Government, Hospital, Admin, Supplies, Equipment, Pharma, Losses</b> and <b>Personal</b> mean: customer types, business lines or internal accounts? Should Losses and Personal count as sales?', 'Only about 25% of 2026 sales have a confirmed delivery area.', 'Sales'),
    ('After about 2023, <b>province labels</b> (Cavite, Laguna, Camarines Sur and Norte) mostly disappear. Were those sales recorded under Government or Hospital, or did those customers stop ordering?', 'Tells us whether customers were lost or relabelled; affects the late-reorder list.', 'Sales'),
    ('The 2018 file has a <b>SalesRep</b> column instead of Area. Is it the delivery area or the salesperson’s territory?', 'Decides whether 2018 can be compared by area.', 'Sales admin'),
    ('Are spelling variants the same area, e.g. BATANGAS / BATNGAS and LEGASPI / LAGASPI / Albay?', 'Lets us merge them correctly.', 'Sales admin'),
])
story += section('5. Products', 'Product-level answers need confirmed product names.', [
    ('Some products appear under <b>more than one name</b>, e.g. “SPEEDA” and “SPEEDA 2.5IU/0.5ML”. Which names are the same item? (See the product verification workbook we shared.)', 'There are 5,623 product names; merging duplicates gives the true product range.', 'Catalog'),
    ('<b>Non-medical items</b> such as rice, shoes and maternity pads appear as sales. Regular business, or one-off or staff purchases?', 'Decides whether to include them in product analysis.', 'Finance'),
    ('Is the <b>Doctor column</b> meant to be filled in? It is blank on almost every 2026 line.', 'If not used, we will not analyse prescribers.', 'Sales admin'),
])
story += section('6. Questions that improve forecasting', 'Large orders (₱500,000 and over) are about 60% of sales and cause most forecast error. '
                 'They are tied to tenders, which past sales cannot predict, so advance information helps most.', [
    ('Do you know about <b>tenders before delivery</b>? When are they awarded, and how long until delivery?', 'Even 1–2 months of notice turns the largest forecast error into a known amount.', 'Sales'),
    ('Can you share <b>past tender or award records</b> (date awarded, agency, value, delivery months)?', 'Lets us test whether awards predict large deliveries.', 'Sales'),
    ('Are large government orders tied to <b>budget releases</b> (GAA, quarterly releases, year-end spending)?', 'Our data shows no fixed calendar pattern; budget timing may still matter.', 'Sales'),
    ('Are deliveries for one tender <b>split across months</b>? Is there a delivery schedule?', 'Makes those months predictable.', 'Sales'),
    ('Why did <b>large hospital orders</b> become much more frequent in 2024–2026? Will it continue?', 'Past data did not anticipate this shift.', 'Sales'),
    ('Are there <b>customers who order on a regular schedule</b> (monthly or quarterly restocking)?', 'Sharpens the routine-sales forecast.', 'Sales'),
    ('Were there <b>one-time events</b> that raised or lowered past sales (pandemic supplies, a lost customer, a recall)?', 'We can mark those months so they do not distort the average.', 'Sales'),
    ('Were there months when you <b>could not deliver because of stockouts</b>?', 'Low sales from no stock look like low demand to the model.', 'Purchasing'),
    ('Do <b>prices change</b> during the year (price increases, new price lists)?', 'Peso forecasts move with price as well as volume.', 'Finance'),
    ('Are <b>new customers, contracts or products</b> expected in the next 3–6 months, or customers you expect to lose?', 'The model only knows the past; planned changes must come from you.', 'Sales'),
    ('Any planned <b>price changes, discontinued products or new suppliers</b>?', 'Same reason.', 'Purchasing'),
    ('<b>How soon after delivery</b> are sales entered into the system?', 'The day-20 estimate (29% error vs 42%) needs prompt entry.', 'Sales admin'),
    ('<b>What forecast would help you most?</b> Monthly sales in pesos, units per product, stock needed per product, or tender readiness?', 'Makes sure we forecast what you actually use.', 'Management'),
    ('<b>How far ahead</b> do you need it: 1 month (reorders), 3 months (supplier lead time) or 12 months (budget)?', 'Sets the forecast horizon.', 'Management'),
])
story += section('7. Additional data we would like to request', 'Listed in order of value. Any subset helps; samples are fine to start.', [
    ('<b>Product master list</b>: item code, generic name, strength, dosage form, pack size, unit (box/vial/tablet).', 'Enables medicine-level demand in units, not just pesos, and merges duplicate names.', 'Catalog'),
    ('<b>Stock on hand per product</b>, monthly or a current snapshot.', 'There is no inventory data yet; needed for stock levels and stockout checks.', 'Purchasing'),
    ('<b>Supplier lead times</b> per supplier or product.', 'Needed for reorder points; currently assumed.', 'Purchasing'),
    ('<b>Purchase and cost records</b> (supplier price and purchase dates).', 'Verifies margins and explains the 2023 and 2025 margin drops.', 'Finance'),
    ('<b>Customer list with location</b>: name, province, type (government/private), and a customer ID on each sales line.', 'Fixes area results and shows who buys, how often, and who has stopped.', 'Sales'),
    ('<b>Contract line details</b>: the products inside contract deliveries.', 'Contract sales are currently excluded because they have no product breakdown.', 'Sales admin'),
    ('<b>Expiry and batch data</b>, if tracked.', 'Avoids over-stocking short-shelf-life items.', 'Purchasing'),
    ('<b>Returns and credit memos</b> with reasons; <b>discount and price lists</b> by customer type.', 'Separates real returns from corrections; explains margin differences.', 'Finance'),
])
story += [Spacer(1, 10), KeepTogether([Paragraph('Most important for us', S['h1']), Paragraph(
    '<b>Items 1</b> (October and November exports), <b>9</b> (what CP, TP and Net Income mean), <b>14</b> (what the area and buyer labels mean), '
    '<b>18</b> (product names), <b>21</b> and <b>30</b> (advance tender information and upcoming changes), and <b>35–36</b> (product master and stock on hand). '
    'All data stays within the capstone project and is used only for analysis.', S['body'])])]

def footer(canvas, doc):
    canvas.saveState(); canvas.setFont('Body', 7.5); canvas.setFillColor(GREY)
    canvas.drawString(15 * mm, 10 * mm, 'MedShield DSS capstone · Questions and data requests · 18 November 2026')
    canvas.drawRightString(A4[0] - 15 * mm, 10 * mm, f'Page {doc.page}'); canvas.restoreState()

doc = SimpleDocTemplate(str(OUT), pagesize=A4, leftMargin=15 * mm, rightMargin=15 * mm, topMargin=15 * mm, bottomMargin=17 * mm,
                        title='MedShield: questions and data requests', author='MedShield DSS capstone team')
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT, n, 'items')
