"""Client follow-up (20 November 2026): what the forecast tests showed and the few questions that can still improve it.
Run from the repo root: python outputs/client_requests_20261120/build_followup_pdf.py
"""
import json
from pathlib import Path
from xml.sax.saxutils import escape

from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'output/pdf/MedShield_Client_Followup_20261120.pdf'
pdfmetrics.registerFont(TTFont('Segoe', 'C:/Windows/Fonts/segoeui.ttf'))
pdfmetrics.registerFont(TTFont('SegoeBold', 'C:/Windows/Fonts/segoeuib.ttf'))
pdfmetrics.registerFontFamily('Segoe', normal='Segoe', bold='SegoeBold')
NAVY, GREY, LINE = colors.HexColor('#1E3A5F'), colors.HexColor('#536477'), colors.HexColor('#DAE2EB')
S = {
    'title': ParagraphStyle('t', fontName='SegoeBold', fontSize=19, leading=24, textColor=NAVY, spaceAfter=6),
    'intro': ParagraphStyle('i', fontName='Segoe', fontSize=9.5, leading=13, textColor=GREY, spaceAfter=9),
    'section': ParagraphStyle('s', fontName='SegoeBold', fontSize=12, leading=16, textColor=NAVY, spaceBefore=8, spaceAfter=6, keepWithNext=True),
    'body': ParagraphStyle('b', fontName='Segoe', fontSize=9.5, leading=13, textColor=NAVY, spaceAfter=5),
    'cell': ParagraphStyle('c', fontName='Segoe', fontSize=9, leading=12, textColor=NAVY),
    'question': ParagraphStyle('q', fontName='Segoe', fontSize=10, leading=13.5, textColor=NAVY, spaceAfter=3),
    'reason': ParagraphStyle('r', fontName='Segoe', fontSize=9.5, leading=13, textColor=GREY, spaceAfter=9),
}
p = lambda t, s='body': Paragraph(t, S[s])

findings = [
    ('Six-month average (current method)', '32.7% error per month; about 20% below actual sales on average'),
    ('Ten other methods, incl. Prophet, SARIMA, machine learning, growth-adjusted average', 'None beat the six-month average'),
    ('Quarterly forecast with an 80% range', '32.0% error per quarter; actual sales fell inside the range in 8 of 11 quarters'),
    ('Source of most error', 'A few months with large hospital and government orders, e.g. September 2025 (−71%)'),
]
questions = [
    ('Sales', 'Could you share, for past and upcoming large hospital and government orders, the award or order date, the buyer type, the approximate value and the planned delivery months?',
     'Large orders cause most forecast error, and sales history cannot predict them. Dated order information known before delivery is the one input that can reduce that error. No names are needed; coded buyer IDs are enough.'),
    ('Sales', 'How long usually passes between an award or purchase order and the first delivery, and are deliveries split across several months?',
     'This tells us how far ahead an order can warn us, and how to spread its value over the delivery months.'),
    ('Sales admin', 'October 2026 cannot be provided. Could you share the November 2026 export once closed, and each later month within the first week of the following month?',
     'New months are the only way to check the forecast on months it has not seen.'),
    ('Finance', 'For these ten products, was Quantity billed per piece (vial, ampoule, tablet) or per box, how many pieces were in a box, and did that change by year? Rabies vaccine (SPEEDA), cefuroxime 750 mg, ceftriaxone 1 g, omeprazole 40 mg, carboprost, bupivacaine (BUPIRIGHT), cefoxitin 1 g, tetanus antitoxin, human albumin, co-amoxiclav 500/125 mg.',
     'Prices suggest some of these were billed per box of 5 in some years and per piece in others (e.g. SPEEDA about ₱7,000 per unit in 2024–2025 and ₱1,600 in 2026). Our price-based check could not confirm them; these ten carry the largest value with unconfirmed units.'),
    ('Sales', 'Where do the Admin, Equipment, Supplies and Pharma accounts deliver: mainly Quezon, or other provinces?',
     'Their meaning is now confirmed, but their delivery place is not, so they stay outside province results.'),
]

story = [p('MedShield: follow-up after the forecast tests', 'title'),
         p('What we found and five questions that can still improve planning | 20 November 2026', 'intro'),
         p('Thank you for answering our earlier questions. Your confirmation that Government and Hospital sales are in Quezon Province, and the meanings of the business-line labels, are now in the system. Sales data covers 2017 to September 2026.', 'intro'),
         p('What the forecast tests showed', 'section')]
t = Table([[p('<b>Method or result</b>', 'cell'), p('<b>Outcome, January 2024 – September 2026</b>', 'cell')]] + [[p(escape(a), 'cell'), p(escape(b), 'cell')] for a, b in findings],
          colWidths=[200, A4[0] - 84 - 200])
t.setStyle(TableStyle([('LINEBELOW', (0, 0), (-1, -1), 0.5, LINE), ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4)]))
story += [t, Spacer(1, 6),
          p('In short: monthly sales are best planned with the six-month average and a quarterly range. Further accuracy needs advance notice of large orders, which only you can provide. All results are retrospective; none authorizes procurement.'),
          p('Questions', 'section')]
for i, (owner, q, r) in enumerate(questions, 1):
    story.append(KeepTogether([p(f'<b>{i}. Question:</b> {escape(q)}', 'question'),
                               p(f'<b>Reason for asking:</b> {escape(r)} <font size="8" color="#738195">[Suggested respondent: {escape(owner)}]</font>', 'reason')]))
story.append(p('Priority replies: 1 and 2. Partial records or samples are welcome.', 'intro'))


def footer(c, doc):
    c.saveState(); c.setStrokeColor(LINE); c.line(42, 35, A4[0] - 42, 35); c.setFont('Segoe', 8); c.setFillColor(GREY)
    c.drawString(42, 22, 'MedShield DSS capstone | Client follow-up'); c.drawRightString(A4[0] - 42, 22, f'Page {doc.page}'); c.restoreState()


SimpleDocTemplate(str(OUT), pagesize=A4, leftMargin=42, rightMargin=42, topMargin=35, bottomMargin=48,
                  title='MedShield: Client Follow-up', author='MedShield DSS capstone team').build(story, onFirstPage=footer, onLaterPages=footer)
text = '\n'.join(pg.extract_text() for pg in PdfReader(OUT).pages)
assert text.count('Reason for asking:') == len(questions) and '\ufffd' not in text and '−71%' in text
print(json.dumps({'output': str(OUT), 'pages': len(PdfReader(OUT).pages), 'questions': len(questions)}))
