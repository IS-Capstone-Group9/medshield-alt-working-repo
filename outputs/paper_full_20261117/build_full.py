"""Assembles the complete Chapters 1-5 paper (reading copy) from its parts. Run from repo root:
     python -X utf8 outputs/paper_full_20261117/build_full.py
Parts (edit these, not the output):
  Chapters 1-3 ............ docs/chapters/MedShield_Chapters_1_to_5_Proposed_Objectives_Draft_20261106.md
  Chapter 2 supplement .... outputs/paper_draft_20261112/MedShield_paper_merged.md (2.5, 2.6, references, appendices)
  Chapter 4.1-4.9 ......... outputs/paper_draft_20261112/MedShield_paper_merged.md
  Chapter 4.10 ............ outputs/paper_draft_20261112/o4_prescriptive_section.md (renumbered from 4.9)
  Chapter 4.11-4.16 ....... outputs/paper_full_20261117/new_sections.md
  Chapter 5 ............... outputs/paper_full_20261117/chapter5.md
"""
from pathlib import Path
import re

R = Path.cwd(); OUT = R / 'outputs/paper_full_20261117'
read = lambda p: (R / p).read_bytes().decode('utf-8').replace('\r\n', '\n')
draft = read('docs/chapters/MedShield_Chapters_1_to_5_Proposed_Objectives_Draft_20261106.md')
merged = read('outputs/paper_draft_20261112/MedShield_paper_merged.md')
o4 = read('outputs/paper_draft_20261112/o4_prescriptive_section.md')
new = read('outputs/paper_full_20261117/new_sections.md'); ch5 = read('outputs/paper_full_20261117/chapter5.md')
closeout = read('outputs/paper_draft_20261112/analytical_closeout_sections_20261123.md')

def cut(text, start, end=None):
    i = text.index(start); j = text.index(end, i + len(start)) if end else len(text); return text[i:j].strip() + '\n'
def headings(text, fn):
    return '\n'.join(fn(m) if (m := re.match(r'^(#+) (.*)$', line)) else line for line in text.split('\n'))
def drop_status(text):
    return '\n'.join(l for l in text.split('\n') if not l.startswith('> *Status')).replace('\n\n\n', '\n\n')

ch1 = drop_status(cut(draft, '# Chapter 1 — Introduction', '---\n\n# Chapter 2'))
ch2_draft = drop_status(cut(draft, '# Chapter 2 — Review', '---\n\n# Chapter 3'))
ch2_body, ch2_synth = ch2_draft.split('## 2.5 Synthesis and research gap')
supp = cut(merged, '## 2.5 Climate, disease and pharmaceutical demand', '# Chapter 4. Results')
supp = supp.replace('## 2.6 Synthesis and research gap (additions)', '## 2.5 Synthesis and research gap (additions)')
supp = headings(supp, lambda m: m.group(1) + ' ' + re.sub(r'^2\.5(?=[. ])', '2.3', m.group(2)) if not m.group(2).startswith('2.5 Synthesis') else m.group(0))
ch2 = ch2_body.rstrip() + '\n\n' + supp.split('## 2.5 Synthesis and research gap (additions)')[0].strip() + '\n\n## 2.4 Synthesis and research gap' + ch2_synth.rstrip() + '\n\n### 2.4.1 Additions from the recent literature\n' + supp.split('## 2.5 Synthesis and research gap (additions)')[1].strip() + '\n'
ch3 = drop_status(cut(draft, '# Chapter 3 — Methodology', '---\n\n# Chapter 4'))
ch4 = cut(merged, '# Chapter 4. Results', '## 4.10 The four branches of analytics').replace('# Chapter 4. Results', '# Chapter 4. Results and Discussion', 1)
o4 = headings(o4.strip(), lambda m: '#' + m.group(1) + ' ' + re.sub(r'^4\.9(?=[. :])', '4.10', m.group(2)))
new = headings(new.strip(), lambda m: '#' + m.group(1) + ' ' + m.group(2))
new += '\n\n' + cut(closeout, '## Chapter 4 evidence', '## Chapter 5 evidence').replace('## Chapter 4 evidence', '## 4.17 Activity breakdown and analytical closeout', 1)
ch5 += '\n\n' + cut(closeout, '## Chapter 5 evidence').replace('## Chapter 5 evidence', '## 5.6 Analytical closeout and remaining acceptance gates', 1)
refs = cut(merged, '# References (Chapter 2 supplement)', '# Appendix A.').replace('# References (Chapter 2 supplement)', '# References')
refs += """
## Sources for planning assumptions (Chapter 4.13)

- [S1] Industry carrying-cost guidance, 20–30% of average inventory value per year: Cleverence, *Annual inventory carrying cost* (https://www.cleverence.com/articles/for-business/annual-inventory-carrying-cost-5729/); Fishbowl, *What is carrying cost?* (https://www.fishbowlinventory.com/blog/what-is-carrying-cost).
- [S2] Open Exam Prep, *Fill rate, carrying cost, stockout cost* (pharmacy study guide using a 25% rate) (https://open-exam-prep.com/study-guides/ptcb-supply-chain/inventory-kpis/fill-rate-carrying-cost-stockout-cost).
- [S3] GMA News, *Pharma group: replenishing med stocks may take 2 to 3 days* (https://www.gmanetwork.com/news/topstories/nation/817179/pharma-group-replenishing-med-stocks-may-take-2-to-3-days/story).
- [S4] Department of Health, *FAQs on DPCB procurement, contract implementation and payment* (https://sites.google.com/doh.gov.ph/intranet/faqs-on-dpcb-procurement-contract-implementation-and-payment).
- [S5] UP Center for Integrative and Development Studies (2002), *An assessment of the DOH procurement system* (https://cids.up.edu.ph/wp-content/uploads/2022/03/An-Assessment-of-the-DOH-Procurement-System-vol.6-no.1-Jan-June-2002-5.pdf).
"""
appx = cut(merged, '# Appendix A.').replace('Sections 2.5.5 and 2.5.6', 'Sections 2.3.5 and 2.3.6')

front = """# MedShield: A Decision-Support System for Pharmaceutical Distribution and Inventory Planning

**Complete Chapters 1–5 reading copy, 17 November 2026.** Assembled by `outputs/paper_full_20261117/build_full.py` from
the parts listed in that script. The adviser approved the revised SO1–SO5 on 23 November 2026 (decision 034).
Items marked **[VERIFY]** need checking against the original
manuscript or a source before submission. Format in the institutional Word/PDF template before submission.

---

"""
paper = front + '\n---\n\n'.join([ch1, ch2, ch3, ch4.rstrip() + '\n\n' + o4 + '\n\n' + new.strip() + '\n', ch5.strip() + '\n', refs, appx])
paper = re.sub(r'\n{3,}', '\n\n', paper)
out = OUT / 'MedShield_Paper_Chapters_1-5_20261117.md'; out.write_text(paper, encoding='utf-8')
print(out, len(paper.split()), 'words')
for line in paper.split('\n'):
    if re.match(r'^#{1,2} ', line): print('  ', line[:90])
