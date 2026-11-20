"""Reformat the supplied client request PDF as questions with reasons."""
from pathlib import Path
from xml.sax.saxutils import escape
import json
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether, PageBreak
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'output/pdf/MedShield_Client_Questions_and_Reasons_20261118.pdf'
OUT.parent.mkdir(parents=True, exist_ok=True)
pdfmetrics.registerFont(TTFont('Segoe', 'C:/Windows/Fonts/segoeui.ttf'))
pdfmetrics.registerFont(TTFont('SegoeBold', 'C:/Windows/Fonts/segoeuib.ttf'))
pdfmetrics.registerFontFamily('Segoe', normal='Segoe', bold='SegoeBold')
NAVY = colors.HexColor('#1E3A5F')
GREY = colors.HexColor('#536477')
styles = {
 'title': ParagraphStyle('title', fontName='SegoeBold', fontSize=19, leading=24, textColor=NAVY, spaceAfter=7),
 'intro': ParagraphStyle('intro', fontName='Segoe', fontSize=9.5, leading=13, textColor=GREY, spaceAfter=10),
 'section': ParagraphStyle('section', fontName='SegoeBold', fontSize=12, leading=16, textColor=NAVY, spaceBefore=8, spaceAfter=8, keepWithNext=True),
 'question': ParagraphStyle('question', fontName='Segoe', fontSize=10, leading=13.5, textColor=NAVY, spaceAfter=3),
 'reason': ParagraphStyle('reason', fontName='Segoe', fontSize=9.5, leading=13, textColor=GREY, spaceAfter=9),
}

# Original numbering is retained so replies can be matched to the source PDF.
items = [
 (1, 'Sales admin', 'Could you share the October 2026 sales export and the November 2026 export once November has closed, using the same format as the existing 2026 file?', 'Our reviewed data ends in September 2026. Complete recent months are needed to update the dashboard and prepare the December forecast evaluation.'),
 (2, 'Sales admin', 'Could you provide each completed month’s sales export within the first week of the following month?', 'Regular exports keep the dashboard and forecast inputs current. Timely within-month records would also be needed for a day-20 month-end estimate.'),
 (3, 'Sales admin', 'Could you confirm whether the four 2026 rows with a product name in the Doctor column are shifted by one column, and provide the correct entries?', 'A shifted row can place product names, quantities or amounts in the wrong fields and affect the analysis.'),
 (4, 'Finance', 'For the SHOES entry with an apparent margin of about −101%, is the cost higher than the selling price because of an entry error or an actual loss?', 'We need to confirm whether the unusual margin is a genuine transaction before using it in profitability results.'),
 (5, 'Sales admin', 'Should the 16 lines dated December 2025 in the 2026 file be assigned to 2025 or 2026?', 'The correct reporting year is needed to avoid overstating one year and understating the other.'),
 (6, 'Finance', 'Could you explain why the 2026 gross income total is about ₱75.3 million while the individual lines total about ₱78.5 million, and confirm which rows or adjustments should be included?', 'The difference must be reconciled before gross income and margin totals can be treated as confirmed.'),
 (7, 'Sales admin', 'Is a corrected 2017 sales report available for the approximately 3,700 rows that show #REF! instead of a product name?', 'Without valid product names, those rows cannot be assigned reliably to individual products.'),
 (8, 'Sales admin', 'Were May–August and October 2017, January–February 2018, and October–December 2019 omitted from the exports, or were there genuinely no sales? Are September, November and December 2017 complete despite having only 1–9 records each?', 'This distinguishes missing or incomplete data from genuine zero or low sales, so historical comparisons do not treat unknown values as zero.'),
 (9, 'Finance', 'What do CP, TP and Net Income mean in your sales reports? Is CP the customer selling price, TP the purchase cost, and Net Income net CP minus total TP before operating expenses?', 'Confirmed definitions are needed to calculate and label sales, costs and margins correctly.'),
 (10, 'Finance', 'Is Discount recorded as a peso amount or a percentage, and which customers or customer types receive it?', 'This prevents incorrect discount calculations and helps explain margin differences between buyers.'),
 (11, 'Finance', 'Do negative sales lines represent returns, credit memos or corrections, and how can we identify each type?', 'These transactions need to be distinguished so corrections are not reported as customer returns or ordinary sales.'),
 (12, 'Finance', 'What unit does Quantity represent for each product, such as a box, vial or piece, and has that unit changed across the years?', 'Quantities can only be compared or forecast reliably when their units and any pack conversions are confirmed.'),
 (13, 'Finance', 'Why is TP missing from many 2019–2020 lines, including approximately one-third of 2019 sales, and is the missing cost available in another record?', 'Missing cost limits margin analysis; a separate cost record may allow those transactions to be checked.'),
 (14, 'Sales', 'What do Government, Hospital, Admin, Supplies, Equipment, Pharma, Losses and Personal represent: customer types, business lines or internal accounts? Should Losses and Personal be counted as sales?', 'Clear labels prevent customer categories from being treated as delivery locations and establish which entries belong in sales totals.'),
 (15, 'Sales', 'Why do province labels such as Cavite, Laguna, Camarines Sur and Camarines Norte mostly disappear after about 2023? Were these customers relabelled under Government or Hospital, or did they stop ordering?', 'We need to distinguish a change in labelling from a real change in customers before interpreting area trends or overdue reorders.'),
 (16, 'Sales admin', 'Does SalesRep in the 2018 file identify the delivery area, the salesperson or the salesperson’s territory?', 'This determines whether the field can be used for area comparisons with other years.'),
 (17, 'Sales admin', 'Which location labels can be combined, such as BATANGAS and BATNGAS or LEGASPI and LAGASPI? Does Albay mean the same delivery location or a broader province?', 'Confirmed location mappings prevent spelling duplicates while keeping city and province totals at the correct level.'),
 (18, 'Catalog', 'Which product names refer to exactly the same item, such as SPEEDA and SPEEDA 2.5IU/0.5ML? Could you confirm the matches in the product verification workbook?', 'Verified matches prevent duplicate product counts without combining different strengths, forms or pack sizes.'),
 (19, 'Finance', 'Are entries such as rice, shoes and maternity pads regular business sales, one-time transactions or staff purchases, and how should they be classified?', 'This establishes which items belong in medicine analysis and which should be reported separately.'),
 (20, 'Sales admin', 'Is the Doctor column intended to be completed, and does its near-total absence in the 2026 file mean the information is unused or missing?', 'We need to know whether the field is suitable for any prescriber analysis or should remain unavailable.'),
 (21, 'Sales', 'Do you receive tender or contract information before delivery, and how much time usually passes between award and delivery?', 'Advance notice may help explain upcoming large orders and support planning; its forecasting value would still need to be tested.'),
 (22, 'Sales', 'Could you share past tender or award records showing the award date, agency, value and expected or actual delivery months?', 'Dated records let us test whether information available before delivery helps explain large sales, without using information learned later.'),
 (23, 'Sales', 'Are large government orders linked to budget releases, such as the General Appropriations Act, quarterly releases or year-end spending?', 'This helps investigate whether budget timing explains irregular orders rather than assuming they follow a fixed seasonal pattern.'),
 (24, 'Sales', 'Are deliveries for a single tender split across several months, and could you share any planned and actual delivery schedules?', 'A contract’s total value may not be delivered in one month. Schedules help allocate expected deliveries to the appropriate planning periods.'),
 (25, 'Sales', 'What explains the increase in large hospital orders during 2024–2026, and do you expect that pattern to continue?', 'We need to understand whether the increase reflects a lasting business change or exceptional orders before using it in planning.'),
 (26, 'Sales', 'Which customers order on a regular monthly or quarterly schedule, and is that schedule documented?', 'Documented ordering schedules may help distinguish routine business from irregular large orders.'),
 (27, 'Sales', 'Were there one-time events that substantially increased or reduced sales, such as pandemic-related purchases, a lost customer or a product recall, and when did they occur?', 'Confirmed event dates help explain unusual months and assess whether they are representative of future business.'),
 (28, 'Purchasing', 'Were there months when orders could not be delivered because products were out of stock, and which products and periods were affected?', 'Low recorded sales may reflect unavailable stock rather than weak demand. Stockout records help distinguish these causes.'),
 (29, 'Finance', 'Did selling prices change during the year, and could you identify the affected products and effective dates or provide the relevant price lists?', 'Sales in pesos change with both price and quantity. Price history helps separate those effects.'),
 (30, 'Sales', 'Do you expect new customers, contracts or products in the next 3–6 months, or the loss of any existing customers?', 'Upcoming business changes may not appear in historical sales and should be identified as planning assumptions until confirmed.'),
 (31, 'Purchasing', 'Are any price changes, product discontinuations or supplier changes planned, and when would they take effect?', 'These changes can affect product availability, costs and replenishment assumptions even when past sales appear stable.'),
 (32, 'Sales admin', 'How soon after delivery are sales entered into the system, and are entries ever delayed or backdated?', 'Entry delays affect how complete a within-month sales snapshot is and whether a day-20 estimate can be evaluated reliably.'),
 (33, 'Management', 'Which output would help your decisions most: monthly sales in pesos, units per product, stock needed per product or tender readiness?', 'This identifies the decisions the system should support and the data needed for the most useful output.'),
 (34, 'Management', 'How far ahead do you need planning information: one month for reorders, three months for supplier lead times or twelve months for budgeting?', 'The required planning horizon should match your decision schedule and the available evidence.'),
 (35, 'Catalog', 'Could you share a product master list with item code, generic name, strength, dosage form, pack size and unit, such as box, vial or tablet?', 'A verified master list supports consistent product identities and units, which are needed before medicine quantities can be compared or forecast.'),
 (36, 'Purchasing', 'Could you share stock on hand per product, either as dated monthly records or a dated current snapshot?', 'Inventory records are needed to assess stock levels and shortages; sales records alone do not show available stock.'),
 (37, 'Purchasing', 'Could you share supplier lead times for each supplier or product, including typical order and receipt dates where available?', 'Verified lead times are needed to assess when to reorder instead of relying on assumed delivery times.'),
 (38, 'Finance', 'Could you share purchase and cost records showing supplier prices and purchase dates?', 'These records help verify recorded costs and investigate changes in margins, including the reported drops in 2023 and 2025.'),
 (39, 'Sales', 'Could you share a customer list with customer ID, name, province and government/private classification, and link each sales line to its customer ID?', 'Consistent customer identities and locations support area comparisons, ordering-frequency analysis and checks for customers who have stopped buying.'),
 (40, 'Sales admin', 'Could you share the product-level details for contract deliveries, including the items, quantities and units within each contract?', 'Product details are needed to assign contract deliveries to individual medicines instead of leaving those amounts outside product-level analysis.'),
 (41, 'Purchasing', 'If tracked, could you share product batch numbers, expiry dates and the quantities associated with each batch?', 'Expiry and batch information helps assess the risk of excess stock expiring before it can be used or sold.'),
 (42, 'Finance', 'Could you share returns and credit memos with their reasons, along with discount policies and price lists by customer type?', 'These records distinguish genuine returns from accounting corrections and help explain price and margin differences between customer groups.'),
]
assert [x[0] for x in items] == list(range(1,43))
assert all(x[2].endswith('?') and len(x[3]) > 30 for x in items)

def para(text, style):
    return Paragraph(text, styles[style])

story = []
groups = [
 ('Recent sales and records to check', 1, 8, {1:'1. Recent sales exports',3:'2. Errors and inconsistencies'}),
 ('Definitions, areas and buyers', 9, 17, {9:'3. What the columns mean',14:'4. Area and buyer labels'}),
 ('Products and advance order information', 18, 25, {18:'5. Products',21:'6. Forecasting and planning questions'}),
 ('Forecasting and planning needs', 26, 34, {}),
 ('Additional data requests', 35, 42, {35:'7. Additional data we would like to request'}),
]
for page, (title, start, end, sections) in enumerate(groups):
    if page:
        story.append(PageBreak())
    story.append(para('MedShield: client questions' if not page else title, 'title'))
    story.append(para('Questions and reasons for asking | 18 November 2026' if not page else f'Questions {start}–{end} | 18 November 2026', 'intro'))
    if not page:
        story.append(para('Thank you for the sales files. Please answer what you can; partial answers or a short discussion are welcome. Each question explains why the information is useful. The reviewed sales files cover 2017 to September 2026.', 'intro'))
    for number, owner, question, reason in items[start-1:end]:
        if number in sections:
            story.append(para(sections[number], 'section'))
        story.append(KeepTogether([
            para(f'<b>{number}. Question:</b> {escape(question)}', 'question'),
            para(f'<b>Reason for asking:</b> {escape(reason)} <font size="8" color="#738195">[Suggested respondent: {escape(owner)}]</font>', 'reason'),
        ]))
    if end == 42:
        story.append(Spacer(1,5))
        story.append(para('Priority replies: 1, 9, 14, 18, 21, 30, 35 and 36. Samples or partial records are welcome for the additional data requests.', 'intro'))

def footer(c, doc):
    c.saveState()
    c.setStrokeColor(colors.HexColor('#DAE2EB'))
    c.line(42, 35, A4[0]-42,35)
    c.setFont('Segoe',8)
    c.setFillColor(GREY)
    c.drawString(42,22,'MedShield DSS capstone | Client questions and reasons')
    c.drawRightString(A4[0]-42,22,f'Page {doc.page}')
    c.restoreState()

doc = SimpleDocTemplate(str(OUT), pagesize=A4, leftMargin=42,rightMargin=42,topMargin=35,bottomMargin=48,
                        title='MedShield: Client Questions and Reasons',author='MedShield DSS capstone team')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
reader = PdfReader(OUT)
text = '\n'.join(p.extract_text() for p in reader.pages)
for number,_,_,_ in items:
    assert f'{number}. Question:' in text, number
assert text.count('Reason for asking:') == 42
assert '₱' in text
assert '\ufffd' not in text and '\u25a0' not in text
print(json.dumps({'output':str(OUT),'pages':len(reader.pages),'questions':42,'reasons':42},indent=2))
