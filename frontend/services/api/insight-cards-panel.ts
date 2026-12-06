/**
 * Plain-language business answer cards (docs/INSIGHT_CARDS.md). Renders cards from GET /api/insights:
 * all seven in Overview → Business Answers (4-band Bento grid), and the matching single card on each
 * deep-dive page (with the full-width Category Forecast Miss Matrix mounted in Sales Forecasts → Past accuracy).
 * Fail-closed: an unavailable card or a gateway error shows an explicit unavailable state with no figures.
 * No inline handlers; all events are bound programmatically.
 */
import {getJson} from './api-client'
import {esc} from './panel-kit'

export type MissMatrixPoint = {label: string; wapePct: number; missPhp: number; forecastable: boolean}
export type LeadTimeRow = {days: number; stockPhp: number; coveredPct: number; fullyCoveredPct: number}

type Visual =
  | {kind: 'stacked-split'; leftPct: number; rightPct: number; leftLabel: string; rightLabel: string; title: string}
  | {kind: 'driver-pills'; parts: Array<{label: string; value: string}>; title: string}
  | {kind: 'range-track'; low: string; point: string; high: string; title: string}
  | {kind: 'target-meter'; valuePct: number; targetPct: number; title: string}
  | {kind: 'margin-bridge'; title: string; fromLabel: string; fromPct: number; mixPts: number; ratePts: number; toLabel: string; toPct: number}
  | {kind: 'range-history'; title: string; points: Array<{label: string; value: number}>; nextLabel: string; low: number; point: number; high: number}
  | {kind: 'month-strip'; title: string; months: number[]}
  | {kind: 'miss-matrix'; title: string; points: MissMatrixPoint[]; wapeLimit: number; missMedianPhp: number}
  | {kind: 'lead-time-compare'; title: string; rows: LeadTimeRow[]; defaultDays: number; targetPct: number}

export type Decision = {text: string; light: 'green' | 'amber' | 'red'; rule: string}
export type ModelExplanation = {name: string; how: string; why: string; read: string; defend: string}
export type InsightCard = {
  id: string; step: string; layer: string; page: string; question: string; status: 'ok' | 'unavailable'; unavailableReason?: string
  stats?: Array<{value: string; label: string}>; decision?: Decision; model?: ModelExplanation; visual?: Visual; answer?: string; meaning?: string
  scope?: {period: string; population: string; denominator: string | null}
  confidence?: {dots: number; phrase: string}; evidenceType: string; retrospective: boolean; caveats: string[]
  dataThrough?: string; action: {label: string; targetPage: string}; details?: Array<{label: string; value: string}>
}
type InsightResponse = {cards: InsightCard[]}

/** Card page key → dashboard page id and the showPage() name used for drill-through. */
export const INSIGHT_PAGE_HOSTS: Record<string, {pageId: string; nav: string}> = {
  overview: {pageId: 'page-overview', nav: 'overview'},
  diagnostics: {pageId: 'page-revenue', nav: 'revenue'},
  areas: {pageId: 'page-territory', nav: 'territory'},
  products: {pageId: 'page-products', nav: 'products'},
  forecast: {pageId: 'page-forecast', nav: 'forecast'},
  seasonal: {pageId: 'page-seasonal-outlook', nav: 'seasonal-outlook'},
  planning: {pageId: 'page-inventory', nav: 'inventory'},
}
const LAYER_LABEL: Record<string, string> = {descriptive: 'What happened', diagnostic: 'Why it happened', predictive: 'What will happen', prescriptive: 'What to do'}
const BOTTOM_INSIGHT_PAGES = new Set(['diagnostics', 'areas', 'products', 'forecast', 'planning'])
export const UNAVAILABLE_TEXT = 'Live data unavailable — no substitute figures shown.'

const CSS = `
/* Band 1: Standardized MedShield Executive KPI Strip (light white tiles) */
.ia-kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:0 0 14px}
.ia-kpi-tile{background:var(--ms-card-bg,#fff);border:1px solid var(--ms-card-border,#d5dee9);border-radius:var(--ms-card-radius,12px);padding:15px 17px;box-shadow:0 1px 2px rgba(15,42,68,.03),0 6px 18px -12px rgba(15,42,68,.08);display:flex;flex-direction:column;gap:6px;min-width:0}
.ia-kpi-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ia-kpi-lbl{font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#52677d;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ia-ev-pill{font-size:10.5px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap;background:#f1f5f9;color:#0f2a44;border:1px solid #cbd5e1}
.ia-ev-pill[data-ev="Forecast"]{background:#e8eff6;color:#1e3a5f;border-color:#cbd9e6}
.ia-ev-pill[data-ev="Scenario"]{background:#f8fafc;color:#334155;border-color:#cbd5e1}
.ia-ev-pill[data-ev="Unavailable"]{background:#f8fafc;color:#64748b;border-color:#e2e8f0}
.ia-kpi-val-row{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 8px}
.ia-kpi-val{font-size:26px;font-weight:800;letter-spacing:-.03em;line-height:1.1;color:#0f2a44;font-variant-numeric:tabular-nums}
.ia-kpi-delta{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:#e8eff6;color:#0f2a44;border:1px solid #cbd9e6;white-space:nowrap}
.ia-kpi-delta[data-sign="neg"]{background:#f8fafc;color:#475569;border-color:#cbd5e1}
.ia-kpi-sub{font-size:11.5px;color:#5b7083;line-height:1.35;overflow-wrap:anywhere}

/* Band 2: Compact 3-Column Priority Decisions Strip */
.ia-strip{border:1px solid var(--ms-card-border,#d5dee9);border-radius:var(--ms-card-radius,12px);background:var(--ms-card-bg,#fff);box-shadow:0 1px 2px rgba(15,42,68,.03);padding:13px 16px;margin:0 0 16px}
.ia-strip-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin-bottom:10px}
.ia-strip h3{margin:0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#52677d}
.ia-strip-sub{font-size:11px;color:#64748b}
.ia-strip ol{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.ia-strip li{display:flex;flex-direction:column;justify-content:space-between;gap:10px;font-size:12.5px;line-height:1.45;color:#0f2a44;padding:11px 13px;border-radius:10px;background:#f8fafc;border:1px solid #e6edf4}
.ia-strip li[data-light="amber"]{background:#f8fafc;border-color:#cbd5e1}
.ia-strip li[data-light="red"]{background:#f8fafc;border-color:#cbd5e1}
.ia-strip li[data-light="green"]{background:#f8fafc;border-color:#d5dee9}
.ia-strip-body{display:flex;align-items:flex-start;gap:9px;min-width:0}
.ia-strip li span.ia-text{flex:1 1 auto;min-width:0;font-weight:500}
.ia-strip .ia-light{margin-top:5px}
.ia-strip .ia-btn{align-self:flex-start;padding:4px 11px;font-size:11.5px;border-radius:999px}

/* Band 3 & 4: Balanced 6-Column Bento Board (Row 1: 3+3, Row 2: 3+3, Row 3: 2+2+2 — zero orphan card) */
.ia-board-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:8px 16px;margin:0 0 12px}
.ia-board-title{margin:0;font-size:15px;font-weight:700;color:#0f2a44;letter-spacing:-.01em}
.ia-intro{font-size:12.5px;color:#5b7083;margin:3px 0 0;max-width:74ch;line-height:1.5}
.ia-live-pill{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;padding:4px 10px;border-radius:999px;background:#eef5fc;color:#1d5e8a;border:1px solid #d3e4f4;white-space:nowrap;font-variant-numeric:tabular-nums}
.ia-live-pill[data-state=all]{background:#e8eff6;color:#0f2a44;border-color:#cbd9e6}
.ia-live-pill[data-state=partial]{background:#f1f5f9;color:#334155;border-color:#cbd5e1}
.ia-live-pill[data-state=none]{background:#f1f5f9;color:#475569;border-color:#cbd5e1}
.ia-live-pill i{width:7px;height:7px;border-radius:50%;background:currentColor}
.ia-board{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px;margin:0 0 16px}
.ia-board > .ia-card{grid-column:span 3}
.ia-board > .ia-card:nth-child(n+5){grid-column:span 2}
.ia-card{min-width:0;border:1px solid var(--ms-card-border,#d5dee9);border-radius:var(--ms-card-radius,12px);background:var(--ms-card-bg,#fff);box-shadow:0 1px 2px rgba(15,42,68,.03),0 8px 24px -14px rgba(15,42,68,.08);overflow:hidden;display:flex;flex-direction:column;transition:border-color 160ms ease,box-shadow 160ms ease}
.ia-card:hover{border-color:#c5d4e4;box-shadow:0 2px 6px rgba(15,42,68,.06),0 10px 26px -14px rgba(15,42,68,.12)}
.ia-single{margin:0 0 20px}
.ia-page-host[data-insight-page="diagnostics"],.ia-page-host[data-insight-page="areas"],.ia-page-host[data-insight-page="products"],.ia-page-host[data-insight-page="planning"]{order:999}
.ia-page-host[data-insight-page="diagnostics"] .ia-single,.ia-page-host[data-insight-page="products"] .ia-single,.ia-page-host[data-insight-page="forecast"] .ia-single,.ia-page-host[data-insight-page="planning"] .ia-single{margin:var(--space-4,16px) 0 0}
.ia-page-host[data-insight-page="areas"] .ia-single{margin:0}
/* Standardized Full-Bleed MedShield Dark-Navy Card Header Bar */
.ia-head{background:var(--ms-navy,#0f2a44);color:#fff;padding:12px 18px 13px;display:grid;gap:5px}
.ia-head-meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px}
.ia-step{font-size:10.5px;font-weight:600;letter-spacing:.07em;color:#a9c2d9;text-transform:uppercase}
.ia-q{margin:0;font-size:14.5px;font-weight:700;line-height:1.3;color:#fff;letter-spacing:-.01em}
.ia-tags{display:flex;flex-wrap:wrap;align-items:center;gap:6px;flex:0 1 auto}
.ia-badge{font-size:10.5px;font-weight:600;padding:2.5px 9px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);color:#eef5fc;white-space:nowrap;display:inline-flex;align-items:center;gap:5px}
.ia-badge-retro{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.24);color:#e2ecf5}
.ia-dots{display:inline-flex;gap:3px;align-items:center}.ia-dots i{width:5.5px;height:5.5px;border-radius:50%;background:rgba(255,255,255,.28)}.ia-dots i.on{background:#cbd9e6}

/* Card Body — Airy 2026 Bento Rhythm */
.ia-body{padding:16px 18px 14px;display:flex;flex-direction:column;gap:12px;flex:1}
.ia-decision{display:flex;gap:9px;align-items:flex-start;margin:0;padding:9px 12px;border-radius:10px;font-size:12.5px;font-weight:600;line-height:1.45;color:#0f2a44;background:#f8fafc;border-left:3px solid #0f2a44}
.ia-decision[data-light=amber]{background:#f8fafc;border-left-color:#475569}.ia-decision[data-light=red]{background:#f8fafc;border-left-color:#334155}
.ia-light{flex:0 0 auto;width:8px;height:8px;border-radius:50%;margin-top:5px;background:#0f2a44;box-shadow:0 0 0 3px rgba(15,42,68,.12)}.ia-light[data-light=amber]{background:#475569;box-shadow:0 0 0 3px rgba(71,85,105,.14)}.ia-light[data-light=red]{background:#334155;box-shadow:0 0 0 3px rgba(51,65,85,.14)}
.ia-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:10px 16px;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #edf2f7}
.ia-stat{min-width:0;display:flex;flex-direction:column;justify-content:flex-start}.ia-stat+.ia-stat{border-left:1px solid #e2e8f0;padding-left:14px}
.ia-stat strong{display:block;font-size:21px;font-weight:800;letter-spacing:-.025em;line-height:1.15;color:#0f2a44;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;text-wrap:balance}
.ia-stat strong.ia-stat-md{font-size:17px;line-height:1.25;letter-spacing:-.015em}
.ia-stat strong.ia-stat-compact{font-size:14px;line-height:1.35;letter-spacing:-.01em}
.ia-stat span{display:block;font-size:11px;color:#5b7083;line-height:1.35;margin-top:3px}
.ia-copy{display:grid;gap:5px}
.ia-answer{margin:0;font-size:12.5px;line-height:1.5;color:#334e68;font-weight:500}
.ia-meaning{margin:0;font-size:12.5px;line-height:1.5;color:#475569}
.ia-meaning b{color:#0f2a44;font-weight:600}
.ia-read{margin:0;font-size:12px;line-height:1.45;color:#475569;background:#f8fafc;border:1px solid #e6edf4;border-radius:8px;padding:8px 11px}
.ia-read b{color:#0f2a44;font-weight:600}
.ia-meta-group{margin-top:auto;padding-top:8px;border-top:1px solid #f1f5f9;display:grid;gap:6px}
.ia-scope{font-size:11px;color:#64748b;display:flex;flex-wrap:wrap;gap:3px 8px}
.ia-scope span+span:before{content:'·';margin-right:8px;color:#cbd5e1}
.ia-caveats{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px}
.ia-caveats li{font-size:11px;font-weight:500;color:#475569;background:#f8fafc;border:1px solid #d5dee9;border-radius:999px;padding:3px 10px;line-height:1.35}

/* Charts & Analytical Visuals */
.ia-vis{display:grid;gap:7px}
.ia-vis-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px}
.ia-vis-title{font-size:12px;font-weight:700;color:#0f2a44}
.ia-split-svg{width:100%;height:auto;display:block}
.ia-split{display:flex;height:12px;border-radius:999px;overflow:hidden;background:#e6ecf2;gap:2px}.ia-split span:first-child{background:#0f4c81;border-radius:999px 0 0 999px}.ia-split span:last-child{background:#8bb8d9;border-radius:0 999px 999px 0}
.ia-legend{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;font-size:11.5px;color:#52677d}
.ia-pills{display:flex;flex-wrap:wrap;gap:6px}.ia-pills span{font-size:11.5px;padding:4px 10px;border-radius:999px;border:1px solid #e2e9f1;background:#f8fafc}
.ia-track{position:relative;height:22px;margin:0 6px}.ia-track:before{content:'';position:absolute;left:0;right:0;top:9px;height:6px;background:#cbdce9;border-radius:999px}
.ia-track b{position:absolute;top:4px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#0f2a44;border:2.5px solid #fff;box-shadow:0 0 0 1.5px #0f2a44;left:50%}
.ia-track-l{display:flex;justify-content:space-between;font-size:11.5px;color:#52677d;font-variant-numeric:tabular-nums}
.ia-meter{position:relative;height:9px;border-radius:999px;background:#e6edf4;overflow:visible}.ia-meter span{display:block;height:100%;border-radius:999px;background:#1b6599;transition:width 220ms ease}
.ia-meter i{position:absolute;top:-4px;width:2.5px;height:17px;border-radius:2px;background:#0f2a44}

/* Compact Paired & Ranked Horizontal Capsule Bars */
.ia-hbar-list{display:grid;gap:9px}
.ia-hbar-row{display:grid;gap:4px}
.ia-hbar-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:11.5px}
.ia-hbar-name{font-weight:600;color:#0f2a44;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ia-hbar-val{font-weight:700;color:#0f2a44;white-space:nowrap;font-variant-numeric:tabular-nums}
.ia-hbar-val span{font-weight:500;color:#64748b;font-size:11px}
.ia-hbar-track{height:8px;border-radius:999px;background:#eaf0f6;overflow:hidden}
.ia-hbar-fill{height:100%;border-radius:999px;background:#1b6599}
.ia-hbar-fill[data-tone="navy"]{background:#0f4c81}
.ia-hbar-fill[data-tone="amber"]{background:#4a6f91}
.ia-hbar-fill[data-tone="muted"]{background:#94a3b8}

/* Zoomed Horizontal Margin Bridge & v4 Diagnostic Split Card */
.ia-bridge-svg{width:100%;height:auto;display:block}
.ia-dx-card .ia-head{padding:17px 24px 18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px}
.ia-dx-head-left{display:flex;flex-direction:column;gap:4px;min-width:0}
.ia-dx-card .ia-q{font-size:18px;line-height:1.25;letter-spacing:-.02em}
.ia-dx-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.32fr);background:#fff}
.ia-dx-pane{padding:24px 26px 22px;display:flex;flex-direction:column;justify-content:space-between;gap:18px;min-width:0}
.ia-dx-pane+.ia-dx-pane{border-left:1px solid #edf2f7}
.ia-dx-top{display:flex;flex-direction:column;gap:5px}
.ia-dx-kicker-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px}
.ia-dx-kicker{font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#64748b}
.ia-dx-meta{font-size:11.5px;font-weight:500;color:#64748b;font-variant-numeric:tabular-nums}
.ia-dx-hero{display:flex;align-items:baseline;flex-wrap:wrap;gap:8px 10px;margin-top:2px}
.ia-dx-val{font-size:34px;font-weight:800;letter-spacing:-.035em;line-height:1.05;color:#0f2a44;font-variant-numeric:tabular-nums}
.ia-dx-delta{display:inline-flex;align-items:center;gap:3px;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;border:1px solid transparent;font-variant-numeric:tabular-nums;white-space:nowrap}
.ia-dx-delta[data-tone="up"]{background:#e8eff6;color:#0f2a44;border-color:#cbd9e6}
.ia-dx-delta[data-tone="down"]{background:#f8fafc;color:#475569;border-color:#cbd5e1}
.ia-dx-delta[data-tone="neutral"]{background:#f8fafc;color:#475569;border-color:#e2e8f0}
.ia-dx-sub{margin:0;font-size:12.5px;color:#64748b;line-height:1.4}
.ia-dx-caveats{margin:4px 0 0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px}
.ia-dx-caveats li{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:#475569;background:#f8fafc;border:1px solid #d5dee9;border-radius:999px;padding:3px 9px;line-height:1.35}
.ia-dx-decomp{display:flex;flex-direction:column;gap:16px;padding:4px 0}
.ia-dx-ditem{display:flex;flex-direction:column;gap:7px}
.ia-dx-dhead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 10px}
.ia-dx-dname{font-size:13px;font-weight:700;color:#0f2a44}
.ia-dx-dnums{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px;font-variant-numeric:tabular-nums}
.ia-dx-dfrom{font-size:12px;color:#64748b;font-weight:500}
.ia-dx-darr{font-size:11px;color:#94a3b8}
.ia-dx-dto{font-size:13px;font-weight:700;color:#0f2a44}
.ia-dx-pbars{display:flex;flex-direction:column;gap:5px}
.ia-dx-bline{display:grid;grid-template-columns:34px minmax(0,1fr);align-items:center;gap:9px}
.ia-dx-byr{font-size:11px;font-weight:600;color:#64748b;font-variant-numeric:tabular-nums}
.ia-dx-byr.is-target{color:#0f2a44}
.ia-dx-btrack{height:9px;background:#f1f5f9;border-radius:999px;overflow:hidden}
.ia-dx-bfill{height:100%;border-radius:999px;background:#94b4cf}
.ia-dx-bfill[data-tone="up"]{background:#0f2a44}
.ia-dx-bfill[data-tone="down"]{background:#64748b}
.ia-dx-takeaway{margin:0;padding-top:13px;border-top:1px solid #edf2f7;font-size:12.5px;color:#475569;line-height:1.4}
.ia-dx-takeaway strong{color:#0f2a44;font-weight:700}
.ia-dx-foot{background:#f8fafc;border-top:1px solid #edf2f7;padding:12px 24px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px}
.ia-dx-action{margin:0;display:flex;align-items:center;gap:9px;font-size:13px;font-weight:600;color:#0f2a44;line-height:1.4}
.ia-dx-action .ia-light{margin-top:0}
.ia-dx-foot details{flex:0 1 auto;min-width:0;max-width:100%}
.ia-dx-foot details[open]{flex:1 0 100%;padding-top:6px}
.ia-dx-foot summary{list-style:none;cursor:pointer;font-size:12px;font-weight:600;color:#334e68;display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px 8px}
.ia-dx-foot summary::-webkit-details-marker{display:none}
.ia-dx-foot summary::before{content:'▸';display:inline-block;font-size:10.5px;color:#64748b;transition:transform 140ms ease}
.ia-dx-foot details[open]>summary::before{transform:rotate(90deg);color:#0f2a44}
.ia-dx-foot summary:hover{color:#0f2a44}
.ia-dx-foot-date{font-size:11.5px;font-weight:500;color:#64748b;font-variant-numeric:tabular-nums}
.ia-dx-details-body{margin-top:10px;display:grid;gap:8px;padding-top:10px;border-top:1px solid #e8eef4}
.ia-dx-details-body dl{margin:0;display:grid;gap:6px;background:#fff;border:1px solid #e2e9f1;border-radius:8px;padding:10px 12px}
.ia-dx-details-body dt{font-size:10.5px;font-weight:700;color:#5b7083;text-transform:uppercase;letter-spacing:.04em}
.ia-dx-details-body dd{margin:0;font-size:12px;line-height:1.5;color:#0f2a44}
.ia-dx-foot table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:11.5px}
.ia-dx-foot th,.ia-dx-foot td{text-align:left;padding:5px 6px;border-bottom:1px solid #e8eef4;vertical-align:top;white-space:normal;overflow-wrap:anywhere}
.ia-dx-foot th{width:34%;color:#5b7083;font-weight:600}

/* Full-Width Redesigned Category Forecast Miss Matrix (Sales Forecasts → Past accuracy) */
.ia-matrix-summary{display:grid;grid-template-columns:1fr 1fr 1.6fr;gap:12px}
.ia-matrix-tile{background:#f8fafc;border:1px solid #e6edf4;border-radius:10px;padding:11px 14px;display:flex;flex-direction:column;justify-content:center;gap:2px}
.ia-matrix-tile strong{font-size:22px;font-weight:800;letter-spacing:-.025em;color:#0f2a44;font-variant-numeric:tabular-nums}
.ia-matrix-tile span{font-size:11.5px;color:#5b7083}
.ia-matrix-wrap{border:1px solid #e6edf4;border-radius:12px;background:#fff;padding:12px 14px 8px}
.ia-matrix-svg{width:100%;height:auto;display:block}
.ia-matrix-readout{font-size:12px;font-weight:600;padding:4px 12px;border-radius:999px;background:#f1f5f9;color:#334155;font-variant-numeric:tabular-nums}
.ia-matrix-readout[data-risk=high]{background:#fef2f2;color:#b91c1c;border:1px solid #fca5a5}
.ia-matrix-readout[data-risk=forecast]{background:#eff6ff;color:#1d4ed8;border:1px solid #93c5fd}
.ia-matrix-readout[data-risk=low]{background:#ecfdf5;color:#047857;border:1px solid #6ee7b7}
.ia-matrix-readout[data-risk=minor]{background:#fffbeb;color:#b45309;border:1px solid #fcd34d}
.ia-matrix-pt{cursor:pointer;outline:none}
.ia-matrix-pt:focus-visible circle:not([fill-opacity]){stroke:#0f2a44;stroke-width:2.5}
.ia-matrix-lbl{paint-order:stroke;stroke:#ffffff;stroke-width:3.5px;stroke-linejoin:round}
.ia-quad-legend{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.ia-quad-item{background:#f8fafc;border:1px solid #edf2f7;border-left-width:4px;border-radius:10px;padding:9px 11px;font-size:11px;line-height:1.38;color:#52677d}
.ia-quad-count{margin-left:auto;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:999px;font-variant-numeric:tabular-nums}
.ia-quad-title{font-weight:700;color:#0f2a44;display:flex;align-items:center;gap:6px;margin-bottom:2px}
.ia-quad-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}

/* Lead Time Scenario Box (Pill Controls) */
.ia-lead-box{background:#f8fafc;border:1px solid #e6edf4;border-radius:12px;padding:12px 14px;display:grid;gap:11px}
.ia-lead-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 10px}
.ia-lead-tray{display:inline-flex;background:#e9eef5;border-radius:999px;padding:3px;gap:2px}
.ia-lead-btn{border:0;background:transparent;color:#475569;border-radius:999px;padding:4px 10px;font:inherit;font-size:11.5px;font-weight:600;cursor:pointer;transition:background-color 140ms ease,color 140ms ease}
.ia-lead-btn:hover{color:#0f2a44;background:rgba(255,255,255,.65)}
.ia-lead-btn[aria-pressed=true]{background:var(--ms-navy,#0f2a44);color:#fff}
.ia-lead-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px;padding-top:10px;border-top:1px solid #e6edf4}
.ia-lead-metric strong{display:block;font-size:21px;font-weight:800;letter-spacing:-.025em;color:#0f2a44;font-variant-numeric:tabular-nums;line-height:1.15}
.ia-lead-metric span{display:block;font-size:11px;color:#5b7083;margin-top:2px}
.ia-lead-metric+.ia-lead-metric{border-left:1px solid #e6edf4;padding-left:14px}
.ia-lead-meter-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;font-size:11.5px;color:#475569;font-variant-numeric:tabular-nums}
.ia-lead-meter-head strong{color:#0f2a44}
.ia-lead-note{margin:0;font-size:11px;color:#64748b;padding-top:8px;border-top:1px solid #e6edf4}

/* 12-Month Readiness Capsule Strip */
.ia-months{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}
.ia-months span{font-size:11px;text-align:center;padding:6px 0;border-radius:999px;background:#f1f5f9;color:#64748b;overflow:hidden;font-weight:600}
.ia-months span.on{background:#0f2a44;color:#fff;font-weight:700}

/* Range History */
.ia-hist{position:relative;height:96px;display:grid;gap:6px;align-items:end}
.ia-hist div{position:relative;height:100%;min-width:0}
.ia-hist .dot{position:absolute;left:50%;width:10px;height:10px;margin:0 0 -5px -5px;border-radius:50%;background:#1b6599;border:2px solid #fff;box-shadow:0 0 0 1px #1b6599}
.ia-hist .band{position:absolute;left:16%;right:16%;background:color-mix(in srgb,#1b6599 20%,transparent);border-radius:6px}
.ia-hist .mid{position:absolute;left:12%;right:12%;height:3px;margin-bottom:-1px;background:#0f2a44;border-radius:2px}
.ia-hist-l{display:grid;gap:6px;font-size:11px;color:#5b7083;text-align:center;font-variant-numeric:tabular-nums}

/* Footer & Progressive Disclosure */
.ia-model-bar{padding:9px 18px 0;background:#f8fafc;border-top:1px solid #edf2f7}
.ia-model summary,.ia-foot summary{list-style:none;cursor:pointer;font-size:11.5px;font-weight:600;color:#475569;display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px 8px}
.ia-model summary::-webkit-details-marker,.ia-foot summary::-webkit-details-marker{display:none}
.ia-model summary::before,.ia-foot summary::before{content:'▸';display:inline-block;font-size:10.5px;color:#64748b;transition:transform 140ms ease}
.ia-model[open]>summary::before,.ia-foot details[open]>summary::before{transform:rotate(90deg);color:#0f2a44}
.ia-model summary:hover,.ia-foot summary:hover{color:#0f2a44}
.ia-model-pill{font-size:11px;font-weight:500;color:#334155;background:#fff;border:1px solid #dce4ee;border-radius:999px;padding:1.5px 8px;line-height:1.35}
.ia-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;padding:9px 18px 11px;background:#f8fafc;margin-top:auto}
.ia-foot details{flex:1 1 10rem;min-width:0;max-width:100%}
.ia-foot details[open]{flex-basis:100%}
.ia-foot table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:11.5px;margin-top:8px}.ia-foot th,.ia-foot td{text-align:left;padding:5px 6px;border-bottom:1px solid #edf2f7;vertical-align:top;white-space:normal;overflow-wrap:anywhere;word-break:break-word}
.ia-foot th{width:36%;color:#5b7083;font-weight:600}
.ia-detail-notes{display:grid;gap:6px;margin-top:8px}
.ia-model dl{margin:8px 0 4px;display:grid;gap:6px;background:#fff;border:1px solid #e2e9f1;border-radius:8px;padding:10px 12px}
.ia-model dt{font-size:10.5px;font-weight:700;color:#5b7083;text-transform:uppercase;letter-spacing:.04em}
.ia-model dd{margin:0;font-size:12px;line-height:1.5;color:#0f2a44}
.ia-btn{border:1px solid #cbd5e1;background:#fff;color:#0f2a44;border-radius:999px;padding:5px 12px;font:inherit;font-size:11.5px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background-color 140ms ease,color 140ms ease,border-color 140ms ease}
.ia-btn:hover{background:var(--ms-navy,#0f2a44);border-color:var(--ms-navy,#0f2a44);color:#fff}
.ia-card :is(button,summary):focus-visible{outline:2px solid #1b6599;outline-offset:2px}
.ia-unavail{border-color:#dce4ee}
.ia-unavail .ia-head{background:#233b54}
.ia-unavail .ia-body{color:#5b7083;font-size:13px;background:#fafbfd}
.ia-unavail-msg{margin:0;display:flex;align-items:center;gap:10px;color:#475569;line-height:1.45}
.ia-unavail-dot{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#94a3b8}
.ia-status{font-size:13px;color:#5b7083;margin:8px 0}

/* Responsive Breakpoints (1440px / 1024px / 390px — zero horizontal overflow) */
@media(max-width:1120px){
  .ia-kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ia-strip ol{grid-template-columns:minmax(0,1fr)}
  .ia-board{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ia-board > .ia-card,.ia-board > .ia-card:nth-child(n+5){grid-column:span 1}
  .ia-board > .ia-card:last-child:nth-child(odd){grid-column:1 / -1}
  .ia-matrix-summary{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ia-matrix-summary > :last-child{grid-column:1 / -1}
  .ia-quad-legend{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:900px){
  .ia-dx-grid{grid-template-columns:minmax(0,1fr)}
  .ia-dx-pane+.ia-dx-pane{border-left:0;border-top:1px solid #edf2f7}
}
@media(max-width:680px){
  .ia-kpi-grid{grid-template-columns:minmax(0,1fr)}
  .ia-board{grid-template-columns:minmax(0,1fr)}
  .ia-board > .ia-card,.ia-board > .ia-card:nth-child(n+5),.ia-board > .ia-card:last-child:nth-child(odd){grid-column:span 1}
  .ia-matrix-summary,.ia-quad-legend{grid-template-columns:minmax(0,1fr)}
  .ia-head{padding:11px 14px}.ia-body{padding:13px 14px;gap:10px}.ia-foot{padding:9px 14px}
  .ia-dx-card .ia-head{padding:13px 16px}.ia-dx-pane{padding:18px 16px;gap:14px}.ia-dx-foot{padding-left:16px;padding-right:16px}
  .ia-dx-val{font-size:28px}.ia-dx-card .ia-q{font-size:16px}
  .ia-stat strong,.ia-lead-metric strong,.ia-kpi-val{font-size:20px}
  .ia-stat strong.ia-stat-md{font-size:16px}
  .ia-stat strong.ia-stat-compact{font-size:13.5px}
  .ia-stat+.ia-stat,.ia-lead-metric+.ia-lead-metric{border-left:0;padding-left:0}
  .ia-stats,.ia-lead-metrics{grid-template-columns:minmax(0,1fr);gap:8px}
}
`

const pct = (n: number) => `${Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0)).toFixed(1)}%`
const fmtPeso = (value: number): string => {
  const a = Math.abs(value), sign = value < 0 ? '−' : ''
  if (a >= 1e9) return `${sign}₱${(a / 1e9).toFixed(2)}B`
  if (a >= 1e6) return `${sign}₱${(a / 1e6).toFixed(1)}M`
  if (a >= 1e3) return `${sign}₱${(a / 1e3).toFixed(1)}k`
  return `${sign}₱${a.toFixed(0)}`
}

/** Only draw a known chart kind whose numbers are all finite; otherwise draw nothing (never "NaN%"). */
export function visualIsDrawable(v: Visual): boolean {
  const ok = (...xs: unknown[]) => xs.every(x => typeof x === 'number' && Number.isFinite(x))
  switch (v.kind) {
    case 'stacked-split': return ok(v.leftPct, v.rightPct)
    case 'target-meter': return ok(v.valuePct, v.targetPct)
    case 'margin-bridge': return ok(v.fromPct, v.mixPts, v.ratePts, v.toPct)
    case 'range-history': return Array.isArray(v.points) && v.points.length > 0 && ok(v.low, v.point, v.high, ...v.points.map(p => p.value))
    case 'month-strip': return Array.isArray(v.months) && ok(...v.months)
    case 'driver-pills': return Array.isArray(v.parts)
    case 'range-track': return typeof v.low === 'string' && typeof v.high === 'string'
    case 'miss-matrix':
      return Array.isArray(v.points) && v.points.length >= 3 && ok(v.wapeLimit, v.missMedianPhp)
        && v.points.every(p => p && typeof p.label === 'string' && ok(p.wapePct, p.missPhp))
    case 'lead-time-compare':
      return Array.isArray(v.rows) && v.rows.length >= 2 && ok(v.defaultDays, v.targetPct)
        && v.rows.every(r => r && ok(r.days, r.stockPhp, r.coveredPct, r.fullyCoveredPct))
    default: return false
  }
}

/** Compact top-category misses bar chart for the Overview card (drills into full Miss Matrix in Sales Forecasts → Past accuracy). */
function missBarsSummaryHtml(v: Extract<Visual, {kind: 'miss-matrix'}>): string {
  const top = [...v.points].sort((a, b) => b.missPhp - a.missPhp).slice(0, 3)
  const maxPhp = Math.max(...top.map(p => p.missPhp), 1)
  return `<div class="ia-vis" data-miss-summary>
    <div class="ia-vis-head">
      <div class="ia-vis-title">Costliest category misses (avg ₱/mo)</div>
    </div>
    <div class="ia-hbar-list">
      ${top.map(p => {
        const tone = p.forecastable ? 'navy' : 'amber'
        const w = Math.max(8, (p.missPhp / maxPhp) * 100)
        return `<div class="ia-hbar-row">
          <div class="ia-hbar-top">
            <span class="ia-hbar-name">${esc(p.label)}</span>
            <span class="ia-hbar-val">${esc(fmtPeso(p.missPhp))}/mo <span>(${Math.round(p.wapePct)}% miss)</span></span>
          </div>
          <div class="ia-hbar-track"><div class="ia-hbar-fill" data-tone="${tone}" style="width:${w.toFixed(1)}%"></div></div>
        </div>`
      }).join('')}
    </div>
  </div>`
}

/** Full-width, spacious 4-quadrant Category Forecast Miss Matrix for Sales Forecasts → Past accuracy. */
function missMatrixHtml(v: Extract<Visual, {kind: 'miss-matrix'}>): string {
  const W = 1120, H = 404, L = 88, R = 1092, T = 20, B = 344
  const plotW = R - L, plotH = B - T
  const maxWape = Math.max(100, Math.ceil(Math.max(...v.points.map(p => p.wapePct), v.wapeLimit) / 10) * 10)
  const maxMiss = Math.max(...v.points.map(p => p.missPhp), v.missMedianPhp, 1) * 1.32
  const sqrtMax = Math.sqrt(maxMiss)
  const xOf = (w: number) => L + (Math.max(0, Math.min(maxWape, w)) / maxWape) * plotW
  const yOf = (m: number) => B - (Math.sqrt(Math.max(0, Math.min(maxMiss, m))) / sqrtMax) * plotH
  const sx = xOf(v.wapeLimit), sy = yOf(v.missMedianPhp)
  const costliest = [...v.points].sort((a, b) => b.missPhp - a.missPhp)[0]
  // Quadrant palette: one hue per quadrant, shared by area tint, border, badge, dots, readout and legend.
  type QuadKey = 'forecast' | 'high' | 'low' | 'minor'
  const QUAD: Record<QuadKey, {dot: string; tint: string; stroke: string; text: string; badge: string; title: string; badgeText: string; note: string}> = {
    forecast: {dot: '#2563EB', tint: '#F3F8FF', stroke: '#93C5FD', text: '#1D4ED8', badge: '#DBEAFE', title: 'Costly & predictable', badgeText: 'Costly & predictable — forecast', note: 'High ₱ stakes, low % error — prioritize baseline forecasting.'},
    high: {dot: '#DC2626', tint: '#FFF5F5', stroke: '#FCA5A5', text: '#B91C1C', badge: '#FEE2E2', title: 'Costly & unpredictable', badgeText: 'Costly & unpredictable — hold cash buffer', note: 'High ₱ stakes & high miss — hold cash buffer over point orders.'},
    low: {dot: '#059669', tint: '#F2FCF7', stroke: '#6EE7B7', text: '#047857', badge: '#D1FAE5', title: 'Predictable & cheap', badgeText: 'Predictable & cheap — monitor', note: 'Low ₱ impact and steady — routine monitoring is enough.'},
    minor: {dot: '#D97706', tint: '#FFFBF0', stroke: '#FCD34D', text: '#B45309', badge: '#FEF3C7', title: 'Unpredictable & cheap', badgeText: 'Unpredictable & cheap — low priority', note: 'High % variance, low ₱ exposure — low planning priority.'},
  }
  const quadOf = (p: {wapePct: number; missPhp: number}): QuadKey => {
    const costly = p.missPhp >= v.missMedianPhp
    const unpredictable = p.wapePct >= v.wapeLimit
    return costly ? (unpredictable ? 'high' : 'forecast') : (unpredictable ? 'minor' : 'low')
  }
  const badgeW = (text: string) => Math.round(text.length * 5.9 + 26)
  const costliestRisk = quadOf(costliest)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(f => ({val: Math.round(maxWape * f), x: L + plotW * f}))

  const yTickCandidates = [0, 0.08, 0.25, 0.55, 0.9].map(f => {
    const raw = maxMiss * f
    if (raw <= 0) return 0
    const mag = Math.pow(10, Math.floor(Math.log10(raw)))
    return Math.round(raw / (mag / 2)) * (mag / 2)
  })
  const yTicks: {val: number; y: number}[] = []
  for (const val of Array.from(new Set(yTickCandidates))) {
    const y = yOf(val)
    if (y >= T + 10 && y <= B + 1 && yTicks.every(t => Math.abs(t.y - y) >= 34)) yTicks.push({val, y})
  }

  type Box = {x1: number; y1: number; x2: number; y2: number}
  const overlapArea = (a: Box, b: Box) => {
    const ox = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)
    const oy = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1)
    return ox > 0 && oy > 0 ? ox * oy : 0
  }

  // Reserve padded quadrant badges, median pill, and dot markers as obstacles.
  const occupied: Box[] = [
    {x1: L + 8, y1: T + 6, x2: L + 16 + badgeW(QUAD.forecast.badgeText), y2: T + 38},
    {x1: R - 16 - badgeW(QUAD.high.badgeText), y1: T + 6, x2: R - 8, y2: T + 38},
    {x1: L + 8, y1: B - 38, x2: L + 16 + badgeW(QUAD.low.badgeText), y2: B - 6},
    {x1: R - 16 - badgeW(QUAD.minor.badgeText), y1: B - 38, x2: R - 8, y2: B - 6},
    {x1: L + 8, y1: sy - 26, x2: L + 114, y2: sy - 2},
  ]
  const pts = v.points.map(p => {
    const cx = xOf(p.wapePct), cy = yOf(p.missPhp)
    const isTop = p.label === costliest.label
    const r = isTop ? 8 : 6
    occupied.push({x1: cx - r - 6, y1: cy - r - 6, x2: cx + r + 6, y2: cy + r + 6})
    return {p, cx, cy, isTop}
  })

  const ordered = [...pts].sort((a, b) => b.p.missPhp - a.p.missPhp)
  const placed = new Map<string, {lx: number; ly: number; anchor: 'start' | 'end' | 'middle'; leader?: {x1: number; y1: number; x2: number; y2: number}}>()
  for (const {p, cx, cy, isTop} of ordered) {
    const tw = Math.max(46, p.label.length * (isTop ? 6.8 : 6.2) + 12)
    const preferLeft = cx > R - 210
    const makeCand = (lx: number, ly: number, anchor: 'start' | 'end' | 'middle') => {
      const x1 = anchor === 'start' ? lx : anchor === 'end' ? lx - tw : lx - tw / 2
      const x2 = x1 + tw
      const box: Box = {x1, y1: ly - 11.5, x2, y2: ly + 4}
      return {lx, ly, anchor, box}
    }
    const cands: ReturnType<typeof makeCand>[] = []
    const sides: Array<{dx: number; anchor: 'start' | 'end'}> = preferLeft
      ? [{dx: -12, anchor: 'end'}, {dx: 12, anchor: 'start'}]
      : [{dx: 12, anchor: 'start'}, {dx: -12, anchor: 'end'}]
    for (const s of sides) cands.push(makeCand(cx + s.dx, cy + 4, s.anchor))
    for (const dy of [-18, 22, -34, 38, -50, 54, -66, 70]) {
      for (const s of sides) {
        cands.push(makeCand(cx + s.dx, cy + dy, s.anchor))
        cands.push(makeCand(cx + (s.anchor === 'end' ? -24 : 24), cy + dy, s.anchor))
      }
      cands.push(makeCand(Math.max(L + tw / 2 + 8, Math.min(R - tw / 2 - 8, cx)), cy + dy, 'middle'))
    }

    const isCostly = p.missPhp >= v.missMedianPhp
    let best = cands[0]
    let bestScore = Number.POSITIVE_INFINITY
    for (const c of cands) {
      if (c.box.x1 < L + 6 || c.box.x2 > R - 6 || c.box.y1 < T + 34 || c.box.y2 > B - 10) continue
      let ov = 0
      for (const ob of occupied) ov += overlapArea(c.box, ob)
      const crossesMedian = isCostly ? c.box.y2 > sy - 3 : c.box.y1 < sy + 4
      const nearestX = Math.max(c.box.x1, Math.min(cx, c.box.x2))
      const nearestY = Math.max(c.box.y1, Math.min(cy, c.box.y2))
      const dist = Math.hypot(nearestX - cx, nearestY - cy)
      const score = ov * 10000 + (crossesMedian ? 2500 : 0) + dist
      if (score < bestScore) { bestScore = score; best = c }
      if (ov === 0 && !crossesMedian && dist <= 14) break
    }
    occupied.push({x1: best.box.x1 - 6, y1: best.box.y1 - 4, x2: best.box.x2 + 6, y2: best.box.y2 + 4})
    const nearestX = Math.max(best.box.x1, Math.min(cx, best.box.x2))
    const nearestY = Math.max(best.box.y1, Math.min(cy, best.box.y2))
    const dist = Math.hypot(nearestX - cx, nearestY - cy)
    let leader: {x1: number; y1: number; x2: number; y2: number} | undefined
    if (dist > 15) {
      const ux = (nearestX - cx) / dist, uy = (nearestY - cy) / dist
      leader = {x1: cx + ux * 8, y1: cy + uy * 8, x2: nearestX - ux * 3, y2: nearestY - uy * 3}
    }
    placed.set(p.label, {lx: best.lx, ly: best.ly, anchor: best.anchor, leader})
  }

  const dots = pts.map(({p, cx, cy, isTop}) => {
    const risk = quadOf(p)
    const fill = QUAD[risk].dot
    const tip = `${p.label}: off by ${fmtPeso(p.missPhp)}/month (${Math.round(p.wapePct)}% average miss)`
    const pos = placed.get(p.label)!
    return `<g class="ia-matrix-pt" tabindex="0" role="button" aria-label="${esc(tip)}" data-miss-point data-label="${esc(p.label)}" data-tip="${esc(tip)}" data-risk="${risk}">
      ${pos.leader ? `<line x1="${pos.leader.x1.toFixed(1)}" y1="${pos.leader.y1.toFixed(1)}" x2="${pos.leader.x2.toFixed(1)}" y2="${pos.leader.y2.toFixed(1)}" stroke="#CBD5E1" stroke-width="1.2" />` : ''}
      ${isTop ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="14" fill="${fill}" fill-opacity="0.14"></circle>` : ''}
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${isTop ? '6.5' : '5.2'}" fill="${fill}" stroke="#fff" stroke-width="2"><title>${esc(tip)}</title></circle>
      <text class="ia-matrix-lbl" x="${pos.lx.toFixed(1)}" y="${pos.ly.toFixed(1)}" text-anchor="${pos.anchor}" font-size="${isTop ? '12' : '11.2'}" font-weight="${isTop ? '700' : '600'}" fill="${isTop ? '#0F2A44' : '#334E68'}">${esc(p.label)}</text>
    </g>`
  }).join('')

  return `<div class="ia-vis" data-miss-matrix>
    <div class="ia-vis-head">
      <div class="ia-vis-title">${esc(v.title)}</div>
      <span class="ia-matrix-readout" data-miss-readout data-risk="${costliestRisk}">${esc(`${costliest.label}: off by ${fmtPeso(costliest.missPhp)}/month (${Math.round(costliest.wapePct)}% average miss)`)}</span>
    </div>
    <div class="ia-matrix-wrap">
      <svg class="ia-matrix-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Category forecast miss matrix: ${v.points.length} categories split at ${v.wapeLimit}% average miss and ${fmtPeso(v.missMedianPhp)} monthly median`)}">
        ${(() => {
          // Each quadrant is its own bordered, tinted panel inset from the split lines.
          const g = 4
          const rects: Array<{k: QuadKey; x: number; y: number; w: number; h: number}> = [
            {k: 'forecast', x: L + g, y: T + g, w: sx - L - 2 * g, h: sy - T - 2 * g},
            {k: 'high', x: sx + g, y: T + g, w: R - sx - 2 * g, h: sy - T - 2 * g},
            {k: 'low', x: L + g, y: sy + g, w: sx - L - 2 * g, h: B - sy - 2 * g},
            {k: 'minor', x: sx + g, y: sy + g, w: R - sx - 2 * g, h: B - sy - 2 * g},
          ]
          return rects.filter(r => r.w > 0 && r.h > 0).map(r => `<rect x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" width="${r.w.toFixed(1)}" height="${r.h.toFixed(1)}" rx="8" fill="${QUAD[r.k].tint}" stroke="${QUAD[r.k].stroke}" stroke-width="1.5" />`).join('')
        })()}
        ${yTicks.filter(t => t.val > 0).map(t => `<line x1="${L}" y1="${t.y.toFixed(1)}" x2="${R}" y2="${t.y.toFixed(1)}" stroke="#0F2A44" stroke-opacity="0.06" stroke-width="1" />`).join('')}
        <rect x="${L}" y="${T}" width="${plotW}" height="${plotH}" rx="10" fill="none" stroke="#CBD5E1" stroke-width="1.2" />
        <line x1="${sx.toFixed(1)}" y1="${T}" x2="${sx.toFixed(1)}" y2="${B}" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="5 5" />
        <line x1="${L}" y1="${sy.toFixed(1)}" x2="${R}" y2="${sy.toFixed(1)}" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="5 5" />
        ${([
          {k: 'forecast' as QuadKey, right: false, y: T + 12},
          {k: 'high' as QuadKey, right: true, y: T + 12},
          {k: 'low' as QuadKey, right: false, y: B - 34},
          {k: 'minor' as QuadKey, right: true, y: B - 34},
        ]).map(({k, right, y}) => {
          const q = QUAD[k], w = badgeW(q.badgeText)
          const x = right ? R - 12 - w : L + 12
          return `<g><rect x="${x}" y="${y}" width="${w}" height="22" rx="11" fill="${q.badge}" stroke="${q.stroke}" stroke-width="1" /><circle cx="${x + 12}" cy="${y + 11}" r="4" fill="${q.dot}" /><text x="${x + 21}" y="${y + 15}" font-size="11" font-weight="700" fill="${q.text}">${esc(q.badgeText)}</text></g>`
        }).join('')}
        <rect x="${L + 10}" y="${(sy - 23).toFixed(1)}" width="102" height="19" rx="9.5" fill="#FFFFFF" stroke="#DCE4EE" stroke-width="1" />
        <text x="${L + 61}" y="${(sy - 10).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#475569">Median ${esc(fmtPeso(v.missMedianPhp))}</text>
        ${yTicks.map(t => `<text x="${L - 10}" y="${(t.y + 3.5).toFixed(1)}" text-anchor="end" font-size="11" fill="#64748B">${esc(fmtPeso(t.val))}</text>`).join('')}
        ${ticks.map(t => `<text x="${t.x.toFixed(1)}" y="${B + 20}" text-anchor="middle" font-size="11" fill="#64748B">${t.val}%</text>`).join('')}
        <text x="${((L + R) / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="12" font-weight="600" fill="#475569">Average forecast miss (%)</text>
        <text x="20" y="${((T + B) / 2).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="#475569" transform="rotate(-90 20 ${((T + B) / 2).toFixed(1)})">Average miss per month (₱, sqrt scale)</text>
        ${dots}
      </svg>
    </div>
    <div class="ia-quad-legend">
      ${(['forecast', 'high', 'low', 'minor'] as QuadKey[]).map(k => {
        const q = QUAD[k], n = v.points.filter(p => quadOf(p) === k).length
        return `<div class="ia-quad-item" style="border-left-color:${q.dot}"><div class="ia-quad-title"><span class="ia-quad-dot" style="background:${q.dot}"></span><span style="color:${q.text}">${esc(q.title)}</span><span class="ia-quad-count" style="background:${q.badge};color:${q.text}">${n}</span></div>${esc(q.note)}</div>`
      }).join('')}
    </div>
  </div>`
}

/** Clean 1:1 horizontal step-by-step Margin Bridge SVG (handles positive & negative steps cleanly). */
function marginBridgeSvgHtml(v: Extract<Visual, {kind: 'margin-bridge'}>, hideHead = false): string {
  const mid = v.fromPct + v.mixPts
  const vals = [v.fromPct, mid, v.toPct]
  const rawMin = Math.min(...vals), rawMax = Math.max(...vals)
  const pad = Math.max(0.45, (rawMax - rawMin) * 0.45)
  const xMin = Math.max(0, Math.floor((rawMin - pad) * 2) / 2)
  const xMax = Math.ceil((rawMax + pad) * 2) / 2
  const span = Math.max(0.5, xMax - xMin)

  const W = 560, H = 198, L = 104, R = 472
  const plotW = R - L
  const xOf = (p: number) => L + ((Math.max(xMin, Math.min(xMax, p)) - xMin) / span) * plotW
  const sign = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(1)}`

  const xFrom = xOf(v.fromPct), xMid = xOf(mid), xTo = xOf(v.toPct)
  const mixLeft = Math.min(xFrom, xMid), mixW = Math.max(6, Math.abs(xMid - xFrom))
  const rateLeft = Math.min(xMid, xTo), rateW = Math.max(6, Math.abs(xTo - xMid))
  const mixRight = Math.max(xFrom, xMid), rateRight = Math.max(xMid, xTo)

  const absSum = Math.abs(v.mixPts) + Math.abs(v.ratePts)
  const showShare = absSum > 0.05 && Math.sign(v.mixPts) === Math.sign(v.ratePts) && v.mixPts !== 0 && v.ratePts !== 0
  const mixShare = showShare ? Math.round((Math.abs(v.mixPts) / absSum) * 100) : null
  const rateShare = showShare ? (100 - (mixShare ?? 0)) : null
  const mixPrimary = Math.abs(v.mixPts) > Math.abs(v.ratePts)

  const mixFill = v.mixPts < 0 ? '#94a3b8' : (mixPrimary ? '#2c5282' : '#6488a8')
  const mixText = v.mixPts < 0 ? '#475569' : '#0f2a44'
  const rateFill = v.ratePts < 0 ? '#64748b' : (mixPrimary ? '#6488a8' : '#2c5282')
  const rateText = v.ratePts < 0 ? '#475569' : '#0f2a44'

  const tickCount = 5
  const ticks = Array.from({length: tickCount + 1}, (_, i) => {
    const val = xMin + (span * i) / tickCount
    return {val, x: xOf(val)}
  })

  const head = hideHead
    ? ''
    : `<div class="ia-vis-head">
        <div class="ia-vis-title">${esc(v.title)}</div>
        <span style="font-size:11px;color:#64748b">Scale: ${xMin.toFixed(1)}%–${xMax.toFixed(1)}%</span>
      </div>`

  return `<div class="ia-vis ia-bridge">
    ${head}
    <svg class="ia-bridge-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Margin ${v.fromLabel} ${v.fromPct.toFixed(1)}%, product mix ${sign(v.mixPts)} points, price or cost ${sign(v.ratePts)} points, margin ${v.toLabel} ${v.toPct.toFixed(1)}%`)}">
      ${ticks.map((t, i) => `<line x1="${t.x.toFixed(1)}" y1="8" x2="${t.x.toFixed(1)}" y2="168" stroke="${i === 0 ? '#cbd5e1' : '#f1f5f9'}" stroke-width="${i === 0 ? '1.15' : '1'}" />`).join('')}
      <rect x="0" y="126" width="${W}" height="36" rx="8" fill="#f4f8fc" />

      <text x="${L - 12}" y="31" text-anchor="end" font-size="12.5" font-weight="600" fill="#475569">${esc(v.fromLabel)}</text>
      <rect x="${L}" y="14" width="${Math.max(8, xFrom - L).toFixed(1)}" height="26" rx="6" fill="#94b4cf" />
      <text x="${(xFrom + 10).toFixed(1)}" y="31.5" font-size="12.5" font-weight="700" fill="#0f2a44">${v.fromPct.toFixed(1)}%</text>
      <line x1="${xFrom.toFixed(1)}" y1="40" x2="${xFrom.toFixed(1)}" y2="52" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="3 3" />

      <text x="${L - 12}" y="69" text-anchor="end" font-size="12.5" font-weight="${mixPrimary ? '700' : '600'}" fill="${mixPrimary ? '#0f2a44' : '#475569'}">Product Mix</text>
      <rect x="${mixLeft.toFixed(1)}" y="52" width="${mixW.toFixed(1)}" height="26" rx="5" fill="${mixFill}" />
      <text x="${(mixRight + 10).toFixed(1)}" y="69.5" font-size="12.5" font-weight="700" fill="${mixText}">${sign(v.mixPts)} pts${mixShare !== null ? ` (${mixShare}%)` : ''}</text>
      <line x1="${xMid.toFixed(1)}" y1="78" x2="${xMid.toFixed(1)}" y2="90" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="3 3" />

      <text x="${L - 12}" y="107" text-anchor="end" font-size="12.5" font-weight="${mixPrimary ? '600' : '700'}" fill="${mixPrimary ? '#475569' : '#0f2a44'}">Price / Cost</text>
      <rect x="${rateLeft.toFixed(1)}" y="90" width="${rateW.toFixed(1)}" height="26" rx="6" fill="${rateFill}" />
      <text x="${(rateRight + 10).toFixed(1)}" y="107.5" font-size="12.5" font-weight="700" fill="${rateText}">${sign(v.ratePts)} pts${rateShare !== null ? ` (${rateShare}%)` : ''}</text>
      <line x1="${xTo.toFixed(1)}" y1="116" x2="${xTo.toFixed(1)}" y2="131" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 3" />

      <text x="${L - 12}" y="148" text-anchor="end" font-size="13" font-weight="800" fill="#0f2a44">${esc(v.toLabel)}</text>
      <rect x="${L}" y="131" width="${Math.max(8, xTo - L).toFixed(1)}" height="26" rx="6" fill="#0f2a44" />
      <text x="${(xTo + 10).toFixed(1)}" y="148.5" font-size="13.5" font-weight="800" fill="#0f2a44">${v.toPct.toFixed(1)}%</text>

      <line x1="${L}" y1="168" x2="${R}" y2="168" stroke="#cbd5e1" stroke-width="1.15" />
      ${xMin > 0 ? `<text x="${L + 8}" y="164" font-size="9" font-weight="700" fill="#94a3b8">//</text>` : ''}
      ${ticks.map(t => `<text x="${t.x.toFixed(1)}" y="186" text-anchor="middle" font-size="11" font-weight="500" fill="#64748b">${t.val.toFixed(1)}%</text>`).join('')}
    </svg>
  </div>`
}

function parsePesoShort(raw: string): number | null {
  const m = raw.replace(/,/g, '').trim().match(/^([−-]?)₱?\s*(\d+(?:\.\d+)?)\s*([kKmMbB]?)$/)
  if (!m) return null
  const num = Number(m[2])
  if (!Number.isFinite(num)) return null
  const unit = m[3].toLowerCase()
  const mult = unit === 'b' ? 1e9 : unit === 'm' ? 1e6 : unit === 'k' ? 1e3 : 1
  return (m[1] ? -1 : 1) * num * mult
}

function parseOrderDecomposition(stat: {value: string; label: string} | undefined) {
  if (!stat) return null
  const countMatch = stat.value.match(/([\d,]+)\s*→\s*([\d,]+)/)
  const sizeMatch = stat.label.match(/(₱[\d.,]+[kKmMbB]?)\s*→\s*(₱[\d.,]+[kKmMbB]?)/)
  if (!countMatch && !sizeMatch) return null
  const fromCount = countMatch ? Number(countMatch[1].replace(/,/g, '')) : null
  const toCount = countMatch ? Number(countMatch[2].replace(/,/g, '')) : null
  const fromSize = sizeMatch ? parsePesoShort(sizeMatch[1]) : null
  const toSize = sizeMatch ? parsePesoShort(sizeMatch[2]) : null
  return {
    orders: fromCount !== null && toCount !== null && fromCount > 0
      ? {
          fromLabel: fromCount.toLocaleString('en-US'),
          toLabel: toCount.toLocaleString('en-US'),
          fromVal: fromCount,
          toVal: toCount,
          pctChange: ((toCount - fromCount) / fromCount) * 100,
        }
      : null,
    avgSize: sizeMatch && fromSize !== null && toSize !== null && fromSize > 0
      ? {
          fromLabel: sizeMatch[1],
          toLabel: sizeMatch[2],
          fromVal: fromSize,
          toVal: toSize,
          pctChange: ((toSize - fromSize) / fromSize) * 100,
        }
      : null,
  }
}

function diagnosticsSplitCardHtml(
  c: InsightCard,
  v: Extract<Visual, {kind: 'margin-bridge'}>,
  tags: string,
  detailNotes: string,
  details: string,
): string {
  const salesStat = c.stats?.[0]
  const marginStat = c.stats?.[1]
  const orderDecomp = parseOrderDecomposition(c.stats?.[2])

  const periodPill = c.scope?.period ? `<span class="ia-badge">${esc(c.scope.period.replace(/,\s*/, ' · '))}</span>` : ''
  const salesVal = salesStat?.value ?? '—'
  const salesNeg = salesVal.trim().startsWith('-') || salesVal.trim().startsWith('−')
  const baseLabel = c.scope?.denominator ? c.scope.denominator.replace(/^Base:\s*/i, 'Base ').replace(/\s+in\s+\d{4}$/, '') : ''

  const marginDiff = v.toPct - v.fromPct
  const marginTone = marginDiff > 0.04 ? 'up' : marginDiff < -0.04 ? 'down' : 'neutral'
  const marginArrow = marginDiff > 0.04 ? '↗ ' : marginDiff < -0.04 ? '↘ ' : ''
  const marginDeltaText = marginStat?.value ?? `${marginDiff >= 0 ? '+' : '−'}${Math.abs(marginDiff).toFixed(1)} pts`

  const rawMin = Math.min(v.fromPct, v.fromPct + v.mixPts, v.toPct)
  const rawMax = Math.max(v.fromPct, v.fromPct + v.mixPts, v.toPct)
  const pad = Math.max(0.45, (rawMax - rawMin) * 0.45)
  const scaleMin = Math.max(0, Math.floor((rawMin - pad) * 2) / 2).toFixed(1)
  const scaleMax = (Math.ceil((rawMax + pad) * 2) / 2).toFixed(1)

  const fmtPctDelta = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(1)}%`
  const renderPairRow = (
    name: string,
    item: {fromLabel: string; toLabel: string; fromVal: number; toVal: number; pctChange: number},
  ) => {
    const maxV = Math.max(item.fromVal, item.toVal, 1)
    const wFrom = Math.max(8, (item.fromVal / maxV) * 100)
    const wTo = Math.max(8, (item.toVal / maxV) * 100)
    const tone = item.pctChange >= 0 ? 'up' : 'down'
    return `<div class="ia-dx-ditem">
      <div class="ia-dx-dhead">
        <span class="ia-dx-dname">${esc(name)}</span>
        <div class="ia-dx-dnums">
          <span class="ia-dx-dfrom">${esc(item.fromLabel)}</span>
          <span class="ia-dx-darr" aria-hidden="true">→</span>
          <span class="ia-dx-dto">${esc(item.toLabel)}</span>
          <span class="ia-dx-delta" data-tone="${tone}">${esc(fmtPctDelta(item.pctChange))}</span>
        </div>
      </div>
      <div class="ia-dx-pbars" aria-hidden="true">
        <div class="ia-dx-bline"><span class="ia-dx-byr">${esc(v.fromLabel)}</span><div class="ia-dx-btrack"><div class="ia-dx-bfill" style="width:${wFrom.toFixed(1)}%"></div></div></div>
        <div class="ia-dx-bline"><span class="ia-dx-byr is-target">${esc(v.toLabel)}</span><div class="ia-dx-btrack"><div class="ia-dx-bfill" data-tone="${tone}" style="width:${wTo.toFixed(1)}%"></div></div></div>
      </div>
    </div>`
  }

  const decompHtml = orderDecomp && (orderDecomp.avgSize || orderDecomp.orders)
    ? `<div class="ia-dx-decomp">
        ${orderDecomp.avgSize ? renderPairRow('Avg. order size', orderDecomp.avgSize) : ''}
        ${orderDecomp.orders ? renderPairRow('Order count', orderDecomp.orders) : ''}
      </div>`
    : (salesStat?.label ? `<p class="ia-dx-sub">${esc(salesStat.label)}</p>` : '')

  const salesTakeaway = orderDecomp?.avgSize && orderDecomp?.orders
    ? orderDecomp.orders.pctChange < 0 && orderDecomp.avgSize.pctChange > 0
      ? `<strong>Sales driver:</strong> Fewer orders, offset by <strong>${esc(fmtPctDelta(orderDecomp.avgSize.pctChange))} larger</strong> average order size.`
      : orderDecomp.orders.pctChange > 0 && orderDecomp.avgSize.pctChange > 0
        ? `<strong>Sales driver:</strong> Both order count (<strong>${esc(fmtPctDelta(orderDecomp.orders.pctChange))}</strong>) and average order size (<strong>${esc(fmtPctDelta(orderDecomp.avgSize.pctChange))}</strong>) grew.`
        : `<strong>Sales driver:</strong> Orders moved <strong>${esc(fmtPctDelta(orderDecomp.orders.pctChange))}</strong> while average order size moved <strong>${esc(fmtPctDelta(orderDecomp.avgSize.pctChange))}</strong>.`
    : (salesStat?.label ? `<strong>Scope:</strong> ${esc(salesStat.label)}` : '')

  const absSum = Math.abs(v.mixPts) + Math.abs(v.ratePts)
  const sameSign = absSum > 0.05 && Math.sign(v.mixPts) === Math.sign(v.ratePts) && v.mixPts !== 0 && v.ratePts !== 0
  const rateDominant = Math.abs(v.ratePts) >= Math.abs(v.mixPts)
  const dominantPct = sameSign ? Math.round((Math.abs(rateDominant ? v.ratePts : v.mixPts) / absSum) * 100) : null
  const dominantPts = `${(rateDominant ? v.ratePts : v.mixPts) >= 0 ? '+' : '−'}${Math.abs(rateDominant ? v.ratePts : v.mixPts).toFixed(1)} pts`
  const marginTakeaway = rateDominant
    ? `<strong>Margin driver:</strong> ${dominantPct !== null ? `<strong>${dominantPct}%</strong> came from ` : 'Led by '}unit pricing &amp; product cost (${esc(dominantPts)}).`
    : `<strong>Margin driver:</strong> ${dominantPct !== null ? `<strong>${dominantPct}%</strong> came from ` : 'Led by '}product mix shifts (${esc(dominantPts)}).`

  const caveatsHtml = c.caveats.length
    ? `<ul class="ia-dx-caveats" data-insight-caveats>${c.caveats.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
    : ''

  const scopeHtml = c.scope
    ? `<div class="ia-scope" data-insight-scope><span>${esc(c.scope.period)}</span><span>${esc(c.scope.population)}</span>${c.scope.denominator ? `<span>${esc(c.scope.denominator)}</span>` : ''}</div>`
    : ''

  const modelDl = c.model
    ? `<dl data-insight-model><dt>Method</dt><dd>${esc(c.model.name)}</dd><dt>How it works</dt><dd>${esc(c.model.how)}</dd><dt>Why this method</dt><dd>${esc(c.model.why)}</dd><dt>Evidence to defend it</dt><dd>${esc(c.model.defend)}</dd></dl>`
    : ''

  const actionHtml = c.decision
    ? `<p class="ia-dx-action" data-light="${esc(c.decision.light)}" data-insight-decision title="${esc(c.decision.rule)}"><span class="ia-light" data-light="${esc(c.decision.light)}" aria-hidden="true"></span><span><span class="sr-only">${esc(LIGHT_WORD[c.decision.light] ?? '')}: </span>${esc(c.decision.text)}</span></p>`
    : ''

  return `<article class="ia-card ia-single ia-dx-card" data-insight-card="${esc(c.id)}" data-insight-status="ok">
    <header class="ia-head">
      <div class="ia-dx-head-left">
        <span class="ia-step">${esc(c.step)} · ${esc(LAYER_LABEL[c.layer] ?? c.layer)}</span>
        <h3 class="ia-q">${esc(c.question)}</h3>
      </div>
      <div class="ia-tags">${periodPill}${tags}</div>
    </header>
    <div class="ia-dx-grid">
      <section class="ia-dx-pane" aria-label="Sales change">
        <div class="ia-dx-top">
          <div class="ia-dx-kicker-row">
            <span class="ia-dx-kicker">1. Sales Change</span>
            ${baseLabel ? `<span class="ia-dx-meta">${esc(baseLabel)}</span>` : ''}
          </div>
          <div class="ia-dx-hero">
            <span class="ia-dx-val">${esc(salesVal)}</span>
            <span class="ia-dx-delta" data-tone="${salesNeg ? 'down' : 'up'}">Same months</span>
          </div>
          ${caveatsHtml}
        </div>
        ${decompHtml}
        ${salesTakeaway ? `<p class="ia-dx-takeaway">${salesTakeaway}</p>` : ''}
      </section>
      <section class="ia-dx-pane" aria-label="Gross margin change">
        <div class="ia-dx-top">
          <div class="ia-dx-kicker-row">
            <span class="ia-dx-kicker">2. Gross Margin Change</span>
            <span class="ia-dx-meta">Scale: ${scaleMin}%–${scaleMax}%</span>
          </div>
          <div class="ia-dx-hero">
            <span class="ia-dx-val">${v.toPct.toFixed(1)}%</span>
            <span class="ia-dx-delta" data-tone="${marginTone}">${marginArrow}${esc(marginDeltaText)}</span>
          </div>
          <p class="ia-dx-sub">${marginDiff >= 0 ? 'Up' : 'Down'} from ${v.fromPct.toFixed(1)}% in ${esc(v.fromLabel)} (full years recorded)</p>
        </div>
        ${marginBridgeSvgHtml(v, true)}
        <p class="ia-dx-takeaway">${marginTakeaway}</p>
      </section>
    </div>
    <div class="ia-dx-foot ia-foot">
      ${actionHtml}
      <details>
        <summary>Method &amp; details${c.dataThrough ? `<span class="ia-dx-foot-date">· Through ${esc(c.dataThrough)}</span>` : ''}</summary>
        <div class="ia-dx-details-body">
          ${c.answer ? `<p class="ia-answer">${esc(c.answer)}</p>` : ''}
          ${scopeHtml}
          ${detailNotes}
          ${modelDl}
          <table>${details}${c.dataThrough ? `<tr><th scope="row">Data through</th><td>${esc(c.dataThrough)}</td></tr>` : ''}</table>
        </div>
      </details>
    </div>
  </article>`
}

function leadTimeCompareHtml(v: Extract<Visual, {kind: 'lead-time-compare'}>): string {
  const active = v.rows.find(r => r.days === v.defaultDays) ?? v.rows[0]
  const btns = v.rows.map(r => {
    const on = r.days === active.days
    return `<button type="button" class="ia-lead-btn" data-lead-btn="${r.days}" data-stock="${esc(fmtPeso(r.stockPhp))}" data-covered="${r.coveredPct.toFixed(1)}%" data-full="${r.fullyCoveredPct.toFixed(1)}" aria-pressed="${on ? 'true' : 'false'}">${r.days}d</button>`
  }).join('')
  return `<div class="ia-vis" data-lead-compare>
    <div class="ia-lead-box">
      <div class="ia-lead-top">
        <div class="ia-vis-title">Supplier lead time</div>
        <div class="ia-lead-tray" role="group" aria-label="Supplier delivery lead time">${btns}</div>
      </div>
      <div class="ia-lead-metrics">
        <div class="ia-lead-metric"><strong data-lead-stock>${esc(fmtPeso(active.stockPhp))}</strong><span>Stock to hold (sales value)</span></div>
        <div class="ia-lead-metric"><strong data-lead-covered>${active.coveredPct.toFixed(1)}%</strong><span>Demand covered (replay)</span></div>
      </div>
      <div class="ia-vis">
        <div class="ia-lead-meter-head">
          <span>Months fully covered</span>
          <span><strong data-lead-full>${active.fullyCoveredPct.toFixed(1)}%</strong> · target ${Math.round(v.targetPct)}%</span>
        </div>
        <div class="ia-meter" role="img" aria-label="${esc(`${Math.round(active.fullyCoveredPct)}% against a ${Math.round(v.targetPct)}% target`)}">
          <span data-lead-fill style="width:${pct(active.fullyCoveredPct)}"></span>
          <i style="left:${pct(v.targetPct)}"></i>
        </div>
      </div>
      <p class="ia-lead-note">Confirm lead time, ordering cost &amp; shelf life before any order.</p>
    </div>
  </div>`
}

function visualHtml(v: Visual | undefined, single = false): string {
  if (!v || !visualIsDrawable(v)) return ''
  if (v.kind === 'miss-matrix') return single ? missMatrixHtml(v) : missBarsSummaryHtml(v)
  if (v.kind === 'lead-time-compare') return leadTimeCompareHtml(v)
  if (v.kind === 'margin-bridge') return marginBridgeSvgHtml(v)
  const title = `<div class="ia-vis-title">${esc(v.title)}</div>`
  if (v.kind === 'stacked-split') {
    const leftW = Math.max(0, Math.min(100, v.leftPct))
    const rightW = Math.max(0, Math.min(100, v.rightPct))
    return `<div class="ia-vis">${title}
      <div class="ia-split" role="img" aria-label="${esc(`${v.leftLabel} ${Math.round(leftW)}%, ${v.rightLabel} ${Math.round(rightW)}%`)}"><span style="width:${pct(leftW)}"></span><span style="width:${pct(rightW)}"></span></div>
      <div class="ia-legend"><span><b style="color:#0f4c81">■</b> ${esc(v.leftLabel)} <strong>${Math.round(leftW)}%</strong></span><span><b style="color:#8bb8d9">■</b> ${esc(v.rightLabel)} <strong>${Math.round(rightW)}%</strong></span></div></div>`
  }
  if (v.kind === 'range-history') {
    const vals = [...v.points.map(p => p.value), v.low, v.high], lo = Math.min(...vals) * 0.9, hi = Math.max(...vals) * 1.05
    const y = (n: number) => `${(100 * (n - lo) / (hi - lo || 1)).toFixed(1)}%`
    const cols = `grid-template-columns:repeat(${v.points.length + 1},minmax(0,1fr))`
    return `<div class="ia-vis">${title}<div class="ia-hist" style="${cols}" role="img" aria-label="${esc(`${v.points.map(p => `${p.label} ${Math.round(p.value)}`).join(', ')}; ${v.nextLabel} likely ${Math.round(v.low)} to ${Math.round(v.high)}, about ${Math.round(v.point)}`)}">
      ${v.points.map(p => `<div><span class="dot" style="bottom:${y(p.value)}"></span></div>`).join('')}
      <div><span class="band" style="bottom:${y(v.low)};height:calc(${y(v.high)} - ${y(v.low)})"></span><span class="mid" style="bottom:${y(v.point)}"></span></div></div>
      <div class="ia-hist-l" style="${cols}">${v.points.map(p => `<span>${esc(p.label)}<br>${Math.round(p.value)}</span>`).join('')}<span><b>${esc(v.nextLabel)}</b><br>${Math.round(v.low)}–${Math.round(v.high)}</span></div></div>`
  }
  if (v.kind === 'month-strip') {
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return `<div class="ia-vis">${title}<div class="ia-months" role="img" aria-label="${esc(`Readiness months: ${v.months.map(m => names[m - 1]).join(', ')}`)}">${names.map((n, i) => `<span class="${v.months.includes(i + 1) ? 'on' : ''}">${n}</span>`).join('')}</div></div>`
  }
  if (v.kind === 'driver-pills') return `<div class="ia-vis">${title}<div class="ia-pills">${v.parts.map(p => `<span>${esc(p.label)}: <b>${esc(p.value)}</b></span>`).join('')}</div></div>`
  if (v.kind === 'range-track') return `<div class="ia-vis">${title}<div class="ia-track" role="img" aria-label="${esc(`Likely between ${v.low} and ${v.high}, middle ${v.point}`)}"><b></b></div><div class="ia-track-l"><span>${esc(v.low)}</span><strong>${esc(v.point)}</strong><span>${esc(v.high)}</span></div></div>`
  // target-meter → clean paired horizontal capsule bars
  return `<div class="ia-vis">${title}
    <div class="ia-hbar-list" role="img" aria-label="${esc(`${Math.round(v.valuePct)}% against a ${Math.round(v.targetPct)}% reference`)}">
      <div class="ia-hbar-row">
        <div class="ia-hbar-top"><span class="ia-hbar-name">Watchlist hit rate</span><span class="ia-hbar-val">${Math.round(v.valuePct)}%</span></div>
        <div class="ia-hbar-track"><div class="ia-hbar-fill" data-tone="navy" style="width:${pct(v.valuePct)}"></div></div>
      </div>
      <div class="ia-hbar-row">
        <div class="ia-hbar-top"><span class="ia-hbar-name">"Sold last month" baseline</span><span class="ia-hbar-val">${Math.round(v.targetPct)}%</span></div>
        <div class="ia-hbar-track"><div class="ia-hbar-fill" data-tone="muted" style="width:${pct(v.targetPct)}"></div></div>
      </div>
    </div>
  </div>`
}

function modelDetailsHtml(m: ModelExplanation | undefined): string {
  if (!m) return ''
  return `<details class="ia-model" data-insight-model><summary><span>How this answer was made</span><span class="ia-model-pill">${esc(m.name)}</span></summary><dl>
    <dt>How it works</dt><dd>${esc(m.how)}</dd><dt>Why this method</dt><dd>${esc(m.why)}</dd><dt>Evidence to defend it</dt><dd>${esc(m.defend)}</dd></dl></details>`
}

const LIGHT_WORD: Record<string, string> = {green: 'On track', amber: 'Needs attention', red: 'Act now'}
function decisionHtml(d: Decision | undefined): string {
  if (!d) return ''
  return `<p class="ia-decision" data-light="${esc(d.light)}" data-insight-decision title="${esc(d.rule)}"><span class="ia-light" data-light="${esc(d.light)}" aria-hidden="true"></span><span><span class="sr-only">${esc(LIGHT_WORD[d.light] ?? '')}: </span>${esc(d.text)}</span></p>`
}

/** Band 1: Executive KPI Summary Strip dynamically populated from live Gold cards (fail-closed). */
export function kpiStripHtml(cards: InsightCard[]): string {
  const byPage = new Map(cards.map(c => [c.page, c]))
  const ov = byPage.get('overview'), dx = byPage.get('diagnostics'), fc = byPage.get('forecast'), pl = byPage.get('planning')
  const tile = (label: string, card: InsightCard | undefined, val: string, sub: string, delta?: string) => {
    const ok = card?.status === 'ok'
    const ev = ok ? (card.evidenceType || 'Observed') : 'Unavailable'
    const neg = delta?.trim().startsWith('-') || delta?.trim().startsWith('−')
    return `<div class="ia-kpi-tile" data-insight-kpi>
      <div class="ia-kpi-top"><span class="ia-kpi-lbl">${esc(label)}</span><span class="ia-ev-pill" data-ev="${esc(ev)}">${esc(ev)}</span></div>
      <div class="ia-kpi-val-row"><span class="ia-kpi-val">${esc(ok ? val : '—')}</span>${ok && delta ? `<span class="ia-kpi-delta"${neg ? ' data-sign="neg"' : ''}>${esc(delta)}</span>` : ''}</div>
      <div class="ia-kpi-sub">${esc(ok ? sub : 'Live data unavailable')}</div>
    </div>`
  }
  const salesDelta = dx?.status === 'ok' ? dx.stats?.[0]?.value : undefined
  const marginDelta = dx?.status === 'ok' ? dx.stats?.[1]?.value : undefined
  return `<section class="ia-kpi-grid" data-insight-kpis aria-label="Executive key figures">
    ${tile('Net Sales', ov, ov?.stats?.[0]?.value ?? '—', ov?.stats?.[0]?.label ?? '', salesDelta)}
    ${tile('Gross Margin', ov, ov?.stats?.[1]?.value ?? '—', ov?.stats?.[1]?.label ?? '', marginDelta)}
    ${tile('Q4 Routine Outlook', fc, fc?.stats?.[0]?.value ?? '—', `${fc?.stats?.[1]?.value ?? ''} · ${fc?.stats?.[0]?.label ?? ''}`)}
    ${tile('Planned Stock (14d)', pl, pl?.stats?.[0]?.value ?? '—', `${pl?.stats?.[1]?.value ?? ''} demand covered · Not a PO`)}
  </section>`
}

/** Band 2: Top strip — the three most urgent decisions (red, then amber, then green, in card order). */
export function decisionStripHtml(cards: InsightCard[]): string {
  const rank: Record<string, number> = {red: 0, amber: 1, green: 2}
  const top = cards.filter(c => c.status === 'ok' && c.decision).sort((a, b) => rank[a.decision!.light] - rank[b.decision!.light]).slice(0, 3)
  if (!top.length) return ''
  return `<section class="ia-strip" data-insight-strip aria-label="Top decisions"><div class="ia-strip-head"><h3>Top 3 decisions now</h3><span class="ia-strip-sub">Prioritized by urgency</span></div><ol>${top.map(c =>
    `<li data-light="${esc(c.decision!.light)}"><div class="ia-strip-body"><span class="ia-light" data-light="${esc(c.decision!.light)}" aria-hidden="true"></span><span class="ia-text"><span class="sr-only">${esc(LIGHT_WORD[c.decision!.light] ?? '')}: </span>${esc(c.decision!.text)}</span></div><button type="button" class="ia-btn" data-insight-goto="${esc(c.action.targetPage)}">${esc(c.action.label)} →</button></li>`).join('')}</ol></section>`
}

function statSizeClass(value: string): string {
  if (value.length > 20) return ' class="ia-stat-compact"'
  if (value.length > 12) return ' class="ia-stat-md"'
  return ''
}

export function cardHtml(c: InsightCard, single = false): string {
  const head = (extra: string) => `<header class="ia-head"><div class="ia-head-meta"><span class="ia-step">${esc(c.step)} · ${esc(LAYER_LABEL[c.layer] ?? c.layer)}</span><div class="ia-tags">${extra}</div></div><h3 class="ia-q">${esc(c.question)}</h3></header>`
  if (c.status !== 'ok') return `<article class="ia-card ia-unavail${single ? ' ia-single' : ''}" data-insight-card="${esc(c.id)}" data-insight-status="unavailable">
    ${head('<span class="ia-badge">Unavailable</span>')}<div class="ia-body"><p class="ia-unavail-msg" role="status"><span class="ia-unavail-dot" aria-hidden="true"></span><span>${esc(UNAVAILABLE_TEXT)}</span></p></div>
    <div class="ia-foot"><button type="button" class="ia-btn" data-insight-retry>Retry</button></div></article>`
  const dots = Math.max(0, Math.min(4, c.confidence?.dots ?? 0))
  const conf = `<span class="ia-badge" title="${esc(c.confidence?.phrase ?? '')}"><span class="ia-dots" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= dots ? 'on' : ''}"></i>`).join('')}</span> <span class="sr-only">Confidence ${dots} of 4:</span> ${esc(c.evidenceType)}</span>`
  const retro = c.retrospective ? '<span class="ia-badge ia-badge-retro" data-insight-retro>Tested on past data</span>' : ''
  const tags = `<span class="sr-only" data-insight-evidence>${esc(c.evidenceType)}</span>${retro}${conf}`
  const scope = c.scope ? `<div class="ia-scope" data-insight-scope><span>${esc(c.scope.period)}</span><span>${esc(c.scope.population)}</span>${c.scope.denominator ? `<span>${esc(c.scope.denominator)}</span>` : ''}</div>` : ''
  const isSingleForecastMatrix = single && c.visual?.kind === 'miss-matrix'
  const stats = c.visual?.kind === 'lead-time-compare'
    ? ''
    : isSingleForecastMatrix
      ? `<div class="ia-matrix-summary">
          ${(c.stats ?? []).slice(0, 2).map(s => `<div class="ia-matrix-tile"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join('')}
          ${decisionHtml(c.decision)}
        </div>`
      : `<div class="ia-stats">${(c.stats ?? []).map(s => `<div class="ia-stat"><strong${statSizeClass(s.value)}>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join('')}</div>`
  const caveats = c.caveats.length ? `<ul class="ia-caveats" data-insight-caveats>${c.caveats.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''
  const metaGroup = scope || caveats ? `<div class="ia-meta-group">${scope}${caveats}</div>` : ''
  const details = (c.details ?? []).map(d => `<tr><th scope="row">${esc(d.label)}</th><td>${esc(d.value)}</td></tr>`).join('')
  const detailNotes = `<div class="ia-detail-notes">
    ${c.meaning ? `<p class="ia-meaning"><b>What it means:</b> ${esc(c.meaning)}</p>` : ''}
    ${c.model ? `<p class="ia-read" data-insight-read><b>How to read it:</b> ${esc(c.model.read)}</p>` : ''}
  </div>`
  if (single && c.page === 'diagnostics' && c.visual?.kind === 'margin-bridge' && visualIsDrawable(c.visual)) {
    return diagnosticsSplitCardHtml(c, c.visual, tags, detailNotes, details)
  }
  const actionBtn = single
    ? ''
    : c.page === 'forecast'
      ? `<button type="button" class="ia-btn" data-insight-goto="forecast" data-insight-subtab="accuracy">Miss Matrix →</button>`
      : `<button type="button" class="ia-btn" data-insight-goto="${esc(c.action.targetPage)}">${esc(c.action.label)} →</button>`
  return `<article class="ia-card${single ? ' ia-single' : ''}" data-insight-card="${esc(c.id)}" data-insight-status="ok">
    ${head(tags)}
    <div class="ia-body">
      ${isSingleForecastMatrix ? '' : decisionHtml(c.decision)}
      ${stats}
      ${visualHtml(c.visual, single)}
      ${c.answer ? `<p class="ia-answer">${esc(c.answer)}</p>` : ''}
      ${metaGroup}
    </div>
    ${c.model ? `<div class="ia-model-bar">${modelDetailsHtml(c.model)}</div>` : ''}
    <div class="ia-foot">
      <details><summary>How to read &amp; Details</summary>${detailNotes}<table>${details}${c.dataThrough ? `<tr><th scope="row">Data through</th><td>${esc(c.dataThrough)}</td></tr>` : ''}</table></details>
      ${actionBtn}
    </div></article>`
}

const readYear = (root: HTMLElement, id: string) => {
  const v = root.querySelector<HTMLSelectElement>('#' + id)?.value ?? ''
  return /^\d{4}$/.test(v) ? v : null
}
export function insightQuery(root: HTMLElement, page: string): string {
  const q = new URLSearchParams({page})
  const year = readYear(root, 'topbarYearSelect'), base = readYear(root, 'yoyBaseYearSelect'), target = readYear(root, 'yoyTargetYearSelect')
  if (year) q.set('year', year)
  if (base && target && Number(base) < Number(target)) { q.set('baseYear', base); q.set('targetYear', target) }
  return `/api/insights?${q}`
}

function ensureStyle() {
  let style = document.getElementById('insightCardsStyle') as HTMLStyleElement | null
  if (!style) {
    style = document.createElement('style')
    style.id = 'insightCardsStyle'
    document.head.append(style)
  }
  style.textContent = CSS
}

type Slot = {page: string; host: HTMLElement; target: () => HTMLElement | null; single: boolean; controller: AbortController | null; loadedKey: string | null}

function bentoUnavailableHtml(question: string, badge: string): string {
  return `<article class="ia-bento-card ia-unavail" data-insight-status="unavailable">
    <header class="ia-bento-head"><div class="ia-bento-head-left"><div class="ia-bento-title-row"><h3>${esc(question)}</h3><span class="ia-bento-badge">${esc(badge)}</span></div></div><button type="button" class="ia-bento-head-btn" data-insight-retry>Retry</button></header>
    <div class="ia-bento-body"><p class="ia-unavail-msg" role="status"><span class="ia-unavail-dot" aria-hidden="true"></span><span>${esc(UNAVAILABLE_TEXT)}</span></p></div>
  </article>`
}

function cleanActionText(text: string | undefined): string {
  if (!text) return ''
  return text.replace(/\s*\(lead time and shelf life came from the client[^)]*\)/gi, '').replace(/\bwith the client\b/gi, '').replace(/\s{2,}/g, ' ').trim()
}

function layerBarHtml(badge: string, label: string): string {
  return `<div class="ia-layer-bar"><span class="ia-layer-pill">${esc(badge)}</span><span class="ia-layer-title">${esc(label)}</span></div>`
}

function answerBoxHtml(text: string | undefined): string {
  const clean = cleanActionText(text)
  return clean ? `<p class="ia-bento-answer"><strong>Answer:</strong> ${esc(clean)}</p>` : ''
}

export function bentoBoardHtml(cards: InsightCard[]): string {
  const by = (page: string) => cards.find(c => c.page === page)
  const ov = by('overview'), dx = by('diagnostics'), ar = by('areas'), pr = by('products'), fc = by('forecast'), se = by('seasonal'), pl = by('planning')

  // LAYER 1 — DESCRIPTIVE · What happened (3 cards)
  const salesDelta = dx?.status === 'ok' ? dx.stats?.[0]?.value : ''
  const marDelta = dx?.status === 'ok' ? dx.stats?.[1]?.value : ''
  const ovCard = ov?.status === 'ok'
    ? `<article class="ia-bento-card" data-insight-card="${esc(ov.id)}" data-insight-status="ok">
      <header class="ia-bento-head">
        <h3>${esc(ov.question)}</h3>
        <button type="button" class="ia-bento-head-btn" data-insight-goto="overview">${esc(ov.action.label || 'Executive Summary')} →</button>
      </header>
      <div class="ia-bento-body">
        ${answerBoxHtml(ov.decision?.text)}
        <div class="ia-bento-inline-kpis">
          <div><div class="ia-bento-big">${esc(ov.stats?.[0]?.value ?? '—')}${salesDelta ? `<span class="ia-bento-delta">${esc(salesDelta)}</span>` : ''}</div><div class="ia-bento-muted">${esc(ov.stats?.[0]?.label ?? 'Net sales')}</div></div>
          <div><div class="ia-bento-big">${esc(ov.stats?.[1]?.value ?? '—')}${marDelta ? `<span class="ia-bento-delta">${esc(marDelta)}</span>` : ''}</div><div class="ia-bento-muted">${esc(ov.stats?.[1]?.label ?? 'Gross margin')}</div></div>
        </div>
        ${visualHtml(ov.visual)}
      </div>
    </article>`
    : bentoUnavailableHtml('How is the business doing overall?', 'Descriptive')

  let arCard = ''
  if (ar?.status === 'ok') {
    const arShareMatch = /(\d+(?:\.\d+)?)%/.exec(ar.stats?.[1]?.label ?? ar.stats?.[0]?.value ?? '')
    const arSharePct = arShareMatch ? Math.max(0, Math.min(100, Number(arShareMatch[1]))) : 0
    const arDash = ((arSharePct / 100) * 276.46).toFixed(1)
    const arName = ar.stats?.[1]?.value ?? 'Top area'
    arCard = `<article class="ia-bento-card" data-insight-card="${esc(ar.id)}" data-insight-status="ok">
      <header class="ia-bento-head">
        <h3>${esc(ar.question)}</h3>
        <button type="button" class="ia-bento-head-btn" data-insight-goto="areas">${esc(ar.action.label || 'Sales by Area')} →</button>
      </header>
      <div class="ia-bento-body">
        ${answerBoxHtml(ar.decision?.text)}
        <div class="ia-bento-geo">
          <svg viewBox="0 0 110 110" width="96" height="96" role="img" aria-label="${esc(`${arSharePct}% in ${arName}`)}">
            <circle cx="55" cy="55" r="44" fill="none" stroke="#e2e8f0" stroke-width="10" />
            <circle cx="55" cy="55" r="44" fill="none" stroke="#0f2a44" stroke-width="10" stroke-dasharray="${arDash} 277" stroke-linecap="round" transform="rotate(-90 55 55)" />
            <text x="55" y="53" text-anchor="middle" fill="#0f2a44" font-size="18" font-weight="800">${arSharePct ? `${arSharePct.toFixed(1)}%` : '—'}</text>
            <text x="55" y="68" text-anchor="middle" fill="#475569" font-size="9.5" font-weight="700">${esc(arName.toUpperCase().slice(0, 12))}</text>
          </svg>
          <div class="ia-bento-geo-meta">
            <div class="ia-bento-big">${esc(ar.stats?.[0]?.value ?? '—')}</div>
            <div class="ia-bento-muted">${esc(ar.stats?.[0]?.label ?? 'Province assigned')}</div>
            <div class="ia-bento-muted" style="margin-top:6px;"><strong>${esc(arName)}</strong> · ${esc(ar.stats?.[1]?.label ?? '')}</div>
          </div>
        </div>
      </div>
    </article>`
  } else {
    arCard = bentoUnavailableHtml('Where are sales coming from?', 'Descriptive')
  }

  const seCard = se?.status === 'ok'
    ? `<article class="ia-bento-card" data-insight-card="${esc(se.id)}" data-insight-status="ok">
      <header class="ia-bento-head">
        <h3>${esc(se.question)}</h3>
        <button type="button" class="ia-bento-head-btn" data-insight-goto="seasonal">${esc(se.action.label || 'Seasonal & Health')} →</button>
      </header>
      <div class="ia-bento-body">
        ${answerBoxHtml(se.decision?.text)}
        ${visualHtml(se.visual)}
        <div class="ia-bento-ratio">
          <strong>${esc(se.stats?.[1]?.value ?? '—')}</strong>
          <span>${esc(se.stats?.[1]?.label ?? 'Peak-month routine sales vs. other months')} · Guides readiness only.</span>
        </div>
      </div>
    </article>`
    : bentoUnavailableHtml('Is there a seasonal or health surge to prepare for?', 'Descriptive')

  // LAYER 2 — DIAGNOSTIC · Why it happened (1 full-width card)
  const dxCard = dx?.status === 'ok'
    ? `<article class="ia-bento-card" data-insight-card="${esc(dx.id)}" data-insight-status="ok">
      <header class="ia-bento-head">
        <h3>${esc(dx.question)}</h3>
        <button type="button" class="ia-bento-head-btn" data-insight-goto="diagnostics">${esc(dx.action.label || 'Sales Analysis')} →</button>
      </header>
      <div class="ia-bento-body">
        ${answerBoxHtml(dx.decision?.text)}
        <div class="ia-bento-dx-split">
          <div class="ia-bento-dx-chart">${visualHtml(dx.visual)}</div>
          <div class="ia-bento-dx-stats">
            ${(dx.stats ?? []).map(s => `<div class="ia-bento-dx-tile"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join('')}
          </div>
        </div>
      </div>
    </article>`
    : bentoUnavailableHtml('Why did sales and margin change?', 'Diagnostic')

  // LAYER 3 — PREDICTIVE · What will happen (2 cards)
  const prCard = pr?.status === 'ok'
    ? `<article class="ia-bento-card" data-insight-card="${esc(pr.id)}" data-insight-status="ok">
      <header class="ia-bento-head">
        <h3>${esc(pr.question)}</h3>
        <button type="button" class="ia-bento-head-btn" data-insight-goto="products">${esc(pr.action.label || 'Product Sales')} →</button>
      </header>
      <div class="ia-bento-body">
        ${answerBoxHtml(pr.decision?.text)}
        <div class="ia-bento-faceoff">
          <div class="ia-bento-fo"><strong>${esc((pr.stats?.[0]?.value ?? '—').split(' ')[0])}</strong><span>${esc(pr.stats?.[0]?.value ?? '')}<br/>${esc(pr.stats?.[0]?.label ?? 'Watchlist')}</span></div>
          <span class="ia-bento-vs">vs</span>
          <div class="ia-bento-fo is-muted"><strong>${esc((pr.stats?.[1]?.value ?? '—').split(' ')[0])}</strong><span>${esc(pr.stats?.[1]?.value ?? '')}<br/>${esc(pr.stats?.[1]?.label ?? 'Simple rule')}</span></div>
        </div>
      </div>
    </article>`
    : bentoUnavailableHtml('Which products should we watch for the target month?', 'Predictive')

  const fcCard = fc?.status === 'ok'
    ? `<article class="ia-bento-card" data-insight-card="${esc(fc.id)}" data-insight-status="ok">
      <header class="ia-bento-head">
        <h3>${esc(fc.question)}</h3>
        <button type="button" class="ia-bento-head-btn" data-insight-goto="forecast">${esc(fc.action.label || 'Sales Forecasts')} →</button>
      </header>
      <div class="ia-bento-body">
        ${answerBoxHtml(fc.decision?.text)}
        <div class="ia-bento-inline-kpis">
          <div><div class="ia-bento-big">${esc(fc.stats?.[0]?.value ?? '—')}</div><div class="ia-bento-muted">${esc(fc.stats?.[0]?.label ?? 'Routine deliveries')}</div></div>
          <div><div class="ia-bento-big">${esc(fc.stats?.[1]?.value ?? '—')}</div><div class="ia-bento-muted">${esc(fc.stats?.[1]?.label ?? 'Routine sales range')}</div></div>
        </div>
        ${visualHtml(fc.visual)}
      </div>
    </article>`
    : bentoUnavailableHtml('What workload and sales should we expect for the target quarter?', 'Predictive')

  // LAYER 4 — PRESCRIPTIVE · What to do (1 full-width interactive card)
  let plCard = ''
  if (pl?.status === 'ok' && pl.visual?.kind === 'lead-time-compare') {
    const v = pl.visual
    const active = v.rows.find(r => r.days === v.defaultDays) ?? v.rows[0]
    const btns = v.rows.map(r => {
      const on = r.days === active.days
      return `<button type="button" data-lead-btn="${r.days}" data-stock="${esc(fmtPeso(r.stockPhp))}" data-covered="${r.coveredPct.toFixed(1)}%" data-full="${r.fullyCoveredPct.toFixed(1)}" aria-pressed="${on ? 'true' : 'false'}">${r.days}d</button>`
    }).join('')
    plCard = `<article class="ia-bento-card" data-insight-card="${esc(pl.id)}" data-insight-status="ok" data-lead-compare>
      <header class="ia-bento-head">
        <h3>${esc(pl.question)}</h3>
        <div class="ia-bento-head-actions">
          <div class="ia-bento-seg" role="group" aria-label="Supplier delivery lead time">${btns}</div>
          <button type="button" class="ia-bento-head-btn" data-insight-goto="planning">${esc(pl.action.label || 'Inventory Planning')} →</button>
        </div>
      </header>
      <div class="ia-bento-body" style="padding-bottom:0;">
        ${answerBoxHtml(pl.decision?.text)}
      </div>
      <dl class="ia-bento-plan-cols">
        <div class="ia-bento-plan-col"><dt>Target stock (sales value)</dt><dd data-lead-stock>${esc(fmtPeso(active.stockPhp))}</dd><small>Draft target · Not a purchase order</small></div>
        <div class="ia-bento-plan-col"><dt>Demand covered (replay)</dt><dd data-lead-covered>${active.coveredPct.toFixed(1)}%</dd><small>Historical demand covered</small></div>
        <div class="ia-bento-plan-col"><dt>Months fully covered</dt><dd data-lead-full>${active.fullyCoveredPct.toFixed(1)}%</dd><small>Target ${Math.round(v.targetPct)}% · Confirm ordering cost before PO</small></div>
      </dl>
    </article>`
  } else if (pl?.status === 'ok') {
    plCard = `<article class="ia-bento-card" data-insight-card="${esc(pl.id)}" data-insight-status="ok">
      <header class="ia-bento-head">
        <h3>${esc(pl.question)}</h3>
        <button type="button" class="ia-bento-head-btn" data-insight-goto="planning">${esc(pl.action.label || 'Inventory Planning')} →</button>
      </header>
      <div class="ia-bento-body">${answerBoxHtml(pl.decision?.text)}<div class="ia-bento-inline-kpis">${(pl.stats ?? []).map(s => `<div><div class="ia-bento-big">${esc(s.value)}</div><div class="ia-bento-muted">${esc(s.label)}</div></div>`).join('')}</div></div>
    </article>`
  } else {
    plCard = bentoUnavailableHtml('What stock level should we plan for?', 'Prescriptive')
  }

  return `<div class="ia-bento-board">
    <section class="ia-layer-group" aria-label="Descriptive: What happened">${layerBarHtml('Descriptive', 'What happened')}<div class="ia-bento-row-3">${ovCard}${arCard}${seCard}</div></section>
    <section class="ia-layer-group" aria-label="Diagnostic: Why it happened">${layerBarHtml('Diagnostic', 'Why it happened')}${dxCard}</section>
    <section class="ia-layer-group" aria-label="Predictive: What will happen">${layerBarHtml('Predictive', 'What will happen')}<div class="ia-bento-row-even">${prCard}${fcCard}</div></section>
    <section class="ia-layer-group" aria-label="Prescriptive: What to do">${layerBarHtml('Prescriptive', 'What to do')}${plCard}</section>
  </div>`
}

export function installInsightCards(root: HTMLElement): () => void {
  ensureStyle()
  const slots: Slot[] = []
  let disposed = false

  const render = (slot: Slot, cards: InsightCard[]) => {
    if (slot.single) {
      slot.host.innerHTML = cards.map(c => cardHtml(c, true)).join('')
      return
    }
    slot.host.innerHTML = bentoBoardHtml(cards)
  }
  const failAll = (slot: Slot) => {
    const pages = slot.single ? [slot.page] : Object.keys(INSIGHT_PAGE_HOSTS)
    render(slot, pages.map(p => ({id: `${p}-unavailable`, step: '', layer: '', page: p, question: slot.single ? 'Business answer' : `Business answer (${p})`, status: 'unavailable',
      evidenceType: '', retrospective: false, caveats: [], action: {label: '', targetPage: p}} as InsightCard)))
  }
  const load = async (slot: Slot, force = false) => {
    if (disposed) return
    const url = insightQuery(root, slot.single ? slot.page : 'all')
    if (!force && slot.loadedKey === url) return
    slot.controller?.abort(); const controller = new AbortController(); slot.controller = controller
    slot.loadedKey = url
    slot.host.setAttribute('aria-busy', 'true')
    if (!slot.host.querySelector('.ia-card')) slot.host.innerHTML = '<p class="ia-status" role="status">Loading business answers…</p>'
    try {
      const data = await getJson<InsightResponse>(url, {
        signal: controller.signal,
        timeoutMs: slot.single ? undefined : 60_000,
      })
      if (disposed || controller.signal.aborted) return
      render(slot, data.cards ?? [])
    } catch {
      if (disposed || controller.signal.aborted) return
      slot.loadedKey = null; failAll(slot)
    } finally { if (slot.controller === controller) slot.host.removeAttribute('aria-busy') }
  }
  const place = (slot: Slot) => {
    const target = slot.target()
    if (!target) return false
    if (slot.single) {
      if (BOTTOM_INSIGHT_PAGES.has(slot.page)) { if (target.lastElementChild !== slot.host) target.append(slot.host) }
      else if (target.firstElementChild !== slot.host) target.prepend(slot.host)
    } else if (slot.host.parentElement !== target) target.append(slot.host)
    return true
  }
  const isVisible = (slot: Slot) => {
    if (slot.single) {
      const pageEl = root.querySelector<HTMLElement>('#' + INSIGHT_PAGE_HOSTS[slot.page].pageId)
      if (!pageEl?.classList.contains('active')) return false
      if (slot.page === 'forecast') {
        const acc = pageEl.querySelector<HTMLElement>('#forecastAccuracyPanel')
        return acc ? !acc.hidden : true
      }
      return true
    }
    const ov = root.querySelector<HTMLElement>('#page-overview')
    return Boolean(ov?.classList.contains('active') && ov.dataset.overviewTab === 'answers')
  }
  const refreshVisible = (force = false) => { for (const s of slots) if (place(s) && isVisible(s)) void load(s, force) }

  // Overview → Business Answers board (host created by overview-workspace).
  const boardHost = document.createElement('div'); boardHost.className = 'ia-board-host'; boardHost.dataset.insightBoard = 'all'
  slots.push({page: 'all', host: boardHost, target: () => root.querySelector<HTMLElement>('#overviewAnswersPanel'), single: false, controller: null, loadedKey: null})
  // One card per deep-dive page; forecast mounts inside Sales Forecasts → Past accuracy (#forecastAccuracyPanel).
  for (const [page, {pageId}] of Object.entries(INSIGHT_PAGE_HOSTS)) {
    if (page === 'overview') continue
    const host = document.createElement('section'); host.className = 'ia-page-host'; host.dataset.insightPage = page; host.setAttribute('aria-label', 'Business answer')
    const target = page === 'forecast'
      ? () => root.querySelector<HTMLElement>('#forecastAccuracyPanel') ?? root.querySelector<HTMLElement>('#' + pageId)
      : () => root.querySelector<HTMLElement>('#' + pageId)
    slots.push({page, host, target, single: true, controller: null, loadedKey: null})
  }

  const updateMissReadout = (pt: Element | null) => {
    if (!pt) return
    const box = pt.closest('[data-miss-matrix]')
    const readout = box?.querySelector<HTMLElement>('[data-miss-readout]')
    const tip = pt.getAttribute('data-tip')
    const risk = pt.getAttribute('data-risk')
    if (readout && tip) {
      readout.textContent = tip
      if (risk) readout.dataset.risk = risk
    }
  }

  const onClick = (event: Event) => {
    const el = event.target as HTMLElement
    // Client-side lead-time what-if toggle (no refetch).
    const leadBtn = el.closest?.<HTMLButtonElement>('[data-lead-btn]')
    if (leadBtn) {
      const box = leadBtn.closest<HTMLElement>('[data-lead-compare]')
      if (box) {
        box.querySelectorAll<HTMLButtonElement>('[data-lead-btn]').forEach(b => b.setAttribute('aria-pressed', String(b === leadBtn)))
        const stockEl = box.querySelector<HTMLElement>('[data-lead-stock]')
        const covEl = box.querySelector<HTMLElement>('[data-lead-covered]')
        const fullEl = box.querySelector<HTMLElement>('[data-lead-full]')
        const fillEl = box.querySelector<HTMLElement>('[data-lead-fill]')
        const fullVal = Number(leadBtn.dataset.full ?? '0')
        if (stockEl && leadBtn.dataset.stock) stockEl.textContent = leadBtn.dataset.stock
        if (covEl && leadBtn.dataset.covered) covEl.textContent = leadBtn.dataset.covered
        if (fullEl && Number.isFinite(fullVal)) fullEl.textContent = `${fullVal.toFixed(1)}%`
        if (fillEl && Number.isFinite(fullVal)) fillEl.style.width = pct(fullVal)
      }
      return
    }
    const missPt = el.closest?.('[data-miss-point]')
    if (missPt) { updateMissReadout(missPt); return }
    const go = el.closest?.<HTMLElement>('[data-insight-goto]')
    if (go) {
      const nav = INSIGHT_PAGE_HOSTS[go.dataset.insightGoto ?? '']?.nav
      const subtab = go.dataset.insightSubtab
      const show = (window as unknown as {showPage?: (p: string) => void}).showPage
      if (nav && show) {
        show(nav)
        if (nav === 'forecast' && subtab === 'accuracy') {
          window.setTimeout(() => {
            root.querySelector<HTMLButtonElement>('#page-forecast [data-forecast-open="accuracy"]')?.click()
            refreshVisible()
          }, 0)
        }
        window.scrollTo?.({top: 0})
      }
      return
    }
    if (el.closest?.('[data-insight-retry]')) { const slot = slots.find(s => s.host.contains(el)); if (slot) void load(slot, true); return }
    if (el.closest?.('[data-insight-card]')) return
    // Page navigation (sidebar, tabs): let the page switch first, then load what became visible.
    window.setTimeout(() => refreshVisible(), 0)
  }
  const onPointerOver = (event: Event) => {
    const pt = (event.target as Element | null)?.closest?.('[data-miss-point]') ?? null
    if (pt) updateMissReadout(pt)
  }
  const onFocusIn = (event: Event) => {
    const pt = (event.target as Element | null)?.closest?.('[data-miss-point]') ?? null
    if (pt) updateMissReadout(pt)
  }
  const onChange = (event: Event) => {
    const id = (event.target as HTMLElement)?.id
    if (id === 'topbarYearSelect' || id === 'yoyBaseYearSelect' || id === 'yoyTargetYearSelect') refreshVisible()
  }
  const onKey = (event: KeyboardEvent) => {
    if ((event.target as Element | null)?.closest?.('[data-insight-card]')) return
    if (event.key === 'Enter' || event.key === ' ') window.setTimeout(() => refreshVisible(), 0)
  }
  const onOverviewTab = () => refreshVisible()
  const onForecastTab = () => refreshVisible()
  root.addEventListener('click', onClick); root.addEventListener('pointerover', onPointerOver)
  root.addEventListener('focusin', onFocusIn)
  root.addEventListener('change', onChange); root.addEventListener('keydown', onKey)
  window.addEventListener('medshield:overview-tab', onOverviewTab)
  window.addEventListener('medshield:forecast-tab', onForecastTab)
  refreshVisible()

  return () => {
    disposed = true
    root.removeEventListener('click', onClick); root.removeEventListener('pointerover', onPointerOver)
    root.removeEventListener('focusin', onFocusIn)
    root.removeEventListener('change', onChange); root.removeEventListener('keydown', onKey)
    window.removeEventListener('medshield:overview-tab', onOverviewTab)
    window.removeEventListener('medshield:forecast-tab', onForecastTab)
    for (const s of slots) { s.controller?.abort(); s.host.remove() }
  }
}
