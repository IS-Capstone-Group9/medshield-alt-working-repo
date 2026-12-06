import { getJson } from './api-client'
import { DISEASE_NAMES, diseaseLabel } from './panel-kit'
import { monthLabel, provinceName, type OutlookData } from './disease-medicine-outlook-panel'
import type { SurgeData } from './surge-preparedness-panel'

type EarlyWarningTerritory = {
  territory: string
  territory_id?: string
  climate?: {
    observed_season?: { peak_months: string[]; prepare_by: string; peak_share_pct?: number } | null
    temperature?: { anomaly_c?: number | null; dengue_watch?: boolean } | null
  } | null
}
type EarlyWarningData = {
  territories: EarlyWarningTerritory[]
  enso?: { phase?: string; context?: string } | null
}
type DiseaseEvidenceBenchmark = {
  disease: string
  consistency: 'consistent' | 'partly_consistent' | 'inconsistent'
  local_pattern_summary: string
  literature_range_summary: string
  sales_link_status: string
  evidence_line: string
}
type DiseaseEvidenceData = {
  status: string
  summary_counts: { consistent: number; partly_consistent: number; inconsistent: number }
  phase3_sales_link_test: {
    study_id: string
    verdict: string
    passed_count: number
    holm_family_size: number
    summary: string
  }
  evidence_line_summary: string
  benchmarks: DiseaseEvidenceBenchmark[]
  sales_forecast: false
  procurement_approved: false
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))
const num = (v: number) => Math.round(v).toLocaleString('en-PH')
const csvCell = (value: string | number) => {
  const s = String(value)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

const SHORT_SIGNAL: Record<string, string> = {
  Dengue: 'Rain lag 1 (ρ +0.37) · Temp lag 2 (+0.41)',
  Leptospirosis: 'Rain lag 1 (ρ +0.46) · Flood-linked',
  Typhoid: 'Jul & Oct peak · Weak monthly rain lag',
  ILI: 'Aug–Oct peak · Matches PH Jun–Nov',
  Diarrhoeal: 'Feb peak · Calendar only (trend confound)',
}

const shortProduct = (p: string) =>
  p.replace(/\(or lactated Ringer's\)\s*/i, '').replace(/isotonic crystalloid /i, '').replace(/\s+tablet/i, ' tab').replace(/\s+capsule/i, ' cap')

type ActionBucket = {
  id: 'buffer' | 'readiness' | 'on_demand' | 'review'
  title: string
  badge: string
  color: string
  bg: string
  action: string
  items: Array<{
    product: string
    generic: string
    diseases: string[]
    unitsMid: number
    unitsLow: number
    unitsHigh: number
    unit: string
    abc: string
  }>
}

function buildActionPlaybook(outlook: OutlookData): ActionBucket[] {
  const buckets: Record<ActionBucket['id'], ActionBucket> = {
    buffer: {
      id: 'buffer',
      title: 'Buffer stock',
      badge: 'Keep safety stock',
      color: '#0f2a44',
      bg: '#e8eff6',
      action: 'Check safety stock & lead time before peak.',
      items: [],
    },
    readiness: {
      id: 'readiness',
      title: 'Tender ready',
      badge: 'Stage pricing',
      color: '#335c81',
      bg: '#f1f5f9',
      action: 'Prep LGU/hospital bid pricing; no speculative stock.',
      items: [],
    },
    on_demand: {
      id: 'on_demand',
      title: 'On demand',
      badge: 'Order on PO',
      color: '#1e3a5f',
      bg: '#eef4ff',
      action: 'Buy only on confirmed PO to avoid expiry.',
      items: [],
    },
    review: {
      id: 'review',
      title: 'Catalog check',
      badge: 'Verify SKU',
      color: '#64748b',
      bg: '#f1f5f9',
      action: 'Low sales / unmapped; confirm pack size and catalog status.',
      items: [],
    },
  }

  const byProduct = new Map<string, {
    product: string
    generic: string
    diseases: Set<string>
    unitsMid: number
    unitsLow: number
    unitsHigh: number
    unit: string
    bucketId: ActionBucket['id']
    abc: string
  }>()

  for (const row of outlook.territory_need) {
    const key = `${row.generic}|${row.product}`
    const reading = row.medshield_match === 'exact_generic' ? row.medshield_pattern?.reading : undefined
    const bucketId: ActionBucket['id'] =
      reading === 'buffer' || reading === 'forecast' ? 'buffer'
      : reading === 'readiness' ? 'readiness'
      : reading === 'on_demand' ? 'on_demand'
      : 'review'
    const existing = byProduct.get(key)
    if (existing) {
      existing.diseases.add(row.disease)
      existing.unitsMid += row.units_mid
      existing.unitsLow += row.units_low
      existing.unitsHigh += row.units_high
    } else {
      byProduct.set(key, {
        product: row.product,
        generic: row.generic,
        diseases: new Set([row.disease]),
        unitsMid: row.units_mid,
        unitsLow: row.units_low,
        unitsHigh: row.units_high,
        unit: row.unit,
        bucketId,
        abc: row.medshield_pattern?.abc ?? '—',
      })
    }
  }

  for (const item of byProduct.values()) {
    buckets[item.bucketId].items.push({
      product: item.product,
      generic: item.generic,
      diseases: [...item.diseases],
      unitsMid: item.unitsMid,
      unitsLow: item.unitsLow,
      unitsHigh: item.unitsHigh,
      unit: item.unit,
      abc: item.abc,
    })
  }
  for (const b of Object.values(buckets)) b.items.sort((a, c) => c.unitsMid - a.unitsMid)
  return Object.values(buckets).filter((b) => b.items.length > 0)
}

/**
 * Compact, color-coded Track 2 analytical hub for #page-seasonal-outlook (Decisions 017, 033, 067).
 * Fails closed on unavailable sources; authorizes no purchase and never alters sales forecasts.
 */
export function installSeasonalAnalyticalCharts(parent: HTMLElement): () => void {
  parent.querySelector('#seasonalAnalyticsHub')?.remove()

  const section = document.createElement('section')
  section.id = 'seasonalAnalyticsHub'
  section.className = 'sa-hub'
  section.setAttribute('aria-labelledby', 'saHubTitle')
  section.innerHTML = `<style>
    #seasonalAnalyticsHub{margin:0 0 12px;min-width:0;font-family:var(--font-body,'Inter',sans-serif)}
    #seasonalAnalyticsHub [hidden]{display:none!important}
    #seasonalAnalyticsHub .sa-shell{background:#fff;border:1px solid #d5dfe9;border-radius:10px;overflow:hidden;box-shadow:0 1px 2px rgba(26,43,60,.05)}
    #seasonalAnalyticsHub .sa-banner{background:#0f2a44;color:#f8fafc;padding:10px 14px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px}
    #seasonalAnalyticsHub .sa-banner h2{margin:0;font-size:14px;font-weight:700;color:#f8fafc}
    #seasonalAnalyticsHub .sa-pill{padding:3px 9px;border-radius:999px;font-size:11px;font-weight:600;background:rgba(255,255,255,.12);color:#e2ecf5;border:1px solid rgba(255,255,255,.24);white-space:nowrap}
    #seasonalAnalyticsHub .sa-status{padding:12px 14px;font-size:12.5px;color:#4a6080}
    #seasonalAnalyticsHub .sa-status--err{border-left:3px solid #475569;background:#f8fafc;color:#334155}
    #seasonalAnalyticsHub .sa-body{padding:12px 14px;display:grid;gap:12px}
    #seasonalAnalyticsHub .sa-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(12rem,100%),1fr));gap:8px}
    #seasonalAnalyticsHub .sa-kpi{border:1px solid #e2e8f0;border-left:4px solid #0f2a44;border-radius:7px;padding:8px 10px;background:#f8fafc}
    #seasonalAnalyticsHub .sa-kpi--amber{border-left-color:#335c81}
    #seasonalAnalyticsHub .sa-kpi--green{border-left-color:#1e3a5f}
    #seasonalAnalyticsHub .sa-kpi--slate{border-left-color:#64748b}
    #seasonalAnalyticsHub .sa-kpi-label{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#4a6080}
    #seasonalAnalyticsHub .sa-kpi-val{font-size:18px;font-weight:750;color:#0f2a44;margin-top:2px;font-variant-numeric:tabular-nums;line-height:1.15}
    #seasonalAnalyticsHub .sa-kpi-sub{font-size:11.5px;color:#4a6080;margin-top:2px}
    #seasonalAnalyticsHub .sa-grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(22rem,100%),1fr));gap:12px}
    #seasonalAnalyticsHub .sa-card{border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;background:#fff;min-width:0;display:flex;flex-direction:column;gap:8px}
    #seasonalAnalyticsHub .sa-card-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding-bottom:6px;border-bottom:1px solid #eef2f7}
    #seasonalAnalyticsHub .sa-card-title{margin:0;font-size:13px;font-weight:700;color:#0f2a44}
    #seasonalAnalyticsHub .sa-card-sub{margin:0;font-size:11.5px;color:#4a6080}
    #seasonalAnalyticsHub .sa-toggle{display:inline-flex;border:1px solid #cbd5e1;border-radius:5px;overflow:hidden;background:#f1f5f9}
    #seasonalAnalyticsHub .sa-toggle button{border:0;background:transparent;padding:3px 9px;font-size:11px;font-weight:600;color:#475569;cursor:pointer}
    #seasonalAnalyticsHub .sa-toggle button[aria-pressed="true"]{background:#0f2a44;color:#fff}
    #seasonalAnalyticsHub .sa-legend{display:flex;flex-wrap:wrap;gap:10px;font-size:11px;color:#475569}
    #seasonalAnalyticsHub .sa-dot{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;vertical-align:middle}
    #seasonalAnalyticsHub .sa-bars{display:grid;gap:5px}
    #seasonalAnalyticsHub .sa-bar-row{display:grid;grid-template-columns:minmax(6.5rem,8.5rem) 1fr auto;gap:8px;align-items:center;font-size:11.5px}
    #seasonalAnalyticsHub .sa-bar-lbl{font-weight:600;color:#1e293b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #seasonalAnalyticsHub .sa-bar-track{height:14px;background:#eef2f7;border-radius:3px;overflow:hidden;display:flex}
    #seasonalAnalyticsHub .sa-seg{height:100%}
    #seasonalAnalyticsHub .sa-bar-val{font-variant-numeric:tabular-nums;font-weight:700;color:#0f2a44;white-space:nowrap;text-align:right;min-width:3.8rem}
    #seasonalAnalyticsHub .sa-ev-list{display:grid;gap:4px}
    #seasonalAnalyticsHub .sa-ev-row{display:grid;grid-template-columns:minmax(6.2rem,7.2rem) 1fr auto;gap:8px;align-items:center;padding:5px 8px;border-radius:5px;background:#f8fafc;border:1px solid #eef2f7;font-size:11.5px}
    #seasonalAnalyticsHub .sa-ev-row strong{color:#0f2a44;white-space:nowrap}
    #seasonalAnalyticsHub .sa-ev-sig{color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #seasonalAnalyticsHub .sa-badge{display:inline-block;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:600;white-space:nowrap;border:1px solid transparent}
    #seasonalAnalyticsHub .sa-badge--ok{background:#e8eff6;color:#0f2a44;border-color:#cbd9e6}
    #seasonalAnalyticsHub .sa-badge--part{background:#f1f5f9;color:#334155;border-color:#cbd5e1}
    #seasonalAnalyticsHub .sa-badge--fail{background:#f8fafc;color:#475569;border-color:#94a3b8}
    #seasonalAnalyticsHub .sa-hm-wrap{overflow-x:auto;max-width:100%}
    #seasonalAnalyticsHub .sa-hm{width:100%;border-collapse:collapse;font-size:11px;font-variant-numeric:tabular-nums}
    #seasonalAnalyticsHub .sa-hm th,#seasonalAnalyticsHub .sa-hm td{padding:4px 3px;text-align:center;border:1px solid #e6edf5}
    #seasonalAnalyticsHub .sa-hm th.sa-hm-name{text-align:left;padding-left:7px;font-weight:600;color:#1e293b;white-space:nowrap;background:#f8fafc}
    #seasonalAnalyticsHub .sa-hm thead th{background:#f1f5f9;color:#334155;font-weight:700}
    #seasonalAnalyticsHub .sa-c0{background:#f8fafc;color:#94a3b8}
    #seasonalAnalyticsHub .sa-c1{background:#edf2f7;color:#334e68}
    #seasonalAnalyticsHub .sa-c2{background:#cbd9e6;color:#0f2a44;font-weight:700}
    #seasonalAnalyticsHub .sa-c3{background:#1e3a5f;color:#ffffff;font-weight:750}
    #seasonalAnalyticsHub .sa-hm tbody tr:hover th.sa-hm-name{background:#edf2f7;color:#0f2a44}
    #seasonalAnalyticsHub .sa-hm tbody tr:hover td{box-shadow:inset 0 1px 0 #94a3b8,inset 0 -1px 0 #94a3b8}
    #seasonalAnalyticsHub .sa-hm .sa-now{box-shadow:inset 0 0 0 2px #0f2a44;position:relative}
    #seasonalAnalyticsHub .sa-hm thead th.sa-now{background:#0f2a44;color:#ffffff}
    #seasonalAnalyticsHub .sa-playbook{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(13.5rem,100%),1fr));gap:8px}
    #seasonalAnalyticsHub .sa-bucket{border:1px solid #e2e8f0;border-top:3px solid #1e3a5f;border-radius:7px;padding:8px 10px;background:#fff;display:flex;flex-direction:column;gap:5px}
    #seasonalAnalyticsHub .sa-bucket-head{display:flex;justify-content:space-between;align-items:center;gap:4px}
    #seasonalAnalyticsHub .sa-bucket-head strong{font-size:12px;color:#0f2a44}
    #seasonalAnalyticsHub .sa-bucket-act{font-size:11px;color:#4a6080;margin:0;line-height:1.3}
    #seasonalAnalyticsHub .sa-bucket ul{margin:2px 0 0;padding:0;list-style:none;display:grid;gap:4px}
    #seasonalAnalyticsHub .sa-bucket li{display:flex;justify-content:space-between;gap:6px;font-size:11.5px;padding:3px 6px;border-radius:4px;background:#f8fafc;color:#1e293b}
    #seasonalAnalyticsHub .sa-bucket li span{font-variant-numeric:tabular-nums;font-weight:700;color:#0f2a44;white-space:nowrap}
    #seasonalAnalyticsHub .sa-btn{border:1px solid #1e3a5f;background:#fff;color:#1e3a5f;border-radius:5px;padding:3px 9px;font-size:11px;font-weight:600;cursor:pointer}
    #seasonalAnalyticsHub .sa-btn:hover{background:#eef4ff}
    #seasonalAnalyticsHub .sa-foot{font-size:11px;color:#64748b;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;padding-top:4px;border-top:1px solid #eef2f7}
    @media (max-width:520px){
      #seasonalAnalyticsHub .sa-bar-row{grid-template-columns:minmax(5.5rem,6.8rem) 1fr auto}
      #seasonalAnalyticsHub .sa-ev-row{grid-template-columns:1fr auto}
      #seasonalAnalyticsHub .sa-ev-sig{grid-column:1 / -1}
    }
  </style>
  <div class="sa-shell">
    <div class="sa-banner">
      <h2 id="saHubTitle">Seasonal &amp; Health · Quick Analytics</h2>
      <span class="sa-pill">Seasonal planning context · sales forecast unchanged</span>
    </div>
    <div id="saHubStatus" class="sa-status" role="status">Loading Track 2 charts…</div>
    <div id="saHubBody" class="sa-body" hidden>
      <div id="saKpis" class="sa-kpis"></div>
      <div class="sa-grid-2">
        <article class="sa-card" aria-labelledby="saProvTitle">
          <div class="sa-card-head">
            <h3 id="saProvTitle" class="sa-card-title">Which provinces have the highest estimated disease burden?</h3>
            <div class="sa-toggle" role="group" aria-label="Provincial burden metric">
              <button type="button" data-sa-metric="cases" aria-pressed="true">Cases</button>
              <button type="button" data-sa-metric="per100k" aria-pressed="false">/100k</button>
            </div>
          </div>
          <div class="sa-legend">
            <span><i class="sa-dot" style="background:#0f2a44"></i>Dengue</span>
            <span><i class="sa-dot" style="background:#4a6f91"></i>Typhoid</span>
            <span><i class="sa-dot" style="background:#94a3b8"></i>Leptospirosis</span>
          </div>
          <div id="saProvBars" class="sa-bars"></div>
          <p id="saProvTakeaway" class="sa-card-sub"></p>
        </article>

        <article class="sa-card" aria-labelledby="saEvTitle">
          <div class="sa-card-head">
            <h3 id="saEvTitle" class="sa-card-title">Which signals agree across the two evidence tracks?</h3>
            <div class="sa-legend">
              <span><i class="sa-dot" style="background:#0f2a44"></i>Consistent</span>
              <span><i class="sa-dot" style="background:#64748b"></i>Partly</span>
              <span><i class="sa-dot" style="background:#cbd5e1"></i>No sales link</span>
            </div>
          </div>
          <div id="saEvList" class="sa-ev-list"></div>
        </article>
      </div>

      <article class="sa-card" aria-labelledby="saCalTitle">
        <div class="sa-card-head">
          <h3 id="saCalTitle" class="sa-card-title">Which months have elevated historical disease signals?</h3>
          <div class="sa-legend">
            <span><i class="sa-dot" style="background:#edf2f7;border:1px solid #cbd5e1"></i>1.0–1.2×</span>
            <span><i class="sa-dot" style="background:#cbd9e6;border:1px solid #94b4cf"></i>Surge ≥ 1.2×</span>
            <span><i class="sa-dot" style="background:#1e3a5f"></i>Peak ≥ 1.5×</span>
          </div>
        </div>
        <div id="saCalWrap" class="sa-hm-wrap" tabindex="0" role="region" aria-label="12-month disease and rainfall preparedness heatmap"></div>
        <p id="saCalTakeaway" class="sa-card-sub"></p>
      </article>

      <article class="sa-card" aria-labelledby="saPlayTitle">
        <div class="sa-card-head">
          <h3 id="saPlayTitle" class="sa-card-title">Pharma readiness actions (territory mid need)</h3>
          <button type="button" id="saExportPlaybook" class="sa-btn">Export CSV</button>
        </div>
        <div id="saPlaybook" class="sa-playbook"></div>
      </article>

      <div class="sa-foot">
        <span>Territory need &amp; literature context only — not a sales forecast or purchase order.</span>
        <span id="saSourceStamp"></span>
      </div>
    </div>
  </div>`

  parent.prepend(section)

  const el = <T extends HTMLElement = HTMLElement>(id: string) => section.querySelector<T>('#' + id)!
  let disposed = false
  const controller = new AbortController()
  let latestOutlook: OutlookData | null = null
  let latestPlaybook: ActionBucket[] = []
  let activeMetric: 'cases' | 'per100k' = 'cases'

  const renderProvincialBars = () => {
    if (!latestOutlook) return
    const byProv = new Map<string, { province: string; dengue: number; typhoid: number; lepto: number; total: number }>()
    for (const row of latestOutlook.provinces) {
      const name = provinceName(row.province)
      const val = activeMetric === 'cases' ? row.cases_mid : row.cases_per_100k_mid
      const cur = byProv.get(name) ?? { province: name, dengue: 0, typhoid: 0, lepto: 0, total: 0 }
      if (row.disease === 'Dengue') cur.dengue += val
      else if (row.disease === 'Typhoid') cur.typhoid += val
      else cur.lepto += val
      cur.total += val
      byProv.set(name, cur)
    }
    const ranked = [...byProv.values()].sort((a, b) => b.total - a.total)
    const maxVal = Math.max(...ranked.map((r) => r.total), 1)
    const sumAll = ranked.reduce((s, r) => s + r.total, 0)

    el('saProvBars').innerHTML = ranked
      .map((r) => {
        const wD = (r.dengue / maxVal) * 100
        const wT = (r.typhoid / maxVal) * 100
        const wL = (r.lepto / maxVal) * 100
        const valText = activeMetric === 'cases' ? `${num(r.total)}` : `${r.total.toFixed(1)}/100k`
        return `<div class="sa-bar-row">
          <span class="sa-bar-lbl" title="${esc(r.province)}">${esc(r.province)}</span>
          <div class="sa-bar-track" aria-label="${esc(r.province)}: ${esc(valText)}">
            <span class="sa-seg" style="width:${wD.toFixed(1)}%;background:#0f2a44"></span>
            <span class="sa-seg" style="width:${wT.toFixed(1)}%;background:#4a6f91"></span>
            <span class="sa-seg" style="width:${wL.toFixed(1)}%;background:#94a3b8"></span>
          </div>
          <span class="sa-bar-val">${esc(valText)}</span>
        </div>`
      })
      .join('')

    if (ranked.length >= 2 && sumAll > 0 && activeMetric === 'cases') {
      const top2Share = Math.round(((ranked[0].total + ranked[1].total) / sumAll) * 100)
      el('saProvTakeaway').textContent = `Business Answer · ${ranked[0].province} and ${ranked[1].province} account for ${top2Share}% of the displayed ${monthLabel(latestOutlook.month)} estimated cases. These are modeled territory burdens, not observed company medicine demand.`
    } else if (ranked.length >= 1) {
      el('saProvTakeaway').textContent = `Business Answer · ${ranked[0].province} has the highest displayed ${activeMetric==='cases'?'estimated count':'estimated combined disease rate'}: ${ranked[0].total.toFixed(1)} ${activeMetric==='cases'?'cases':'cases per 100,000 people'} · ${monthLabel(latestOutlook.month)}. Distinct diseases are combined; this is not unique patients or company sales.`
    } else {
      el('saProvTakeaway').textContent = 'Business Answer · No province estimates are available in this selection; no zero burden is inferred.'
    }
  }

  const renderCalendarHeatmap = (surge: SurgeData | null, ew: EarlyWarningData | null) => {
    if (!surge) {
      el('saCalWrap').innerHTML = `<p class="sa-status sa-status--err">12-month surge calendar unavailable — no substitute shown.</p>`
      el('saCalTakeaway').textContent = ''
      return
    }
    const targetDiseases = ['Dengue', 'Leptospirosis', 'Typhoid', 'ILI', 'SARI']
    const rows = targetDiseases
      .map((name) => surge.calendar.find((c) => c.geography === 'Territory' && !c.pandemic_flag && c.disease.toLowerCase().includes(name.toLowerCase())))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))

    const cellClass = (v: number | null) =>
      v === null ? 'sa-c0' : v >= 1.5 ? 'sa-c3' : v >= 1.2 ? 'sa-c2' : v >= 1.0 ? 'sa-c1' : 'sa-c0'

    const wetCounts = ew
      ? MON.map((m) => ew.territories.filter((t) => t.climate?.observed_season?.peak_months?.includes(m)).length)
      : null
    const nowIdx = latestOutlook ? Number(latestOutlook.month.slice(5)) - 1 : -1
    const nowCls = (idx: number) => (idx === nowIdx ? ' sa-now' : '')

    const weatherClass = (v: number, high: number, mid: number) =>
      v >= high ? 'sa-w3' : v >= mid ? 'sa-w2' : v > 0 ? 'sa-w1' : 'sa-w0'

    const head = `<thead><tr><th class="sa-hm-name">Disease (× avg)</th>${MON.map((m, i) => `<th class="${nowCls(i).trim()}">${m}${i === nowIdx ? ' ●' : ''}</th>`).join('')}</tr></thead>`
    const bodyRows = rows.map(
      (r) =>
        `<tr><th class="sa-hm-name"${DISEASE_NAMES[r.disease] ? ` title="${esc(diseaseLabel(r.disease))}"` : ''}>${esc(r.disease)}</th>${r.seasonal_index
          .map((v, i) => `<td class="${cellClass(v)}${nowCls(i)}">${v === null ? '—' : v.toFixed(1) + '×'}</td>`)
          .join('')}</tr>`,
    )
    bodyRows.push(`<tr class="sa-hm-div"><th colspan="13">Weather context (counts · separate teal scale)</th></tr>`)
    if (wetCounts) {
      bodyRows.push(
        `<tr><th class="sa-hm-name">Wet prov (/7)</th>${wetCounts
          .map((c, i) => `<td class="${weatherClass(c, 6, 4)}${nowCls(i)}">${c}</td>`)
          .join('')}</tr>`,
      )
    }
    bodyRows.push(
      `<tr><th class="sa-hm-name">PAR cyclones</th>${surge.weather.cyclones_entering_par_by_month
        .map((c, i) => `<td class="${weatherClass(c, 12, 6)}${nowCls(i)}">${c}</td>`)
        .join('')}</tr>`,
    )
    const key = rows.filter((r) => DISEASE_NAMES[r.disease]).map((r) => `${r.disease} = ${DISEASE_NAMES[r.disease]}`).join(' · ')
    el('saCalWrap').innerHTML = `<table class="sa-hm">${head}<tbody>${bodyRows.join('')}</tbody></table>${key ? `<p class="sa-card-sub sa-hm-key">${esc(key)}</p>` : ''}`
    const elevated = MON.filter((_,i)=>rows.some(r=>r.seasonal_index[i]!=null && r.seasonal_index[i]!>=1.2))
    const available = rows.reduce((n,r)=>n+r.seasonal_index.filter(v=>v!=null).length,0)
    el('saCalTakeaway').textContent = `Business Answer · ${available ? elevated.length ? 'At least one displayed disease has an index ≥1.2× its historical average in '+elevated.join(', ')+'.' : 'No displayed disease index reaches 1.2× its historical average.' : 'Disease indices are unavailable for this selection.'} ${available} available disease-month indices across ${rows.length} diseases. Weather rows use separate count scales. Historical planning context; not a forecast or a stock requirement.`
  }

  const renderEvidencePanel = (ev: DiseaseEvidenceData | null) => {
    if (!ev) {
      el('saEvList').innerHTML = `<p class="sa-status sa-status--err">Literature benchmark unavailable — no substitute shown.</p>`
      return
    }
    const benchRows = ev.benchmarks.map((b) => {
      const badgeCls = b.consistency === 'consistent' ? 'sa-badge--ok' : 'sa-badge--part'
      const badgeTxt = b.consistency === 'consistent' ? 'Consistent' : 'Partly'
      const sig = SHORT_SIGNAL[b.disease] ?? b.local_pattern_summary
      return `<div class="sa-ev-row">
        <strong>${esc(diseaseLabel(b.disease))}</strong>
        <span class="sa-ev-sig" title="${esc(b.local_pattern_summary)}">${esc(sig)}</span>
        <span class="sa-badge ${badgeCls}">${badgeTxt}</span>
      </div>`
    })
    benchRows.push(`<div class="sa-ev-row">
      <strong>Sales link</strong>
      <span class="sa-ev-sig">Private/office outpatient generics (Holm m=6)</span>
      <span class="sa-badge sa-badge--fail">${esc(ev.phase3_sales_link_test.verdict)} ${ev.phase3_sales_link_test.passed_count}/${ev.phase3_sales_link_test.holm_family_size}</span>
    </div>`)
    el('saEvList').innerHTML = benchRows.join('')
  }

  const renderPlaybook = (buckets: ActionBucket[]) => {
    latestPlaybook = buckets
    el('saPlaybook').innerHTML = buckets
      .map(
        (b) => `<div class="sa-bucket" style="border-top-color:${b.color}">
          <div class="sa-bucket-head">
            <strong>${esc(b.title)}</strong>
            <span class="sa-badge" style="background:${b.bg};color:${b.color}">${esc(b.badge)}</span>
          </div>
          <p class="sa-bucket-act">${esc(b.action)}</p>
          <ul>${b.items
            .map(
              (item) =>
                `<li title="Range ${num(item.unitsLow)}–${num(item.unitsHigh)} ${esc(item.unit)}s (${esc(item.diseases.map(diseaseLabel).join(', '))})">${esc(shortProduct(item.product))}<span>${num(item.unitsMid)}</span></li>`,
            )
            .join('')}</ul>
        </div>`,
      )
      .join('')
  }

  const onToggleClick = (event: Event) => {
    const btn = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('button[data-sa-metric]')
    if (!btn) return
    const next = btn.dataset.saMetric as 'cases' | 'per100k'
    if (next !== activeMetric) {
      activeMetric = next
      section.querySelectorAll<HTMLButtonElement>('button[data-sa-metric]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.saMetric === activeMetric))
      })
      renderProvincialBars()
    }
  }

  const onExportClick = () => {
    if (!latestOutlook || !latestPlaybook.length) return
    const lines = [
      ['action_bucket', 'operational_guidance', 'product', 'generic', 'diseases', 'abc_class', 'expected_territory_mid', 'range_low', 'range_high', 'unit', 'month', 'governance'].join(','),
    ]
    for (const b of latestPlaybook) {
      for (const item of b.items) {
        lines.push(
          [
            b.title, b.action, item.product, item.generic, item.diseases.map(diseaseLabel).join('; '), item.abc,
            Math.round(item.unitsMid), Math.round(item.unitsLow), Math.round(item.unitsHigh), item.unit,
            latestOutlook.month, 'Track 2 territory need only; not a sales forecast; authorizes no purchase',
          ]
            .map(csvCell)
            .join(','),
        )
      }
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `medshield-seasonal-readiness-playbook-${latestOutlook.month}.csv`
    document.body.append(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  section.addEventListener('click', onToggleClick)
  el('saExportPlaybook').addEventListener('click', onExportClick)

  void Promise.allSettled([
    getJson<OutlookData>('/api/planning/disease-medicine-outlook', { signal: controller.signal }),
    getJson<DiseaseEvidenceData>('/api/planning/disease-evidence', { signal: controller.signal }),
    getJson<SurgeData>('/api/sales/surge-preparedness', { signal: controller.signal }),
    getJson<EarlyWarningData>('/api/external/early-warning', { signal: controller.signal }),
  ]).then(([outlookRes, evidenceRes, surgeRes, ewRes]) => {
    if (disposed || controller.signal.aborted) return
    if (outlookRes.status !== 'fulfilled') {
      const status = el('saHubStatus')
      status.className = 'sa-status sa-status--err'
      status.textContent = 'Seasonal analytical charts unavailable — Medicine Outlook source failed. No substitute data was used.'
      return
    }
    const outlook = outlookRes.value
    const ev = evidenceRes.status === 'fulfilled' ? evidenceRes.value : null
    const surge = surgeRes.status === 'fulfilled' ? surgeRes.value : null
    const ew = ewRes.status === 'fulfilled' ? ewRes.value : null

    latestOutlook = outlook
    const totalCases = outlook.diseases.reduce((s, d) => s + d.cases_mid, 0)
    const totalLow = outlook.diseases.reduce((s, d) => s + d.cases_low, 0)
    const totalHigh = outlook.diseases.reduce((s, d) => s + d.cases_high, 0)
    const mShort = MON[Number(outlook.month.slice(5)) - 1]
    const wetNow = ew ? ew.territories.filter((t) => t.climate?.observed_season?.peak_months?.includes(mShort)).length : null
    const watchCount = ew ? ew.territories.filter((t) => t.climate?.temperature?.dengue_watch).length : null
    const playbook = buildActionPlaybook(outlook)
    const distinctGenerics = new Set(outlook.territory_need.filter((n) => n.catalogue_status === 'CARRIED').map((n) => n.generic)).size

    el('saKpis').innerHTML = `
      <div class="sa-kpi">
        <div class="sa-kpi-label">${esc(monthLabel(outlook.month))} cases</div>
        <div class="sa-kpi-val">${num(totalCases)}</div>
        <div class="sa-kpi-sub">${num(totalLow)}–${num(totalHigh)} · 7 provinces</div>
      </div>
      <div class="sa-kpi sa-kpi--amber">
        <div class="sa-kpi-label">Wet &amp; heat watch</div>
        <div class="sa-kpi-val">${wetNow === null ? 'Unavailable' : `${wetNow}/${ew!.territories.length} wet`}</div>
        <div class="sa-kpi-sub">${watchCount === null ? 'Early-warning down' : `${watchCount} on +0.5 °C dengue watch`}</div>
      </div>
      <div class="sa-kpi sa-kpi--green">
        <div class="sa-kpi-label">Carried medicines</div>
        <div class="sa-kpi-val">${distinctGenerics} generics</div>
        <div class="sa-kpi-sub">${playbook.map((b) => `${b.items.length} ${b.title.split(' ')[0].toLowerCase()}`).join(' · ')}</div>
      </div>
      <div class="sa-kpi sa-kpi--slate">
        <div class="sa-kpi-label">Evidence gate</div>
        <div class="sa-kpi-val">${ev ? `${ev.summary_counts.consistent}/${ev.benchmarks.length} consistent` : 'Unavailable'}</div>
        <div class="sa-kpi-sub">${ev ? `Sales link ${ev.phase3_sales_link_test.passed_count}/${ev.phase3_sales_link_test.holm_family_size} · Track 2 only` : 'Benchmark down'}</div>
      </div>`

    renderProvincialBars()
    renderCalendarHeatmap(surge, ew)
    renderEvidencePanel(ev)
    renderPlaybook(playbook)
    el('saSourceStamp').textContent = `Outlook ${outlook.source.payload_sha256.slice(0, 10)}…`
    el('saHubStatus').hidden = true
    el('saHubBody').hidden = false
  })

  return () => {
    disposed = true
    controller.abort()
    section.removeEventListener('click', onToggleClick)
    el('saExportPlaybook').removeEventListener('click', onExportClick)
    section.remove()
  }
}
