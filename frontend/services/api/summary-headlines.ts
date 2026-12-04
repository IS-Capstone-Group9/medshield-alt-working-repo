import {getJson} from './api-client'
import {monthLabel} from './panel-kit'

/**
 * Simplified page headlines (approved mockup "MedShield simplified dashboard mockup", 27 Nov 2026).
 * Rule: one headline answer per page with one of three confidence labels; existing panels stay below as details.
 * Every figure is read live from the gateway; a failed source shows an explicit unavailable state with no substitute.
 */
type Label = 'kept' | 'estimate' | 'research'
const LABEL: Record<Label, string> = {kept: 'Tested and kept', estimate: 'Planning estimate (assumed inputs)', research: 'Research only'}
const STYLE = `.ms-sum{display:flex;flex-direction:column;gap:16px;margin:0 0 var(--space-4,16px)}
.ms-sum .ms-card{background:var(--surface,#fff);border:1px solid var(--border,#d5e0e7);border-radius:12px;padding:24px;display:flex;flex-direction:column;gap:10px;min-width:0}
.ms-sum .ms-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px}
.ms-sum .ms-chip{align-self:flex-start;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px}
.ms-sum .ms-chip[data-label=kept]{color:#0b5d3b;background:#dff3e8}.ms-sum .ms-chip[data-label=estimate]{color:#7a4b00;background:#fdf0d8}.ms-sum .ms-chip[data-label=research]{color:#3b4a8a;background:#e5e9fa}
.ms-sum .ms-kicker{margin:0;font-size:15px;font-weight:600;color:var(--text-secondary,#4a5c6a)}
.ms-sum .ms-big{margin:0;font-size:clamp(28px,4vw,44px);font-weight:700;letter-spacing:-.02em;line-height:1.1}
.ms-sum .ms-mid{margin:0;font-size:26px;font-weight:700}
.ms-sum .ms-text{margin:0;font-size:14px;color:var(--text-primary,#33434f)}
.ms-sum .ms-note{margin:0;font-size:12px;color:var(--text-secondary,#4a5c6a)}
.ms-sum .ms-bars{display:grid;gap:8px;align-items:end;height:156px;border-bottom:1px solid #b9c7d1}
.ms-sum .ms-bar{display:flex;flex-direction:column;justify-content:flex-end;height:100%;gap:4px;font-size:11.5px;text-align:center;min-width:0}
.ms-sum .ms-bar>div{border-radius:4px 4px 0 0;background:#0e6b6f}.ms-sum .ms-bar>div[data-flag]{background:#e7a33e}
.ms-sum .ms-charts-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.45fr);gap:16px;align-items:stretch}
.ms-sum .ms-charts-row>.ms-card{padding:20px;gap:14px;justify-content:space-between}
.ms-sum .ms-fc-row{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:20px;align-items:stretch}
.ms-sum .ms-fc-card{background:#fff;border:1px solid var(--ms-card-border,#d5dee9);border-radius:var(--ms-card-radius,12px);overflow:hidden;box-shadow:0 1px 3px rgb(15 42 68 / 5%);display:flex;flex-direction:column;min-width:0}
.ms-sum .ms-fc-head{display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--ms-navy,#0f2a44);color:#fff;padding:15px 22px}
.ms-sum .ms-fc-head h2{margin:0;font-size:16.5px;line-height:1.3;font-weight:700;color:#fff}
.ms-sum .ms-fc-sub{font-size:12.5px;color:#d5e4ef;white-space:nowrap}
.ms-sum .ms-fc-pill{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);color:#e2edf7;white-space:nowrap}
.ms-sum .ms-fc-body{padding:22px;display:flex;flex-direction:column;gap:14px;flex:1;justify-content:space-between;min-width:0}
.ms-sum .ms-err-chart{display:grid;grid-template-columns:36px minmax(0,1fr);gap:10px;align-items:end;padding-top:6px}
.ms-sum .ms-err-yaxis{display:flex;flex-direction:column;justify-content:space-between;height:152px;font-size:11.5px;color:#64748b;text-align:right;font-variant-numeric:tabular-nums;padding-bottom:22px}
.ms-sum .ms-err-plot{position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:18px;align-items:end;height:152px;padding:0 12px 22px;border-bottom:1px solid #cbd5e1;background:repeating-linear-gradient(to top,transparent 0,transparent calc(33.33% - 1px),#eef2f6 calc(33.33% - 1px),#eef2f6 33.33%)}
.ms-sum .ms-err-col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:6px;position:relative}
.ms-sum .ms-err-val{font-size:13px;font-weight:700;color:#0f2a44;font-variant-numeric:tabular-nums}
.ms-sum .ms-err-bar{width:100%;max-width:74px;border-radius:6px 6px 0 0;background:#0e6b6f;min-height:6px}
.ms-sum .ms-err-bar[data-flag]{background:#e7a33e}
.ms-sum .ms-err-lbl{position:absolute;bottom:-22px;font-size:13px;font-weight:600;color:#334155;font-variant-numeric:tabular-nums}
.ms-sum .ms-err-legend{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:12.5px;color:#526477;justify-content:center;padding-top:4px}
.ms-sum .ms-err-legend span{display:inline-flex;align-items:center;gap:6px}
.ms-sum .ms-err-dot{width:9px;height:9px;border-radius:50%;display:inline-block}
.ms-sum .ms-ref-rows{margin:0;display:flex;flex-direction:column;gap:14px}
.ms-sum .ms-ref-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid #e2e8f0}
.ms-sum .ms-ref-row:last-child{padding-bottom:0;border-bottom:0}
.ms-sum .ms-ref-row dt{font-size:15px;font-weight:500;color:#334155;margin:0}
.ms-sum .ms-ref-row dd{margin:0;font-size:clamp(24px,2.2vw,30px);font-weight:800;letter-spacing:-.02em;color:#0f2a44;font-variant-numeric:tabular-nums}
.ms-sum .ms-ref-note{margin:0;font-size:13px;color:#526477}
.ms-sum .ms-ref-foot{padding:13px 22px;background:#f8fafc;border-top:1px solid #e2e8f0}
.ms-sum .ms-ref-link{border:0;background:transparent;padding:0;font:inherit;font-size:13.5px;font-weight:600;color:#0f2a44;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.ms-sum .ms-ref-link:hover{text-decoration:underline}
@media (max-width:960px){.ms-sum .ms-fc-row{grid-template-columns:minmax(0,1fr)}}
.ms-sum .ms-split{display:flex;height:36px;border-radius:8px;overflow:hidden;font-size:13px;font-weight:600}
.ms-sum .ms-split>div{display:flex;align-items:center;padding-left:10px;white-space:nowrap;overflow:hidden}
.ms-sum .ms-pie-wrap{display:flex;align-items:center;gap:20px;flex-wrap:wrap;flex:1;align-content:center}
.ms-pie-svg{width:148px;height:148px;flex:0 0 auto;display:block;overflow:visible}
.ms-pie-slice{cursor:pointer;transform-box:view-box;transform-origin:90px 90px;transition:transform 280ms cubic-bezier(0.34,1.56,0.64,1),opacity 180ms ease,filter 200ms ease}
.ms-pie-svg[data-hover-slice] .ms-pie-slice{opacity:.42;transform:scale(0.95)}
.ms-pie-svg[data-hover-slice] .ms-pie-slice[data-hovered="true"]{opacity:1;transform:scale(1.09);filter:drop-shadow(0 5px 12px rgba(15,42,68,0.26))}
.ms-pie-item{transition:transform 220ms cubic-bezier(0.22,1,0.36,1),box-shadow 220ms ease,border-color 180ms ease}
.ms-pie-item[data-hovered="true"]{transform:translateY(-2px);box-shadow:0 6px 16px rgba(15,42,68,0.12);border-color:#0f2a44!important}
@media (prefers-reduced-motion:reduce){.ms-pie-slice,.ms-pie-item{transition:none!important}.ms-pie-svg[data-hover-slice] .ms-pie-slice,.ms-pie-item[data-hovered="true"]{transform:none!important}}
.ms-sum .ms-pie-details{display:flex;flex-direction:column;gap:12px;flex:1 1 190px;min-width:0}
.ms-sum .ms-pie-legend{margin:0;display:grid;gap:10px}
.ms-sum .ms-pie-item{min-width:0;display:flex;flex-direction:column;gap:3px}
.ms-sum .ms-pie-item dt{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--text-secondary,#4a5c6a);margin:0}
.ms-sum .ms-pie-swatch{display:inline-block;width:10px;height:10px;border-radius:3px;flex:0 0 auto}
.ms-sum .ms-pie-share{margin-left:auto;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;color:#0b5255;background:#e4f3f3;padding:1px 7px;border-radius:999px;white-space:nowrap}
.ms-sum .ms-pie-item[data-mix-kind=large] .ms-pie-share{color:#7c4600;background:#fef3dc}
.ms-sum .ms-pie-item dd{margin:0;display:flex;flex-direction:column;gap:2px}
.ms-sum .ms-pie-amount{font-size:16px;font-weight:700;color:var(--text-primary,#0f2a44);font-variant-numeric:tabular-nums}
.ms-sum .ms-pie-item dd small{display:block;font-size:12px;font-weight:400;color:var(--text-secondary,#4a5c6a)}
.ms-sum .ms-pie-total{margin:0;padding-top:10px;border-top:1px solid var(--border,#d5e0e7);font-size:12px;color:var(--text-secondary,#4a5c6a);font-variant-numeric:tabular-nums}
@media (max-width:960px){.ms-sum .ms-charts-row{grid-template-columns:minmax(0,1fr)}}
@media (max-width:520px){.ms-sum .ms-pie-wrap{gap:16px;justify-content:center}.ms-sum .ms-pie-svg{width:136px;height:136px}.ms-sum .ms-bars{gap:4px}.ms-sum .ms-bar{font-size:10.5px}}
.ms-sum .ms-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px}
.ms-sum .ms-steps li{border:1px solid var(--border,#d5e0e7);border-radius:10px;padding:12px 14px;font-size:14px;background:var(--surface,#fff)}
.ms-sum .ms-steps strong{display:block;font-size:12px;color:#0e6b6f}
@media (prefers-color-scheme:dark){.ms-sum .ms-bar>div{background:#3aa6a8}}`

const m1 = (v: number) => `₱${(v / 1e6).toFixed(1)}M`
const pct = (v: number | null | undefined, d = 1) => v === null || v === undefined ? '–' : `${v.toFixed(d)}%`
const chip = (l: Label) => Object.assign(document.createElement('span'), {className: 'ms-chip', textContent: LABEL[l]}) as HTMLSpanElement
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '') { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e }
function card(label: Label | null, kicker: string, big: string, text: string, size: 'big' | 'mid' = 'big') {
  const c = el('section', 'ms-card'); if (label) { const ch = chip(label); ch.dataset.label = label; c.append(ch) }
  c.append(el('h2', 'ms-kicker', kicker), el('p', size === 'big' ? 'ms-big' : 'ms-mid', big), el('p', 'ms-text', text)); return c
}
function bars(items: {label: string; value: number; text: string; flag?: boolean}[], aria: string) {
  const max = Math.max(...items.map(i => i.value), 1)
  const box = el('div', 'ms-bars'); box.style.gridTemplateColumns = `repeat(${items.length}, minmax(0, 1fr))`; box.setAttribute('role', 'img'); box.setAttribute('aria-label', aria)
  for (const i of items) { const b = el('div', 'ms-bar'), fill = el('div', ''); fill.style.height = `${Math.max(4, 100 * i.value / max) * 0.8}%`; if (i.flag) fill.dataset.flag = ''
    b.append(el('strong', '', i.text), fill); box.append(b) }
  const legend = el('div', 'ms-note'); legend.style.display = 'grid'; legend.style.gridTemplateColumns = box.style.gridTemplateColumns; legend.style.textAlign = 'center'; legend.style.gap = '8px'
  for (const i of items) legend.append(el('span', '', i.label))
  const wrap = el('div', ''); wrap.append(box, legend); return wrap
}

/** Shared lifecycle: mount a summary at the top of a page and load it once when that page opens. */
function mount(root: HTMLElement, pageId: string, id: string, place: (page: HTMLElement, node: HTMLElement) => void, load: (node: HTMLElement, signal: AbortSignal) => Promise<void>) {
  const page = root.querySelector<HTMLElement>('#page-' + pageId)
  if (!page) return () => {}
  const node = el('div', 'ms-sum'); node.id = id; node.setAttribute('data-runtime-panel', '')
  const style = el('style', ''); style.textContent = STYLE; node.append(style)
  const status = el('p', 'ms-note', 'Open this page to load its summary.'); status.setAttribute('role', 'status'); node.append(status)
  place(page, node)
  const controller = new AbortController(); let loaded = false, loading = false, disposed = false
  const run = () => {
    if (loaded || loading || disposed || root.dataset.sourceState === 'loading' || root.dataset.sourceState === 'unavailable') return
    loading = true; status.textContent = 'Loading the summary…'
    load(node, controller.signal).then(() => { if (!disposed) { loaded = true; status.remove() } })
      .catch(() => { if (disposed || controller.signal.aborted) return; node.querySelectorAll('.ms-card,.ms-grid,.ms-charts-row,.ms-fc-row,.ms-steps').forEach(n => n.remove()); status.textContent = 'Summary unavailable: a required source did not load. No substitute figures are shown; the details below report their own status.' })
      .finally(() => { loading = false })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === pageId) { place(page, node); run() }
  }
  const onSourceReady = () => { if (page.classList.contains('active')) run() }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  root.addEventListener('medshield:source-ready', onSourceReady)
  onSourceReady()
  return () => {
    disposed = true
    controller.abort()
    root.removeEventListener('click', activate)
    root.removeEventListener('keydown', activate)
    root.removeEventListener('medshield:source-ready', onSourceReady)
    node.remove()
  }
}
const prependTo = (selector: string) => (page: HTMLElement, node: HTMLElement) => {
  const host = page.querySelector<HTMLElement>(selector) ?? page
  if (node.parentElement !== host || host.firstElementChild !== node) host.prepend(node)
}

// ---- Overview: what sold and why it changed -------------------------------------------------------------------
type MarginYear = {year: number; months: number; net_php: number; margin_pct: number | null; margin_coverage_pct: number | null
  coverage?: {cohort_shift_flag?: boolean}; change: {from_year: number; change_pts: number; by_category: {mix_pts: number; rate_pts: number} | null} | null}
type LargeTotals = {window: {from: string; to: string}; totals: {large_orders: number; large_order_php: number; months_with_large_order?: number; months?: number}}
export function installOverviewSummary(root: HTMLElement) {
  return mount(root, 'overview', 'msOverview', (page, node) => {
    const header = page.querySelector<HTMLElement>('#overviewPageHeader')
    if (header && getComputedStyle(header).display !== 'none') { if (header.nextElementSibling !== node) header.after(node) }
    else if (page.firstElementChild !== node) page.prepend(node)
  }, async (node, signal) => {
    const [md, lo] = await Promise.all([getJson<{years: MarginYear[]}>('/api/sales/margin-drivers', {signal}), getJson<LargeTotals>('/api/sales/large-order-products', {signal})])
    const ys = md.years, last = ys.at(-1)!, all = ys.reduce((n, y) => n + y.net_php, 0)
    const since = ys.filter(y => y.year >= Number(lo.window.from.slice(0, 4))).reduce((n, y) => n + y.net_php, 0), routine = since - lo.totals.large_order_php
    const recent = [...ys].reverse().find(y => y.change?.by_category)
    const grid = el('div', 'ms-grid')
    grid.append(card('kept', `Recorded sales, ${ys[0].year}–${last.year}`, m1(all), `${last.year} has ${last.months} recorded months. Contracts excluded; recorded sales are not complete company demand.`, 'mid'),
      card('kept', `Gross margin, ${last.year}`, pct(last.margin_pct), `On sales with a usable cost (${pct(last.margin_coverage_pct, 0)} of ${last.year} sales). Before operating expenses.`, 'mid'),
      card('kept', `Large orders since ${monthLabel(lo.window.from)}`, `${lo.totals.large_orders} · ${m1(lo.totals.large_order_php)}`, 'Receipts of ₱500,000 or more. Their timing follows no calendar, so they are planned as readiness, not routine sales.', 'mid'))
    const mix = el('section', 'ms-card'); mix.append(el('h2', 'ms-kicker', `Where sales come from, ${lo.window.from.slice(0, 4)} – ${monthLabel(lo.window.to)}`))
    if (since > 0 && routine >= 0 && lo.totals.large_order_php >= 0) {
      const routineShare = routine / since
      const largeShare = lo.totals.large_order_php / since
      const wrap = el('div', 'ms-pie-wrap')
      const NS = 'http://www.w3.org/2000/svg'
      const svg = document.createElementNS(NS, 'svg')
      svg.setAttribute('viewBox', '0 0 180 180')
      svg.setAttribute('class', 'ms-pie-svg')
      svg.setAttribute('role', 'img')
      svg.setAttribute('aria-label', `Sales mix pie chart, ${lo.window.from.slice(0, 4)} to ${monthLabel(lo.window.to)}: Routine sales ${m1(routine)} (${pct(100 * routineShare)}), Large orders ${m1(lo.totals.large_order_php)} (${pct(100 * largeShare)}), out of ${m1(since)} recorded sales`)
      svg.dataset.mixTotal = m1(since)
      const cx = 90, cy = 90, rad = 82
      const addSlice = (
        kind: 'routine' | 'large',
        startFrac: number,
        endFrac: number,
        fill: string,
        label: string,
        shareText: string,
        amountText: string,
      ) => {
        const span = endFrac - startFrac
        if (span <= 0) return
        const attachMeta = (node: SVGElement) => {
          node.setAttribute('class', 'ms-pie-slice')
          node.dataset.mixKind = kind
          node.dataset.sliceLabel = label
          node.dataset.slicePct = shareText
          node.dataset.sliceAmount = amountText
          node.dataset.sliceColor = fill
          const tip = document.createElementNS(NS, 'title')
          tip.textContent = `${label}: ${shareText} (${amountText})`
          node.append(tip)
        }
        if (span >= 0.9999) {
          const c = document.createElementNS(NS, 'circle')
          c.setAttribute('cx', String(cx)); c.setAttribute('cy', String(cy)); c.setAttribute('r', String(rad)); c.setAttribute('fill', fill)
          attachMeta(c)
          svg.append(c)
          return
        }
        const a0 = -Math.PI / 2 + startFrac * 2 * Math.PI
        const a1 = -Math.PI / 2 + endFrac * 2 * Math.PI
        const x0 = cx + rad * Math.cos(a0), y0 = cy + rad * Math.sin(a0)
        const x1 = cx + rad * Math.cos(a1), y1 = cy + rad * Math.sin(a1)
        const largeArc = span > 0.5 ? 1 : 0
        const path = document.createElementNS(NS, 'path')
        path.setAttribute('d', `M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${rad} ${rad} 0 ${largeArc} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`)
        path.setAttribute('fill', fill)
        path.setAttribute('stroke', '#ffffff')
        path.setAttribute('stroke-width', '2')
        path.setAttribute('stroke-linejoin', 'round')
        attachMeta(path)
        svg.append(path)
      }
      addSlice('routine', 0, routineShare, '#0e6b6f', 'Routine sales', pct(100 * routineShare), m1(routine))
      addSlice('large', routineShare, 1, '#e7a33e', 'Large orders', pct(100 * largeShare), m1(lo.totals.large_order_php))

      const legend = el('dl', 'ms-pie-legend')
      const largeNote = lo.totals.large_orders > 0
        ? `Receipts of ₱500,000 or more · ${lo.totals.large_orders} receipts (avg ${m1(lo.totals.large_order_php / lo.totals.large_orders)})`
        : 'Receipts of ₱500,000 or more'
      const rows: ['routine' | 'large', string, string, string, string, string][] = [
        ['routine', '#0e6b6f', 'Routine sales', m1(routine), pct(100 * routineShare), 'Receipts under ₱500,000'],
        ['large', '#e7a33e', 'Large orders', m1(lo.totals.large_order_php), pct(100 * largeShare), largeNote],
      ]
      for (const [kind, color, title, amount, share, note] of rows) {
        const item = el('div', 'ms-pie-item')
        item.dataset.mixKind = kind
        const swatch = el('span', 'ms-pie-swatch')
        swatch.style.background = color
        swatch.setAttribute('aria-hidden', 'true')
        // dl > div > (dt, dd) only: the decorative swatch and share badge sit inside dt so the list stays valid for screen readers.
        const dt = el('dt', '')
        dt.append(swatch, el('span', 'ms-pie-label', title), el('span', 'ms-pie-share', share))
        const dd = el('dd', '')
        dd.append(el('strong', 'ms-pie-amount', amount), el('small', 'ms-pie-note', note))
        item.append(dt, dd)
        legend.append(item)
      }
      const details = el('div', 'ms-pie-details')
      details.append(legend)
      wrap.append(svg, details)
      mix.append(wrap, el('p', 'ms-pie-total', `Basis: ${m1(since)} recorded sales (${lo.window.from.slice(0, 4)} – ${monthLabel(lo.window.to)})`))
    } else {
      mix.append(el('p', 'ms-note', 'Sales mix chart unavailable for this period.'))
    }
    const cov = el('section', 'ms-card'); cov.append(el('h2', 'ms-kicker', 'Share of each year\'s sales with a usable cost'),
      bars(ys.map(y => ({label: String(y.year), value: y.margin_coverage_pct ?? 0, text: pct(y.margin_coverage_pct, 0), flag: !!y.coverage?.cohort_shift_flag})), 'Share of sales value with usable cost by year'),
      el('p', 'ms-note', 'Orange: coverage moved more than 5 points from the year before, so that year\'s margin change may partly reflect which sales have costs.'))
    const chartsRow = el('div', 'ms-charts-row')
    chartsRow.append(mix, cov)
    node.append(grid, chartsRow)
    if (recent?.change?.by_category) {
      const c = recent.change
      node.append(card('kept', `Why margin moved, ${c.from_year} → ${recent.year}`, `${c.change_pts >= 0 ? '+' : '−'}${Math.abs(c.change_pts).toFixed(1)} pts`,
        `Product-type mix ${c.by_category!.mix_pts >= 0 ? '+' : '−'}${Math.abs(c.by_category!.mix_pts).toFixed(1)} pts; margin inside types ${c.by_category!.rate_pts >= 0 ? '+' : '−'}${Math.abs(c.by_category!.rate_pts).toFixed(1)} pts. This locates the change; it does not prove its cause.`, 'mid'))
    }
  })
}

// ---- Forecasts: delivery workload headline and past error by year ----------------------------------------------
type Window = {window: string; scored: number; wape_pct: number; bias_pct: number; covered: number; low_count: boolean}
type LastQ = {wape_pct: number; bias_pct: number; scored: number; next: {quarter: string; point_php: number}}
type QSeries = {next: {quarter: string; point_php: number; low_php: number; high_php: number}; covered: number; test_quarters: unknown[]; wape_pct: number; last_quarter_comparison?: LastQ}
type Receipts = {latest_period: string; quarter: {next: {period: string; forecast: number; low: number; high: number}; backtest: {wape_pct: number; scored: number}; reliability?: {windows: Window[]}}}
export function installForecastSummary(root: HTMLElement) {
  return mount(root, 'forecast', 'msForecast', (page, node) => {
    const host = page.querySelector<HTMLElement>('#forecastQuarterlyView') ?? page
    const hero = host.querySelector<HTMLElement>('#pesoPlan')
    if (hero) { if (hero.nextElementSibling !== node) hero.after(node) }
    else if (node.parentElement !== host || host.firstElementChild !== node) host.prepend(node)
  }, async (node, signal) => {
    const [d, pr] = await Promise.all([getJson<Receipts>('/api/sales/receipt-forecast', {signal}),
      getJson<{routine: QSeries; total: QSeries}>('/api/sales/quarterly-range', {signal}).catch(() => null)])
    const q = d.quarter, w = q.reliability?.windows ?? []
    const qn = q.next.period
    const lr = pr?.routine.last_quarter_comparison, lt = pr?.total.last_quarter_comparison
    const row = el('div', 'ms-fc-row')

    // Left card: Past Order Forecast Error (clean proportional bar chart with Y-axis)
    if (w.length) {
      const cardEl = el('section', 'ms-fc-card')
      const head = el('div', 'ms-fc-head')
      head.append(el('h2', '', 'Past Order Forecast Error'), el('span', 'ms-fc-sub', 'Lower is better'))
      const body = el('div', 'ms-fc-body')
      const maxVal = Math.max(...w.map(x => x.wape_pct), 10)
      const axisMax = Math.ceil(maxVal / 5) * 5
      const chart = el('div', 'ms-err-chart')
      chart.setAttribute('role', 'img')
      chart.setAttribute('aria-label', `Past quarterly order forecast error by year: ${w.map(x => `${x.window} ${pct(x.wape_pct)}`).join(', ')}`)
      const yAxis = el('div', 'ms-err-yaxis')
      yAxis.setAttribute('aria-hidden', 'true')
      for (const tick of [axisMax, Math.round(axisMax * 2 / 3), Math.round(axisMax / 3), 0]) {
        yAxis.append(el('span', '', `${tick}%`))
      }
      const plot = el('div', 'ms-err-plot')
      for (const x of w) {
        const col = el('div', 'ms-err-col')
        const bar = el('div', 'ms-err-bar')
        bar.style.height = `${Math.max(8, (x.wape_pct / axisMax) * 100).toFixed(1)}%`
        if (x.bias_pct <= -5) bar.dataset.flag = ''
        col.append(el('span', 'ms-err-val', pct(x.wape_pct)), bar, el('span', 'ms-err-lbl', x.window))
        plot.append(col)
      }
      chart.append(yAxis, plot)
      const legend = el('div', 'ms-err-legend')
      const onTrack = el('span', ''); const d1 = el('i', 'ms-err-dot'); d1.style.background = '#0e6b6f'; onTrack.append(d1, document.createTextNode('On track'))
      const ranLow = el('span', ''); const d2 = el('i', 'ms-err-dot'); d2.style.background = '#e7a33e'; ranLow.append(d2, document.createTextNode('Ran low — plan higher'))
      legend.append(onTrack, ranLow)
      body.append(chart, legend)
      cardEl.append(head, body)
      row.append(cardEl)
    }

    // Right card: If Recent Growth Keeps Up (concise reference-only comparison)
    if (lr && lt && pr && lr.next.quarter === qn) {
      const refCard = el('section', 'ms-fc-card')
      const head = el('div', 'ms-fc-head')
      head.append(el('h2', '', 'If Recent Growth Keeps Up'), el('span', 'ms-fc-pill', 'Reference'))
      const body = el('div', 'ms-fc-body')
      const list = el('dl', 'ms-ref-rows')
      for (const [label, val] of [['Regular sales', m1(lr.next.point_php)], ['With big orders', m1(lt.next.point_php)]]) {
        const r = el('div', 'ms-ref-row')
        r.append(el('dt', '', label), el('dd', '', val))
        list.append(r)
      }
      body.append(list, el('p', 'ms-ref-note', 'Reference only — not used as main forecast.'))
      const foot = el('div', 'ms-ref-foot')
      const btn = el('button', 'ms-ref-link', '▸ Compare models →')
      btn.type = 'button'
      btn.addEventListener('click', () => root.querySelector<HTMLButtonElement>('#forecastTask-2')?.click())
      foot.append(btn)
      refCard.append(head, body, foot)
      row.append(refCard)
    }

    if (row.children.length) node.append(row)
  })
}

// ---- Research findings: what was tested -------------------------------------------------------------------------
type RegModel = {name: string; status: 'kept' | 'failed' | 'waiting' | 'benchmark'; result: string; evidence: string; study_date?: string | null}
export function installResearchSummary(root: HTMLElement) {
  return mount(root, 'forecast', 'msResearch', prependTo('#forecastResearchPanel'), async (node, signal) => {
    const [reg, rf] = await Promise.all([getJson<{total: number; counts: Record<string, number>; models: RegModel[]; reviewed?: {date: string}}>('/api/models/register', {signal}),
      getJson<Receipts & {month: {reliability?: {windows: Window[]}}}>('/api/sales/receipt-forecast', {signal})])
    const c = el('section', 'ms-card'), ch = chip('research'); ch.dataset.label = 'research'
    c.append(ch, el('h2', 'ms-kicker', `${reg.total} register entries${reg.reviewed ? ` · reviewed ${reg.reviewed.date}` : ''}`))
    const split = el('div', 'ms-split'); split.setAttribute('role', 'img')
    const parts: [string, string, string, string][] = [['kept', 'Kept', '#0e6b6f', '#fff'], ['failed', 'Failed', '#c2553a', '#fff'], ['benchmark', 'Benchmark', '#56646f', '#fff'], ['waiting', 'Waiting', '#e7a33e', '#13202b']]
    split.setAttribute('aria-label', parts.map(([k, l]) => `${l} ${reg.counts[k] ?? 0}`).join(', '))
    for (const [k, l, bg, fg] of parts) { const n = reg.counts[k] ?? 0, s = el('div', '', `${l} ${n}`); s.style.cssText = `width:${100 * n / reg.total}%;background:${bg};color:${fg}`; split.append(s) }
    c.append(split, el('p', 'ms-text', 'A failed test is an accomplished finding: it shows which approach not to rely on. Each entry has a dated evidence folder and a rule fixed before scoring.'))
    node.append(c)
    const mw = rf.month.reliability?.windows ?? []
    if (mw.length) node.append(card('research', 'The receipt forecast has drifted low as the business grew',
      mw.map(x => `${x.window} ${x.bias_pct >= 0 ? '+' : '−'}${Math.abs(x.bias_pct).toFixed(1)}%`).join(' · '),
      'Monthly bias by year. A pre-registered growth adjustment reduced the latest year\'s bias but over-corrected earlier years and was not adopted.', 'mid'))
    const latest = reg.models.filter(x => x.evidence.includes('predictive_strengthening'))
    if (latest.length) {
      const t = el('section', 'ms-card'); t.append(el('h2', 'ms-kicker', `Latest pre-registered tests${latest[0].study_date ? ` · ${latest[0].study_date}` : ''}`))
      for (const x of latest) t.append(el('p', 'ms-text', `${x.name}: ${x.result} — ${x.status === 'failed' ? 'not adopted' : x.status}.`))
      t.append(el('p', 'ms-note', 'The biggest remaining lever is data, not models: dated large-order amounts would cut total-peso error from 49.7% toward 20.7% (perfect-pipeline bound).'))
      node.append(t)
    }
  })
}

// ---- Seasonal plan: season → classes → need → prepare -----------------------------------------------------------
type EW = {latest_rain_month: string; territories: {territory: string; climate?: {observed_season: {peak_months: string[]; peak_label: string; prepare_by: string} | null}; temperature?: {watch_dengue_from: string | null} | null}[]; enso?: {phase: string; context?: string} | null}
export function installSeasonalSummary(root: HTMLElement) {
  const hasSeasonalPage = Boolean(root.querySelector('#page-seasonal-outlook'))
  const targetPage = hasSeasonalPage ? 'seasonal-outlook' : 'inventory'
  const targetHost = hasSeasonalPage ? '#seasonalPanel-preparedness' : '#planningSeasonalPanel'
  return mount(root, targetPage, 'msSeasonal', prependTo(targetHost), async (node, signal) => {
    const ew = await getJson<EW>('/api/external/early-warning', {signal})
    const steps = el('ol', 'ms-steps'); steps.setAttribute('aria-label', 'Preparation steps')
    for (const [n, t, d] of [['1 · Season', 'Where it is wettest now', ''], ['2 · Classes', 'Which disease groups rise', ''], ['3 · Need', 'Territory medicine need', ''], ['4 · Prepare', 'How MedShield should prepare', '']]) {
      const li = el('li', ''); li.append(el('strong', '', n), document.createTextNode(t + d)); steps.append(li) }
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(ew.latest_rain_month.slice(5)) - 1]
    const groups = new Map<string, string[]>()
    for (const t of ew.territories) { const s = t.climate?.observed_season; if (!s) continue; const k = `Wettest ${s.peak_label} · prepare by ${s.prepare_by}`; groups.set(k, [...(groups.get(k) ?? []), t.territory]) }
    const inside = ew.territories.filter(t => t.climate?.observed_season?.peak_months.includes(mon)).length
    const watch = ew.territories.filter(t => t.temperature?.watch_dengue_from).map(t => t.territory)
    const head = card('estimate', `Rain season · ${monthLabel(ew.latest_rain_month)}`, `${monthLabel(ew.latest_rain_month)} is inside the wettest window for ${inside} of ${ew.territories.length} provinces`,
      `${ew.enso?.context ?? ''}${watch.length ? ` ${watch.join(', ')} ran warmer than usual; warmer months have preceded more dengue about two months later.` : ''}`, 'mid')
    const grid = el('div', 'ms-grid')
    for (const [k, list] of groups) { const g = el('div', 'ms-card'); g.append(el('p', 'ms-note', list.join(', ')), el('p', 'ms-mid', k)); grid.append(g) }
    head.append(grid)
    node.append(steps, head, el('p', 'ms-note', 'Steps 2–4 are below: the season calendar, Medicine Outlook (territory need, not a sales forecast) and how MedShield should prepare each medicine.'))
  })
}

export function installSummaryHeadlines(root: HTMLElement) {
  const disposers = [installOverviewSummary(root), installForecastSummary(root), installResearchSummary(root), installSeasonalSummary(root)]
  return () => disposers.forEach(d => d())
}
