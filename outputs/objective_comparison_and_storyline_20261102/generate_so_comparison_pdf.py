"""Build the corrected evidence companion without replacing the original PDF.

This is offline document authoring. Retained research files are evidence for this
document only; they never supply dashboard values or create model approvals.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import math
import re
from datetime import datetime, timedelta, timezone
from html import escape
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    HRFlowable, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate,
    Spacer, Table, TableStyle,
)

ROOT = Path(__file__).resolve().parents[2]
FOLDER = Path(__file__).resolve().parent
CORRECTION = FOLDER / "corrected_20261102"
DEFAULT_PDF = ROOT / "output/pdf/MedShield_Objectives_Comparison_and_System_Storyline_Corrected_2026-11-02.pdf"
ORIGINAL_PDF = FOLDER / "MedShield_Objectives_Comparison_and_System_Storyline.pdf"
NAVY = colors.HexColor("#12263B")
BLUE = colors.HexColor("#1E40AF")
TEAL = colors.HexColor("#087F8C")
INK = colors.HexColor("#283B4F")
MUTED = colors.HexColor("#52677C")
LINE = colors.HexColor("#CCD9E4")
PALE = colors.HexColor("#EFF5FA")
WIDTH = 524

# Each source keeps a readable repository path, locator and bounded use.
SOURCES = [
    ("S01", "Original proposal objectives", ["references/CapstonePaper_1.pdf"],
     "Viewer pages 11-12, section 1.3.2. Original-column entries are summaries; original commitments are retained."),
    ("S02", "Proposed objective and chapter alignment", ["docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md"],
     "Section 3 supplies the five proposed objectives. This is a conditional companion, not an approved amendment."),
    ("S03", "Objective evidence and decision gates", ["docs/OBJECTIVE_EVIDENCE_REGISTER.md"],
     "Current proposed-checklist closeout and original acceptance gates. Technical credit is separate from original acceptance and impact."),
    ("S04", "Runtime architecture and decisions", ["docs/ARCHITECTURE.md", "docs/DECISIONS.md"],
     "Runtime layers and decisions 001-007. Gold/gateway analytics, Supabase identity/audit and offline Python have distinct responsibilities."),
    ("S05", "Supported delivery-area comparisons and STL", ["outputs/delivery_area_20261102/README.md", "outputs/delivery_area_20261102/stl-analysis.json"],
     "Source identity, supported area/window matrix and series[].fitted_segments. Retrospective recorded-PHP findings; no disease causation or forecast activation."),
    ("S06", "One-month forecast-error concentration", ["outputs/forecast_error_concentration_20261101/README.md", "outputs/forecast_error_concentration_20261101/cases.csv"],
     "Thirty mean-six cases; rank absolute_error_php and sum the largest five. Buyer/channel contributions do not establish tender causes."),
    ("S07", "Origin-local forecast adaptation experiment", ["outputs/accuracy_improvement_20261031/README.md", "outputs/accuracy_improvement_20261031/selected-comparison.csv", "outputs/accuracy_improvement_20261031/study/forecast-results.json", "services/analytics_service/predictive/adaptive_ensemble.py"],
     "Comparison rows by stage/lead and capped residual-correction branch. Inspected retrospective cohorts; selected research recipe is not runtime activation."),
    ("S08", "Portfolio-feature ABC validation", ["outputs/accuracy_features_20261031/study/abc-results.json"],
     "reports: development_validation / all, with matching model_id. Precision and recall must come from the same model and cohort."),
    ("S09", "Separate later-window ABC comparator", ["outputs/so2_closeout_20261102/README.md", "outputs/so2_closeout_20261102/results.json"],
     "scores: cohort all in retrospective_test_2025 and partial_2026_extension. Separate frozen-recipe evaluation, no reselection or runtime replacement."),
    ("S10", "Legacy draft Pareto population", ["outputs/model_computation_start_20260623/descriptive_product_abc_pareto.csv"],
     "Aggregate revenue and abc_class over 4,144 recorded product groups. Window is not established by this CSV; do not relabel as current verified SKUs."),
    ("S11", "Registered sales-model tournament", ["outputs/wp4_new_tournament_20261030/results.json"],
     "protocol, predictions and support. Registered recipes, successful predictions and unavailable recipes are different counts."),
    ("S12", "EOQ and reorder-point scenario contract", ["outputs/inventory_policy_scenario_20261029/README.md", "backend/src/inventoryPolicyScenario.ts"],
     "Method and decisions; entered reserve, fixed 365-day year and adjacent pack candidates. No estimated service probability or verified operating inputs."),
    ("S13", "Runtime weighted allocation and solver bounds", ["outputs/weighted_allocation_20261029/README.md", "outputs/wp9_solver_parity_20261030/README.md"],
     "Small TypeScript branch-and-bound allocator; separate offline MILP/parity evidence. A feasible result with an open gap is not a proved optimum."),
    ("S14", "Dated supply-feasibility scenarios", ["outputs/wp9_dated_capacity_20261030/README.md"],
     "Entered joint capacity, daily timeline and FEFO feasibility. Synthetic verification does not establish observed warehouse constraints or outcomes."),
    ("S15", "Short confirmed-label unit planning pilot", ["outputs/wp11_unit_planning_pilot_20261030/README.md"],
     "Six-month BUPIRIGHT/HOSPITAL simulation, long assumed shelf lives and unobserved terminal-stock expiry. Actual company wastage target remains unverified."),
    ("S16", "Durable audit and privilege limits", ["docs/SECURITY.md", "backend/src/auditStore.ts"],
     "Durable audit contract and tamper_evident:false. A privileged operator can rewrite a hash chain; no immutable-sink guarantee is established."),
    ("S17", "Scoped final local integration evidence", ["outputs/so5_acceptance_20261102/README.md", "outputs/so5_acceptance_20261102/updated-proposed-scorecard.json"],
     "Dated local acceptance scope, manifests and provisional checklist. Historical checks are inherited here, not newly executed model or browser tests."),
    ("S18", "Mock examples and package version", ["services/analytics_service/jobs/test_all_models.py", "frontend/package.json"],
     "Hardcoded EOQ, mocked cosine matrix and disease/typhoon examples do not establish live features. Package version identifies the frontend dependency."),
    ("S19", "Correction findings and current model context", ["outputs/objective_comparison_and_storyline_20261102/REVIEW_20261102.md", "docs/CURRENT_STATE.md"],
     "Review R1-R12 and current dated model status. This revised document does not amend source/model/publication decisions."),
]


def read_json(relative: str):
    return json.loads((ROOT / relative).read_text(encoding="utf-8"))


def read_csv(relative: str):
    with (ROOT / relative).open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_evidence():
    for _, _, paths, _ in SOURCES:
        for name in paths:
            if not (ROOT / name).is_file():
                raise FileNotFoundError(f"Required document evidence is unavailable: {name}")
    guide = (ROOT / SOURCES[1][2][0]).read_text(encoding="utf-8")
    objectives = re.findall(r"^[1-5]\. (To .+)$", guide, re.MULTILINE)
    if len(objectives) != 5:
        raise ValueError("Expected exactly five proposed objectives in the canonical guide")
    forecast = read_csv("outputs/accuracy_improvement_20261031/selected-comparison.csv")
    cases = read_csv("outputs/forecast_error_concentration_20261101/cases.csv")
    errors = sorted((float(row["absolute_error_php"]) for row in cases), reverse=True)
    abc = read_json("outputs/accuracy_features_20261031/study/abc-results.json")
    validation = [next(row for row in abc["reports"] if row["stage"] == "development_validation"
                       and row["cohort"] == "all" and row["model_id"] == model)
                  for model in ("majority", "prior_abc", "portfolio_xgb_d2_ordinary")]
    later = read_json("outputs/so2_closeout_20261102/results.json")
    later_scores = [row for row in later["scores"] if row["cohort"] == "all"
                    and row["model_id"] in ("prior_abc", "xgb_depth_2")]
    if {row["stage"] for row in later_scores} != {"retrospective_test_2025", "partial_2026_extension"}:
        raise ValueError("The later ABC stage identity changed; review its date labels")
    stl = read_json("outputs/delivery_area_20261102/stl-analysis.json")
    fitted_segments = [{"area": series["area"], **segment}
                       for series in stl["series"] for segment in series["fitted_segments"]]
    pareto = read_csv("outputs/model_computation_start_20260623/descriptive_product_abc_pareto.csv")
    total_revenue = math.fsum(float(row["revenue"]) for row in pareto)
    pareto_summary = {
        cls: {"groups": sum(row["abc_class"] == cls for row in pareto),
              "revenue_share": 100 * math.fsum(float(row["revenue"]) for row in pareto
                                               if row["abc_class"] == cls) / total_revenue}
        for cls in ("A", "B", "C")
    }
    tournament = read_json("outputs/wp4_new_tournament_20261030/results.json")
    score = read_json("outputs/so5_acceptance_20261102/updated-proposed-scorecard.json")
    return {"objectives": objectives, "forecast": forecast, "validation": validation,
            "later_scores": later_scores, "stl_fitted_segments": fitted_segments, "concentration_cases": len(cases),
            "top5_share": 100 * math.fsum(errors[:5]) / math.fsum(errors),
            "pareto": pareto_summary, "pareto_groups": len(pareto),
            "tournament_recipes": len(tournament["protocol"]["configs"]),
            "tournament_attempts": len(tournament["predictions"]),
            "tournament_supported": sum(p["prediction"] is not None for p in tournament["predictions"]),
            "unavailable_recipes": len(tournament["support"][0]["unavailable_models"]),
            "checklist_earned": score["earned"], "checklist_possible": score["possible"],
            "next_dependency": read_json("frontend/package.json")["dependencies"]["next"]}


def register_fonts(font_dir: Path):
    names = {"MS": "arial.ttf", "MS-Bold": "arialbd.ttf", "MS-Italic": "ariali.ttf", "MS-BoldItalic": "arialbi.ttf"}
    for name, filename in names.items():
        font = TTFont(name, str(font_dir / filename))
        for glyph in "₱≤±×":
            if ord(glyph) not in font.face.charToGlyph:
                raise ValueError(f"Font {filename} lacks required glyph {glyph}")
        pdfmetrics.registerFont(font)
    pdfmetrics.registerFontFamily("MS", normal="MS", bold="MS-Bold", italic="MS-Italic", boldItalic="MS-BoldItalic")


def ref(*ids: str) -> str:
    return " ".join(f'<link href="#source-{sid}" color="#1E40AF">[{sid}]</link>' for sid in ids)


def plain(value) -> str:
    return escape(str(value))


class Companion:
    def __init__(self):
        self.story = []
        self.markdown = []
        self.styles = {
            "title": ParagraphStyle("title", fontName="MS-Bold", fontSize=27, leading=31, textColor=NAVY, spaceAfter=10),
            "h1": ParagraphStyle("h1", fontName="MS-Bold", fontSize=19, leading=23, textColor=NAVY, spaceAfter=11),
            "h2": ParagraphStyle("h2", fontName="MS-Bold", fontSize=12, leading=16, textColor=TEAL, spaceBefore=10, spaceAfter=5, keepWithNext=True),
            "body": ParagraphStyle("body", fontName="MS", fontSize=10, leading=14, textColor=INK, spaceAfter=8),
            "small": ParagraphStyle("small", fontName="MS", fontSize=8.6, leading=11.8, textColor=MUTED, spaceAfter=6),
            "cell": ParagraphStyle("cell", fontName="MS", fontSize=8.6, leading=11.6, textColor=INK),
            "th": ParagraphStyle("th", fontName="MS-Bold", fontSize=8.6, leading=11.6, textColor=colors.white),
            "path": ParagraphStyle("path", fontName="MS", fontSize=8, leading=10.5, textColor=BLUE, splitLongWords=True, spaceAfter=3),
        }

    def add(self, text: str, style="body", sources=()):
        suffix = " " + ref(*sources) if sources else ""
        self.story.append(Paragraph(text + suffix, self.styles[style]))
        self.markdown.append(re.sub("<[^>]+>", "", text) + (" " + " ".join(f"[{s}]" for s in sources) if sources else ""))

    def section(self, title: str, subtitle="", first=False):
        if self.story:
            self.story.append(PageBreak())
        self.add("REVISED EVIDENCE COMPANION  |  2 NOVEMBER 2026", "small")
        self.add(plain(title), "title" if first else "h1")
        self.markdown[-1] = "# " + title
        if subtitle:
            self.add(plain(subtitle), "small")
        self.story.append(HRFlowable(width=WIDTH, thickness=1.2, color=TEAL, spaceAfter=12))

    def h2(self, title):
        self.add(plain(title), "h2")

    def callout(self, text, sources=()):
        paragraph = Paragraph(text + (" " + ref(*sources) if sources else ""), self.styles["body"])
        box = Table([[paragraph]], colWidths=[WIDTH])
        box.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), PALE),
                                 ("LINEBEFORE", (0, 0), (0, -1), 3, TEAL),
                                 ("LEFTPADDING", (0, 0), (-1, -1), 12),
                                 ("RIGHTPADDING", (0, 0), (-1, -1), 12),
                                 ("TOPPADDING", (0, 0), (-1, -1), 10),
                                 ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
        self.story.extend([box, Spacer(1, 9)])
        self.markdown.append("> " + re.sub("<[^>]+>", "", text))

    def table(self, headers, rows, widths):
        cells = [[Paragraph(plain(v), self.styles["th"]) for v in headers]]
        cells += [[Paragraph(plain(v), self.styles["cell"]) for v in row] for row in rows]
        table = Table(cells, colWidths=widths, repeatRows=1, hAlign="LEFT")
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), NAVY), ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, PALE]),
            ("LINEBELOW", (0, 0), (-1, 0), 1, TEAL),
            ("LINEBELOW", (0, 1), (-1, -1), 0.4, LINE),
            ("LEFTPADDING", (0, 0), (-1, -1), 7), ("RIGHTPADDING", (0, 0), (-1, -1), 7),
            ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ]))
        self.story.extend([table, Spacer(1, 9)])
        self.markdown.extend([" | ".join(map(str, headers))] + [" | ".join(map(str, row)) for row in rows])

    def objective(self, number, original, delivered, remaining, method_sources):
        self.h2(f"SO{number}: {['Sales diagnostics', 'Product and area prioritization', 'Forecast evaluation', 'Planning scenarios', 'Integrated DSS'][number-1]}")
        self.add("<b>Original commitment, summarized.</b> " + plain(original), sources=("S01",))
        self.add("<b>Proposed wording.</b> " + plain(self.data["objectives"][number-1]), sources=("S02",))
        self.add("<b>Delivered method and use.</b> " + plain(delivered), sources=method_sources)
        self.add("<b>Remaining gate.</b> " + plain(remaining), "small", sources=("S03",))


def make_companion(d):
    c = Companion()
    c.data = d
    c.section("MedShield\nObjectives and system storyline", "Corrected comparison, four analytics branches and defense guidance", first=True)
    c.add("Prepared for Adrian and the capstone research team. Working sales scope: available 2017-September 2026 records; 2026 is a partial observed year.")
    c.callout("<b>Purpose:</b> explain the implemented decision-support system and the research actually evaluated. This companion preserves the original objectives, identifies proposed replacements, and separates technical delivery from formal acceptance.", ("S02", "S03"))
    c.h2("The system story")
    c.add("MedShield organizes available recorded sales into governed analytical contracts. Sales diagnostics describe trends and supported delivery-area differences. Product and area views identify commercial review priorities. Forecast panels compare historical prediction errors. Planning scenarios compare explicitly entered assumptions. The dashboard brings these outputs together with source and availability notices.", sources=("S04", "S17"))
    c.add("Each step supports a review decision. Recorded revenue is a financial observation, a mapped area is a derived attribution, a forecast is an evaluated estimate, and a planning input is an assumption. Those evidence types retain different limitations and approval gates.", sources=("S03", "S04"))
    c.h2("What this revision establishes")
    c.table(["Supported statement", "Boundary"], [
        ["Integrated local technical delivery", f"The proposed checklist records {d['checklist_earned']}/{d['checklist_possible']} credits. This is a bounded delivery rubric."],
        ["Evaluated analytical methods", "Results retain their actual target, units, model, cohort and retrospective status."],
        ["Reviewable planning scenarios", "Inputs are explicit assumptions. No actual expiry reduction or purchase authority is inferred."],
    ], [219, 305])
    c.add("<b>Approval status:</b> original-objective acceptance, formal scope amendment, source completeness, model activation and measured operating benefits remain separate decisions. This document creates none of those approvals.", sources=("S03", "S17"))
    c.add("Reading order: objective comparison; analytics framework; forecast and ABC evidence; diagnostics and planning limits; defense responses; source register and revision record.", "small")

    c.section("1. Objective comparison: SO1 and SO2", "The original column is summarized. Proposed wording is taken from the current Chapter 1-5 guide.")
    c.objective(1,
        "Analyze 2021-2025 regional sales across CALABARZON, MIMAROPA and Bicol using year-over-year territorial analysis and STL.",
        "Available 2017-September 2026 recorded sales, matched-period comparisons and independently fitted eligible area/province STL. Common-period coverage and weak seasonal findings remain visible. The commercial question is where recorded sales changed within supported coverage.",
        "Complete regional medicine-demand coverage, missing-submission attestation and formal amendment are not supplied by a financial comparison.", ("S05",))
    c.objective(2,
        "Identify service territories and client accounts, concentrate capital on revenue-driving SKUs and flag slow movers using Pareto and predictive XGBoost ABC.",
        "Descriptive contribution/Pareto/ABC supports commercial review. Baseline and XGBoost classifiers are compared on declared historical source-label cohorts; later comparator results are separate from the original dashboard binding.",
        "Source labels are not automatically approved SKUs or client-account identities. Financial A class does not establish clinical criticality or justify procurement execution.", ("S08", "S09"))
    c.callout("The proposed scope changes what the study evaluates. It should be presented for the applicable adviser/client decision; it is not silently substituted for original commitments.", ("S03",))

    c.section("2. Objective comparison: SO3 and SO4", "Evaluation results and scenarios remain useful even when an accuracy or business-outcome target is unmet.")
    c.objective(3,
        "Forecast territorial pharmaceutical demand for December 2026 onward using Prophet, DII/RSI external regressors and XGBoost, with weighted urgency scoring.",
        "Time-ordered comparison on supported sales series and a restricted product-unit pilot. Baselines, unavailable recipes, unsuccessful challengers and errors are retained. External inputs require valid mapping and issue-time availability.",
        "Retrospective financial forecasts do not establish future territorial unit demand, clinical urgency, an accepted operational model or legitimate prospective performance.", ("S07", "S11", "S15"))
    c.objective(4,
        "Optimize procurement, improve inventory turnover and target expiry-driven wastage ≤5% of the coverage baseline using EOQ, ROP and MCDA-weighted allocation.",
        "Entered-input EOQ/ROP, whole-pack allocation and dated supply-feasibility scenarios compare budget use, fulfillment and expiry exposure. A separate short unit pilot evaluates assumed inventory policies.",
        "Actual inventory, supplier, lead-time and expiry inputs and a defined operating baseline are required for operational conclusions. The original ≤5% outcome target remains unverified.", ("S12", "S13", "S14", "S15"))
    c.callout("A simulated feasible plan describes behavior under its assumptions. It does not establish a company-wide loss reduction, supplier fact, service probability or authority to order.")

    c.section("3. SO5 and the four analytics branches", "One integrated dashboard; different questions and evidence standards.")
    c.objective(5,
        "Present five modules with CSV validation, official PAGASA Signal-2 alerts and collaborative-filtering recommendations for future planning cycles.",
        "The local technical packet covers integrated modules, filters, provenance/availability, exports and bounded review recommendations. Controlled Databricks intake remains separate from direct sales upload; direct upload returns 409 DATABRICKS_INGESTION_REQUIRED.",
        "Actual scope/client decisions and any official live warning or evaluated collaborative-filtering feature need their own evidence. Mock calculations do not close those requirements.", ("S04", "S17", "S18"))
    c.table(["Branch", "Question and delivered method", "Interpretation limit"], [
        ["Descriptive", "What happened? Financial summaries, matched-period growth, contribution and observed ABC.", "Recorded coverage and paired metric populations."],
        ["Diagnostic", "Where did change occur? Contribution localization, STL and forecast-error concentration.", "Localization or seasonality does not prove a business or disease cause."],
        ["Predictive", "How well did methods predict later historical observations? Time-ordered model comparison.", "Inspected historical tests do not guarantee future performance."],
        ["Prescriptive", "Which entered-assumption plans are feasible and preferred? EOQ/ROP and bounded whole-pack planning.", "Scenario results do not authorize orders or establish measured benefit."],
    ], [78, 249, 197])
    c.add("<b>Runtime boundary:</b> Next.js serves the dashboard; the Express gateway validates access and reads Databricks Gold. Supabase owns identity and audit. Python analytics run offline. A required analytical-source failure produces an unavailable state rather than local analytical fallback.", "small", ("S04",))

    c.section("4. Forecast evidence with its actual scope", "Target: original-itemized, all-buyers recorded net sales in PHP. Lead is calendar months from origin to target.")
    c.add(f"The registered tournament has <b>{d['tournament_recipes']} recipes</b>, {d['tournament_attempts']:,} prediction attempts and {d['tournament_supported']:,} supported predictions. {d['unavailable_recipes']} Prophet recipes are unavailable in this run. Thirty origins across leads 1, 3 and 6 are 90 origin/lead combinations, not a count of all model fits.", sources=("S11",))
    stage = {"development": "Development", "retrospective_audit": "2025 audit", "inspected_extension": "Inspected 2026"}
    rows = [[stage[r["stage"]], r["lead_months"], r["n"], r["selected_model"], f"{float(r['selected_wape']):.2f}%", f"{float(r['reference_wape']):.2f}%", f"{float(r['relative_mae_reduction_pct']):.2f}%"] for r in d["forecast"]]
    c.table(["Cohort", "Lead", "n", "Research recipe", "WAPE", "Reference WAPE", "Relative reduction"], rows, [94, 36, 24, 90, 64, 104, 112])
    c.add("Reference: mean-six at lead 1 and the frozen seasonal-naive baseline at leads 3/6. Comparisons use the same actual cases and denominator. bias_w24 and bias_w12 are capped median-residual corrections to mean-six; they are distinct from the separately tested convex LP blends.", "small", ("S07",))
    c.add("The 32.65% lead-three result covers four already-inspected extension cases. Its 33.11% reduction is against seasonal-naive 48.81%. In the seven-case audit, bias_w24 has 59.72% WAPE; last-value is better at 39.84%. The extension result cannot be presented as general quarterly accuracy or procurement-error reduction.", sources=("S07",))
    c.add(f"<b>Error concentration:</b> five months account for {d['top5_share']:.2f}% of absolute error across {d['concentration_cases']} one-month mean-six cases. This identifies records for investigation. Unannounced hospital tenders have not been established as their common cause.", sources=("S06",))
    c.add("WAPE = 100 × sum of absolute prediction errors / sum of absolute actual values. Report WAPE directly; 100 minus WAPE is not validated forecast accuracy. All these cohorts remain retrospective, with inspected outcomes and substantial errors. No universal predictability floor, absence of leakage, operational activation or future accuracy guarantee is asserted.", "small", ("S07", "S11"))

    c.section("5. ABC evidence and legacy Pareto context", "Financial contribution classes are different from clinical priority and approved SKU identity.")
    labels = {"majority": "Majority", "prior_abc": "Prior-year ABC", "portfolio_xgb_d2_ordinary": "Portfolio XGBoost d2", "xgb_depth_2": "Original XGBoost d2"}
    c.h2("Portfolio-feature validation: one cohort, matching metrics")
    c.table(["Model", "n", "Accuracy", "A precision", "A recall", "Macro-F1"], [
        [labels[r["model_id"]], r["samples"], f"{100*r['accuracy']:.2f}%",
         "Unavailable" if r["per_class"]["A"]["precision"] is None else f"{100*r['per_class']['A']['precision']:.2f}%",
         f"{100*r['per_class']['A']['recall']:.2f}%", f"{r['macro_f1']:.4f}"] for r in d["validation"]
    ], [143, 26, 80, 99, 82, 94])
    c.add("Stage: development_validation, cohort all. The 75% A precision belongs to persistence; the XGBoost row has 83.33%. Its accuracy advantage over majority is 9.64 percentage points, while A recall and macro-F1 are worse than persistence. The documented selection remains persistence.", "small", ("S08",))
    c.h2("Separate retrospective comparison of original recipes")
    later_rows = []
    windows = {"retrospective_test_2025": "2025", "partial_2026_extension": "Jan-Sep 2026"}
    for row in sorted(d["later_scores"], key=lambda r: (r["stage"] == "partial_2026_extension", r["model_id"])):
        name = windows[row["stage"]]
        later_rows.append([name, labels[row["model_id"]], row["samples"], f"{100*row['accuracy']:.2f}%", f"{row['macro_f1']:.4f}", f"{100*row['per_class']['A']['recall']:.2f}%"])
    c.table(["Window", "Method", "n", "Accuracy", "Macro-F1", "A recall"], later_rows, [100, 151, 32, 81, 80, 80])
    c.add("These are different original-recipe models, not the portfolio-feature challenger above. The 2025 depth-two gain has lower A recall; the 2026 challenger predictions match persistence. The full report includes depth three. No superiority, blind-test claim or runtime replacement follows.", "small", ("S09",))
    a, cc, n = d["pareto"]["A"], d["pareto"]["C"], d["pareto_groups"]
    c.h2("Legacy Pareto, explicitly separated")
    c.add(f"The legacy draft CSV has {n:,} recorded product groups: A contains {a['groups']:,} ({100*a['groups']/n:.2f}%) with {a['revenue_share']:.4f}% of its revenue. C contains {cc['groups']:,} groups with {cc['revenue_share']:.5f}%, rather than strictly less than 5%. The file does not establish its time window or current verified SKU coverage. These are historical artifact figures, not the current full-source result.", "small", ("S10",))

    c.section("6. Diagnostics and planning limits", "Observed sales components and entered-input scenarios answer different questions.")
    c.h2("STL describes qualified recorded-PHP history")
    stl_rows = []
    for segment in d["stl_fitted_segments"]:
        start = datetime.strptime(segment["start"], "%Y-%m").strftime("%B %Y")
        end = datetime.strptime(segment["end"], "%Y-%m").strftime("%B %Y")
        stl_rows.append([f"{segment['area'].title()}: {start}-{end}", segment["months"], f"{segment['seasonal_strength']:.4f}"])
    c.table(["Area / fitted window", "Months", "Seasonal strength"], stl_rows, [326, 66, 132])
    c.add("Protocol: monthly period 12, seasonal window 13, robust fitting, at least 36 continuous observed months and no gap imputation. Quezon is zero under the defined measure and Batangas is weak. These are retrospective financial components; no standardized-unit monsoon amplitude, disease cause or future forecast skill is established.", "small", ("S05",))
    c.h2("EOQ, reorder review and whole packs")
    c.add("EOQ = sqrt(2 × annual demand × cost per order / annual holding cost per unit). The shipped scenario compares adjacent positive whole-pack candidates. ROP is the integer ceiling of 365-day-based lead-time demand plus entered safety reserve. Safety reserve is an assumption; an achieved 95% service probability is not estimated.", sources=("S12",))
    c.add("Weighted allocation uses a bounded TypeScript branch-and-bound integer-pack method; balanced allocation is a separate greedy mode. At a node limit, an open gap means optimality is unproved. Offline MILP/parity studies are separate evidence. Dated scenarios retain entered stock, arrivals, expiry, capacity and daily consumption assumptions.", "small", ("S13", "S14"))
    c.h2("What the short expiry simulation actually shows")
    c.add("The BUPIRIGHT/HOSPITAL pilot evaluates April-September 2026 under assumed shelf lives and lead times. It reports zero simulated expiry within those six months. End-of-window stock and pipeline are not followed to expiry, so the result cannot establish a general expiry bound or actual company loss reduction.", sources=("S15",))
    c.callout("<b>Original ≤5% wastage outcome: unverified.</b> No <b>&lt;3.2%</b> guarantee, fixed company order quantity, measured saving or procurement authorization is made. Operational conclusions need verified inputs and a defined comparison baseline.", ("S03", "S15"))

    c.section("7. Defense responses and review status", "Use evidence-limited answers and record actual decisions separately.")
    responses = [
        ("Why propose refined objectives?", "The proposed wording aligns the study with recorded-sales analysis, comparative model evaluation and entered-input planning. It changes the evaluated scope and therefore requires the applicable recorded adviser/client decision. Original commitments remain retained."),
        ("Why are forecasting errors still substantial?", "The retained methods have substantial historical errors. Five months concentrate 42.19% of one-month baseline absolute error and warrant source investigation. This does not establish tender causes or prove that every legitimate future method must fail. We report all cohorts and baselines, including unsuccessful challengers."),
        ("Did the system achieve the expiry target?", "The system evaluates scenario feasibility. A short unit simulation reports zero expiry within its assumptions and observation window, without terminal-stock follow-up. Actual company wastage reduction and the original ≤5% outcome target are not established."),
        ("What does technical completion mean?", f"The dated proposed delivery rubric records {d['checklist_earned']}/{d['checklist_possible']} credits. That concerns bounded local implementation/evaluation. It is not original-objective acceptance, certified data, model activation, verified benefit or a human sign-off."),
    ]
    for question, answer in responses:
        c.h2(question)
        c.add(plain(answer))
    c.add("Source basis for the responses: proposed scope and original gates, error localization, scenario pilot and local checklist.", "small", ("S02", "S03", "S06", "S15", "S17"))
    c.table(["Review item", "Current record / responsible owner"], [
        ["Document corrections", "This companion addresses the review. Generation and QA evidence are supplied alongside it."],
        ["Formal objective amendment", "Pending actual recorded decision: study lead and adviser/client."],
        ["Source / operational inputs", "Applicable source, identity, inventory, supplier and outcome evidence gates remain with their owners."],
        ["Model activation / benefit", "Pending applicable model/business approval and prospective or operational evidence."],
    ], [160, 364])

    c.section("8. Source register: scope and diagnostics", "References are local repository evidence, with exact bytes recorded in corrected_manifest.json.")
    add_sources(c, SOURCES[:6])
    c.section("9. Source register: models and policy", "A result is used only for its named target, method, cohort and evidence status.")
    add_sources(c, SOURCES[6:12])
    c.section("10. Source register: scenarios and governance", "Local file links target the authoring machine; readable repository paths support relocation.")
    add_sources(c, SOURCES[12:])

    c.section("11. Revision and verification record", "Original PDF preserved; formal attestation replaced with scoped status and traceable evidence.")
    revisions = [
        ["R1", "Original/proposed wording and delivery-area scope distinguished", "Formal amendment and acceptance remain pending"],
        ["R2", "Error concentration retained; tender causes and universal error floor removed", "Dated causal/advance-signal evidence required"],
        ["R3", "Forecast recipe, cohorts, references and WAPE labels corrected", "No prospective or operational guarantee"],
        ["R4", "Same-model ABC precision/recall and selection reported", "No clinical-priority or classifier superiority claim"],
        ["R5", "Expiry simulation horizon and terminal-stock limits disclosed", "Actual ≤5% outcome remains unverified"],
        ["R6", "Hardcoded purchasing quantities and service guarantee removed", "Verified operating inputs still required"],
        ["R7", "Mock affinity and alert examples separated from delivered features", "Live/evaluated warning and matching gates remain"],
        ["R8", "Unsupported unit amplitude removed; qualified PHP STL retained", "No epidemiological cause inferred"],
        ["R9", "Legacy Pareto population and unknown window disclosed", "No current verified-SKU claim"],
        ["R10", "Registered/available model counts and runtime methods corrected", "Offline experiments remain separate"],
        ["R11", "Unsupported universal test attestation removed", "Actual human decisions are not invented"],
        ["R12", "Embedded fonts, plain equations, source links and wider layout", "All-page rendering checked in the QA receipt"],
    ]
    c.table(["ID", "Correction", "Remaining boundary"], revisions, [42, 257, 225])
    c.add(f"<b>Implementation names:</b> frontend package declares Next.js {plain(d['next_dependency'])}; the HTTP gateway is Express. Audit is durable hash-chained storage with documented privileged-rewrite limits, not an immutable audit-sink guarantee. Mock cosine/disease/typhoon examples are not evidence of live recommendations or official alerts.", "small", ("S16", "S18"))
    c.add("<b>Fresh verification scope:</b> document generation, retained-result arithmetic, evidence paths, embedded-font coverage, rendered-page inspection and preservation. The accompanying QA receipt records the actual checks. Historical model/browser test passes remain inherited; no training, live analytical query, dashboard build or new business approval is performed to author this companion.", "small")
    c.add("Next owners: research team/Technical Writer for institutional integration; analyst and source/operations owners for missing evidence; adviser/client for actual scope and acceptance decisions.", "small")
    return c


def add_sources(c, entries):
    for sid, title, paths, locator in entries:
        blocks = [Paragraph(f'<a name="source-{sid}"/><b>{sid}. {plain(title)}</b>', c.styles["body"])]
        for relative in paths:
            blocks.append(Paragraph(f'<link href="{escape((ROOT/relative).as_uri(), quote=True)}">{plain(relative)}</link>', c.styles["path"]))
        blocks.append(Paragraph(plain(locator), c.styles["small"]))
        blocks.append(Spacer(1, 6))
        c.story.append(KeepTogether(blocks))
        c.markdown.extend([f"## {sid}. {title}", *paths, locator])


def decorate(canvas, doc):
    canvas.saveState()
    canvas.setFont("MS-Bold", 8)
    canvas.setFillColor(NAVY)
    canvas.drawString(44, 766, "MEDSHIELD  /  EVIDENCE AND OBJECTIVES")
    canvas.setFont("MS", 8)
    canvas.setFillColor(MUTED)
    canvas.drawRightString(568, 766, "Revised companion | 2 November 2026")
    canvas.setStrokeColor(LINE)
    canvas.line(44, 39, 568, 39)
    canvas.drawString(44, 26, "Candidate / retrospective / scenario evidence retains its own limits")
    canvas.drawRightString(568, 26, f"Page {doc.page}")
    canvas.restoreState()


def build_pdf(filename: Path = DEFAULT_PDF, font_dir: Path = Path("C:/Windows/Fonts")):
    filename = Path(filename).resolve()
    if filename == ORIGINAL_PDF.resolve():
        raise ValueError("Refusing to replace the original reviewed PDF")
    data = load_evidence()
    register_fonts(font_dir)
    companion = make_companion(data)
    filename.parent.mkdir(parents=True, exist_ok=True)
    CORRECTION.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(str(filename), pagesize=letter, leftMargin=44, rightMargin=44,
                            topMargin=46, bottomMargin=52, title="MedShield: Corrected Objectives and System Storyline",
                            author="MedShield capstone research team", subject="Evidence-bounded revised study companion",
                            pageCompression=1)
    doc.build(companion.story, onFirstPage=decorate, onLaterPages=decorate)
    (CORRECTION / "corrected_content.md").write_text("\n\n".join(companion.markdown) + "\n", encoding="utf-8")
    manifest = {
        "prepared_at": datetime.now(timezone(timedelta(hours=8))).isoformat(), "timezone": "Asia/Manila",
        "output_pdf": filename.relative_to(ROOT).as_posix(), "pdf_sha256": sha256(filename),
        "generator_sha256": sha256(Path(__file__)), "data": data,
        "sources": [{"id": sid, "title": title, "locator_and_limit": locator,
                     "files": [{"path": relative, "sha256": sha256(ROOT / relative)} for relative in paths]}
                    for sid, title, paths, locator in SOURCES],
        "historical_test_results": "inherited; not rerun for this document", "source_model_approval_changed": False,
    }
    (CORRECTION / "corrected_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Generated corrected companion: {filename}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT_PDF)
    parser.add_argument("--font-dir", type=Path, default=Path("C:/Windows/Fonts"))
    args = parser.parse_args()
    build_pdf(args.output, args.font_dir)
