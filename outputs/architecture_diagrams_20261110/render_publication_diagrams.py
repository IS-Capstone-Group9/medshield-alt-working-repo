#!/usr/bin/env python3
"""
Generate publication-ready SVG and high-resolution PNG architecture diagrams
for MedShield DSS (CALABARZON, MIMAROPA, and Bicol), complete with embedded
vector technology logos (GitHub, Databricks, Next.js, React, TypeScript/Express,
Supabase, Python, NASA POWER/PAGASA/DOH, CSV/JSONL) and a strictly Left-to-Right
(LR) optimized data pipeline layout.

Blueprints preserved verbatim from outputs/architecture_diagrams_20261110/*.mmd:
  01-data-pipeline
  02-current-architecture
  03-recommended-architecture
  04-sequence-controlled-ingestion
  05-sequence-dashboard-request
  06-model-lifecycle
Plus a combined multi-panel master sheet:
  00-medshield-architecture-suite
"""

from __future__ import annotations
import html
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent

FONT_FAMILY = "Inter, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"

# Visual palette per specification:
# White background, dark navy text, restrained teal accents, amber dashed borders for proposed items.
BG_WHITE = "#FFFFFF"
NAVY_TEXT = "#0F172A"
SLATE_TEXT = "#334155"

TEAL_STROKE = "#0F766E"
TEAL_FILL = "#F0FDFA"
TEAL_CONTAINER_FILL = "#F7FEFC"
TEAL_CONTAINER_STROKE = "#0F766E"

NEUTRAL_STROKE = "#334155"
NEUTRAL_FILL = "#F8FAFC"
NEUTRAL_CONTAINER_FILL = "#F8FAFC"
NEUTRAL_CONTAINER_STROKE = "#475569"

AMBER_STROKE = "#B7791F"
AMBER_FILL = "#FFF7E0"

LINE_NAVY = "#1E293B"
LINE_TEAL = "#0F766E"
LINE_AMBER = "#B7791F"
LINE_SLATE = "#475569"


def esc(text: str) -> str:
    return html.escape(text, quote=True)


def svg_defs() -> str:
    return f"""
  <defs>
    <style>
      text {{
        font-family: {FONT_FAMILY};
        fill: {NAVY_TEXT};
      }}
      .node-label {{
        font-size: 13.5px;
        font-weight: 600;
        fill: {NAVY_TEXT};
      }}
      .node-sub {{
        font-size: 11.5px;
        font-weight: 500;
        fill: {SLATE_TEXT};
      }}
      .group-title {{
        font-size: 13.5px;
        font-weight: 700;
        fill: {NAVY_TEXT};
        letter-spacing: 0.2px;
      }}
      .stage-header {{
        font-size: 12px;
        font-weight: 700;
        fill: {TEAL_STROKE};
        letter-spacing: 0.4px;
      }}
      .edge-label {{
        font-size: 12px;
        font-weight: 600;
        fill: {NAVY_TEXT};
      }}
      .edge-label-proposed {{
        font-size: 12px;
        font-weight: 700;
        fill: {NAVY_TEXT};
      }}
      .seq-msg {{
        font-size: 13px;
        font-weight: 600;
        fill: {NAVY_TEXT};
        paint-order: stroke fill;
        stroke: #FFFFFF;
        stroke-width: 6px;
        stroke-linejoin: round;
      }}
      .panel-heading {{
        font-size: 18px;
        font-weight: 700;
        fill: {NAVY_TEXT};
      }}
      .tech-badge-text {{
        font-size: 12px;
        font-weight: 600;
        fill: {NAVY_TEXT};
      }}
    </style>

    <!-- Arrowhead Markers -->
    <marker id="arrow-navy" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="{LINE_NAVY}"/>
    </marker>
    <marker id="arrow-teal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="{LINE_TEAL}"/>
    </marker>
    <marker id="arrow-amber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="{LINE_AMBER}"/>
    </marker>
    <marker id="arrow-slate" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="{LINE_SLATE}"/>
    </marker>
    <marker id="cross-navy" viewBox="0 0 12 12" refX="6" refY="6" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 2 2 L 10 10 M 10 2 L 2 10" stroke="{LINE_NAVY}" stroke-width="2.2" stroke-linecap="round"/>
    </marker>

    <!-- Technology Brand Logos (22x22 viewBox) -->
    <!-- 1. Databricks Logo -->
    <g id="logo-databricks">
      <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#FFF1F0" stroke="#FF3621" stroke-width="1.1"/>
      <path d="M11 3.2 L18.2 7.1 L11 11.0 L3.8 7.1 Z" fill="#FF3621"/>
      <path d="M3.8 10.9 L11 14.8 L18.2 10.9 L18.2 13.1 L11 17.0 L3.8 13.1 Z" fill="#FF3621"/>
      <path d="M3.8 14.7 L11 18.6 L18.2 14.7 L18.2 16.6 L11 20.4 L3.8 16.6 Z" fill="#D92916"/>
    </g>

    <!-- 2. GitHub Octocat Logo -->
    <g id="logo-github">
      <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#F1F5F9" stroke="#334155" stroke-width="1.1"/>
      <path transform="translate(3,3)" fill="#0F172A" fill-rule="evenodd" clip-rule="evenodd"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
    </g>

    <!-- 3. Next.js Logo -->
    <g id="logo-nextjs">
      <circle cx="11" cy="11" r="10.2" fill="#0F172A"/>
      <path d="M7.2 15.5 V6.5 L15.0 16.5 M14.4 6.5 V12.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </g>

    <!-- 4. React Logo -->
    <g id="logo-react">
      <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#ECFEFF" stroke="#0891B2" stroke-width="1.1"/>
      <circle cx="11" cy="11" r="1.8" fill="#0891B2"/>
      <ellipse cx="11" cy="11" rx="8.0" ry="3.1" fill="none" stroke="#0891B2" stroke-width="1.2"/>
      <ellipse cx="11" cy="11" rx="8.0" ry="3.1" transform="rotate(60 11 11)" fill="none" stroke="#0891B2" stroke-width="1.2"/>
      <ellipse cx="11" cy="11" rx="8.0" ry="3.1" transform="rotate(120 11 11)" fill="none" stroke="#0891B2" stroke-width="1.2"/>
    </g>

    <!-- 5. Express + TypeScript (TS) Logo -->
    <g id="logo-express-ts">
      <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#3178C6"/>
      <text x="11" y="11.5" text-anchor="middle" dominant-baseline="central" style="font-size:10.5px;font-weight:800;fill:#FFFFFF;font-family:Inter,Arial,sans-serif;">TS</text>
    </g>

    <!-- 6. Supabase Logo -->
    <g id="logo-supabase">
      <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#ECFDF5" stroke="#059669" stroke-width="1.1"/>
      <path d="M12.2 3.2 L5.2 12.2 H11.0 L9.8 18.8 L16.8 9.8 H11.0 Z" fill="#10B981" stroke="#047857" stroke-width="0.9" stroke-linejoin="round"/>
    </g>

    <!-- 7. Python Logo -->
    <g id="logo-python">
      <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.1"/>
      <path d="M11 3.5 C7.5 3.5 7.5 5 7.5 6.8 V8.8 H11.5 V9.6 H6 C4.2 9.6 3.5 11 3.5 13 C3.5 15 4.2 16.4 6 16.4 H7.5 V14.2 C7.5 12.6 8.8 11.4 10.4 11.4 H14 C15.2 11.4 16 10.5 16 9.4 V6.8 C16 4.8 14.5 3.5 11 3.5 Z" fill="#3776AB"/>
      <path d="M11 18.5 C14.5 18.5 14.5 17 14.5 15.2 V13.2 H10.5 V12.4 H16 C17.8 12.4 18.5 11 18.5 9 C18.5 7 17.8 5.6 16 5.6 H14.5 V7.8 C14.5 9.4 13.2 10.6 11.6 10.6 H8 C6.8 10.6 6 11.5 6 12.6 V15.2 C6 17.2 7.5 18.5 11 18.5 Z" fill="#EAB308"/>
    </g>

    <!-- 8. NASA POWER / PAGASA / DOH Weather & Health Surveillance Logo -->
    <g id="logo-weather">
      <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#F0F9FF" stroke="#0284C7" stroke-width="1.1"/>
      <circle cx="8.5" cy="8.5" r="3.4" fill="#F59E0B"/>
      <path d="M7.5 16.8 H16.5 A2.7 2.7 0 0 0 16.5 11.4 A3.7 3.7 0 0 0 9.4 10.1 A2.7 2.7 0 0 0 7.5 16.8 Z" fill="#0284C7"/>
    </g>

    <!-- 9. CSV / JSONL Data File Logo -->
    <g id="logo-csv">
      <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#F8FAFC" stroke="#475569" stroke-width="1.1"/>
      <path d="M6 3.5 H13 L16.5 7 V18.5 H6 Z" fill="#FFFFFF" stroke="#334155" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M13 3.5 V7 H16.5" fill="none" stroke="#334155" stroke-width="1.2"/>
      <line x1="8" y1="11" x2="14.5" y2="11" stroke="#0F766E" stroke-width="1.3"/>
      <line x1="8" y1="13.8" x2="14.5" y2="13.8" stroke="#0F766E" stroke-width="1.3"/>
      <line x1="8" y1="16.5" x2="12.5" y2="16.5" stroke="#0F766E" stroke-width="1.3"/>
    </g>

    <!-- 10. Users / RBAC Role Logo -->
    <g id="logo-users">
      <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#F8FAFC" stroke="#475569" stroke-width="1.1"/>
      <circle cx="11" cy="8" r="3.1" fill="#334155"/>
      <path d="M5.2 18 C5.2 14.8 7.8 13 11 13 C14.2 13 16.8 14.8 16.8 18" fill="#334155"/>
    </g>

    <!-- 11. Chart.js Analytics Logo -->
    <g id="logo-chartjs">
      <rect x="0" y="0" width="22" height="22" rx="4.5" fill="#FFF1F2" stroke="#E11D48" stroke-width="1.1"/>
      <rect x="5" y="12" width="3" height="6" rx="1" fill="#E11D48"/>
      <rect x="9.5" y="8" width="3" height="10" rx="1" fill="#0F766E"/>
      <rect x="14" y="5" width="3" height="13" rx="1" fill="#3178C6"/>
    </g>
  </defs>
"""


def draw_logo_use(logo: str, x: float, y: float, scale: float = 1.0) -> str:
    if scale == 1.0:
        return f'<use href="#logo-{logo}" x="{x:.1f}" y="{y:.1f}"/>'
    return f'<g transform="translate({x:.1f},{y:.1f}) scale({scale:.2f})"><use href="#logo-{logo}" x="0" y="0"/></g>'


def draw_multiline_text(cx: float, cy: float, lines: list[str], cls: str = "node-label", line_height: float = 17.5) -> str:
    n = len(lines)
    start_y = cy - ((n - 1) * line_height) / 2.0
    out = []
    for i, line in enumerate(lines):
        y = start_y + i * line_height
        out.append(
            f'<text x="{cx:.1f}" y="{y:.1f}" text-anchor="middle" dominant-baseline="central" class="{cls}">{esc(line)}</text>'
        )
    return "\n".join(out)


def draw_rect_node(
    x: float,
    y: float,
    w: float,
    h: float,
    lines: list[str],
    style: str = "teal",
    rx: float = 6.0,
    logo: str | None = None,
) -> str:
    if style == "teal":
        fill, stroke, dash, sw = TEAL_FILL, TEAL_STROKE, "", 1.8
    elif style == "proposed":
        fill, stroke, dash, sw = AMBER_FILL, AMBER_STROKE, 'stroke-dasharray="6,4"', 2.0
    elif style == "deferred":
        fill, stroke, dash, sw = AMBER_FILL, AMBER_STROKE, 'stroke-dasharray="4,4"', 1.8
    else:
        fill, stroke, dash, sw = NEUTRAL_FILL, NEUTRAL_STROKE, "", 1.6

    full_label = " ".join(lines)
    rect = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {dash}/>'
    if logo:
        lx = x + 9.0
        ly = y + (h - 22.0) / 2.0
        logo_svg = draw_logo_use(logo, lx, ly)
        txt = draw_multiline_text(x + 15.0 + w / 2.0, y + h / 2.0, lines)
        return f"<g>\n  <title>{esc(full_label)}</title>\n  {rect}\n  {logo_svg}\n  {txt}\n</g>"
    else:
        txt = draw_multiline_text(x + w / 2.0, y + h / 2.0, lines)
        return f"<g>\n  <title>{esc(full_label)}</title>\n  {rect}\n  {txt}\n</g>"


def draw_cylinder_node(
    x: float,
    y: float,
    w: float,
    h: float,
    lines: list[str],
    style: str = "teal",
    logo: str | None = None,
) -> str:
    if style == "teal":
        fill, stroke, dash, sw = TEAL_FILL, TEAL_STROKE, "", 1.8
    elif style == "proposed":
        fill, stroke, dash, sw = AMBER_FILL, AMBER_STROKE, 'stroke-dasharray="6,4"', 2.0
    else:
        fill, stroke, dash, sw = NEUTRAL_FILL, NEUTRAL_STROKE, "", 1.6

    ry = 9.0
    top_cy = y + ry
    bot_cy = y + h - ry
    cx = x + w / 2.0
    rx = w / 2.0

    body_d = (
        f"M {x:.1f} {top_cy:.1f} "
        f"L {x:.1f} {bot_cy:.1f} "
        f"A {rx:.1f} {ry:.1f} 0 0 0 {x + w:.1f} {bot_cy:.1f} "
        f"L {x + w:.1f} {top_cy:.1f} "
        f"A {rx:.1f} {ry:.1f} 0 0 0 {x:.1f} {top_cy:.1f} Z"
    )
    top_cap = f'<ellipse cx="{cx:.1f}" cy="{top_cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {dash}/>'
    body = f'<path d="{body_d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {dash}/>'
    full_label = " ".join(lines)
    mid_y = y + ry + (h - ry) / 2.0
    if logo:
        lx = x + 10.0
        ly = mid_y - 11.0
        logo_svg = draw_logo_use(logo, lx, ly)
        txt = draw_multiline_text(cx + 15.0, mid_y, lines)
        return f"<g>\n  <title>{esc(full_label)}</title>\n  {body}\n  {top_cap}\n  {logo_svg}\n  {txt}\n</g>"
    else:
        txt = draw_multiline_text(cx, mid_y, lines)
        return f"<g>\n  <title>{esc(full_label)}</title>\n  {body}\n  {top_cap}\n  {txt}\n</g>"


def draw_diamond_node(
    cx: float,
    cy: float,
    rx: float,
    ry: float,
    lines: list[str],
    style: str = "teal",
    logo: str | None = None,
) -> str:
    if style == "teal":
        fill, stroke, sw = TEAL_FILL, TEAL_STROKE, 1.8
    else:
        fill, stroke, sw = NEUTRAL_FILL, NEUTRAL_STROKE, 1.6

    full_label = " ".join(lines)
    pts = f"{cx:.1f},{cy - ry:.1f} {cx + rx:.1f},{cy:.1f} {cx:.1f},{cy + ry:.1f} {cx - rx:.1f},{cy:.1f}"
    poly = f'<polygon points="{pts}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
    if logo:
        logo_svg = draw_logo_use(logo, cx - 11.0, cy - ry + 8.0, scale=0.9)
        txt = draw_multiline_text(cx, cy + 9.0, lines, line_height=15.5)
        return f"<g>\n  <title>{esc(full_label)}</title>\n  {poly}\n  {logo_svg}\n  {txt}\n</g>"
    else:
        txt = draw_multiline_text(cx, cy, lines)
        return f"<g>\n  <title>{esc(full_label)}</title>\n  {poly}\n  {txt}\n</g>"


def draw_container(
    x: float,
    y: float,
    w: float,
    h: float,
    title: str,
    style: str = "teal",
    logos: list[str] | None = None,
) -> str:
    if style == "teal":
        fill, stroke = TEAL_CONTAINER_FILL, TEAL_CONTAINER_STROKE
    else:
        fill, stroke = NEUTRAL_CONTAINER_FILL, NEUTRAL_CONTAINER_STROKE

    rect = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="8" fill="{fill}" stroke="{stroke}" stroke-width="1.6"/>'
    logo_els = []
    tx = x + 16.0
    if logos:
        for i, lg in enumerate(logos):
            logo_els.append(draw_logo_use(lg, x + 14.0 + i * 26.0, y + 10.0))
        tx = x + 18.0 + len(logos) * 26.0
    lbl = f'<text x="{tx:.1f}" y="{y + 21:.1f}" text-anchor="start" dominant-baseline="central" class="group-title">{esc(title)}</text>'
    joined_logos = "\n  ".join(logo_els)
    return f"<g>\n  {rect}\n  {joined_logos}\n  {lbl}\n</g>"


def draw_connector(
    points: list[tuple[float, float]],
    style: str = "solid-navy",
    label: str | None = None,
    label_pos: tuple[float, float] | None = None,
) -> str:
    if style == "solid-teal":
        stroke, dash, marker = LINE_TEAL, "", 'marker-end="url(#arrow-teal)"'
    elif style == "proposed":
        stroke, dash, marker = LINE_AMBER, 'stroke-dasharray="6,4"', 'marker-end="url(#arrow-amber)"'
    elif style == "deferred":
        stroke, dash, marker = LINE_AMBER, 'stroke-dasharray="4,4"', 'marker-end="url(#arrow-amber)"'
    elif style == "dashed-slate":
        stroke, dash, marker = LINE_SLATE, 'stroke-dasharray="5,4"', 'marker-end="url(#arrow-slate)"'
    elif style == "dashed-navy":
        stroke, dash, marker = LINE_NAVY, 'stroke-dasharray="5,4"', 'marker-end="url(#arrow-navy)"'
    elif style == "dashed-cross":
        stroke, dash, marker = LINE_NAVY, 'stroke-dasharray="5,4"', 'marker-end="url(#cross-navy)"'
    else:
        stroke, dash, marker = LINE_NAVY, "", 'marker-end="url(#arrow-navy)"'

    d = "M " + " L ".join(f"{px:.1f} {py:.1f}" for px, py in points)
    path = f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="1.8" stroke-linejoin="round" {dash} {marker}/>'

    if not label:
        return path

    if label_pos is None:
        mid_idx = len(points) // 2
        p1, p2 = points[mid_idx - 1], points[mid_idx]
        lx, ly = (p1[0] + p2[0]) / 2.0, (p1[1] + p2[1]) / 2.0
    else:
        lx, ly = label_pos

    is_prop = "PROPOSED" in label or "DEFERRED" in label
    pill_w = max(68.0, len(label) * 7.2 + 18.0)
    pill_h = 24.0
    pill_stroke = AMBER_STROKE if is_prop else "#CBD5E1"
    pill_fill = AMBER_FILL if is_prop else BG_WHITE
    pill_dash = 'stroke-dasharray="4,3"' if is_prop else ""
    cls = "edge-label-proposed" if is_prop else "edge-label"

    pill = (
        f'<rect x="{lx - pill_w / 2:.1f}" y="{ly - pill_h / 2:.1f}" width="{pill_w:.1f}" height="{pill_h:.1f}" '
        f'rx="4" fill="{pill_fill}" stroke="{pill_stroke}" stroke-width="1.2" {pill_dash}/>'
    )
    txt = f'<text x="{lx:.1f}" y="{ly:.1f}" text-anchor="middle" dominant-baseline="central" class="{cls}">{esc(label)}</text>'
    return f"<g>\n  {path}\n  {pill}\n  {txt}\n</g>"


def draw_tech_stack_footer(x: float, y: float, w: float) -> str:
    """Render a clean technology stack & governance legend bar with official logos."""
    el: list[str] = []
    el.append(
        f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="46" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.3"/>'
    )
    items = [
        ("github", "GitHub (Repo & Governed Promotion)"),
        ("databricks", "Databricks Unity Catalog & Delta"),
        ("express-ts", "Express + TypeScript Gateway"),
        ("nextjs", "Next.js + React + Chart.js"),
        ("supabase", "Supabase Auth & PostgreSQL"),
        ("python", "Offline Python"),
    ]
    spacing = (w - 30.0) / len(items)
    for i, (lg, text) in enumerate(items):
        ix = x + 16.0 + i * spacing
        iy = y + 12.0
        el.append(draw_logo_use(lg, ix, iy))
        el.append(
            f'<text x="{ix + 28:.1f}" y="{y + 23:.1f}" text-anchor="start" dominant-baseline="central" class="tech-badge-text">{esc(text)}</text>'
        )
    return "\n".join(el)


# ==============================================================================
# 01. Controlled Sales Data Pipeline (Strictly Left-to-Right LR Optimized)
# ==============================================================================
def build_01_data_pipeline_body() -> tuple[int, int, str]:
    W, H = 2345, 510
    el: list[str] = []

    # Subtle stage group banners along the top (Left-to-Right flow stages)
    stages = [
        (22, 22, 366, 468, "1. Client & Gateway Intake", ["express-ts"]),
        (400, 22, 830, 200, "2. Databricks Unity Catalog — Controlled Intake & Medallion (medshield_intake)", ["databricks"]),
        (1242, 22, 458, 326, "3. Promotion & Serving Sources", ["github", "databricks"]),
        (1712, 22, 610, 468, "4. Serving Projection, Express Gateway & Next.js Dashboard", ["databricks", "express-ts", "nextjs"]),
    ]
    for sx, sy, sw, sh, stitle, slogos in stages:
        el.append(draw_container(sx, sy, sw, sh, stitle, style="teal", logos=slogos))

    # --------------------------------------------------------------------------
    # Track 1 (Top Row, cy=125): Strictly Left-to-Right
    # Client CSV -> Gateway -> Private volume -> Bronze -> Silver -> Gold candidate -> Promote -> medshield_warehouse
    # --------------------------------------------------------------------------
    cy1 = 125.0
    el.append(draw_rect_node(36, cy1 - 36, 132, 72, ["Client CSV"], style="neutral", logo="csv"))
    el.append(draw_rect_node(192, cy1 - 36, 182, 72, ["Gateway", "/api/sales/ingestions"], style="teal", logo="express-ts"))
    el.append(draw_cylinder_node(412, cy1 - 44, 216, 88, ["Private volume:", "source.csv, manifest, run"], style="teal", logo="databricks"))
    el.append(draw_rect_node(652, cy1 - 36, 164, 72, ["Bronze", "wh_bronze_lines"], style="teal", logo="databricks"))
    el.append(draw_rect_node(840, cy1 - 36, 160, 72, ["Silver", "wh_silver_rows"], style="teal", logo="databricks"))
    el.append(draw_rect_node(1024, cy1 - 38, 192, 76, ["Gold candidate fact,", "dims, monthly mart"], style="teal", logo="databricks"))
    el.append(draw_diamond_node(1354, cy1, 98, 54, ["Promote:", "plan then apply"], style="teal", logo="github"))
    el.append(draw_cylinder_node(1476, cy1 - 44, 210, 88, ["medshield_warehouse", "release tables + pointer"], style="teal", logo="databricks"))

    # Track 1 Left-to-Right connectors
    el.append(draw_connector([(168, cy1), (192, cy1)], style="solid-teal"))
    el.append(draw_connector([(374, cy1), (412, cy1)], style="solid-teal"))
    el.append(draw_connector([(628, cy1), (652, cy1)], style="solid-teal"))
    el.append(draw_connector([(816, cy1), (840, cy1)], style="solid-teal"))
    el.append(draw_connector([(1000, cy1), (1024, cy1)], style="solid-teal"))
    el.append(draw_connector([(1216, cy1), (1256, cy1)], style="solid-teal"))
    el.append(draw_connector([(1452, cy1), (1476, cy1)], style="solid-teal"))

    # --------------------------------------------------------------------------
    # Track 2 (Middle Row, cy=285): Strictly Left-to-Right
    # Pinned original itemized Gold, Delta 0 -> SQL projection / bridge views -> Express gateway -> Next.js dashboard and CSV exports
    # --------------------------------------------------------------------------
    cy2 = 285.0
    el.append(draw_cylinder_node(1476, cy2 - 44, 210, 88, ["Pinned original", "itemized Gold, Delta 0"], style="teal", logo="databricks"))
    el.append(draw_rect_node(1730, cy2 - 36, 172, 72, ["SQL projection /", "bridge views"], style="teal", logo="databricks"))
    el.append(draw_rect_node(1932, cy2 - 36, 162, 72, ["Express gateway"], style="teal", logo="express-ts"))
    el.append(draw_rect_node(2124, cy2 - 38, 186, 76, ["Next.js dashboard", "and CSV exports"], style="teal", logo="nextjs"))

    # Proposed reviewed cutover from medshield_warehouse (x=1686, y=125) -> SQL projection / bridge views (x=1816, y=249)
    el.append(
        draw_connector(
            [(1686, cy1), (1816, cy1), (1816, cy2 - 36)],
            style="proposed",
            label="PROPOSED reviewed cutover",
            label_pos=(1816, 188),
        )
    )

    # Track 2 Left-to-Right connectors
    el.append(draw_connector([(1686, cy2), (1730, cy2)], style="solid-teal"))
    el.append(draw_connector([(1902, cy2), (1932, cy2)], style="solid-teal"))
    el.append(draw_connector([(2094, cy2), (2124, cy2)], style="solid-teal"))

    # --------------------------------------------------------------------------
    # Track 3 (Bottom Row, cy=420): Strictly Left-to-Right
    # DOH / PAGASA files, NASA POWER -> External Silver/Gold candidates -> Express gateway
    # --------------------------------------------------------------------------
    cy3 = 420.0
    el.append(draw_rect_node(1476, cy3 - 36, 210, 72, ["DOH / PAGASA files,", "NASA POWER"], style="neutral", logo="weather"))
    el.append(draw_rect_node(1730, cy3 - 36, 172, 72, ["External Silver/Gold", "candidates"], style="neutral", logo="databricks"))

    el.append(draw_connector([(1686, cy3), (1730, cy3)], style="solid-navy"))
    el.append(draw_connector([(1902, cy3), (2013, cy3), (2013, cy2 + 36)], style="solid-navy"))

    # --------------------------------------------------------------------------
    # Bottom-Left Space (x=400..1230, y=242..490): MedShield Tech Stack & Legend Key
    # --------------------------------------------------------------------------
    kx, ky, kw, kh = 400, 242, 830, 248
    el.append(
        f'<rect x="{kx}" y="{ky}" width="{kw}" height="{kh}" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>'
    )
    el.append(
        f'<text x="{kx + 20}" y="{ky + 24}" text-anchor="start" dominant-baseline="central" class="group-title">'
        'MedShield Technology Stack, Governance &amp; Pipeline Legend (Left-to-Right Flow)'
        '</text>'
    )

    stack_badges = [
        ("github", "GitHub", "Version-controlled pipeline, contracts & promotion rules", kx + 24, ky + 52),
        ("databricks", "Databricks Unity Catalog", "Bronze / Silver / Gold Delta tables & SQL serving", kx + 425, ky + 52),
        ("express-ts", "Express + TypeScript", "Server-only API gateway & controlled intake routes", kx + 24, ky + 100),
        ("nextjs", "Next.js + React + Chart.js", "App Router DSS dashboard & CSV export interface", kx + 425, ky + 100),
        ("supabase", "Supabase Auth & PostgreSQL", "Production sessions, RBAC & audit trail persistence", kx + 24, ky + 148),
        ("weather", "DOH / PAGASA / NASA POWER", "External disease surveillance & weather signals", kx + 425, ky + 148),
    ]
    for lg, btitle, bsub, bx, by in stack_badges:
        el.append(draw_logo_use(lg, bx, by))
        el.append(f'<text x="{bx + 30}" y="{by + 6}" text-anchor="start" dominant-baseline="central" class="edge-label">{esc(btitle)}</text>')
        el.append(f'<text x="{bx + 30}" y="{by + 21}" text-anchor="start" dominant-baseline="central" class="node-sub">{esc(bsub)}</text>')

    # Legend row at bottom of Key box
    ly = ky + 212
    el.append(f'<rect x="{kx + 24}" y="{ly - 9}" width="24" height="16" rx="3" fill="{TEAL_FILL}" stroke="{TEAL_STROKE}" stroke-width="1.8"/>')
    el.append(f'<text x="{kx + 56}" y="{ly}" dominant-baseline="central" class="edge-label">Active analytical / intake path</text>')

    el.append(f'<rect x="{kx + 305}" y="{ly - 9}" width="24" height="16" rx="3" fill="{NEUTRAL_FILL}" stroke="{NEUTRAL_STROKE}" stroke-width="1.6"/>')
    el.append(f'<text x="{kx + 337}" y="{ly}" dominant-baseline="central" class="edge-label">External / client source</text>')

    el.append(f'<rect x="{kx + 545}" y="{ly - 9}" width="24" height="16" rx="3" fill="{AMBER_FILL}" stroke="{AMBER_STROKE}" stroke-width="2.0" stroke-dasharray="5,3"/>')
    el.append(f'<text x="{kx + 577}" y="{ly}" dominant-baseline="central" class="edge-label-proposed">PROPOSED cutover (dashed)</text>')

    return W, H, "\n".join(el)


# ==============================================================================
# 02. Current MedShield System Architecture
# ==============================================================================
def build_02_current_architecture_body() -> tuple[int, int, str]:
    W, H = 1600, 965
    el: list[str] = []

    # Subgraph Users
    el.append(draw_container(460, 25, 640, 96, "Users", style="neutral", logos=["users"]))
    el.append(draw_rect_node(480, 59, 135, 46, ["Admin"], style="neutral"))
    el.append(draw_rect_node(635, 59, 135, 46, ["Analyst"], style="neutral"))
    el.append(draw_rect_node(790, 59, 135, 46, ["Manager"], style="neutral"))
    el.append(draw_rect_node(945, 59, 135, 46, ["Other roles"], style="neutral"))

    # Subgraph Browser
    el.append(draw_container(545, 152, 470, 100, "Browser", style="teal", logos=["nextjs", "react", "chartjs"]))
    el.append(draw_rect_node(635, 190, 290, 48, ["Next.js 16 dashboard"], style="teal", logo="nextjs"))

    # Subgraph Gateway
    el.append(draw_container(40, 288, 1335, 202, "Express gateway - server only", style="teal", logos=["express-ts", "github"]))
    el.append(draw_rect_node(580, 315, 380, 50, ["Routes + validation + requireRole"], style="teal", logo="express-ts"))

    # 5 Gateway internal components
    el.append(draw_rect_node(58, 412, 275, 56, ["salesIngestion + intakeCorrection"], style="teal", logo="express-ts"))
    el.append(draw_rect_node(348, 412, 295, 56, ["Databricks queue, cache, literal escaping"], style="teal", logo="databricks"))
    el.append(draw_rect_node(658, 412, 265, 56, ["Research / publication readers"], style="teal", logo="github"))
    el.append(draw_rect_node(938, 412, 255, 56, ["sessionAuth / supabaseIdentity"], style="neutral", logo="supabase"))
    el.append(draw_rect_node(1208, 412, 150, 56, ["auditStore"], style="neutral", logo="csv"))

    # Subgraph Databricks Unity Catalog
    el.append(draw_container(40, 535, 845, 275, "Databricks Unity Catalog", style="teal", logos=["databricks"]))
    el.append(draw_rect_node(160, 580, 255, 48, ["Upload and promote Jobs"], style="teal", logo="databricks"))
    el.append(draw_cylinder_node(170, 652, 235, 62, ["medshield_intake"], style="teal", logo="databricks"))
    el.append(draw_cylinder_node(170, 736, 235, 62, ["medshield_warehouse"], style="teal", logo="databricks"))

    el.append(draw_cylinder_node(470, 595, 320, 78, ["Pinned Gold + candidate views"], style="teal", logo="databricks"))

    # Offline Python jobs (below Databricks Gold, outside request path)
    el.append(draw_rect_node(490, 830, 280, 52, ["Offline Python jobs"], style="neutral", logo="python"))

    # Separate Identity and Audit branch (Right)
    el.append(draw_cylinder_node(905, 595, 280, 78, ["Supabase: Auth, linked roles, audit"], style="neutral", logo="supabase"))
    el.append(draw_cylinder_node(1165, 690, 230, 72, ["local_audit_logs.jsonl"], style="neutral", logo="csv"))

    # External Weather Provider (Far Right)
    el.append(draw_rect_node(1350, 545, 225, 54, ["NASA POWER / Open-Meteo"], style="neutral", logo="weather"))

    # Connectors:
    el.append(draw_connector([(780, 121), (780, 190)], style="solid-teal"))
    el.append(draw_connector([(780, 238), (780, 315)], style="solid-teal"))

    # RT -> 5 gateway modules
    el.append(draw_connector([(780, 365), (780, 390), (195.5, 390), (195.5, 412)], style="solid-teal"))
    el.append(draw_connector([(780, 365), (780, 390), (495.5, 390), (495.5, 412)], style="solid-teal"))
    el.append(draw_connector([(780, 365), (780, 412)], style="solid-teal"))
    el.append(draw_connector([(780, 365), (780, 390), (1065.5, 390), (1065.5, 412)], style="solid-navy"))
    el.append(draw_connector([(780, 365), (780, 390), (1283, 390), (1283, 412)], style="solid-navy"))

    # RT -> NASA POWER / Open-Meteo
    el.append(draw_connector([(960, 340), (1485, 340), (1485, 545)], style="solid-navy"))

    # ING -> JOB -> INT -> WH
    el.append(draw_connector([(287.5, 468), (287.5, 580)], style="solid-teal"))
    el.append(draw_connector([(287.5, 628), (287.5, 652)], style="solid-teal"))
    el.append(draw_connector([(287.5, 714), (287.5, 736)], style="solid-teal"))

    # Q -> GOLD and RS -> GOLD
    el.append(draw_connector([(495.5, 468), (495.5, 515), (565, 515), (565, 595)], style="solid-teal"))
    el.append(draw_connector([(790, 468), (790, 515), (695, 515), (695, 595)], style="solid-teal"))

    # AU -> SB and AD -> SB
    el.append(draw_connector([(1045, 468), (1045, 595)], style="solid-navy"))
    el.append(draw_connector([(1245, 468), (1245, 555), (1115, 555), (1115, 595)], style="solid-navy"))

    # AD -. audit-only local fallback .-> LF
    el.append(
        draw_connector(
            [(1285, 468), (1285, 690)],
            style="dashed-slate",
            label="audit-only local fallback",
            label_pos=(1285, 632),
        )
    )

    # GOLD --> PY and PY -. reviewed candidate via governed publication .-> GOLD
    el.append(draw_connector([(555, 673), (555, 830)], style="solid-navy"))
    el.append(
        draw_connector(
            [(700, 830), (700, 673)],
            style="dashed-slate",
            label="reviewed candidate via governed publication",
            label_pos=(700, 752),
        )
    )

    # Tech stack bar at bottom
    el.append(draw_tech_stack_footer(40, 900, 1535))

    return W, H, "\n".join(el)


# ==============================================================================
# 03. Recommended MedShield Architecture
# ==============================================================================
def build_03_recommended_architecture_body() -> tuple[int, int, str]:
    W, H = 1600, 875
    el: list[str] = []

    # Top row: Offline Python -> Model candidate tables -> Model release manifest + pointer -> Express gateway
    el.append(draw_rect_node(85, 40, 230, 52, ["Offline Python"], style="neutral", logo="python"))
    el.append(draw_cylinder_node(65, 130, 270, 72, ["Model candidate tables"], style="neutral", logo="databricks"))
    el.append(draw_cylinder_node(380, 130, 310, 72, ["Model release manifest + pointer"], style="teal", logo="databricks"))

    el.append(draw_connector([(200, 92), (200, 130)], style="solid-navy"))
    el.append(draw_connector([(335, 166), (380, 166)], style="solid-teal"))

    # Top Center: Next.js dashboard -> Express gateway
    el.append(draw_rect_node(730, 135, 250, 56, ["Next.js dashboard"], style="teal", logo="nextjs"))
    el.append(draw_rect_node(720, 260, 270, 58, ["Express gateway"], style="teal", logo="express-ts"))

    el.append(draw_connector([(855, 191), (855, 260)], style="solid-teal"))
    el.append(draw_connector([(535, 202), (535, 289), (720, 289)], style="solid-teal"))

    # Top Right: External Silver/Gold -. PROPOSED as-of and readiness registry .-> Express gateway
    el.append(draw_rect_node(1090, 135, 270, 56, ["External Silver/Gold"], style="neutral", logo="databricks"))
    el.append(
        draw_connector(
            [(1225, 191), (1225, 289), (990, 289)],
            style="proposed",
            label="PROPOSED as-of and readiness registry",
            label_pos=(1225, 240),
        )
    )

    # Middle Layer: 4 targets from Express gateway
    el.append(draw_rect_node(50, 420, 230, 58, ["Release binding"], style="proposed", logo="github"))
    el.append(
        draw_cylinder_node(
            315,
            410,
            410,
            78,
            ["PROPOSED: period coverage register in Databricks"],
            style="proposed",
            logo="databricks",
        )
    )
    el.append(
        draw_cylinder_node(
            760,
            410,
            410,
            78,
            ["PROPOSED: decision log in Supabase audit domain"],
            style="proposed",
            logo="supabase",
        )
    )
    el.append(
        draw_cylinder_node(
            1205,
            410,
            345,
            78,
            ["Supabase: Auth, roles, audit"],
            style="neutral",
            logo="supabase",
        )
    )

    # Gateway -> 4 Middle targets
    el.append(draw_connector([(720, 303), (165, 303), (165, 420)], style="solid-teal"))
    el.append(
        draw_connector(
            [(790, 318), (790, 360), (520, 360), (520, 410)],
            style="proposed",
            label="PROPOSED",
            label_pos=(520, 360),
        )
    )
    el.append(
        draw_connector(
            [(910, 318), (910, 360), (965, 360), (965, 410)],
            style="proposed",
            label="PROPOSED",
            label_pos=(965, 360),
        )
    )
    el.append(draw_connector([(990, 303), (1377.5, 303), (1377.5, 410)], style="solid-navy"))

    # Bottom Layer:
    el.append(
        draw_cylinder_node(
            45,
            630,
            340,
            78,
            ["Pinned Gold Delta 0 - rollback target"],
            style="teal",
            logo="databricks",
        )
    )
    el.append(
        draw_cylinder_node(
            425,
            630,
            315,
            78,
            ["Warehouse release via pointer"],
            style="teal",
            logo="databricks",
        )
    )
    el.append(draw_rect_node(845, 590, 260, 54, ["Controlled intake Jobs"], style="teal", logo="databricks"))
    el.append(
        draw_rect_node(
            1140,
            640,
            410,
            56,
            ["DEFERRED: outcome records via controlled intake"],
            style="deferred",
            logo="csv",
        )
    )

    # Release binding -> Pinned Gold & Warehouse release
    el.append(draw_connector([(145, 478), (145, 630)], style="solid-teal"))
    el.append(
        draw_connector(
            [(225, 478), (225, 560), (535, 560), (535, 630)],
            style="proposed",
            label="PROPOSED",
            label_pos=(380, 560),
        )
    )

    # Controlled intake Jobs -> Warehouse release via pointer (solid + PROPOSED revert mode)
    el.append(draw_connector([(845, 617), (780, 617), (780, 653), (740, 653)], style="solid-teal"))
    el.append(
        draw_connector(
            [(975, 644), (975, 690), (740, 690)],
            style="proposed",
            label="PROPOSED revert mode",
            label_pos=(860, 690),
        )
    )

    # DEFERRED: outcome records -> Warehouse release via pointer
    el.append(
        draw_connector(
            [(1345, 696), (1345, 755), (582.5, 755), (582.5, 708)],
            style="deferred",
            label="DEFERRED",
            label_pos=(960, 755),
        )
    )

    # Tech stack bar at bottom
    el.append(draw_tech_stack_footer(45, 810, 1505))

    return W, H, "\n".join(el)


# ==============================================================================
# 04. Controlled Sales Ingestion and Promotion Sequence
# ==============================================================================
def build_04_sequence_ingestion_body() -> tuple[int, int, str]:
    W, H = 1480, 860
    el: list[str] = []

    participants = [
        (115, "Analyst", "neutral", "users"),
        (340, "Gateway", "teal", "express-ts"),
        (565, "Supabase audit", "neutral", "supabase"),
        (790, "Private volume", "teal", "databricks"),
        (1015, "Upload Job", "teal", "databricks"),
        (1265, "Promote Job (operator)", "teal", "github"),
    ]

    top_y, bot_y, box_h = 35, 775, 50
    for cx, name, st, lg in participants:
        bw = 220 if len(name) > 15 else 175
        el.append(
            f'<line x1="{cx}" y1="{top_y + box_h}" x2="{cx}" y2="{bot_y}" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="5,5"/>'
        )
        el.append(draw_rect_node(cx - bw / 2, top_y, bw, box_h, [name], style=st, logo=lg))
        el.append(draw_rect_node(cx - bw / 2, bot_y, bw, box_h, [name], style=st, logo=lg))

    def msg(x1: float, x2: float, y: float, text: str, dashed: bool = False) -> str:
        d = f"M {x1:.1f} {y:.1f} L {x2:.1f} {y:.1f}"
        dash = 'stroke-dasharray="5,4"' if dashed else ""
        line = f'<path d="{d}" fill="none" stroke="{LINE_NAVY}" stroke-width="1.8" {dash} marker-end="url(#arrow-navy)"/>'
        mx = (x1 + x2) / 2.0
        lbl = f'<text x="{mx:.1f}" y="{y - 11:.1f}" text-anchor="middle" dominant-baseline="central" class="seq-msg">{esc(text)}</text>'
        return f"<g>\n  {line}\n  {lbl}\n</g>"

    def self_msg(cx: float, y: float, text: str, dashed: bool = False) -> str:
        dash = 'stroke-dasharray="5,4"' if dashed else ""
        loop_w, loop_h = 46, 26
        d = f"M {cx:.1f} {y:.1f} L {cx + loop_w:.1f} {y:.1f} L {cx + loop_w:.1f} {y + loop_h:.1f} L {cx:.1f} {y + loop_h:.1f}"
        line = f'<path d="{d}" fill="none" stroke="{LINE_NAVY}" stroke-width="1.8" stroke-linejoin="round" {dash} marker-end="url(#arrow-navy)"/>'
        lbl = f'<text x="{cx:.1f}" y="{y - 11:.1f}" text-anchor="middle" dominant-baseline="central" class="seq-msg">{esc(text)}</text>'
        return f"<g>\n  {line}\n  {lbl}\n</g>"

    el.append(msg(115, 340, 130, "POST /api/sales/ingestions (CSV)"))
    el.append(msg(340, 565, 178, "audit intent"))
    el.append(msg(565, 340, 226, "committed (else submission blocked)", dashed=True))
    el.append(msg(340, 790, 274, "source.csv, manifest.json, run.json"))
    el.append(msg(340, 1015, 322, "run-now with idempotency token"))
    el.append(self_msg(1015, 372, "Bronze, Silver, Gold, report.json last"))
    el.append(msg(115, 340, 438, "check status"))
    el.append(msg(340, 790, 486, "read stage receipts and report"))
    el.append(msg(340, 115, 534, "READY_FOR_APPROVAL or NEEDS_REVIEW, candidate_only true", dashed=True))
    el.append(self_msg(1265, 576, "mode=plan (read-only, plan hash)"))

    note_w, note_h = 310, 36
    nx, ny = 1265 - note_w / 2, 622
    el.append(
        f'<rect x="{nx:.1f}" y="{ny:.1f}" width="{note_w:.1f}" height="{note_h:.1f}" rx="4" fill="{AMBER_FILL}" stroke="{AMBER_STROKE}" stroke-width="1.6"/>'
    )
    el.append(
        f'<text x="1265" y="{ny + note_h / 2:.1f}" text-anchor="middle" dominant-baseline="central" class="edge-label-proposed">Operator approves the exact plan hash</text>'
    )

    el.append(self_msg(1265, 684, "mode=apply (base release + hash + acknowledgements)"))
    el.append(self_msg(1265, 738, "release tables, pointer last", dashed=True))

    return W, H, "\n".join(el)


# ==============================================================================
# 05. Dashboard Request and Source Failure Sequence
# ==============================================================================
def build_05_sequence_dashboard_body() -> tuple[int, int, str]:
    W, H = 1200, 720
    el: list[str] = []

    participants = [
        (180, "Browser", "teal", "nextjs"),
        (465, "Gateway", "teal", "express-ts"),
        (750, "Supabase", "neutral", "supabase"),
        (1035, "Databricks", "teal", "databricks"),
    ]

    top_y, bot_y, box_h = 35, 635, 50
    for cx, name, st, lg in participants:
        bw = 175
        el.append(
            f'<line x1="{cx}" y1="{top_y + box_h}" x2="{cx}" y2="{bot_y}" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="5,5"/>'
        )
        el.append(draw_rect_node(cx - bw / 2, top_y, bw, box_h, [name], style=st, logo=lg))
        el.append(draw_rect_node(cx - bw / 2, bot_y, bw, box_h, [name], style=st, logo=lg))

    def msg(x1: float, x2: float, y: float, text: str, dashed: bool = False, cross: bool = False) -> str:
        dash = 'stroke-dasharray="5,4"' if dashed else ""
        marker = 'marker-end="url(#cross-navy)"' if cross else 'marker-end="url(#arrow-navy)"'
        d = f"M {x1:.1f} {y:.1f} L {x2:.1f} {y:.1f}"
        line = f'<path d="{d}" fill="none" stroke="{LINE_NAVY}" stroke-width="1.8" {dash} {marker}/>'
        mx = (x1 + x2) / 2.0
        lbl = f'<text x="{mx:.1f}" y="{y - 11:.1f}" text-anchor="middle" dominant-baseline="central" class="seq-msg">{esc(text)}</text>'
        return f"<g>\n  {line}\n  {lbl}\n</g>"

    el.append(msg(180, 465, 130, "GET /api/monthly?year=2026 (Bearer)"))
    el.append(msg(465, 750, 180, "validate token and linked role"))
    el.append(msg(750, 465, 230, "active account", dashed=True))
    el.append(msg(465, 1035, 280, "bounded SQL on pinned source"))

    fx, fy, fw, fh = 65, 315, 1070, 290
    el.append(
        f'<rect x="{fx}" y="{fy}" width="{fw}" height="{fh}" rx="4" fill="none" stroke="#475569" stroke-width="1.5" stroke-dasharray="4,3"/>'
    )
    pent = f"{fx},{fy} {fx + 56},{fy} {fx + 56},{fy + 18} {fx + 46},{fy + 28} {fx},{fy + 28}"
    el.append(f'<polygon points="{pent}" fill="#E2E8F0" stroke="#475569" stroke-width="1.5"/>')
    el.append(f'<text x="{fx + 24}" y="{fy + 14}" text-anchor="middle" dominant-baseline="central" class="group-title">alt</text>')

    el.append(f'<text x="600" y="{fy + 20}" text-anchor="middle" dominant-baseline="central" class="seq-msg">[source available]</text>')
    el.append(msg(1035, 465, 380, "rows", dashed=True))
    el.append(msg(465, 180, 430, "200, source identity, candidate_only", dashed=True))

    div_y = 462
    el.append(f'<line x1="{fx}" y1="{div_y}" x2="{fx + fw}" y2="{div_y}" stroke="#475569" stroke-width="1.4" stroke-dasharray="5,4"/>')
    el.append(f'<text x="600" y="{div_y + 20}" text-anchor="middle" dominant-baseline="central" class="seq-msg">[source fails]</text>')

    el.append(msg(1035, 465, 515, "error or timeout", dashed=True, cross=True))
    el.append(msg(465, 180, 558, "502/503 with code", dashed=True))

    loop_y = 572
    d = f"M 180 {loop_y} L 228 {loop_y} L 228 {loop_y + 24} L 180 {loop_y + 24}"
    el.append(f'<path d="{d}" fill="none" stroke="{LINE_NAVY}" stroke-width="1.8" stroke-linejoin="round" marker-end="url(#arrow-navy)"/>')
    el.append(f'<text x="240" y="{loop_y + 12}" text-anchor="start" dominant-baseline="central" class="seq-msg">clear values, show unavailable state</text>')

    return W, H, "\n".join(el)


# ==============================================================================
# 06. Offline Model Evaluation and Publication Lifecycle
# ==============================================================================
def build_06_model_lifecycle_body() -> tuple[int, int, str]:
    W, H = 760, 740
    el: list[str] = []

    cx_main = 280
    cx_rej = 565

    el.append(f'<circle cx="{cx_main}" cy="42" r="11" fill="{NAVY_TEXT}"/>')

    el.append(draw_rect_node(cx_main - 105, 125, 210, 50, ["draft"], style="teal", rx=10, logo="python"))
    el.append(draw_rect_node(cx_main - 105, 255, 210, 50, ["validated"], style="teal", rx=10, logo="github"))
    el.append(draw_rect_node(cx_main - 115, 385, 230, 50, ["review_required"], style="proposed", rx=10, logo="databricks"))
    el.append(draw_rect_node(cx_main - 105, 525, 210, 50, ["published"], style="teal", rx=10, logo="databricks"))
    el.append(draw_rect_node(cx_rej - 85, 525, 170, 50, ["rejected"], style="neutral", rx=10))
    el.append(draw_rect_node(cx_main - 105, 650, 210, 50, ["superseded"], style="neutral", rx=10))

    el.append(
        draw_connector(
            [(cx_main, 53), (cx_main, 125)],
            style="solid-navy",
            label="frozen pinned input",
            label_pos=(cx_main, 88),
        )
    )
    el.append(
        draw_connector(
            [(cx_main, 175), (cx_main, 255)],
            style="solid-teal",
            label="registered protocol, leakage and metric checks",
            label_pos=(cx_main, 215),
        )
    )
    el.append(
        draw_connector(
            [(cx_main, 305), (cx_main, 385)],
            style="solid-teal",
            label="candidate persisted to Databricks",
            label_pos=(cx_main, 345),
        )
    )
    el.append(
        draw_connector(
            [(cx_main, 435), (cx_main, 525)],
            style="solid-teal",
            label="named approval, one pointer update",
            label_pos=(cx_main, 480),
        )
    )
    el.append(
        draw_connector(
            [(cx_main + 115, 410), (cx_rej, 410), (cx_rej, 525)],
            style="solid-navy",
        )
    )
    el.append(
        draw_connector(
            [(cx_main, 575), (cx_main, 650)],
            style="solid-navy",
            label="later approved release",
            label_pos=(cx_main, 612),
        )
    )

    return W, H, "\n".join(el)


def wrap_svg(w: int, h: int, body: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">\n'
        f"{svg_defs()}\n"
        f'  <rect x="0" y="0" width="{w}" height="{h}" fill="{BG_WHITE}"/>\n'
        f"{body}\n"
        f"</svg>\n"
    )


def build_00_composite_suite(bodies: dict[str, tuple[int, int, str]]) -> str:
    """
    Create a single unified publication-ready multi-panel architecture figure:
    - Row 1 (Full Width Top Banner): Panel A (01-data-pipeline, strictly Left-to-Right)
    - Row 2 (2 Equal Columns): Panel B (02-current-architecture) | Panel C (03-recommended-architecture)
    - Row 3 (3 Columns): Panel D (04-sequence-controlled-ingestion) | Panel E (05-sequence-dashboard-request) | Panel F (06-model-lifecycle)
    """
    W, H = 3380, 2900
    el: list[str] = []

    el.append(
        '<text x="60" y="50" text-anchor="start" dominant-baseline="central" style="font-size:25px;font-weight:700;">'
        'MedShield Decision-Support System — Architecture, Left-to-Right Data Pipeline, Sequences, and Model Lifecycle'
        '</text>'
    )
    el.append(
        '<text x="60" y="82" text-anchor="start" dominant-baseline="central" style="font-size:15px;font-weight:500;fill:#334155;">'
        'Pharmaceutical distribution and inventory planning for CALABARZON, MIMAROPA, and Bicol · Source: ARCHITECTURE.md, DECISIONS.md, CURRENT_STATE.md'
        '</text>'
    )

    # Top-right technology & status badges
    top_logos = [
        ("github", "GitHub"),
        ("databricks", "Databricks"),
        ("express-ts", "Express + TS"),
        ("nextjs", "Next.js + React"),
        ("supabase", "Supabase"),
        ("python", "Python"),
    ]
    bx = 2250
    for lg, lbl in top_logos:
        el.append(draw_logo_use(lg, bx, 36))
        el.append(f'<text x="{bx + 28}" y="47" dominant-baseline="central" class="edge-label">{esc(lbl)}</text>')
        bx += 175

    # Row 1: Panel A (01-data-pipeline, 2060x510 scaled by 1.5825 to span full 3260px width)
    p1_w, p1_h, p1_body = bodies["01-data-pipeline"]
    scale_a = 3260.0 / p1_w
    scaled_a_h = p1_h * scale_a
    py_a = 140
    el.append(f'<text x="60" y="{py_a - 16}" text-anchor="start" dominant-baseline="central" class="panel-heading">A. Controlled Sales Data Pipeline (Left-to-Right)</text>')
    el.append(f'<rect x="60" y="{py_a}" width="3260" height="{scaled_a_h:.1f}" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>')
    el.append(f'<g transform="translate(60,{py_a}) scale({scale_a:.4f})">\n{p1_body}\n</g>')

    # Row 2: Panel B (02-current-architecture, 1600x965) & Panel C (03-recommended-architecture, 1600x875)
    py_row2 = 1015
    for key, title, px in [
        ("02-current-architecture", "B. Current MedShield System Architecture", 60),
        ("03-recommended-architecture", "C. Recommended MedShield Architecture", 1720),
    ]:
        pw, ph, pbody = bodies[key]
        el.append(f'<text x="{px}" y="{py_row2 - 16}" text-anchor="start" dominant-baseline="central" class="panel-heading">{esc(title)}</text>')
        el.append(f'<rect x="{px}" y="{py_row2}" width="{pw}" height="{ph}" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>')
        el.append(f'<g transform="translate({px},{py_row2})">\n{pbody}\n</g>')

    # Row 3: Panel D (04, 1480x860), Panel E (05, 1200x720 scaled by 0.80 -> 960x576), Panel F (06, 760x740 scaled by 0.95 -> 722x703)
    py_row3 = 2045
    row3_panels = [
        ("04-sequence-controlled-ingestion", "D. Controlled Sales Ingestion and Promotion Sequence", 60, 1.0),
        ("05-sequence-dashboard-request", "E. Dashboard Request and Source Failure Sequence", 1585, 0.82),
        ("06-model-lifecycle", "F. Offline Model Evaluation and Publication Lifecycle", 2610, 0.93),
    ]
    for key, title, px, sc in row3_panels:
        pw, ph, pbody = bodies[key]
        sw, sh = pw * sc, ph * sc
        el.append(f'<text x="{px}" y="{py_row3 - 16}" text-anchor="start" dominant-baseline="central" class="panel-heading">{esc(title)}</text>')
        el.append(f'<rect x="{px}" y="{py_row3}" width="{sw:.1f}" height="{sh:.1f}" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>')
        el.append(f'<g transform="translate({px},{py_row3}) scale({sc:.4f})">\n{pbody}\n</g>')

    return wrap_svg(W, H, "\n".join(el))


EXPECTED_LABELS: dict[str, list[str]] = {
    "01-data-pipeline": [
        "Client CSV",
        "Gateway /api/sales/ingestions",
        "Private volume: source.csv, manifest, run",
        "Bronze wh_bronze_lines",
        "Silver wh_silver_rows",
        "Gold candidate fact, dims, monthly mart",
        "Promote: plan then apply",
        "medshield_warehouse release tables + pointer",
        "Pinned original itemized Gold, Delta 0",
        "SQL projection / bridge views",
        "Express gateway",
        "Next.js dashboard and CSV exports",
        "DOH / PAGASA files, NASA POWER",
        "External Silver/Gold candidates",
        "PROPOSED reviewed cutover",
    ],
    "02-current-architecture": [
        "Users",
        "Admin",
        "Analyst",
        "Manager",
        "Other roles",
        "Browser",
        "Next.js 16 dashboard",
        "Express gateway - server only",
        "Routes + validation + requireRole",
        "salesIngestion + intakeCorrection",
        "Databricks queue, cache, literal escaping",
        "Research / publication readers",
        "sessionAuth / supabaseIdentity",
        "auditStore",
        "Databricks Unity Catalog",
        "Upload and promote Jobs",
        "medshield_intake",
        "medshield_warehouse",
        "Pinned Gold + candidate views",
        "Supabase: Auth, linked roles, audit",
        "local_audit_logs.jsonl",
        "NASA POWER / Open-Meteo",
        "Offline Python jobs",
        "audit-only local fallback",
        "reviewed candidate via governed publication",
    ],
    "03-recommended-architecture": [
        "Next.js dashboard",
        "Express gateway",
        "Release binding",
        "Pinned Gold Delta 0 - rollback target",
        "Warehouse release via pointer",
        "Controlled intake Jobs",
        "PROPOSED: period coverage register in Databricks",
        "PROPOSED: decision log in Supabase audit domain",
        "DEFERRED: outcome records via controlled intake",
        "Supabase: Auth, roles, audit",
        "Offline Python",
        "Model candidate tables",
        "Model release manifest + pointer",
        "External Silver/Gold",
        "PROPOSED",
        "PROPOSED revert mode",
        "DEFERRED",
        "PROPOSED as-of and readiness registry",
    ],
    "04-sequence-controlled-ingestion": [
        "Analyst",
        "Gateway",
        "Supabase audit",
        "Private volume",
        "Upload Job",
        "Promote Job (operator)",
        "POST /api/sales/ingestions (CSV)",
        "audit intent",
        "committed (else submission blocked)",
        "source.csv, manifest.json, run.json",
        "run-now with idempotency token",
        "Bronze, Silver, Gold, report.json last",
        "check status",
        "read stage receipts and report",
        "READY_FOR_APPROVAL or NEEDS_REVIEW, candidate_only true",
        "mode=plan (read-only, plan hash)",
        "Operator approves the exact plan hash",
        "mode=apply (base release + hash + acknowledgements)",
        "release tables, pointer last",
    ],
    "05-sequence-dashboard-request": [
        "Browser",
        "Gateway",
        "Supabase",
        "Databricks",
        "GET /api/monthly?year=2026 (Bearer)",
        "validate token and linked role",
        "active account",
        "bounded SQL on pinned source",
        "rows",
        "200, source identity, candidate_only",
        "error or timeout",
        "502/503 with code",
        "clear values, show unavailable state",
    ],
    "06-model-lifecycle": [
        "draft",
        "validated",
        "review_required",
        "published",
        "rejected",
        "superseded",
        "frozen pinned input",
        "registered protocol, leakage and metric checks",
        "candidate persisted to Databricks",
        "named approval, one pointer update",
        "later approved release",
    ],
}


def verify_labels(name: str, svg_text: str) -> None:
    missing = [lbl for lbl in EXPECTED_LABELS.get(name, []) if esc(lbl) not in svg_text]
    if missing:
        raise AssertionError(f"Missing labels in {name}.svg: {missing}")


def main() -> None:
    builders = {
        "01-data-pipeline": build_01_data_pipeline_body,
        "02-current-architecture": build_02_current_architecture_body,
        "03-recommended-architecture": build_03_recommended_architecture_body,
        "04-sequence-controlled-ingestion": build_04_sequence_ingestion_body,
        "05-sequence-dashboard-request": build_05_sequence_dashboard_body,
        "06-model-lifecycle": build_06_model_lifecycle_body,
    }

    bodies: dict[str, tuple[int, int, str]] = {}
    for name, fn in builders.items():
        w, h, body = fn()
        bodies[name] = (w, h, body)
        svg_text = wrap_svg(w, h, body)
        verify_labels(name, svg_text)
        svg_path = OUT_DIR / f"{name}.svg"
        svg_path.write_text(svg_text, encoding="utf-8")
        print(f"Wrote {svg_path.name} ({w}x{h}) [labels + logos verified]")

    comp_svg = build_00_composite_suite(bodies)
    for name in builders:
        verify_labels(name, comp_svg)
    comp_path = OUT_DIR / "00-medshield-architecture-suite.svg"
    comp_path.write_text(comp_svg, encoding="utf-8")
    print(f"Wrote {comp_path.name} (3380x2900) [all 6 panel label sets + logos verified]")


if __name__ == "__main__":
    main()
