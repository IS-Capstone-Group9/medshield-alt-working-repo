/**
 * Plain-language business answer cards (docs/INSIGHT_CARDS.md). Renders cards from GET /api/insights:
 * all seven in Overview → Business Answers, and the matching single card at the top of each deep-dive page.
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
.ia-board-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:8px 16px;margin:0 0 12px}
.ia-board-title{margin:0;font-size:15px;font-weight:700;color:#0F2A44;letter-spacing:-.01em}
.ia-intro{font-size:12.5px;color:#5B7083;margin:3px 0 0;max-width:74ch;line-height:1.5}
.ia-live-pill{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;padding:4px 10px;border-radius:999px;background:#EEF5FC;color:#1D5E8A;border:1px solid #D3E4F4;white-space:nowrap;font-variant-numeric:tabular-nums}
.ia-live-pill[data-state=all]{background:#ECFDF5;color:#065F46;border-color:#A7F3D0}
.ia-live-pill[data-state=partial]{background:#FEF8EE;color:#9A5B13;border-color:#FDE2B8}
.ia-live-pill[data-state=none]{background:#F1F5F9;color:#475569;border-color:#CBD5E1}
.ia-live-pill i{width:7px;height:7px;border-radius:50%;background:currentColor}
.ia-board{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin:0 0 16px}
.ia-board>.ia-card:last-child:nth-child(odd){grid-column:1 / -1}
.ia-card{min-width:0;border:1px solid #DDE6F0;border-radius:16px;background:var(--bg-card,#fff);box-shadow:0 1px 2px rgba(15,42,68,.04),0 6px 20px rgba(15,42,68,.04);overflow:hidden;display:flex;flex-direction:column;transition:border-color 160ms ease,box-shadow 160ms ease}
.ia-card:hover{border-color:#C5D4E4;box-shadow:0 2px 6px rgba(15,42,68,.06),0 10px 26px rgba(15,42,68,.06)}
.ia-single{margin:0 0 20px}
.ia-page-host[data-insight-page="diagnostics"],.ia-page-host[data-insight-page="areas"],.ia-page-host[data-insight-page="products"],.ia-page-host[data-insight-page="forecast"],.ia-page-host[data-insight-page="planning"]{order:999}
.ia-page-host[data-insight-page="diagnostics"] .ia-single,.ia-page-host[data-insight-page="areas"] .ia-single,.ia-page-host[data-insight-page="products"] .ia-single,.ia-page-host[data-insight-page="forecast"] .ia-single,.ia-page-host[data-insight-page="planning"] .ia-single{margin:var(--space-4,16px) 0 0}
.ia-head{background:#0F2A44;color:#fff;padding:14px 20px 15px;display:grid;gap:6px}
.ia-head-meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px}
.ia-step{font-size:11px;font-weight:600;letter-spacing:.07em;color:#9BB4CA;text-transform:uppercase}
.ia-q{margin:0;font-size:16px;font-weight:600;line-height:1.35;color:#fff}
.ia-tags{display:flex;flex-wrap:wrap;align-items:center;gap:6px;flex:0 1 auto}
.ia-badge{font-size:11px;font-weight:600;padding:2.5px 9px;border-radius:999px;background:rgba(255,255,255,.11);border:1px solid rgba(255,255,255,.2);color:#E2EEF7;white-space:nowrap;display:inline-flex;align-items:center;gap:5px}
.ia-badge-retro{background:rgba(245,158,11,.18);border-color:rgba(251,191,36,.38);color:#FDE68A}
.ia-dots{display:inline-flex;gap:3px;align-items:center}.ia-dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.28)}.ia-dots i.on{background:#6EE7B7}
.ia-body{padding:18px 20px;display:flex;flex-direction:column;gap:14px;flex:1}
.ia-decision{display:flex;gap:10px;align-items:flex-start;margin:0;padding:10px 14px;border-radius:10px;font-size:13.5px;font-weight:600;line-height:1.48;color:#0F2A44;background:#F2FAF6;border:1px solid #D3EFE1;border-left:3.5px solid #248A61}
.ia-decision[data-light=amber]{background:#FEF8EE;border-color:#FDE2B8;border-left-color:#D9822B}.ia-decision[data-light=red]{background:#FDF3F3;border-color:#FAD2D2;border-left-color:#C53030}
.ia-light{flex:0 0 auto;width:9px;height:9px;border-radius:50%;margin-top:6px;background:#248A61}.ia-light[data-light=amber]{background:#D9822B}.ia-light[data-light=red]{background:#C53030}
.ia-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px 18px;padding:12px 16px;background:#F8FAFC;border:1px solid #E8EEF5;border-radius:10px}
.ia-stat{min-width:0;display:flex;flex-direction:column;justify-content:flex-start}.ia-stat+.ia-stat{border-left:1px solid #E2E9F1;padding-left:18px}
.ia-stat strong{display:block;font-size:clamp(20px,1.8vw,24px);font-weight:700;letter-spacing:-.02em;line-height:1.18;color:#0F2A44;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;text-wrap:balance}
.ia-stat strong.ia-stat-md{font-size:18px;line-height:1.25;letter-spacing:-.015em}
.ia-stat strong.ia-stat-compact{font-size:14.5px;line-height:1.38;letter-spacing:-.01em}
.ia-stat span{display:block;font-size:12px;color:#5B7083;line-height:1.4;margin-top:4px}
.ia-copy{display:grid;gap:6px}
.ia-answer{margin:0;font-size:13.5px;line-height:1.55;color:#0F2A44;font-weight:600}
.ia-meaning{margin:0;font-size:13px;line-height:1.55;color:#475569}
.ia-meaning b{color:#0F2A44;font-weight:600}
.ia-read{margin:0;font-size:12.5px;line-height:1.5;color:#475569;background:#F8FAFC;border:1px solid #E8EEF5;border-left:3px solid #94A3B8;border-radius:8px;padding:8px 12px}
.ia-read b{color:#0F2A44;font-weight:600}
.ia-meta-group{margin-top:auto;padding-top:10px;border-top:1px solid #F1F5F9;display:grid;gap:8px}
.ia-scope{font-size:11.5px;color:#475569;display:flex;flex-wrap:wrap;gap:6px}
.ia-scope span{background:#F1F5F9;border:1px solid #E2E8F0;border-radius:6px;padding:2px 8px;line-height:1.4}
.ia-caveats{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px}
.ia-caveats li{font-size:11.5px;font-weight:500;color:#854D0E;background:#FEF9EC;border:1px solid #FDE68A;border-radius:6px;padding:3px 9px;line-height:1.4}
.ia-vis{display:grid;gap:8px}
.ia-vis-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px}
.ia-vis-title{font-size:12.5px;font-weight:600;color:#0F2A44}
.ia-split{display:flex;height:12px;border-radius:999px;overflow:hidden;background:#E6ECF2}.ia-split span:first-child{background:#126DA1}.ia-split span:last-child{background:#A9C3D8}
.ia-legend{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:#5B7083}
.ia-pills{display:flex;flex-wrap:wrap;gap:6px}.ia-pills span{font-size:12px;padding:4px 10px;border-radius:999px;border:1px solid #E2E9F1;background:#FAFBFD}
.ia-track{position:relative;height:22px;margin:0 6px}.ia-track:before{content:'';position:absolute;left:0;right:0;top:10px;height:3px;background:#A9C3D8;border-radius:2px}
.ia-track b{position:absolute;top:2px;width:3px;height:18px;background:#0F2A44;left:50%}
.ia-track-l{display:flex;justify-content:space-between;font-size:11.5px;color:#5B7083;font-variant-numeric:tabular-nums}
.ia-meter{position:relative;height:10px;border-radius:999px;background:#E2E8F0;overflow:visible}.ia-meter span{display:block;height:100%;border-radius:999px;background:#126DA1;transition:width 220ms ease}
.ia-meter i{position:absolute;top:-4px;width:2.5px;height:18px;border-radius:2px;background:#C53030}
.ia-matrix-wrap{border:1px solid #E6ECF2;border-radius:12px;background:#fff;padding:10px}
.ia-matrix-svg{width:100%;height:auto;display:block}
.ia-matrix-readout{font-size:11.5px;font-weight:600;padding:3px 10px;border-radius:999px;background:#F1F5F9;color:#334155;font-variant-numeric:tabular-nums}
.ia-matrix-readout[data-risk=high]{background:#FEF2F2;color:#991B1B}
.ia-matrix-readout[data-risk=forecast]{background:#EFF6FF;color:#1D4ED8}
.ia-matrix-pt{cursor:pointer;outline:none}
.ia-matrix-pt:focus-visible circle:not([fill-opacity]){stroke:#0F2A44;stroke-width:2.4}
.ia-matrix-lbl{paint-order:stroke;stroke:#ffffff;stroke-width:3px;stroke-linejoin:round}
.ia-lead-box{background:#F8FAFC;border:1px solid #E6ECF2;border-radius:12px;padding:14px 16px;display:grid;gap:14px}
.ia-lead-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px}
.ia-lead-tray{display:inline-flex;background:#fff;border:1px solid #CBD5E1;border-radius:8px;padding:3px;gap:3px}
.ia-lead-btn{border:0;background:transparent;color:#475569;border-radius:6px;padding:5px 11px;font:inherit;font-size:12px;font-weight:600;cursor:pointer;transition:background-color 140ms ease,color 140ms ease}
.ia-lead-btn:hover{color:#0F2A44;background:#F1F5F9}
.ia-lead-btn[aria-pressed=true]{background:#0F2A44;color:#fff}
.ia-lead-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 20px;padding-top:12px;border-top:1px solid #E6ECF2}
.ia-lead-metric strong{display:block;font-size:24px;font-weight:700;letter-spacing:-.02em;color:#0F2A44;font-variant-numeric:tabular-nums;line-height:1.15}
.ia-lead-metric span{display:block;font-size:12px;color:#5B7083;margin-top:3px}
.ia-lead-metric+.ia-lead-metric{border-left:1px solid #E6ECF2;padding-left:20px}
.ia-lead-meter-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;font-size:12px;color:#475569;font-variant-numeric:tabular-nums}
.ia-lead-meter-head strong{color:#0F2A44}
.ia-lead-note{margin:0;font-size:11.5px;color:#64748B;padding-top:10px;border-top:1px solid #E6ECF2}
.ia-model-bar{padding:10px 20px 8px;background:#F8FAFC;border-top:1px solid #E8EEF5}
.ia-model summary,.ia-foot summary{list-style:none;cursor:pointer;font-size:12.5px;font-weight:600;color:#475569;display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px 8px}
.ia-model summary::-webkit-details-marker,.ia-foot summary::-webkit-details-marker{display:none}
.ia-model summary::before,.ia-foot summary::before{content:'▸';display:inline-block;font-size:11px;color:#64748B;transition:transform 140ms ease}
.ia-model[open]>summary::before,.ia-foot details[open]>summary::before{transform:rotate(90deg);color:#0F2A44}
.ia-model summary:hover,.ia-foot summary:hover{color:#0F2A44}
.ia-model-pill{font-size:11.5px;font-weight:500;color:#334155;background:#fff;border:1px solid #DCE4EE;border-radius:999px;padding:1.5px 9px;line-height:1.4}
.ia-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;padding:10px 20px 13px;background:#F8FAFC;border-top:1px solid #EEF2F6}
.ia-foot details{flex:1 1 12rem;min-width:0;max-width:100%}
.ia-foot details[open]{flex-basis:100%}
.ia-foot table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:12px;margin-top:8px}.ia-foot th,.ia-foot td{text-align:left;padding:5px 6px;border-bottom:1px solid #EEF2F6;vertical-align:top;white-space:normal;overflow-wrap:anywhere;word-break:break-word}
.ia-foot th{width:36%;color:#5B7083;font-weight:600}
.ia-model dl{margin:8px 0 4px;display:grid;gap:6px;background:#fff;border:1px solid #E2E9F1;border-radius:8px;padding:10px 12px}
.ia-model dt{font-size:11px;font-weight:700;color:#5B7083;text-transform:uppercase;letter-spacing:.04em}
.ia-model dd{margin:0;font-size:12.5px;line-height:1.5;color:#0F2A44}
.ia-btn{border:1px solid #CBD5E1;background:#fff;color:#0F2A44;border-radius:8px;padding:6px 13px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background-color 140ms ease,color 140ms ease,border-color 140ms ease}
.ia-btn:hover{background:#0F2A44;border-color:#0F2A44;color:#fff}
.ia-card :is(button,summary):focus-visible{outline:2px solid #126DA1;outline-offset:2px}
.ia-unavail{border-color:#DCE4EE}
.ia-unavail .ia-head{background:#233B54}
.ia-unavail .ia-body{color:#5B7083;font-size:13px;background:#FAFBFD;padding:16px 20px}
.ia-unavail-msg{margin:0;display:flex;align-items:center;gap:10px;color:#475569;line-height:1.45}
.ia-unavail-dot{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#94A3B8}
.ia-status{font-size:13px;color:#5B7083;margin:8px 0}
.ia-strip{border:1px solid #DDE6F0;border-radius:14px;background:var(--bg-card,#fff);box-shadow:0 1px 3px rgba(15,42,68,.04);padding:16px 20px;margin:0 0 18px}
.ia-strip-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin-bottom:10px}
.ia-strip h3{margin:0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:#475569}
.ia-strip-sub{font-size:11.5px;color:#64748B}
.ia-strip ol{margin:0;padding:0;list-style:none;display:grid;gap:4px}
.ia-strip li{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;font-size:13.5px;color:#0F2A44;padding:9px 10px;border-radius:10px;border-top:1px solid #F1F5F9;transition:background-color 140ms ease}
.ia-strip li:first-child{border-top:0}
.ia-strip li:hover{background:#F8FAFC}
.ia-strip li span.ia-text{flex:1 1 16rem;min-width:0;font-weight:500;line-height:1.45}
.ia-strip .ia-light{margin-top:0}
.ia-strip .ia-btn{padding:5px 12px;font-size:12px;min-width:138px;text-align:center}
.ia-bridge{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;align-items:end;height:94px;padding-top:4px}
.ia-bridge div{display:flex;flex-direction:column;justify-content:flex-end;height:100%;min-width:0}
.ia-bridge i{display:block;border-radius:4px 4px 0 0;background:#126DA1}.ia-bridge i.neg{background:#C53030}.ia-bridge i.pos{background:#248A61}
.ia-bridge span{font-size:11px;color:#5B7083;text-align:center;margin-top:4px;overflow-wrap:anywhere}
.ia-bridge b{font-size:11.5px;text-align:center;font-variant-numeric:tabular-nums;color:#0F2A44}
.ia-hist{position:relative;height:96px;display:grid;gap:6px;align-items:end}
.ia-hist div{position:relative;height:100%;min-width:0}
.ia-hist .dot{position:absolute;left:50%;width:10px;height:10px;margin:0 0 -5px -5px;border-radius:50%;background:#126DA1;border:2px solid #fff;box-shadow:0 0 0 1px #126DA1}
.ia-hist .band{position:absolute;left:16%;right:16%;background:color-mix(in srgb,#126DA1 20%,transparent);border-radius:6px}
.ia-hist .mid{position:absolute;left:12%;right:12%;height:3px;margin-bottom:-1px;background:#0F2A44;border-radius:2px}
.ia-hist-l{display:grid;gap:6px;font-size:11px;color:#5B7083;text-align:center;font-variant-numeric:tabular-nums}
.ia-months{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:4px}
.ia-months span{font-size:11px;text-align:center;padding:7px 0;border-radius:6px;background:#EEF2F6;color:#5B7083;overflow:hidden;font-weight:500}
.ia-months span.on{background:#D9822B;color:#fff;font-weight:700}
@media(max-width:1040px){.ia-board{grid-template-columns:minmax(0,1fr)}}
@media(max-width:520px){
  .ia-head{padding:12px 14px}.ia-body{padding:14px;gap:12px}.ia-foot{padding:10px 14px}.ia-model-bar{padding:10px 14px 8px}
  .ia-strip{padding:14px}.ia-strip .ia-btn{min-width:0}
  .ia-stat strong,.ia-lead-metric strong{font-size:20px}
  .ia-stat strong.ia-stat-md{font-size:17px}
  .ia-stat strong.ia-stat-compact{font-size:14px}
  .ia-stat+.ia-stat,.ia-lead-metric+.ia-lead-metric{border-left:0;padding-left:0;border-top:1px solid #E2E9F1;padding-top:10px}
  .ia-stats,.ia-lead-metrics{grid-template-columns:minmax(0,1fr);gap:10px}
  .ia-months{grid-template-columns:repeat(6,minmax(0,1fr))}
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

function missMatrixHtml(v: Extract<Visual, {kind: 'miss-matrix'}>): string {
  const W = 760, H = 340, L = 72, R = 740, T = 16, B = 294
  const plotW = R - L, plotH = B - T
  const maxWape = Math.max(100, Math.ceil(Math.max(...v.points.map(p => p.wapePct), v.wapeLimit) / 10) * 10)
  const maxMiss = Math.max(...v.points.map(p => p.missPhp), v.missMedianPhp, 1) * 1.35
  const sqrtMax = Math.sqrt(maxMiss)
  const xOf = (w: number) => L + (Math.max(0, Math.min(maxWape, w)) / maxWape) * plotW
  const yOf = (m: number) => B - (Math.sqrt(Math.max(0, Math.min(maxMiss, m))) / sqrtMax) * plotH
  const sx = xOf(v.wapeLimit), sy = yOf(v.missMedianPhp)
  const costliest = [...v.points].sort((a, b) => b.missPhp - a.missPhp)[0]
  const costliestRisk = !costliest.forecastable ? 'high' : 'forecast'
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(f => ({val: Math.round(maxWape * f), x: L + plotW * f}))

  // Nice Y-axis reference ticks for the square-root scale (spaced >= 26px apart).
  const yTickCandidates = [0, 0.08, 0.25, 0.55, 0.9].map(f => {
    const raw = maxMiss * f
    if (raw <= 0) return 0
    const mag = Math.pow(10, Math.floor(Math.log10(raw)))
    return Math.round(raw / (mag / 2)) * (mag / 2)
  })
  const yTicks: {val: number; y: number}[] = []
  for (const val of Array.from(new Set(yTickCandidates))) {
    const y = yOf(val)
    if (y >= T + 8 && y <= B + 1 && yTicks.every(t => Math.abs(t.y - y) >= 26)) yTicks.push({val, y})
  }

  type Box = {x1: number; y1: number; x2: number; y2: number}
  const overlapArea = (a: Box, b: Box) => {
    const ox = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)
    const oy = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1)
    return ox > 0 && oy > 0 ? ox * oy : 0
  }

  // Reserve quadrant labels, median label, and all dot markers as obstacles.
  const occupied: Box[] = [
    {x1: L + 4, y1: T + 2, x2: L + 162, y2: T + 17},
    {x1: R - 200, y1: T + 2, x2: R - 4, y2: T + 17},
    {x1: L + 4, y1: B - 18, x2: L + 112, y2: B - 3},
    {x1: R - 178, y1: B - 18, x2: R - 4, y2: B - 3},
    {x1: L + 4, y1: sy - 15, x2: L + 80, y2: sy - 1},
  ]
  const pts = v.points.map(p => {
    const cx = xOf(p.wapePct), cy = yOf(p.missPhp)
    const isTop = p.label === costliest.label
    const r = isTop ? 6 : 4.5
    occupied.push({x1: cx - r - 4, y1: cy - r - 4, x2: cx + r + 4, y2: cy + r + 4})
    return {p, cx, cy, isTop}
  })

  // Place labels greedily (costliest first) with generous breathing room and zero overlap.
  const ordered = [...pts].sort((a, b) => b.p.missPhp - a.p.missPhp)
  const placed = new Map<string, {lx: number; ly: number; anchor: 'start' | 'end' | 'middle'; leader?: {x1: number; y1: number; x2: number; y2: number}}>()
  for (const {p, cx, cy, isTop} of ordered) {
    const tw = Math.max(30, p.label.length * (isTop ? 5.0 : 4.65) + 8)
    const preferLeft = cx > R - 150
    const makeCand = (lx: number, ly: number, anchor: 'start' | 'end' | 'middle') => {
      const x1 = anchor === 'start' ? lx : anchor === 'end' ? lx - tw : lx - tw / 2
      const x2 = x1 + tw
      const box: Box = {x1, y1: ly - 8.5, x2, y2: ly + 2.5}
      return {lx, ly, anchor, box}
    }
    const cands: ReturnType<typeof makeCand>[] = []
    const sides: Array<{dx: number; anchor: 'start' | 'end'}> = preferLeft
      ? [{dx: -9, anchor: 'end'}, {dx: 9, anchor: 'start'}]
      : [{dx: 9, anchor: 'start'}, {dx: -9, anchor: 'end'}]
    for (const s of sides) cands.push(makeCand(cx + s.dx, cy + 2.8, s.anchor))
    for (const dy of [-12, 15, -24, 27, -36, 39, -48, 51]) {
      for (const s of sides) {
        cands.push(makeCand(cx + s.dx, cy + dy, s.anchor))
        cands.push(makeCand(cx + (s.anchor === 'end' ? -18 : 18), cy + dy, s.anchor))
      }
      cands.push(makeCand(Math.max(L + tw / 2 + 5, Math.min(R - tw / 2 - 5, cx)), cy + dy, 'middle'))
    }

    const isCostly = p.missPhp >= v.missMedianPhp
    let best = cands[0]
    let bestScore = Number.POSITIVE_INFINITY
    for (const c of cands) {
      if (c.box.x1 < L + 4 || c.box.x2 > R - 4 || c.box.y1 < T + 17 || c.box.y2 > B - 17) continue
      let ov = 0
      for (const ob of occupied) ov += overlapArea(c.box, ob)
      const labelMidY = (c.box.y1 + c.box.y2) / 2
      const crossesMedian = isCostly ? labelMidY > sy : labelMidY < sy
      const nearestX = Math.max(c.box.x1, Math.min(cx, c.box.x2))
      const nearestY = Math.max(c.box.y1, Math.min(cy, c.box.y2))
      const dist = Math.hypot(nearestX - cx, nearestY - cy)
      const score = ov * 10000 + (crossesMedian ? 2500 : 0) + dist
      if (score < bestScore) { bestScore = score; best = c }
      if (ov === 0 && !crossesMedian && dist <= 10) break
    }
    occupied.push({x1: best.box.x1 - 5, y1: best.box.y1 - 3.5, x2: best.box.x2 + 5, y2: best.box.y2 + 3.5})
    const nearestX = Math.max(best.box.x1, Math.min(cx, best.box.x2))
    const nearestY = Math.max(best.box.y1, Math.min(cy, best.box.y2))
    const dist = Math.hypot(nearestX - cx, nearestY - cy)
    let leader: {x1: number; y1: number; x2: number; y2: number} | undefined
    if (dist > 11) {
      const ux = (nearestX - cx) / dist, uy = (nearestY - cy) / dist
      leader = {x1: cx + ux * 6, y1: cy + uy * 6, x2: nearestX - ux * 2.5, y2: nearestY - uy * 2.5}
    }
    placed.set(p.label, {lx: best.lx, ly: best.ly, anchor: best.anchor, leader})
  }

  const dots = pts.map(({p, cx, cy, isTop}) => {
    const isCostly = p.missPhp >= v.missMedianPhp
    const isHighRisk = isCostly && !p.forecastable
    const fill = isHighRisk ? '#C53030' : isCostly ? '#126DA1' : '#64748B'
    const risk = isHighRisk ? 'high' : isCostly ? 'forecast' : 'low'
    const tip = `${p.label}: off by ${fmtPeso(p.missPhp)}/month (${Math.round(p.wapePct)}% average miss)`
    const pos = placed.get(p.label)!
    return `<g class="ia-matrix-pt" tabindex="0" role="button" aria-label="${esc(tip)}" data-miss-point data-label="${esc(p.label)}" data-tip="${esc(tip)}" data-risk="${risk}">
      ${pos.leader ? `<line x1="${pos.leader.x1.toFixed(1)}" y1="${pos.leader.y1.toFixed(1)}" x2="${pos.leader.x2.toFixed(1)}" y2="${pos.leader.y2.toFixed(1)}" stroke="#94A3B8" stroke-width="0.85" stroke-opacity="0.7" />` : ''}
      ${isTop ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="9.5" fill="${fill}" fill-opacity="0.15"></circle>` : ''}
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${isTop ? '5' : '4'}" fill="${fill}" stroke="#fff" stroke-width="1.5"><title>${esc(tip)}</title></circle>
      <text class="ia-matrix-lbl" x="${pos.lx.toFixed(1)}" y="${pos.ly.toFixed(1)}" text-anchor="${pos.anchor}" font-size="${isTop ? '8.5' : '8'}" font-weight="${isTop ? '700' : '500'}" fill="${isTop ? '#0F2A44' : '#334155'}">${esc(p.label)}</text>
    </g>`
  }).join('')

  return `<div class="ia-vis" data-miss-matrix>
    <div class="ia-vis-head">
      <div class="ia-vis-title">${esc(v.title)}</div>
      <span class="ia-matrix-readout" data-miss-readout data-risk="${costliestRisk}">${esc(`${costliest.label}: off by ${fmtPeso(costliest.missPhp)}/month (${Math.round(costliest.wapePct)}% average miss)`)}</span>
    </div>
    <div class="ia-matrix-wrap">
      <svg class="ia-matrix-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Category forecast miss matrix: ${v.points.length} categories split at ${v.wapeLimit}% average miss and ${fmtPeso(v.missMedianPhp)} monthly median`)}">
        <rect x="${L}" y="${T}" width="${(sx - L).toFixed(1)}" height="${(sy - T).toFixed(1)}" fill="#F2F8FD" />
        <rect x="${sx.toFixed(1)}" y="${T}" width="${(R - sx).toFixed(1)}" height="${(sy - T).toFixed(1)}" fill="#FFF5F5" />
        <rect x="${L}" y="${sy.toFixed(1)}" width="${(sx - L).toFixed(1)}" height="${(B - sy).toFixed(1)}" fill="#FFFFFF" />
        <rect x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" width="${(R - sx).toFixed(1)}" height="${(B - sy).toFixed(1)}" fill="#FFFFFF" />
        <rect x="${L}" y="${T}" width="${plotW}" height="${plotH}" fill="none" stroke="#E2E8F0" stroke-width="1" />
        <line x1="${sx.toFixed(1)}" y1="${T}" x2="${sx.toFixed(1)}" y2="${B}" stroke="#94A3B8" stroke-width="1" stroke-dasharray="4 4" />
        <line x1="${L}" y1="${sy.toFixed(1)}" x2="${R}" y2="${sy.toFixed(1)}" stroke="#94A3B8" stroke-width="1" stroke-dasharray="4 4" />
        <text x="${L + 8}" y="${T + 13}" font-size="8" font-weight="600" fill="#1D5E8A">Costly but predictable — forecast</text>
        <text x="${R - 8}" y="${T + 13}" text-anchor="end" font-size="8" font-weight="600" fill="#B91C1C">Costly and unpredictable — hold cash buffer</text>
        <text x="${L + 8}" y="${B - 7}" font-size="8" font-weight="500" fill="#64748B">Predictable and cheap</text>
        <text x="${R - 8}" y="${B - 7}" text-anchor="end" font-size="8" font-weight="500" fill="#64748B">Unpredictable but cheap — low priority</text>
        <text x="${L + 6}" y="${(sy - 5).toFixed(1)}" font-size="7.5" fill="#64748B">Median ${esc(fmtPeso(v.missMedianPhp))}</text>
        ${yTicks.map(t => `<text x="${L - 7}" y="${(t.y + 2.5).toFixed(1)}" text-anchor="end" font-size="7.5" fill="#64748B">${esc(fmtPeso(t.val))}</text>`).join('')}
        ${ticks.map(t => `<text x="${t.x.toFixed(1)}" y="${B + 15}" text-anchor="middle" font-size="8" fill="#64748B">${t.val}%</text>`).join('')}
        <text x="${((L + R) / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9" font-weight="500" fill="#475569">Average miss (%)</text>
        <text x="16" y="${((T + B) / 2).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="500" fill="#475569" transform="rotate(-90 16 ${((T + B) / 2).toFixed(1)})">Average miss per month (₱)</text>
        ${dots}
      </svg>
    </div>
  </div>`
}

function leadTimeCompareHtml(v: Extract<Visual, {kind: 'lead-time-compare'}>): string {
  const active = v.rows.find(r => r.days === v.defaultDays) ?? v.rows[0]
  const btns = v.rows.map(r => {
    const on = r.days === active.days
    return `<button type="button" class="ia-lead-btn" data-lead-btn="${r.days}" data-stock="${esc(fmtPeso(r.stockPhp))}" data-covered="${r.coveredPct.toFixed(1)}%" data-full="${r.fullyCoveredPct.toFixed(1)}" aria-pressed="${on ? 'true' : 'false'}">${r.days} days</button>`
  }).join('')
  return `<div class="ia-vis" data-lead-compare>
    <div class="ia-lead-box">
      <div class="ia-lead-top">
        <div class="ia-vis-title">Supplier delivery lead time</div>
        <div class="ia-lead-tray" role="group" aria-label="Supplier delivery lead time">${btns}</div>
      </div>
      <div class="ia-lead-metrics">
        <div class="ia-lead-metric"><strong data-lead-stock>${esc(fmtPeso(active.stockPhp))}</strong><span>Stock to hold (sales value)</span></div>
        <div class="ia-lead-metric"><strong data-lead-covered>${active.coveredPct.toFixed(1)}%</strong><span>Demand covered (past months)</span></div>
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
      <p class="ia-lead-note">Lead time to be confirmed with the client.</p>
    </div>
  </div>`
}

function visualHtml(v: Visual | undefined): string {
  if (!v || !visualIsDrawable(v)) return ''
  if (v.kind === 'miss-matrix') return missMatrixHtml(v)
  if (v.kind === 'lead-time-compare') return leadTimeCompareHtml(v)
  const title = `<div class="ia-vis-title">${esc(v.title)}</div>`
  if (v.kind === 'stacked-split') return `<div class="ia-vis">${title}<div class="ia-split" role="img" aria-label="${esc(`${v.leftLabel} ${Math.round(v.leftPct)}%, ${v.rightLabel} ${Math.round(v.rightPct)}%`)}"><span style="width:${pct(v.leftPct)}"></span><span style="width:${pct(v.rightPct)}"></span></div>
    <div class="ia-legend"><span>■ ${esc(v.leftLabel)} ${Math.round(v.leftPct)}%</span><span style="color:#5d84a3">■ ${esc(v.rightLabel)} ${Math.round(v.rightPct)}%</span></div></div>`
  if (v.kind === 'margin-bridge') {
    const top = Math.max(v.fromPct, v.toPct, v.fromPct + v.mixPts, 1)
    const h = (n: number) => `${Math.max(2, 100 * Math.abs(n) / top).toFixed(1)}%`
    const sign = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(1)}`
    const step = (label: string, n: number) => `<div><b>${sign(n)} pts</b><i class="${n < 0 ? 'neg' : 'pos'}" style="height:${h(n)}"></i><span>${esc(label)}</span></div>`
    return `<div class="ia-vis">${title}<div class="ia-bridge" role="img" aria-label="${esc(`Margin ${v.fromLabel} ${v.fromPct.toFixed(1)}%, product mix ${sign(v.mixPts)} points, price or cost ${sign(v.ratePts)} points, margin ${v.toLabel} ${v.toPct.toFixed(1)}%`)}">
      <div><b>${v.fromPct.toFixed(1)}%</b><i style="height:${h(v.fromPct)}"></i><span>${esc(v.fromLabel)}</span></div>${step('Product mix', v.mixPts)}${step('Price / cost', v.ratePts)}
      <div><b>${v.toPct.toFixed(1)}%</b><i style="height:${h(v.toPct)}"></i><span>${esc(v.toLabel)}</span></div></div></div>`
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
  return `<div class="ia-vis">${title}<div class="ia-meter" role="img" aria-label="${esc(`${Math.round(v.valuePct)}% against a ${Math.round(v.targetPct)}% reference`)}"><span style="width:${pct(v.valuePct)}"></span><i style="left:${pct(v.targetPct)}"></i></div>
    <div class="ia-legend"><span>${Math.round(v.valuePct)}%</span><span style="color:#C53030">| reference ${Math.round(v.targetPct)}%</span></div></div>`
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

/** Top strip: the three most urgent decisions (red, then amber, then green, in card order). */
export function decisionStripHtml(cards: InsightCard[]): string {
  const rank: Record<string, number> = {red: 0, amber: 1, green: 2}
  const top = cards.filter(c => c.status === 'ok' && c.decision).sort((a, b) => rank[a.decision!.light] - rank[b.decision!.light]).slice(0, 3)
  if (!top.length) return ''
  return `<section class="ia-strip" data-insight-strip aria-label="Top decisions"><div class="ia-strip-head"><h3>Top 3 decisions now</h3><span class="ia-strip-sub">Prioritized by urgency</span></div><ol>${top.map(c =>
    `<li><span class="ia-light" data-light="${esc(c.decision!.light)}" aria-hidden="true"></span><span class="ia-text"><span class="sr-only">${esc(LIGHT_WORD[c.decision!.light] ?? '')}: </span>${esc(c.decision!.text)}</span><button type="button" class="ia-btn" data-insight-goto="${esc(c.action.targetPage)}">${esc(c.action.label)} →</button></li>`).join('')}</ol></section>`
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
  const stats = c.visual?.kind === 'lead-time-compare' ? '' : `<div class="ia-stats">${(c.stats ?? []).map(s => `<div class="ia-stat"><strong${statSizeClass(s.value)}>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join('')}</div>`
  const readNote = c.model ? `<p class="ia-read" data-insight-read><b>How to read it:</b> ${esc(c.model.read)}</p>` : ''
  const caveats = c.caveats.length ? `<ul class="ia-caveats" data-insight-caveats>${c.caveats.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''
  const metaGroup = scope || caveats ? `<div class="ia-meta-group">${scope}${caveats}</div>` : ''
  const details = (c.details ?? []).map(d => `<tr><th scope="row">${esc(d.label)}</th><td>${esc(d.value)}</td></tr>`).join('')
  return `<article class="ia-card${single ? ' ia-single' : ''}" data-insight-card="${esc(c.id)}" data-insight-status="ok">
    ${head(tags)}
    <div class="ia-body">
      ${decisionHtml(c.decision)}
      ${stats}
      ${visualHtml(c.visual)}
      <div class="ia-copy">
        <p class="ia-answer">${esc(c.answer ?? '')}</p>
        <p class="ia-meaning"><b>What it means:</b> ${esc(c.meaning ?? '')}</p>
      </div>
      ${readNote}
      ${metaGroup}
    </div>
    ${c.model ? `<div class="ia-model-bar">${modelDetailsHtml(c.model)}</div>` : ''}
    <div class="ia-foot">
      <details><summary>Details</summary><table>${details}${c.dataThrough ? `<tr><th scope="row">Data through</th><td>${esc(c.dataThrough)}</td></tr>` : ''}</table></details>
      ${single ? '' : `<button type="button" class="ia-btn" data-insight-goto="${esc(c.action.targetPage)}">${esc(c.action.label)} →</button>`}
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
  if (document.getElementById('insightCardsStyle')) return
  const style = document.createElement('style'); style.id = 'insightCardsStyle'; style.textContent = CSS; document.head.append(style)
}

type Slot = {page: string; host: HTMLElement; target: () => HTMLElement | null; single: boolean; controller: AbortController | null; loadedKey: string | null}

export function installInsightCards(root: HTMLElement): () => void {
  ensureStyle()
  const slots: Slot[] = []
  let disposed = false

  const render = (slot: Slot, cards: InsightCard[]) => {
    if (slot.single) {
      slot.host.innerHTML = cards.map(c => cardHtml(c, true)).join('')
      return
    }
    const okCount = cards.filter(c => c.status === 'ok').length
    const totalCount = cards.length
    const liveState = okCount === 0 ? 'none' : okCount === totalCount ? 'all' : 'partial'
    const liveBadge = totalCount ? `<span class="ia-live-pill" data-state="${liveState}"><i aria-hidden="true"></i>${okCount} of ${totalCount} answers live</span>` : ''
    slot.host.innerHTML = `${decisionStripHtml(cards)}<div class="ia-board-head"><div><h3 class="ia-board-title">Business questions</h3><p class="ia-intro">Seven business questions answered from live sales data. Each card leads with the action, key numbers, and visual, with method details in the footer.</p></div>${liveBadge}</div><div class="ia-board">${cards.map(c => cardHtml(c)).join('')}</div>`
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
      const data = await getJson<InsightResponse>(url, {signal: controller.signal})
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
    if (slot.single) return Boolean(root.querySelector<HTMLElement>('#' + INSIGHT_PAGE_HOSTS[slot.page].pageId)?.classList.contains('active'))
    const ov = root.querySelector<HTMLElement>('#page-overview')
    return Boolean(ov?.classList.contains('active') && ov.dataset.overviewTab === 'answers')
  }
  const refreshVisible = (force = false) => { for (const s of slots) if (place(s) && isVisible(s)) void load(s, force) }

  // Overview → Business Answers board (host created by overview-workspace).
  const boardHost = document.createElement('div'); boardHost.className = 'ia-board-host'; boardHost.dataset.insightBoard = 'all'
  slots.push({page: 'all', host: boardHost, target: () => root.querySelector<HTMLElement>('#overviewAnswersPanel'), single: false, controller: null, loadedKey: null})
  // One card at the top of each deep-dive page.
  for (const [page, {pageId}] of Object.entries(INSIGHT_PAGE_HOSTS)) {
    if (page === 'overview') continue
    const host = document.createElement('section'); host.className = 'ia-page-host'; host.dataset.insightPage = page; host.setAttribute('aria-label', 'Business answer')
    slots.push({page, host, target: () => root.querySelector<HTMLElement>('#' + pageId), single: true, controller: null, loadedKey: null})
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
      const show = (window as unknown as {showPage?: (p: string) => void}).showPage
      if (nav && show) { show(nav); window.scrollTo?.({top: 0}) }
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
  root.addEventListener('click', onClick); root.addEventListener('pointerover', onPointerOver)
  root.addEventListener('focusin', onFocusIn)
  root.addEventListener('change', onChange); root.addEventListener('keydown', onKey)
  window.addEventListener('medshield:overview-tab', onOverviewTab)
  refreshVisible()

  return () => {
    disposed = true
    root.removeEventListener('click', onClick); root.removeEventListener('pointerover', onPointerOver)
    root.removeEventListener('focusin', onFocusIn)
    root.removeEventListener('change', onChange); root.removeEventListener('keydown', onKey)
    window.removeEventListener('medshield:overview-tab', onOverviewTab)
    for (const s of slots) { s.controller?.abort(); s.host.remove() }
  }
}
