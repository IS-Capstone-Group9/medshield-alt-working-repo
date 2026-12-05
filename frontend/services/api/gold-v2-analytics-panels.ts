import { getJson } from './api-client'
import { businessShareBar } from './business-share-bar'

/**
 * Gold v2 Business Taxonomy v2 panels (Decisions 064–065) across three analytics layers:
 *  - Descriptive (Product Sales → Sales summary): #bizTaxonomyPanel
 *  - Diagnostic (Sales Analysis → Investigate changes): #bizCategoryDriversPanel
 *  - Prescriptive (Inventory Planning → Stock review): #bizCategoryPosturePanel
 *
 * All three panels share the single authenticated, fail-closed GET /api/sales/business-category-analytics
 * response (in-flight deduplicated by api-client.ts). No substitute values are shown on failure.
 */

export interface ScopeSummaryRow {
  analysis_scope: string
  net_sales_php: number
  share_pct: number
  gross_margin_pct: number | null
  routine_net_php: number
  large_order_net_php: number
  large_order_share_pct: number | null
  lines: number
}

export interface CategorySummaryRow {
  category: string
  analysis_scope: string
  net_sales_php: number
  share_pct: number
  gross_margin_php: number
  margin_eligible_net_php: number
  gross_margin_pct: number | null
  routine_net_php: number
  large_order_net_php: number
  large_order_share_pct: number | null
  lines: number
  subcategories: Array<{
    subcategory: string
    net_sales_php: number
    share_of_category_pct: number
    lines: number
  }>
}

export interface DiagnosticCategoryDriver {
  category: string
  analysis_scope: string
  current_php: number
  prior_php: number
  delta_php: number
  contribution_pct: number | null
  routine_delta_php: number
  large_order_delta_php: number
  current_margin_pct: number | null
  prior_margin_pct: number | null
  margin_delta_pts: number | null
}

export interface PrescriptiveCategoryPosture {
  category: string
  analysis_scope: string
  net_last_12m_php: number
  routine_last_12m_php: number
  large_order_last_12m_php: number
  large_order_share_pct: number | null
  gross_margin_pct: number | null
  posture_code: 'routine_range' | 'tender_reserve' | 'order_on_demand' | 'separate_non_medical'
  posture_label: string
  planning_guidance: string
}

export interface BusinessCategoryAnalyticsPayload {
  status: string
  decisions: string[]
  source: {
    dataset_id: string
    fact_version: number
    mart_table: string
    total_php: number
    latest_month: string
    years_covered: string
  }
  scope_summary: ScopeSummaryRow[]
  all_years: CategorySummaryRow[]
  years: Array<{
    year: number
    total_php: number
    scope_summary: ScopeSummaryRow[]
    categories: CategorySummaryRow[]
  }>
  diagnostic_yoy: {
    current_year: number
    prior_year: number
    matched_months: number[]
    period_label: string
    current_total_php: number
    prior_total_php: number
    total_delta_php: number
    total_delta_pct: number | null
    reconciliation_diff_php: number
    by_category: DiagnosticCategoryDriver[]
  } | null
  prescriptive_posture: {
    window_months: string[]
    total_last_12m_php: number
    categories: PrescriptiveCategoryPosture[]
    guardrail: string
  }
  forecast_approved: boolean
  procurement_approved: boolean
}

const SCOPE_LABELS: Record<string, string> = {
  medical: 'Medical core',
  non_medical: 'Non-medical',
  unclassified: 'Unclassified',
  not_a_product: 'Not a product',
}

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

const fmtM = (v: number) => {
  const sign = v < 0 ? '−' : ''
  const abs = Math.abs(v)
  if (abs >= 1e6) return `${sign}₱${(abs / 1e6).toFixed(2)}M`
  if (abs >= 1e3) return `${sign}₱${(abs / 1e3).toFixed(1)}k`
  return `${sign}₱${Math.round(abs).toLocaleString('en-PH')}`
}

const fmtSignedM = (v: number) => (v > 0 ? `+${fmtM(v)}` : fmtM(v))
const fmtPct = (v: number | null) => (v === null ? '—' : `${v.toFixed(1)}%`)
const fmtPts = (v: number | null) => (v === null ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)} pts`)

const csvCell = (v: string | number | null | undefined) => {
  const s = String(v ?? '')
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number | null | undefined>>) {
  const lines = [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))]
  const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const SHARED_STYLE = `
.gv2-card{background:#fff;border:1px solid var(--ms-card-border,#d5dee9);border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgb(15 42 68 / 5%);margin-top:16px;min-width:0}
.gv2-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#0f2a44;color:#fff;padding:14px 20px}
.gv2-head-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0}
.gv2-head h2,.gv2-head h3{margin:0;font-size:16px;line-height:1.3;font-weight:700;color:#fff}
.gv2-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.24);color:#e2ecf5}
.gv2-export{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.28);border-radius:8px;padding:6px 12px;font-size:12.5px;font-weight:600;cursor:pointer}
.gv2-export:hover:not(:disabled){background:rgba(255,255,255,.22)}
.gv2-export:disabled{opacity:.45;cursor:not-allowed}
.gv2-body{padding:16px 20px}
.gv2-status{margin:0;font-size:13.5px;color:#526477}
.gv2-status[hidden]{display:none}
.gv2-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px;margin:0 0 16px;padding:0;list-style:none}
.gv2-kpis li{border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;background:#f8fafc}
.gv2-kpis .gv2-k-label{display:block;font-size:11.5px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:#475569}
.gv2-kpis .gv2-k-val{display:block;font-size:19px;font-weight:700;color:#0f2a44;font-variant-numeric:tabular-nums;margin-top:4px}
.gv2-kpis .gv2-k-sub{display:block;font-size:12px;color:#526477;margin-top:2px;font-variant-numeric:tabular-nums}
.gv2-controls{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 14px}
.gv2-controls label{font-size:12.5px;font-weight:600;color:#334155}
.gv2-controls select{padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#0f172a;font-size:13px}
.gv2-scroll{overflow-x:auto;border:1px solid #e2e8f0;border-radius:8px}
.gv2-scroll:focus-visible{outline:2px solid #2f6db5;outline-offset:2px}
.gv2-table{width:100%;border-collapse:collapse;font-size:13px;min-width:620px}
.gv2-table th,.gv2-table td{padding:9px 11px;text-align:left;border-bottom:1px solid #edf2f7;vertical-align:middle}
.gv2-table thead th{background:#f8fafc;color:#334155;font-weight:700;font-size:12px;white-space:nowrap}
.gv2-table tbody tr:last-child td{border-bottom:0}
.gv2-num{text-align:right!important;font-variant-numeric:tabular-nums;white-space:nowrap}
.gv2-pos{color:#0f2a44;font-weight:600}
.gv2-neg{color:#475569;font-weight:600}
.gv2-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:600;white-space:nowrap;border:1px solid transparent}
.gv2-pill-med{background:#e8eff6;color:#0f2a44;border-color:#cbd9e6}
.gv2-pill-nonmed{background:#f8fafc;color:#475569;border-color:#e2e8f0}
.gv2-pill-unclass{background:#f1f5f9;color:#334155;border-color:#cbd5e1}
.gv2-pill-routine{background:#e8eff6;color:#0f2a44;border-color:#cbd9e6}
.gv2-pill-tender{background:#f1f5f9;color:#1e3a5f;border-color:#cbd5e1}
.gv2-pill-ondemand{background:#f8fafc;color:#334155;border-color:#d5dee9}
.gv2-pill-sep{background:#f8fafc;color:#64748b;border-color:#e2e8f0}
.gv2-bar-wrap{display:flex;align-items:center;gap:6px;min-width:92px}
.gv2-bar{flex:1;height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden;display:flex}
.gv2-bar-r{background:#0f2a44;height:100%}
.gv2-bar-l{background:#94a3b8;height:100%}
.gv2-note{margin:12px 0 0;font-size:12px;line-height:1.5;color:#526477}
@media(max-width:600px){.gv2-head{padding:12px 14px}.gv2-body{padding:12px 14px}}
`

function scopePill(scope: string): string {
  const cls =
    scope === 'medical'
      ? 'gv2-pill-med'
      : scope === 'non_medical'
        ? 'gv2-pill-nonmed'
        : 'gv2-pill-unclass'
  return `<span class="gv2-pill ${cls}">${esc(SCOPE_LABELS[scope] ?? scope)}</span>`
}

function posturePill(code: PrescriptiveCategoryPosture['posture_code'], label: string): string {
  const cls =
    code === 'routine_range'
      ? 'gv2-pill-routine'
      : code === 'tender_reserve'
        ? 'gv2-pill-tender'
        : code === 'order_on_demand'
          ? 'gv2-pill-ondemand'
          : 'gv2-pill-sep'
  return `<span class="gv2-pill ${cls}">${esc(label)}</span>`
}

/**
 * Layer 1 — Descriptive Analytics (Product Sales → Sales summary)
 * Gold v2 Business Taxonomy v2: scope totals, gross margin, and routine vs ≥₱500k large-order mix.
 */
export function installGoldV2TaxonomyPanel(root: HTMLElement) {
  const products = root.querySelector<HTMLElement>('#page-products')
  if (!products || products.querySelector('#bizTaxonomyPanel')) return () => {}

  const panel = document.createElement('section')
  panel.id = 'bizTaxonomyPanel'
  panel.className = 'gv2-card'
  panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${SHARED_STYLE}</style>
    <div class="gv2-head">
      <div class="gv2-head-left">
        <h2>Sales by Business Category: Scope, Margin &amp; Order Mix</h2>
        <span class="gv2-badge">Business Taxonomy v2</span>
      </div>
      <button type="button" id="gv2TaxExport" class="gv2-export" disabled>Export CSV</button>
    </div>
    <div class="gv2-body" data-summary-keep>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <p id="gv2TaxStatus" class="gv2-status" role="status">Loading sales by business category…</p>
        <button type="button" id="gv2TaxRetry" class="btn btn-secondary" hidden>Retry</button>
      </div>
      <div id="gv2TaxContent" hidden>
        <p id="gv2TaxScopeLine" class="gv2-note" style="margin:0 0 10px"></p>
        <ul id="gv2TaxScopes" class="gv2-kpis" aria-label="Business analysis scope totals"></ul>
        <div class="gv2-controls">
          <label for="gv2TaxYear">Panel period</label>
          <select id="gv2TaxYear"></select>
          <label for="gv2TaxScope">Panel scope</label>
          <select id="gv2TaxScope">
            <option value="all">All scopes</option>
            <option value="medical">Medical core</option>
            <option value="non_medical">Non-medical</option>
            <option value="unclassified">Unclassified</option>
          </select>
        </div>
        <details class="gv2-details" open>
          <summary style="cursor:pointer;font-size:13px;font-weight:600;color:#0f2a44;margin-bottom:8px">Full business category table &amp; order mix</summary>
          <div class="gv2-scroll" tabindex="0" role="region" aria-label="Business category breakdown">
            <table class="gv2-table">
              <thead>
                <tr>
                  <th scope="col">Business category</th>
                  <th scope="col">Scope</th>
                  <th scope="col" class="gv2-num">Net sales</th>
                  <th scope="col" class="gv2-num">Share</th>
                  <th scope="col" class="gv2-num">Gross margin</th>
                  <th scope="col">Routine / ≥₱500k mix</th>
                  <th scope="col" class="gv2-num">Lines</th>
                </tr>
              </thead>
              <tbody id="gv2TaxBody"></tbody>
            </table>
          </div>
        </details>
        <details style="margin-top:10px;font-size:12px;color:#526477">
          <summary style="cursor:pointer;font-weight:600;color:#0f2a44">Method &amp; source details</summary>
          <p id="gv2TaxNote" class="gv2-note"></p>
        </details>
      </div>
    </div>`

  products.append(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>(`#${id}`)!
  let controller = new AbortController()
  let disposed = false
  let payload: BusinessCategoryAnalyticsPayload | null = null

  const getSlice = () => {
    if (!payload) return null
    const yearVal = q<HTMLSelectElement>('gv2TaxYear').value
    const scopeVal = q<HTMLSelectElement>('gv2TaxScope').value
    const base =
      yearVal === 'all'
        ? { label: payload.source.years_covered, total: payload.source.total_php, scopes: payload.scope_summary, categories: payload.all_years }
        : (() => {
            const y = payload!.years.find((row) => String(row.year) === yearVal)!
            return { label: String(y.year), total: y.total_php, scopes: y.scope_summary, categories: y.categories }
          })()
    const filtered = scopeVal === 'all' ? base.categories : base.categories.filter((c) => c.analysis_scope === scopeVal)
    return { ...base, categories: filtered }
  }

  const render = () => {
    const slice = getSlice()
    if (!slice) return
    q('gv2TaxScopeLine').textContent = `Applied to this panel: ${slice.label} · ${fmtM(slice.total)} recorded net sales · Approved analysis scope (Business Taxonomy v2)`
    q('gv2TaxScopes').innerHTML = slice.scopes
      .map(
        (s) => `<li>
          <span class="gv2-k-label">${esc(SCOPE_LABELS[s.analysis_scope] ?? s.analysis_scope)}</span>
          <strong class="gv2-k-val">${fmtM(s.net_sales_php)}</strong>
          <span class="gv2-k-sub">${s.share_pct.toFixed(1)}% share · Margin ${fmtPct(s.gross_margin_pct)} · Large ${fmtPct(s.large_order_share_pct)}</span>
        </li>`,
      )
      .join('')

    q('gv2TaxBody').innerHTML = slice.categories.length
      ? slice.categories
          .map((c) => {
            const largePct = c.large_order_share_pct ?? 0
            const routinePct = Math.max(0, 100 - largePct)
            return `<tr>
              <td><strong>${esc(c.category)}</strong></td>
              <td>${scopePill(c.analysis_scope)}</td>
              <td class="gv2-num">${fmtM(c.net_sales_php)}</td>
              <td class="gv2-num">${c.share_pct.toFixed(1)}%</td>
              <td class="gv2-num">${fmtPct(c.gross_margin_pct)}</td>
              <td>
                <div class="gv2-bar-wrap" title="Routine ${fmtM(c.routine_net_php)} (${routinePct.toFixed(0)}%) · Large ≥₱500k ${fmtM(c.large_order_net_php)} (${largePct.toFixed(0)}%)">
                  <div class="gv2-bar" aria-hidden="true">
                    <span class="gv2-bar-r" style="width:${routinePct.toFixed(1)}%"></span>
                    <span class="gv2-bar-l" style="width:${largePct.toFixed(1)}%"></span>
                  </div>
                  <span class="gv2-num" style="font-size:11.5px;color:#526477">${largePct.toFixed(0)}% lg</span>
                </div>
              </td>
              <td class="gv2-num">${c.lines.toLocaleString('en-PH')}</td>
            </tr>`
          })
          .join('')
      : `<tr><td colspan="7" style="color:#526477">No categories match this scope filter.</td></tr>`
  }

  q<HTMLButtonElement>('gv2TaxExport').addEventListener('click', () => {
    const slice = getSlice()
    if (!slice) return
    downloadCsv(
      `medshield_business_taxonomy_${slice.label.replace(/[^0-9a-zA-Z_-]/g, '_')}.csv`,
      ['period', 'analysis_scope', 'business_category', 'net_sales_php', 'share_pct', 'gross_margin_pct', 'routine_net_php', 'large_order_net_php', 'large_order_share_pct', 'lines'],
      slice.categories.map((c) => [
        slice.label,
        c.analysis_scope,
        c.category,
        c.net_sales_php.toFixed(2),
        c.share_pct.toFixed(2),
        c.gross_margin_pct ?? '',
        c.routine_net_php.toFixed(2),
        c.large_order_net_php.toFixed(2),
        c.large_order_share_pct ?? '',
        c.lines,
      ]),
    )
  })

  q('gv2TaxYear').addEventListener('change', () => {
    render()
    window.dispatchEvent(new CustomEvent('medshield:product-period-sync', { detail: { source: 'gv2TaxYear', value: q<HTMLSelectElement>('gv2TaxYear').value } }))
  })
  q('gv2TaxScope').addEventListener('change', render)

  const onSyncPeriod = (event: Event) => {
    const detail = (event as CustomEvent<{ source: string; value: string }>).detail
    if (!detail || detail.source === 'gv2TaxYear' || !payload) return
    const sel = q<HTMLSelectElement>('gv2TaxYear')
    if ([...sel.options].some((o) => o.value === detail.value) && sel.value !== detail.value) {
      sel.value = detail.value
      render()
    }
  }
  window.addEventListener('medshield:product-period-sync', onSyncPeriod)

  const load = () => {
    controller.abort()
    controller = new AbortController()
    const signal = controller.signal
    q('gv2TaxStatus').hidden = false
    q('gv2TaxStatus').textContent = 'Loading sales by business category…'
    q<HTMLButtonElement>('gv2TaxRetry').hidden = true
    q<HTMLButtonElement>('gv2TaxExport').disabled = true
    getJson<BusinessCategoryAnalyticsPayload>('/api/sales/business-category-analytics', { signal })
      .then((data) => {
        if (disposed || signal.aborted) return
        payload = data
        const sel = q<HTMLSelectElement>('gv2TaxYear')
        const prev = sel.value
        sel.replaceChildren(
          new Option(`All years (${data.source.years_covered})`, 'all'),
          ...[...data.years].reverse().map((y) => new Option(String(y.year), String(y.year))),
        )
        if (prev && [...sel.options].some((o) => o.value === prev)) sel.value = prev
        q('gv2TaxNote').textContent = `Reconciled to pinned Gold v2 (${fmtM(data.source.total_php)}, latest month ${data.source.latest_month}, Decisions 064–065). Blue = routine (<₱500k DR), amber = large orders (≥₱500k DR). Zero-cost denominators show —.`
        q('gv2TaxStatus').hidden = true
        q('gv2TaxContent').hidden = false
        q<HTMLButtonElement>('gv2TaxExport').disabled = false
        render()
      })
      .catch(() => {
        if (disposed || signal.aborted) return
        q('gv2TaxStatus').hidden = false
        q('gv2TaxStatus').textContent = 'Sales by business category unavailable. No substitute values are shown.'
        q<HTMLButtonElement>('gv2TaxRetry').hidden = false
        q('gv2TaxContent').hidden = true
        q<HTMLButtonElement>('gv2TaxExport').disabled = true
      })
  }
  q('gv2TaxRetry').addEventListener('click', load)
  load()

  return () => {
    disposed = true
    controller.abort()
    window.removeEventListener('medshield:product-period-sync', onSyncPeriod)
    panel.remove()
  }
}

/**
 * Layer 2 — Diagnostic Analytics (Sales Analysis → Investigate changes)
 * Matched-period YoY growth & margin drivers by Gold v2 business category.
 */
export function installGoldV2CategoryDriversPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-revenue')
  if (!page || page.querySelector('#bizCategoryDriversPanel')) return () => {}

  const panel = document.createElement('section')
  panel.id = 'bizCategoryDriversPanel'
  panel.className = 'gv2-card'
  panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${SHARED_STYLE}</style>
    <div class="gv2-head">
      <div class="gv2-head-left">
        <h3>Matched-Period YoY Drivers by Business Category</h3>
        <span class="gv2-badge">Diagnostic · Business Taxonomy v2</span>
      </div>
      <button type="button" id="gv2DrvExport" class="gv2-export" disabled>Export CSV</button>
    </div>
    <div class="gv2-body" data-summary-keep>
      <p id="gv2DrvStatus" class="gv2-status" role="status">Loading matched-period category drivers…</p>
      <div id="gv2DrvContent" hidden>
        <ul id="gv2DrvKpis" class="gv2-kpis" aria-label="Matched-period YoY totals"></ul>
        <div class="gv2-scroll" tabindex="0" role="region" aria-label="Matched-period YoY drivers by business category">
          <table class="gv2-table">
            <thead>
              <tr>
                <th scope="col">Business category</th>
                <th scope="col">Scope</th>
                <th scope="col" class="gv2-num">Current</th>
                <th scope="col" class="gv2-num">Prior</th>
                <th scope="col" class="gv2-num">Net Δ</th>
                <th scope="col" class="gv2-num">Routine Δ</th>
                <th scope="col" class="gv2-num">Large-order Δ</th>
                <th scope="col" class="gv2-num">Margin Δ</th>
              </tr>
            </thead>
            <tbody id="gv2DrvBody"></tbody>
          </table>
        </div>
        <p id="gv2DrvNote" class="gv2-note"></p>
      </div>
    </div>`

  const mountTarget = page.querySelector('#salesOutputPanel-diagnostics') ?? page
  mountTarget.append(panel)

  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>(`#${id}`)!
  const controller = new AbortController()
  let disposed = false
  let yoyData: BusinessCategoryAnalyticsPayload['diagnostic_yoy'] = null

  q<HTMLButtonElement>('gv2DrvExport').addEventListener('click', () => {
    if (!yoyData) return
    downloadCsv(
      `medshield_gold_v2_yoy_drivers_${yoyData.current_year}_vs_${yoyData.prior_year}.csv`,
      ['period', 'analysis_scope', 'business_category', 'current_php', 'prior_php', 'delta_php', 'contribution_pct', 'routine_delta_php', 'large_order_delta_php', 'current_margin_pct', 'prior_margin_pct', 'margin_delta_pts'],
      yoyData.by_category.map((d) => [
        yoyData!.period_label,
        d.analysis_scope,
        d.category,
        d.current_php.toFixed(2),
        d.prior_php.toFixed(2),
        d.delta_php.toFixed(2),
        d.contribution_pct ?? '',
        d.routine_delta_php.toFixed(2),
        d.large_order_delta_php.toFixed(2),
        d.current_margin_pct ?? '',
        d.prior_margin_pct ?? '',
        d.margin_delta_pts ?? '',
      ]),
    )
  })

  getJson<BusinessCategoryAnalyticsPayload>('/api/sales/business-category-analytics', { signal: controller.signal })
    .then((data) => {
      if (disposed) return
      if (!data.diagnostic_yoy) {
        q('gv2DrvStatus').textContent = 'Matched-period YoY comparison requires at least two overlapping years.'
        return
      }
      yoyData = data.diagnostic_yoy
      const y = yoyData
      q('gv2DrvKpis').innerHTML = `
        <li>
          <span class="gv2-k-label">Matched window</span>
          <strong class="gv2-k-val" style="font-size:16px">${esc(y.period_label)}</strong>
          <span class="gv2-k-sub">${y.matched_months.length} matched calendar months</span>
        </li>
        <li>
          <span class="gv2-k-label">Matched YoY change</span>
          <strong class="gv2-k-val ${y.total_delta_php >= 0 ? 'gv2-pos' : 'gv2-neg'}">${fmtSignedM(y.total_delta_php)}</strong>
          <span class="gv2-k-sub">${y.total_delta_pct === null ? '—' : `${y.total_delta_pct >= 0 ? '+' : ''}${y.total_delta_pct.toFixed(1)}%`} vs ${fmtM(y.prior_total_php)}</span>
        </li>
        <li>
          <span class="gv2-k-label">Accounting check</span>
          <strong class="gv2-k-val">₱${Math.abs(y.reconciliation_diff_php).toFixed(2)} diff</strong>
          <span class="gv2-k-sub">Sum of category deltas equals total</span>
        </li>`

      q('gv2DrvBody').innerHTML = y.by_category
        .map(
          (d) => `<tr>
            <td><strong>${esc(d.category)}</strong></td>
            <td>${scopePill(d.analysis_scope)}</td>
            <td class="gv2-num">${fmtM(d.current_php)}</td>
            <td class="gv2-num">${fmtM(d.prior_php)}</td>
            <td class="gv2-num ${d.delta_php >= 0 ? 'gv2-pos' : 'gv2-neg'}">${fmtSignedM(d.delta_php)}</td>
            <td class="gv2-num">${fmtSignedM(d.routine_delta_php)}</td>
            <td class="gv2-num">${fmtSignedM(d.large_order_delta_php)}</td>
            <td class="gv2-num">${fmtPts(d.margin_delta_pts)}</td>
          </tr>`,
        )
        .join('')

      q('gv2DrvNote').textContent =
        'Contribution arithmetic decomposes recorded matched-month change into routine (<₱500k DR) and large-order (≥₱500k DR) movements. Accounting decomposition does not prove business causation.'
      q('gv2DrvStatus').hidden = true
      q('gv2DrvContent').hidden = false
      q<HTMLButtonElement>('gv2DrvExport').disabled = false
    })
    .catch(() => {
      if (disposed || controller.signal.aborted) return
      q('gv2DrvStatus').textContent = 'Matched-period category drivers unavailable. No substitute values are shown.'
      q('gv2DrvContent').hidden = true
    })

  return () => {
    disposed = true
    controller.abort()
    panel.remove()
  }
}

/**
 * Layer 4 — Prescriptive Analytics (Inventory Planning → Stock review)
 * Category Planning Posture & Routine/Reserve Mix (Gold v2 + Decision 066 eligibility).
 */
export function installGoldV2CategoryPosturePanel(root: HTMLElement) {
  const stockPolicy = root.querySelector<HTMLElement>('#page-inventory #stockPolicy')
  if (!stockPolicy || stockPolicy.querySelector('#bizCategoryPosturePanel')) return () => {}

  const panel = document.createElement('section')
  panel.id = 'bizCategoryPosturePanel'
  panel.className = 'gv2-card'
  panel.setAttribute('data-runtime-panel', '')
  const POSTURE_BOARD_STYLE = `
    #bizCategoryPosturePanel .gv2-mix-bar{display:flex;gap:3px;height:28px!important;width:100%;margin:4px 0 16px!important;overflow:visible}
    #bizCategoryPosturePanel .gv2-mix-seg{height:100%!important;min-height:0!important;border:0!important;border-radius:0!important;padding:0 10px!important;color:#ffffff!important;font-size:11.5px!important;font-weight:700!important;line-height:1!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;white-space:nowrap;overflow:hidden;cursor:pointer;transition:transform 220ms cubic-bezier(0.34,1.56,0.64,1),opacity 160ms ease}
    #bizCategoryPosturePanel .gv2-mix-seg:first-child{border-radius:7px 0 0 7px!important}
    #bizCategoryPosturePanel .gv2-mix-seg:last-child{border-radius:0 7px 7px 0!important}
    #bizCategoryPosturePanel .gv2-mix-seg:only-child{border-radius:7px!important}
    #bizCategoryPosturePanel .gv2-mix-bar:hover .gv2-mix-seg{opacity:.48}
    #bizCategoryPosturePanel .gv2-mix-bar:hover .gv2-mix-seg:hover{opacity:1;transform:scaleY(1.18);z-index:2;border-radius:5px!important}
    #bizCategoryPosturePanel .gv2-pos-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:0 0 18px!important}
    #bizCategoryPosturePanel .gv2-pos-pills{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
    #bizCategoryPosturePanel .gv2-pos-pill{display:inline-flex!important;align-items:center!important;gap:6px!important;height:34px!important;min-height:34px!important;padding:0 12px!important;border-radius:8px!important;border:1.5px solid #cbd2d9!important;background:#ffffff!important;color:#334e68!important;font-size:12px!important;font-weight:700!important;line-height:1!important;cursor:pointer;transition:background-color 160ms ease,color 160ms ease,border-color 160ms ease}
    #bizCategoryPosturePanel .gv2-pos-pill-dot{width:8px;height:8px;border-radius:999px;flex-shrink:0}
    #bizCategoryPosturePanel .gv2-pos-sort{padding:0 12px!important;height:34px!important;min-height:34px!important;font-size:12px!important;font-weight:600;border-radius:8px!important;border:1px solid #cbd2d9!important;background:#ffffff;color:#0f2a44;cursor:pointer}
    #bizCategoryPosturePanel .gv2-pos-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
    @media(max-width:960px){#bizCategoryPosturePanel .gv2-pos-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:600px){#bizCategoryPosturePanel .gv2-pos-grid{grid-template-columns:minmax(0,1fr)}}
    #bizCategoryPosturePanel .gv2-b-card{width:100%!important;height:auto!important;min-height:0!important;text-align:left!important;white-space:normal!important;border:1.5px solid #d5dee9!important;border-radius:11px!important;padding:14px 15px!important;background:#ffffff!important;color:#0f2a44!important;display:flex!important;flex-direction:column!important;gap:10px!important;cursor:pointer;transition:transform 220ms cubic-bezier(0.34,1.56,0.64,1),box-shadow 180ms ease,border-color 160ms ease}
    #bizCategoryPosturePanel .gv2-b-card:hover{transform:translateY(-3px);box-shadow:0 10px 20px rgba(15,42,68,0.11)}
    #bizCategoryPosturePanel .gv2-b-main{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px}
    #bizCategoryPosturePanel .gv2-b-info{min-width:0;flex:1;display:flex;flex-direction:column;gap:4px}
    #bizCategoryPosturePanel .gv2-b-tag{display:inline-block;align-self:flex-start;font-size:10px;font-weight:700;letter-spacing:0.03em;text-transform:uppercase;padding:3px 7px;border-radius:5px;color:#ffffff}
    #bizCategoryPosturePanel .gv2-b-name{font-size:13.5px;font-weight:700;color:#0f2a44;line-height:1.3;overflow-wrap:anywhere}
    #bizCategoryPosturePanel .gv2-b-val{font-size:18px;font-weight:800;color:#0f2a44;font-variant-numeric:tabular-nums;line-height:1.2}
    #bizCategoryPosturePanel .gv2-b-ring{display:flex;flex-direction:column;align-items:center;flex-shrink:0}
    #bizCategoryPosturePanel .gv2-b-ring-sub{font-size:10px;font-weight:600;color:#64748b;margin-top:-2px}
    #bizCategoryPosturePanel .gv2-b-foot{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:8px;border-top:1px solid #eef2f6;font-size:11.5px;color:#526477;font-variant-numeric:tabular-nums}
    #bizCategoryPosturePanel .gv2-b-actions{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:16px 0 14px!important;font-size:12px;color:#526477}
    #bizCategoryPosturePanel .gv2-b-more{background:transparent!important;border:0!important;padding:2px 0!important;height:auto!important;min-height:0!important;color:#0f2a44!important;font-size:12.5px!important;font-weight:700!important;text-decoration:underline;cursor:pointer}
    #bizCategoryPosturePanel .gv2-b-inspector{margin:0 0 12px!important;border-radius:10px;padding:14px 16px;background:#e4eef7;border:1px solid #b8cde0;color:#0f2a44;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;font-size:12.5px}
    #bizCategoryPosturePanel .gv2-b-inspector strong{font-size:13.5px;display:block;color:#0f2a44}
    #bizCategoryPosturePanel .gv2-b-inspector p{margin:4px 0 0;line-height:1.45;color:#243b53}
    #bizCategoryPosturePanel .gv2-b-inspector-nums{text-align:right;font-weight:700;color:#0f2a44;font-variant-numeric:tabular-nums;white-space:nowrap}
    #bizCategoryPosturePanel .gv2-b-inspector-sub{color:#243b53;font-weight:600;margin-top:2px}
    html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-card,html[data-theme="dark"] #bizCategoryPosturePanel .gv2-pos-sort{background:#14283b!important;border-color:#223848!important;color:#edf6fb!important}
    html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-inspector{background:#17324b;border-color:#2c4d6b;color:#edf6fb}
    html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-inspector strong,html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-inspector-nums{color:#edf6fb}
    html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-inspector p,html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-inspector-sub{color:#c9dceb}
    html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-name,html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-val,html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-more{color:#edf6fb!important}
    html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-foot,html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-ring-sub,html[data-theme="dark"] #bizCategoryPosturePanel .gv2-b-actions{color:#bdd1dc;border-top-color:#223848}
    @media(prefers-reduced-motion:reduce){#bizCategoryPosturePanel .gv2-b-card,#bizCategoryPosturePanel .gv2-mix-seg{transition:none!important;transform:none!important}}
  `

  panel.innerHTML = `<style>${SHARED_STYLE}${POSTURE_BOARD_STYLE}</style>
    <div class="gv2-head">
      <div class="gv2-head-left">
        <h3>Category Stock Posture &amp; Routine/Reserve Mix</h3>
        <span class="gv2-badge">Category planning</span>
      </div>
      <button type="button" id="gv2PosExport" class="gv2-export" disabled>Export category posture CSV</button>
    </div>
    <div class="gv2-body" data-summary-keep>
      <p id="gv2PosStatus" class="gv2-status" role="status">Loading category planning posture…</p>
      <div id="gv2PosContent" hidden>
        <div id="gv2PosMixBar" class="gv2-mix-bar" role="group" aria-label="Sales share by planning posture"></div>
        <div class="gv2-pos-toolbar">
          <div id="gv2PosSummary" class="gv2-pos-pills" role="group" aria-label="Filter categories by planning posture"></div>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#526477">
            <select id="gv2PosSort" class="gv2-pos-sort" aria-label="Sort categories">
              <option value="sales">Sort: Highest sales</option>
              <option value="lo">Sort: Highest large-order %</option>
              <option value="margin">Sort: Highest margin</option>
            </select>
          </label>
        </div>
        <section id="gv2PosAnswer" class="chart-business-answer" data-summary-keep><h4>Which categories rely most on large orders?</h4><p class="cba-finding"></p><p class="cba-scope"></p><p class="cba-limit">Derived category guidance from sales history; current stock, supplier lead times and expiry are unverified. Review routine and reserve needs separately before buying.</p></section>
        <div id="gv2PosBoard" class="gv2-pos-grid" aria-label="Business categories with labeled large-order share bars"></div>
        <div id="gv2PosActions" class="gv2-b-actions"></div>
        <div id="gv2PosInspector" class="gv2-b-inspector" hidden></div>
        <p id="gv2PosNote" class="gv2-note"></p>
      </div>
    </div>`

  const baseline = stockPolicy.querySelector('#automaticBaselinePlan')
  if (baseline) baseline.after(panel)
  else stockPolicy.prepend(panel)

  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>(`#${id}`)!
  const controller = new AbortController()
  let disposed = false
  let postureRows: PrescriptiveCategoryPosture[] = []

  q<HTMLButtonElement>('gv2PosExport').addEventListener('click', () => {
    if (!postureRows.length) return
    downloadCsv(
      'medshield_gold_v2_category_posture.csv',
      ['analysis_scope', 'business_category', 'net_last_12m_php', 'routine_last_12m_php', 'large_order_last_12m_php', 'large_order_share_pct', 'gross_margin_pct', 'posture_code', 'posture_label', 'planning_guidance'],
      postureRows.map((p) => [
        p.analysis_scope,
        p.category,
        p.net_last_12m_php.toFixed(2),
        p.routine_last_12m_php.toFixed(2),
        p.large_order_last_12m_php.toFixed(2),
        p.large_order_share_pct ?? '',
        p.gross_margin_pct ?? '',
        p.posture_code,
        p.posture_label,
        p.planning_guidance,
      ]),
    )
  })

  getJson<BusinessCategoryAnalyticsPayload>('/api/sales/business-category-analytics', { signal: controller.signal })
    .then((data) => {
      if (disposed) return
      postureRows = data.prescriptive_posture.categories
      // Official MedShield system design palette (Navy / Teal / Steel Blue / Slate — zero orange/pastel):
      const GROUPS: Array<{
        code: PrescriptiveCategoryPosture['posture_code']
        shortLabel: string
        fullLabel: string
        color: string
      }> = [
        { code: 'tender_reserve', shortLabel: 'Tender reserve', fullLabel: 'Tender / large-order reserve', color: '#0f2a44' },
        { code: 'routine_range', shortLabel: 'Routine core', fullLabel: 'Routine core — plan by range', color: '#0e6b6f' },
        { code: 'order_on_demand', shortLabel: 'Order on demand', fullLabel: 'Intermittent — order on demand', color: '#2c5282' },
        { code: 'separate_non_medical', shortLabel: 'Non-medical', fullLabel: 'Keep separate (non-medical)', color: '#64748b' },
      ]
      const groupByCode = new Map(GROUPS.map((g) => [g.code, g]))
      const ringSvg = (pctVal: number | null, color: string) => {
        return businessShareBar(pctVal, color)
      }

      let selectedPosture: PrescriptiveCategoryPosture['posture_code'] | 'all' = 'all'
      let sortMode: 'sales' | 'lo' | 'margin' = 'sales'
      let showAll = false
      let selectedCategory = postureRows[0]?.category ?? ''

      const sortSelect = q<HTMLSelectElement>('gv2PosSort')
      sortSelect.addEventListener('change', () => {
        sortMode = (sortSelect.value as 'sales' | 'lo' | 'margin') || 'sales'
        renderBoard()
      })

      const renderBoard = () => {
        const totalNet = Math.max(postureRows.reduce((s, p) => s + Math.max(0, p.net_last_12m_php), 0), 1)
        // 1. Interactive 100% composition bar
        q('gv2PosMixBar').innerHTML = GROUPS.map((g) => {
          const list = postureRows.filter((p) => p.posture_code === g.code)
          const net = list.reduce((a, p) => a + Math.max(0, p.net_last_12m_php), 0)
          const share = (net / totalNet) * 100
          if (list.length === 0) return ''
          const dimmed = selectedPosture !== 'all' && selectedPosture !== g.code
          return `<button type="button" class="gv2-mix-seg" data-pos-filter="${g.code}" title="${esc(g.fullLabel)}: ${fmtM(net)} (${share.toFixed(0)}%)"
            style="width:${share.toFixed(2)}%;background:${g.color};opacity:${dimmed ? '0.35' : '1'}">
            ${share >= 12 ? `${esc(g.shortLabel)} ${Math.round(share)}%` : ''}
          </button>`
        }).join('')

        // 2. Color-coded filter pills
        q('gv2PosSummary').innerHTML = [
          `<button type="button" class="gv2-pos-pill" data-pos-filter="all" aria-pressed="${selectedPosture === 'all'}"
            style="background:${selectedPosture === 'all' ? '#0f2a44' : '#ffffff'}!important;color:${selectedPosture === 'all' ? '#ffffff' : '#334e68'}!important;border-color:${selectedPosture === 'all' ? '#0f2a44' : '#cbd2d9'}!important">
            All (${postureRows.length})
          </button>`,
          ...GROUPS.map((g) => {
            const count = postureRows.filter((p) => p.posture_code === g.code).length
            const active = selectedPosture === g.code
            return `<button type="button" class="gv2-pos-pill" data-pos-filter="${g.code}" aria-pressed="${active}"
              style="background:${active ? g.color : '#ffffff'}!important;color:${active ? '#ffffff' : g.color}!important;border-color:${g.color}!important">
              <span class="gv2-pos-pill-dot" style="background:${active ? '#ffffff' : g.color}"></span>
              ${esc(g.shortLabel)} · ${count}
            </button>`
          }),
        ].join('')

        panel.querySelectorAll<HTMLButtonElement>('[data-pos-filter]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const code = btn.dataset.posFilter as PrescriptiveCategoryPosture['posture_code'] | 'all'
            selectedPosture = code !== 'all' && selectedPosture === code ? 'all' : code
            showAll = selectedPosture !== 'all'
            renderBoard()
          })
        })

        // 3. Sorted & filtered Style B Radial Ring cards
        const filtered = (selectedPosture === 'all' ? [...postureRows] : postureRows.filter((p) => p.posture_code === selectedPosture))
          .sort((a, b) =>
            sortMode === 'lo'
              ? (b.large_order_share_pct ?? -1) - (a.large_order_share_pct ?? -1)
              : sortMode === 'margin'
                ? (b.gross_margin_pct ?? -999) - (a.gross_margin_pct ?? -999)
                : b.net_last_12m_php - a.net_last_12m_php,
          )
        const visible = showAll ? filtered : filtered.slice(0, 6)
        const largest = [...filtered].filter(p => p.large_order_share_pct != null).sort((a,b) => b.large_order_share_pct! - a.large_order_share_pct!)[0]
        q('gv2PosAnswer').querySelector('.cba-finding')!.textContent = largest ? `Business Answer · ${largest.category} has the highest large-order share in this filter: ${fmtPct(largest.large_order_share_pct)} (${fmtM(largest.large_order_last_12m_php)} of ${fmtM(largest.net_last_12m_php)} net sales). Showing ${visible.length} of ${filtered.length} categories.` : 'Business Answer · No category has a supplied large-order share in this filter.'
        q('gv2PosAnswer').querySelector('.cba-scope')!.textContent = `Latest 12 source months · through ${data.source.latest_month || 'date not supplied'} · PHP. Each bar compares a category with its own sales. The composition strip uses positive category net sales across all categories; negative values are excluded from that strip.`
        if (!visible.some((p) => p.category === selectedCategory)) {
          selectedCategory = visible[0]?.category ?? ''
        }

        q('gv2PosBoard').innerHTML = visible
          .map((p) => {
            const g = groupByCode.get(p.posture_code) ?? GROUPS[3]
            const active = p.category === selectedCategory
            return `<button type="button" class="gv2-b-card" data-pos-cat="${esc(p.category)}" aria-pressed="${active}"
              style="border-color:${active ? g.color : '#d5dee9'}!important;box-shadow:${active ? `0 0 0 2px ${g.color}` : 'none'}">
              <div class="gv2-b-main">
                <div class="gv2-b-info">
                  <span class="gv2-b-tag" style="background:${g.color}">${esc(g.fullLabel)}</span>
                  <span class="gv2-b-name">${esc(p.category)}</span>
                  <span class="gv2-b-val">${fmtM(p.net_last_12m_php)}</span>
                </div>
                <div class="gv2-b-ring">
                  ${ringSvg(p.large_order_share_pct, g.color)}
                </div>
              </div>
              <div class="gv2-b-foot">
                <span>Routine ${fmtM(p.routine_last_12m_php)}</span>
                <span>Margin ${fmtPct(p.gross_margin_pct)}</span>
              </div>
            </button>`
          })
          .join('')

        q('gv2PosBoard')
          .querySelectorAll<HTMLButtonElement>('[data-pos-cat]')
          .forEach((card) => {
            card.addEventListener('click', () => {
              selectedCategory = card.dataset.posCat ?? ''
              renderBoard()
            })
          })

        // 4. Show all / Show top 6 footer
        const actions = q('gv2PosActions')
        if (filtered.length > 6) {
          actions.innerHTML = `<span>Showing ${visible.length} of ${filtered.length} categories · Click any card to inspect its guidance</span>
            <button type="button" class="gv2-b-more" id="gv2PosMoreBtn">${showAll ? 'Show top 6' : `Show all ${filtered.length}`}</button>`
          actions.querySelector('#gv2PosMoreBtn')?.addEventListener('click', () => {
            showAll = !showAll
            renderBoard()
          })
        } else {
          actions.innerHTML = `<span>Showing all ${filtered.length} categories · Click any card to inspect its guidance</span>`
        }

        // 5. MedShield-themed live inspector callout for the selected card
        const activeRow = visible.find((p) => p.category === selectedCategory)
        const inspector = q('gv2PosInspector')
        if (activeRow) {
          const g = groupByCode.get(activeRow.posture_code) ?? GROUPS[3]
          inspector.hidden = false
          inspector.style.borderLeft = `5px solid ${g.color}`
          inspector.innerHTML = `
            <div style="min-width:0;flex:1">
              <strong>${esc(activeRow.category)} · ${esc(g.fullLabel)}</strong>
              <p>${esc(activeRow.planning_guidance)}</p>
            </div>
            <div class="gv2-b-inspector-nums">
              <div>Routine ${fmtM(activeRow.routine_last_12m_php)}</div>
              <div class="gv2-b-inspector-sub">Large ${fmtM(activeRow.large_order_last_12m_php)} (${fmtPct(activeRow.large_order_share_pct)})</div>
            </div>`
        } else {
          inspector.hidden = true
        }
      }

      renderBoard()

      q('gv2PosNote').textContent = data.prescriptive_posture.guardrail
      q('gv2PosStatus').hidden = true
      q('gv2PosContent').hidden = false
      q<HTMLButtonElement>('gv2PosExport').disabled = false
    })
    .catch(() => {
      if (disposed || controller.signal.aborted) return
      q('gv2PosStatus').textContent = 'Category stock posture unavailable. No substitute values are shown.'
      q('gv2PosContent').hidden = true
    })

  return () => {
    disposed = true
    controller.abort()
    panel.remove()
  }
}
