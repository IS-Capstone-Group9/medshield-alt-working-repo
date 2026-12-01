/**
 * Plain-language business answer cards (docs/INSIGHT_CARDS.md). Renders cards from GET /api/insights:
 * all seven in Overview → Business Answers, and the matching single card at the top of each deep-dive page.
 * Fail-closed: an unavailable card or a gateway error shows an explicit unavailable state with no figures.
 * No inline handlers; all events are bound programmatically.
 */
import {getJson} from './api-client'
import {esc} from './panel-kit'

type Visual =
  | {kind: 'stacked-split'; leftPct: number; rightPct: number; leftLabel: string; rightLabel: string; title: string}
  | {kind: 'driver-pills'; parts: Array<{label: string; value: string}>; title: string}
  | {kind: 'range-track'; low: string; point: string; high: string; title: string}
  | {kind: 'target-meter'; valuePct: number; targetPct: number; title: string}
  | {kind: 'margin-bridge'; title: string; fromLabel: string; fromPct: number; mixPts: number; ratePts: number; toLabel: string; toPct: number}
  | {kind: 'range-history'; title: string; points: Array<{label: string; value: number}>; nextLabel: string; low: number; point: number; high: number}
  | {kind: 'month-strip'; title: string; months: number[]}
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
.ia-board{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-4,16px);margin:var(--space-3,12px) 0}
.ia-card{min-width:0;border:1px solid var(--border,#d8dee6);border-radius:var(--radius-card,12px);background:var(--bg-card,#fff);overflow:hidden;display:flex;flex-direction:column}
.ia-single{margin:0 0 var(--space-4,16px)}
.ia-page-host[data-insight-page="diagnostics"],.ia-page-host[data-insight-page="areas"],.ia-page-host[data-insight-page="products"],.ia-page-host[data-insight-page="forecast"],.ia-page-host[data-insight-page="planning"]{order:999}
.ia-page-host[data-insight-page="diagnostics"] .ia-single,.ia-page-host[data-insight-page="areas"] .ia-single,.ia-page-host[data-insight-page="products"] .ia-single,.ia-page-host[data-insight-page="forecast"] .ia-single,.ia-page-host[data-insight-page="planning"] .ia-single{margin:var(--space-4,16px) 0 0}
.ia-head{background:#0F2A44;color:#fff;padding:10px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.ia-step{font-size:11px;font-weight:700;letter-spacing:.06em;opacity:.75;text-transform:uppercase}
.ia-q{flex:1 1 16rem;margin:0;font-size:15px;font-weight:700;line-height:1.35;color:#fff}
.ia-badge{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);white-space:nowrap}
.ia-dots{display:inline-flex;gap:3px;align-items:center}.ia-dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.3)}.ia-dots i.on{background:#7fd1a8}
.ia-body{padding:14px 16px;display:grid;gap:10px;flex:1}
.ia-stats{display:flex;flex-wrap:wrap;gap:10px 24px}
.ia-stat{min-width:0;flex:1 1 9rem}.ia-stat strong{display:block;font-size:22px;color:var(--text-primary,#0f2a44);overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.ia-stat span{display:block;font-size:12px;color:var(--text-secondary,#475569);line-height:1.35}
.ia-answer{margin:0;font-size:14px;line-height:1.5;color:var(--text-primary,#0f2a44);font-weight:600}
.ia-meaning{margin:0;font-size:13px;line-height:1.5;color:var(--text-secondary,#475569)}
.ia-meaning b{color:var(--text-primary,#0f2a44)}
.ia-scope{font-size:11.5px;color:var(--text-secondary,#475569);display:flex;flex-wrap:wrap;gap:4px 10px}
.ia-scope span+span:before{content:'·';margin-right:10px}
.ia-caveats{margin:0;padding:0;list-style:none;display:grid;gap:3px}
.ia-caveats li{font-size:12px;color:#7a4b08;background:color-mix(in srgb,#a06a12 9%,transparent);border-radius:6px;padding:4px 8px}
.ia-vis{display:grid;gap:4px}.ia-vis-title{font-size:11.5px;font-weight:700;color:var(--text-secondary,#475569)}
.ia-split{display:flex;height:14px;border-radius:7px;overflow:hidden;background:#e7ecf2}.ia-split span:first-child{background:#1f5f8b}.ia-split span:last-child{background:#a9c3d8}
.ia-legend{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:11.5px;color:var(--text-secondary,#475569)}
.ia-pills{display:flex;flex-wrap:wrap;gap:6px}.ia-pills span{font-size:12px;padding:3px 9px;border-radius:999px;border:1px solid var(--border,#d8dee6)}
.ia-track{position:relative;height:22px;margin:0 6px}.ia-track:before{content:'';position:absolute;left:0;right:0;top:10px;height:3px;background:#a9c3d8;border-radius:2px}
.ia-track b{position:absolute;top:2px;width:3px;height:18px;background:#0F2A44;left:50%}
.ia-track-l{display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-secondary,#475569);font-variant-numeric:tabular-nums}
.ia-meter{position:relative;height:12px;border-radius:6px;background:#e7ecf2;overflow:visible}.ia-meter span{display:block;height:100%;border-radius:6px;background:#1f5f8b}
.ia-meter i{position:absolute;top:-4px;width:2px;height:20px;background:#b23b3b}
.ia-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 16px 12px;border-top:1px solid var(--border,#e2e8f0)}
.ia-foot details{flex:1 1 100%}.ia-foot summary{cursor:pointer;font-size:12.5px;font-weight:700;color:var(--accent,#1f5f8b)}
.ia-foot table{width:100%;border-collapse:collapse;font-size:12px;margin-top:6px}.ia-foot th,.ia-foot td{text-align:left;padding:4px 6px;border-bottom:1px solid var(--border,#e2e8f0);vertical-align:top;overflow-wrap:anywhere}
.ia-foot th{width:34%;color:var(--text-secondary,#475569);font-weight:600}
.ia-btn{border:1px solid var(--accent,#1f5f8b);background:transparent;color:var(--accent,#1f5f8b);border-radius:var(--radius-control,8px);padding:5px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.ia-btn:hover{background:var(--accent,#1f5f8b);color:#fff}
.ia-card :is(button,summary):focus-visible{outline:2px solid var(--accent,#1f5f8b);outline-offset:2px}
.ia-unavail .ia-body{color:var(--text-secondary,#475569);font-size:13px}
.ia-status{font-size:13px;color:var(--text-secondary,#475569);margin:8px 0}
.ia-intro{font-size:13px;color:var(--text-secondary,#475569);margin:0 0 4px;max-width:80ch}
.ia-decision{display:flex;gap:10px;align-items:flex-start;margin:0;padding:10px 12px;border-radius:8px;font-size:14px;font-weight:700;line-height:1.45;color:var(--text-primary,#0f2a44);background:#eef6f1;border-left:4px solid #2f7d5b}
.ia-decision[data-light=amber]{background:#fdf5e6;border-left-color:#c27c0e}.ia-decision[data-light=red]{background:#fbeeee;border-left-color:#b23b3b}
.ia-light{flex:0 0 auto;width:12px;height:12px;border-radius:50%;margin-top:4px;background:#2f7d5b}.ia-light[data-light=amber]{background:#c27c0e}.ia-light[data-light=red]{background:#b23b3b}
.ia-strip{border:1px solid var(--border,#d8dee6);border-radius:var(--radius-card,12px);background:var(--bg-card,#fff);padding:12px 16px;margin:0 0 var(--space-4,16px)}
.ia-strip h3{margin:0 0 8px;font-size:15px;color:var(--text-primary,#0f2a44)}
.ia-strip ol{margin:0;padding:0;list-style:none;display:grid;gap:6px}
.ia-strip li{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:13.5px;color:var(--text-primary,#0f2a44)}
.ia-strip li span.ia-text{flex:1 1 18rem;min-width:0}
.ia-strip .ia-btn{padding:3px 10px;font-size:12px}
.ia-bridge{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;align-items:end;height:92px}
.ia-bridge div{display:flex;flex-direction:column;justify-content:flex-end;height:100%;min-width:0}
.ia-bridge i{display:block;border-radius:3px 3px 0 0;background:#1f5f8b}.ia-bridge i.neg{background:#b23b3b}.ia-bridge i.pos{background:#2f7d5b}
.ia-bridge span{font-size:11px;color:var(--text-secondary,#475569);text-align:center;margin-top:3px;overflow-wrap:anywhere}
.ia-bridge b{font-size:11.5px;text-align:center;font-variant-numeric:tabular-nums}
.ia-hist{position:relative;height:96px;display:grid;gap:6px;align-items:end}
.ia-hist div{position:relative;height:100%;min-width:0}
.ia-hist .dot{position:absolute;left:50%;width:10px;height:10px;margin:0 0 -5px -5px;border-radius:50%;background:#1f5f8b}
.ia-hist .band{position:absolute;left:15%;right:15%;background:color-mix(in srgb,#1f5f8b 22%,transparent);border-radius:4px}
.ia-hist .mid{position:absolute;left:10%;right:10%;height:3px;margin-bottom:-1px;background:#0F2A44}
.ia-hist-l{display:grid;gap:6px;font-size:11px;color:var(--text-secondary,#475569);text-align:center;font-variant-numeric:tabular-nums}
.ia-months{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px}
.ia-months span{font-size:10.5px;text-align:center;padding:6px 0;border-radius:4px;background:#e7ecf2;color:var(--text-secondary,#475569);overflow:hidden}
.ia-months span.on{background:#c27c0e;color:#fff;font-weight:700}
.ia-read{margin:0;font-size:13px;line-height:1.5;color:var(--text-primary,#0f2a44);background:#f1f5f9;border-radius:6px;padding:6px 10px}
.ia-model{border:1px solid var(--border,#e2e8f0);border-radius:8px;padding:2px 10px}
.ia-model summary{cursor:pointer;font-size:12.5px;font-weight:700;color:var(--accent,#1f5f8b);padding:6px 0}
.ia-model dl{margin:0 0 8px;display:grid;gap:6px}.ia-model dt{font-size:11.5px;font-weight:700;color:var(--text-secondary,#475569);text-transform:uppercase;letter-spacing:.03em}
.ia-model dd{margin:0;font-size:13px;line-height:1.5;color:var(--text-primary,#0f2a44)}
@media(max-width:960px){.ia-board{grid-template-columns:minmax(0,1fr)}}
@media(max-width:420px){.ia-months{grid-template-columns:repeat(6,minmax(0,1fr))}}
@media(max-width:520px){.ia-stat strong{font-size:19px}.ia-head{padding:10px 12px}.ia-body{padding:12px}.ia-foot{padding:8px 12px 12px}}`

const pct = (n: number) => `${Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0)).toFixed(1)}%`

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
    default: return false
  }
}

function visualHtml(v: Visual | undefined): string {
  if (!v || !visualIsDrawable(v)) return ''
  const title = `<div class="ia-vis-title">${esc(v.title)}</div>`
  if (v.kind === 'stacked-split') return `<div class="ia-vis">${title}<div class="ia-split" role="img" aria-label="${esc(`${v.leftLabel} ${Math.round(v.leftPct)}%, ${v.rightLabel} ${Math.round(v.rightPct)}%`)}"><span style="width:${pct(v.leftPct)}"></span><span style="width:${pct(v.rightPct)}"></span></div>
    <div class="ia-legend"><span>■ ${esc(v.leftLabel)} ${Math.round(v.leftPct)}%</span><span style="color:#5d84a3">■ ${esc(v.rightLabel)} ${Math.round(v.rightPct)}%</span></div></div>`
  if (v.kind === 'margin-bridge') {
    // Floating-step bars: start margin, mix step, price/cost step, end margin. Heights scale to the largest level.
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
    <div class="ia-legend"><span>${Math.round(v.valuePct)}%</span><span style="color:#b23b3b">| reference ${Math.round(v.targetPct)}%</span></div></div>`
}

function modelHtml(m: ModelExplanation | undefined): string {
  if (!m) return ''
  return `<p class="ia-read" data-insight-read><b>How to read it:</b> ${esc(m.read)}</p>
    <details class="ia-model" data-insight-model><summary>How this answer was made ▸ ${esc(m.name)}</summary><dl>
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
  return `<section class="ia-strip" data-insight-strip aria-label="Top decisions"><h3>Top 3 decisions now</h3><ol>${top.map(c =>
    `<li><span class="ia-light" data-light="${esc(c.decision!.light)}" aria-hidden="true"></span><span class="ia-text"><span class="sr-only">${esc(LIGHT_WORD[c.decision!.light] ?? '')}: </span>${esc(c.decision!.text)}</span><button type="button" class="ia-btn" data-insight-goto="${esc(c.action.targetPage)}">${esc(c.action.label)} →</button></li>`).join('')}</ol></section>`
}

export function cardHtml(c: InsightCard, single = false): string {
  const head = (extra: string) => `<header class="ia-head"><span class="ia-step">${esc(c.step)} · ${esc(LAYER_LABEL[c.layer] ?? c.layer)}</span><h3 class="ia-q">${esc(c.question)}</h3>${extra}</header>`
  if (c.status !== 'ok') return `<article class="ia-card ia-unavail${single ? ' ia-single' : ''}" data-insight-card="${esc(c.id)}" data-insight-status="unavailable">
    ${head('<span class="ia-badge">Unavailable</span>')}<div class="ia-body"><p role="status">${esc(UNAVAILABLE_TEXT)}</p></div>
    <div class="ia-foot"><button type="button" class="ia-btn" data-insight-retry>Retry</button></div></article>`
  const dots = Math.max(0, Math.min(4, c.confidence?.dots ?? 0))
  const conf = `<span class="ia-badge" title="${esc(c.confidence?.phrase ?? '')}"><span class="ia-dots" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= dots ? 'on' : ''}"></i>`).join('')}</span> <span class="sr-only">Confidence ${dots} of 4:</span> ${esc(c.confidence?.phrase ?? '')}</span>`
  const tags = `<span class="ia-badge" data-insight-evidence>${esc(c.evidenceType)}</span>${c.retrospective ? '<span class="ia-badge" data-insight-retro>Tested on past data</span>' : ''}${conf}`
  const scope = c.scope ? `<div class="ia-scope" data-insight-scope><span>${esc(c.scope.period)}</span><span>${esc(c.scope.population)}</span>${c.scope.denominator ? `<span>${esc(c.scope.denominator)}</span>` : ''}</div>` : ''
  const stats = (c.stats ?? []).map(s => `<div class="ia-stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join('')
  const caveats = c.caveats.length ? `<ul class="ia-caveats" data-insight-caveats>${c.caveats.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''
  const details = (c.details ?? []).map(d => `<tr><th scope="row">${esc(d.label)}</th><td>${esc(d.value)}</td></tr>`).join('')
  return `<article class="ia-card${single ? ' ia-single' : ''}" data-insight-card="${esc(c.id)}" data-insight-status="ok">
    ${head(tags)}
    <div class="ia-body">${decisionHtml(c.decision)}<div class="ia-stats">${stats}</div>${visualHtml(c.visual)}
      <p class="ia-answer">${esc(c.answer ?? '')}</p><p class="ia-meaning"><b>What it means:</b> ${esc(c.meaning ?? '')}</p>${modelHtml(c.model)}${scope}${caveats}</div>
    <div class="ia-foot"><details><summary>Details ▸</summary><table>${details}${c.dataThrough ? `<tr><th scope="row">Data through</th><td>${esc(c.dataThrough)}</td></tr>` : ''}</table></details>
      ${single ? '' : `<button type="button" class="ia-btn" data-insight-goto="${esc(c.action.targetPage)}">${esc(c.action.label)} →</button>`}</div></article>`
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
    slot.host.innerHTML = slot.single
      ? cards.map(c => cardHtml(c, true)).join('')
      : `${decisionStripHtml(cards)}<p class="ia-intro">Seven business questions answered from live sales data. Each card starts with the decision, then shows its period, what is counted, how sure we are, and its limits. Green = on track, amber = needs attention, red = act now.</p><div class="ia-board">${cards.map(c => cardHtml(c)).join('')}</div>`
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

  const onClick = (event: Event) => {
    const el = event.target as HTMLElement
    const go = el.closest?.<HTMLElement>('[data-insight-goto]')
    if (go) {
      const nav = INSIGHT_PAGE_HOSTS[go.dataset.insightGoto ?? '']?.nav
      const show = (window as unknown as {showPage?: (p: string) => void}).showPage
      if (nav && show) { show(nav); window.scrollTo?.({top: 0}) }
      return
    }
    if (el.closest?.('[data-insight-retry]')) { const slot = slots.find(s => s.host.contains(el)); if (slot) void load(slot, true); return }
    // Page navigation (sidebar, tabs): let the page switch first, then load what became visible.
    window.setTimeout(() => refreshVisible(), 0)
  }
  const onChange = (event: Event) => {
    const id = (event.target as HTMLElement)?.id
    if (id === 'topbarYearSelect' || id === 'yoyBaseYearSelect' || id === 'yoyTargetYearSelect') refreshVisible()
  }
  const onKey = (event: KeyboardEvent) => { if (event.key === 'Enter' || event.key === ' ') window.setTimeout(() => refreshVisible(), 0) }
  const onOverviewTab = () => refreshVisible()
  root.addEventListener('click', onClick); root.addEventListener('change', onChange); root.addEventListener('keydown', onKey)
  window.addEventListener('medshield:overview-tab', onOverviewTab)
  refreshVisible()

  return () => {
    disposed = true
    root.removeEventListener('click', onClick); root.removeEventListener('change', onChange); root.removeEventListener('keydown', onKey)
    window.removeEventListener('medshield:overview-tab', onOverviewTab)
    for (const s of slots) { s.controller?.abort(); s.host.remove() }
  }
}
