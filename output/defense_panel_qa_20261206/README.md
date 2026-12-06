# Panel defense Q&A guide by dashboard tab — 6 December 2026

Preparation material for the Capstone 2 defense. For every sidebar page and tab of the live dashboard, it gives the business question, the business answer to say, the panelist attacks we expect, the counters, and plain meanings of the terms on screen. Every screen has a screenshot.

| File | What it is |
|---|---|
| [MedShield_Panel_Defense_QA_Guide_2026-12-06.pdf](MedShield_Panel_Defense_QA_Guide_2026-12-06.pdf) | The guide: 90 A4 pages, 53 screenshots, 96 attack/counter pairs, contents page with page numbers |
| [MedShield_Panel_Defense_QA_Guide_2026-12-06_Manuscript.docx](MedShield_Panel_Defense_QA_Guide_2026-12-06_Manuscript.docx) | The same manuscript in Word, for editing |
| [MedShield_Panel_Defense_QA_Guide_2026-12-06_Manuscript.md](MedShield_Panel_Defense_QA_Guide_2026-12-06_Manuscript.md) | The same manuscript as plain Markdown |
| [screenshots/](screenshots/) | The 53 cropped screenshots used in the guide |
| [build/](build/) | Source text and scripts to rebuild everything |

## Contents of the guide

1. How to use it, ten answering rules and words to avoid
2. The dashboard map: 12 sidebar pages, their tabs, the four answer layers and the two tracks
3. The yearly sales story: exact values per year (sales data, contract totals, company-stated totals), why each year is high or low, and why the same measure shows different numbers in different windows
4. Page by page: Overview, Sales Analysis, Product Sales, Sales by Area, Sales Forecasts, Inventory Planning, Seasonal & Health, Data Sources, Sales Records, Weather Data Checks, Settings, Audit Logs
5. Cross-cutting attacks, the live demo walkthrough script, a glossary and a numbers sheet

## Sources

Screens and figures come from the signed-in localhost dashboard on 6 December 2026, reading Databricks Gold (dataset `e87cae21…`, sales approved under decision 030). Explanations come from `docs/CURRENT_STATE.md`, `docs/DECISIONS.md` (017, 021, 026, 029–036, 047, 051, 068, 070, 075, 076), `docs/OBJECTIVE_EVALUATION_TABLE.md`, `docs/DEFENSE_PRESENTATION_SCRIPT.md` and the evidence folders cited in Part 8 of the guide. No analytical source, calculation, forecast, approval or purchasing gate changed.

## Confidentiality

The guide contains client product names and sales figures. Share it only with the panel, the adviser and the team. The signed-in user's name and email address, and the account column of the audit log, are covered in every screenshot. Contract sales appear only as totals, as decision 075 allows.

## Things found while capturing

- **EOQ label slip.** Inventory Planning ▸ EOQ sensitivity says "₱0.81M daily × 14d". ₱0.81M is the lead-time demand (₱57.7k a day × 14 days). The guide gives the panel answer; the label itself is unchanged.
- **Flaky donut card.** On one of two captures, the Overview "Where sales come from" donut did not render. Figure 4 uses the capture where it did.

## Rebuild

From the repository root, with Node 22, the frontend's Playwright, and Python with `markdown`, `python-docx`, `pypdf` and `Pillow`:

```bash
# 1. Capture (needs the running dashboard and gateway; reads frontend/.env.e2e.local and never prints it)
node output/defense_panel_qa_20261206/build/capture_dashboard.cjs <capture-folder>
# 2. Crop (the sector/donut crop reads a sibling "cap" first-pass folder; see the comment in the script)
python output/defense_panel_qa_20261206/build/crop_screenshots.py <capture-folder> output/defense_panel_qa_20261206/screenshots
# 3. Build PDF, Word and Markdown from build/guide_source.md
python output/defense_panel_qa_20261206/build/build_guide.py
```

The capture script masks the identity blocks itself. Check the masks again after any change to the Settings or Audit Logs markup.
