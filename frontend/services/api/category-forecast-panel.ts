import { getJson } from './api-client'

/**
 * Layer 3 — Predictive Analytics (Sales Forecasts → Quarterly outlook)
 * Routine-sales mean_6 forecast by Gold v2 business category (Decision 066).
 * Reads authenticated GET /api/sales/category-forecasts; fails closed with no substitute values.
 */

export interface CategoryForecastRow {
  series: string
  routine_last_12m_php: number
  large_orders_last_12m_php: number
  test_wape_pct: number | null
  test_bias_pct: number | null
  test_months: number
  range_inside_pct: number
  status: 'peso forecast' | 'too irregular for a peso forecast'
  forecast_next_month_php: number | null
  range_low_php: number | null
  range_high_php: number | null
  forecast_quarter_php: number | null
  avg_monthly_miss_php?: number | null
  worst_month_miss_php?: number | null
}

export interface CategoryForecastsPayload {
  status: string
  decision: string
  method: string
  source: {
    table: string
    latest_month: string
    next_month: string
    rules_sha256: string
  }
  counts: {
    total_series: number
    with_peso_forecast: number
    too_irregular: number
  }
  with_peso_forecast: CategoryForecastRow[]
  irregular_series: CategoryForecastRow[]
  bias_note: string
  peso_miss_note?: string
  guardrail: string
  forecast_approved: boolean
  procurement_approved: boolean
}

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/** Peso miss: "₱735k"; unavailable (not reproduced or not computed) shows an explicit dash with a title. */
const fmtMiss = (v: number | null | undefined) => v == null || !Number.isFinite(v) ? '<span title="Not available: did not reproduce the stored backtest">—</span>' : fmtM(v)
const fmtM = (v: number | null) => {
  if (v === null) return '—'
  const sign = v < 0 ? '−' : ''
  const abs = Math.abs(v)
  if (abs >= 1e6) return `${sign}₱${(abs / 1e6).toFixed(2)}M`
  if (abs >= 1e3) return `${sign}₱${(abs / 1e3).toFixed(1)}k`
  return `${sign}₱${Math.round(abs).toLocaleString('en-PH')}`
}

const fmtPct = (v: number | null) => (v === null ? '—' : `${v.toFixed(1)}%`)
const fmtSignedPct = (v: number | null) =>
  v === null ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`

const monthLabel = (ym: string) =>
  new Date(`${ym}-01T00:00:00Z`).toLocaleDateString('en-PH', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

const csvCell = (v: string | number | null | undefined) => {
  const s = String(v ?? '')
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

const STYLE = `
#catForecastPanel{background:#fff;border:1px solid var(--ms-card-border,#d5dee9);border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgb(15 42 68 / 5%);margin-top:16px;min-width:0}
#catForecastPanel .cf-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#0f2a44;color:#fff;padding:14px 20px}
#catForecastPanel .cf-head-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#catForecastPanel .cf-head h2{margin:0;font-size:16px;line-height:1.3;font-weight:700;color:#fff}
#catForecastPanel .cf-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.24);color:#e2ecf5}
#catForecastPanel .cf-export{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.28);border-radius:8px;padding:6px 12px;font-size:12.5px;font-weight:600;cursor:pointer}
#catForecastPanel .cf-export:hover:not(:disabled){background:rgba(255,255,255,.22)}
#catForecastPanel .cf-export:disabled{opacity:.45;cursor:not-allowed}
#catForecastPanel .cf-body{padding:16px 20px}
#catForecastPanel .cf-status{margin:0;font-size:13.5px;color:#526477}
#catForecastPanel .cf-status[hidden]{display:none}
#catForecastPanel .cf-bias{margin:0 0 14px;padding:10px 14px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1;color:#334155;font-size:13px;line-height:1.45}
#catForecastPanel .cf-scroll{overflow-x:auto;border:1px solid #e2e8f0;border-radius:8px}
#catForecastPanel .cf-scroll:focus-visible{outline:2px solid #2f6db5;outline-offset:2px}
#catForecastPanel table{width:100%;border-collapse:collapse;font-size:13px;min-width:600px}
#catForecastPanel th,#catForecastPanel td{padding:9px 11px;text-align:left;border-bottom:1px solid #edf2f7;vertical-align:middle}
#catForecastPanel thead th{background:#f8fafc;color:#334155;font-weight:700;font-size:12px;white-space:nowrap}
#catForecastPanel tbody tr:last-child td{border-bottom:0}
#catForecastPanel .cf-num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
#catForecastPanel details.cf-irreg{margin-top:14px;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px;background:#f8fafc}
#catForecastPanel details.cf-irreg summary{cursor:pointer;font-weight:600;font-size:13.5px;color:#0f2a44}
#catForecastPanel details.cf-irreg[open] summary{margin-bottom:10px}
#catForecastPanel .cf-note{margin:12px 0 0;font-size:12px;line-height:1.5;color:#526477}
@media(max-width:600px){#catForecastPanel .cf-head{padding:12px 14px}#catForecastPanel .cf-body{padding:12px 14px}}
`

export function installCategoryForecastPanel(root: HTMLElement) {
  const target = root.querySelector<HTMLElement>('#page-forecast #forecastQuarterlyView')
  if (!target || target.querySelector('#catForecastPanel')) return () => {}

  const panel = document.createElement('section')
  panel.id = 'catForecastPanel'
  panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style>
    <div class="cf-head">
      <div class="cf-head-left">
        <h2>Routine Forecast by Business Category</h2>
        <span class="cf-badge">Candidate planning</span>
      </div>
      <button type="button" id="cfExport" class="cf-export" disabled>Export CSV</button>
    </div>
    <div class="cf-body" data-summary-keep>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <p id="cfStatus" class="cf-status" role="status">Loading category forecasts…</p>
        <button type="button" id="cfRetry" class="btn btn-secondary" hidden>Retry</button>
      </div>
      <div id="cfContent" hidden>
        <p id="cfScopeLine" class="cf-note" style="margin:0 0 10px"></p>
        <p id="cfBias" class="cf-bias"></p>
        <div class="cf-scroll" tabindex="0" role="region" aria-label="Forecastable business categories">
          <table>
            <thead>
              <tr>
                <th scope="col">Series</th>
                <th scope="col" class="cf-num" id="cfNextCol">Target month</th>
                <th scope="col" class="cf-num">80% range</th>
                <th scope="col" class="cf-num">Target quarter</th>
                <th scope="col" class="cf-num" title="Weighted absolute percentage error on past test months">Avg error (%)</th>
                <th scope="col" class="cf-num" title="Average monthly miss in pesos over the backtest months">Avg monthly miss (₱)</th>
                <th scope="col" class="cf-num">Bias</th>
                <th scope="col" class="cf-num">In range</th>
              </tr>
            </thead>
            <tbody id="cfForecastBody"></tbody>
          </table>
        </div>
        <details class="cf-irreg" id="cfIrregDetails">
          <summary id="cfIrregSummary">Categories too irregular for a peso forecast</summary>
          <div class="cf-scroll" tabindex="0" role="region" aria-label="Irregular business categories">
            <table>
              <thead>
                <tr>
                  <th scope="col">Series</th>
                  <th scope="col" class="cf-num">Routine (last 12m)</th>
                  <th scope="col" class="cf-num">Large orders (last 12m)</th>
                  <th scope="col" class="cf-num" title="Weighted absolute percentage error on past test months">Avg error (%)</th>
                  <th scope="col" class="cf-num" title="Average monthly miss in pesos over the backtest months">Avg monthly miss (₱)</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody id="cfIrregBody"></tbody>
            </table>
          </div>
        </details>
        <details style="margin-top:10px;font-size:12px;color:#526477">
          <summary style="cursor:pointer;font-weight:600;color:#0f2a44">Method &amp; source details</summary>
          <p id="cfNote" class="cf-note"></p>
        </details>
      </div>
    </div>`

  target.append(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>(`#${id}`)!
  let controller = new AbortController()
  let disposed = false
  let payload: CategoryForecastsPayload | null = null

  q<HTMLButtonElement>('cfExport').addEventListener('click', () => {
    if (!payload) return
    const all = [...payload.with_peso_forecast, ...payload.irregular_series]
    const head = [
      'series',
      'status',
      'latest_month',
      'next_month',
      'forecast_next_month_php',
      'range_low_php',
      'range_high_php',
      'forecast_quarter_php',
      'test_wape_pct',
      'test_bias_pct',
      'avg_monthly_miss_php',
      'worst_month_miss_php',
      'range_inside_pct',
      'routine_last_12m_php',
      'large_orders_last_12m_php',
    ]
    const lines = [
      head.map(csvCell).join(','),
      ...all.map((r) =>
        [
          r.series,
          r.status,
          payload!.source.latest_month,
          payload!.source.next_month,
          r.forecast_next_month_php ?? '',
          r.range_low_php ?? '',
          r.range_high_php ?? '',
          r.forecast_quarter_php ?? '',
          r.test_wape_pct ?? '',
          r.test_bias_pct ?? '',
          r.avg_monthly_miss_php == null ? '' : r.avg_monthly_miss_php.toFixed(2),
          r.worst_month_miss_php == null ? '' : r.worst_month_miss_php.toFixed(2),
          r.range_inside_pct,
          r.routine_last_12m_php.toFixed(2),
          r.large_orders_last_12m_php.toFixed(2),
        ]
          .map(csvCell)
          .join(','),
      ),
    ]
    const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), {
      href: url,
      download: `medshield_category_forecasts_${payload.source.next_month}.csv`,
    })
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  })

  const load = () => {
    controller.abort()
    controller = new AbortController()
    const signal = controller.signal
    q('cfStatus').hidden = false
    q('cfStatus').textContent = 'Loading category forecasts…'
    q<HTMLButtonElement>('cfRetry').hidden = true
    q<HTMLButtonElement>('cfExport').disabled = true
    getJson<CategoryForecastsPayload>('/api/sales/category-forecasts', { signal })
      .then((data) => {
        if (disposed || signal.aborted) return
        payload = data
        q('cfScopeLine').textContent = `Sales through ${monthLabel(data.source.latest_month)} · Target month: ${monthLabel(data.source.next_month)} (stored projection) · Routine sales under ₱500k`
        q('cfNextCol').textContent = monthLabel(data.source.next_month)
        q('cfBias').textContent = data.peso_miss_note ? `${data.bias_note} ${data.peso_miss_note}` : data.bias_note

        q('cfForecastBody').innerHTML = data.with_peso_forecast
          .map(
            (r) => `<tr>
              <td><strong>${esc(r.series)}</strong></td>
              <td class="cf-num"><strong>${fmtM(r.forecast_next_month_php)}</strong></td>
              <td class="cf-num">${fmtM(r.range_low_php)} – ${fmtM(r.range_high_php)}</td>
              <td class="cf-num"><strong>${fmtM(r.forecast_quarter_php)}</strong></td>
              <td class="cf-num">${fmtPct(r.test_wape_pct)}</td>
              <td class="cf-num" data-peso-miss>${fmtMiss(r.avg_monthly_miss_php)}</td>
              <td class="cf-num">${fmtSignedPct(r.test_bias_pct)}</td>
              <td class="cf-num">${fmtPct(r.range_inside_pct)}</td>
            </tr>`,
          )
          .join('')

        q('cfIrregSummary').textContent =
          `${data.counts.too_irregular} categories too irregular for a peso forecast (average error > 50%)`
        q('cfIrregBody').innerHTML = [...data.irregular_series]
          .sort((a, b) => (b.avg_monthly_miss_php ?? -1) - (a.avg_monthly_miss_php ?? -1))
          .map(
            (r) => `<tr>
              <td>${esc(r.series)}</td>
              <td class="cf-num">${fmtM(r.routine_last_12m_php)}</td>
              <td class="cf-num">${fmtM(r.large_orders_last_12m_php)}</td>
              <td class="cf-num">${fmtPct(r.test_wape_pct)}</td>
              <td class="cf-num" data-peso-miss>${fmtMiss(r.avg_monthly_miss_php)}</td>
              <td style="color:#526477">Use watchlist / sell-next-month outlook</td>
            </tr>`,
          )
          .join('')

        q('cfNote').textContent = `${data.guardrail} Reference method: Six-month sales average (mean_6, Decision 066, Gold v2). Latest sales: ${monthLabel(data.source.latest_month)}. Rules SHA: ${data.source.rules_sha256.slice(0, 12)}…`
        q('cfStatus').hidden = true
        q('cfContent').hidden = false
        q<HTMLButtonElement>('cfExport').disabled = false
      })
      .catch(() => {
        if (disposed || signal.aborted) return
        q('cfStatus').hidden = false
        q('cfStatus').textContent = 'Category forecasts unavailable. No substitute values are shown.'
        q<HTMLButtonElement>('cfRetry').hidden = false
        q('cfContent').hidden = true
        q<HTMLButtonElement>('cfExport').disabled = true
      })
  }
  q('cfRetry').addEventListener('click', load)
  load()

  return () => {
    disposed = true
    controller.abort()
    panel.remove()
  }
}
