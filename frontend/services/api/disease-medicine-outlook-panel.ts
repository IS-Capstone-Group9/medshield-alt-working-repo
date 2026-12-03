import {getJson} from './api-client'

type DiseaseRow = {
  disease: string
  basis: string
  cases_low: number
  cases_mid: number
  cases_high: number
  literature_consistency?: 'consistent' | 'partly_consistent' | 'inconsistent' | 'not_benchmarked' | 'unavailable'
  literature_evidence_line?: string | null
}
type ProvinceRow = {province: string; disease: string; cases_low: number; cases_mid: number; cases_high: number; cases_per_100k_mid: number}
type NeedRow = {disease: string; generic: string; product: string; unit: string; catalogue_status: string; protocol_verification: string
  units_low: number; units_mid: number; units_high: number
  medshield_match?: 'exact_generic' | 'not_classified' | 'unavailable'
  medshield_pattern?: {abc: string; demand_pattern: string; large_order_led: boolean; reading: string; reading_label: string} | null}
// Item 4: concise preparation badge per MedShield's own sales pattern (decision 024).
const PREPARE: Record<string, string> = {forecast: 'Forecast', buffer: 'Buffer',
  on_demand: 'On demand', readiness: 'Tender', too_few: 'Low sales'}
const prepareText = (n: NeedRow) => n.medshield_match === 'exact_generic' && n.medshield_pattern
  ? `${PREPARE[n.medshield_pattern.reading] ?? n.medshield_pattern.reading_label} · ${n.medshield_pattern.abc}`
  : n.medshield_match === 'not_classified' ? 'Unmapped' : n.medshield_match === 'unavailable' ? 'Unavailable' : '–'
const prepareTitle = (n: NeedRow) => n.medshield_match === 'exact_generic' && n.medshield_pattern
  ? `${n.medshield_pattern.reading_label} (Class ${n.medshield_pattern.abc}, ${n.medshield_pattern.demand_pattern})`
  : n.medshield_match === 'not_classified' ? 'No exact MedShield ingredient match' : 'Pattern unavailable'
const actionKey = (n: NeedRow) => {
  const r = n.medshield_match === 'exact_generic' ? n.medshield_pattern?.reading : undefined
  return r === 'buffer' || r === 'forecast' ? 'buffer' : r === 'readiness' ? 'tender' : r === 'on_demand' ? 'ondemand' : 'review'
}
const csvCell = (v: string | number) => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
export type OutlookData = {month: string; label: string; protocol_status: string; diseases: DiseaseRow[]; provinces: ProvinceRow[]
  territory_need: NeedRow[]; source: {payload_sha256: string}; sales_forecast: false; procurement_approved: false}

const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const num = (v: number) => Math.round(v).toLocaleString('en-PH')
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]!))
export const provinceName = (id: string) => id.replace('PH-PROVINCE-', '').toLowerCase().split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')
export const monthLabel = (ym: string) => `${MONTH[Number(ym.slice(5)) - 1]} ${ym.slice(0, 4)}`
/** Plain-language basis for each disease line. */
export const basisText = (basis: string) => basis.startsWith('CASE_FORECAST')
  ? 'Recent cases & season (weather did not improve it)'
  : 'Typical month average'
const checkText = (v: string) => v.startsWith('CONFIRMED') ? 'Checked' : v.startsWith('PARTLY') ? 'Partly' : v.startsWith('NOT') ? 'Unverified' : 'Assumed'

/** Medicine groups by purpose, in display order. */
export const MEDICINE_GROUPS = [
  {id: 'fever', name: 'Fever relief', for: 'Dengue · Lepto · Typhoid'},
  {id: 'rehydration', name: 'Rehydration for dengue', for: 'Oral & IV fluids'},
  {id: 'typhoid', name: 'Antibiotics for typhoid', for: 'Waterborne'},
  {id: 'lepto', name: 'Antibiotics for leptospirosis', for: 'Flood exposure'},
] as const
export function groupOf(n: Pick<NeedRow, 'disease' | 'generic'>) {
  if (n.generic === 'paracetamol') return 'fever'
  if (n.disease === 'Dengue') return 'rehydration'
  return n.disease === 'Typhoid' ? 'typhoid' : 'lepto'
}
/** Pure: products grouped by purpose; the same product used for several diseases in one group is summed. */
export function groupNeed(rows: NeedRow[]) {
  return MEDICINE_GROUPS.map(g => {
    const items = new Map<string, NeedRow & {diseases: string[]}>()
    for (const n of rows.filter(r => groupOf(r) === g.id)) {
      const t = items.get(n.product) ?? {...n, units_low: 0, units_mid: 0, units_high: 0, diseases: []}
      t.units_low += n.units_low; t.units_mid += n.units_mid; t.units_high += n.units_high; t.diseases.push(n.disease); items.set(n.product, t)
    }
    return {...g, items: [...items.values()].sort((a, b) => b.units_mid - a.units_mid)}
  }).filter(g => g.items.length)
}

/** Disease & Weather Medicine Outlook (decision 033): expected cases and territory medicine need, never a sales forecast. */
export function installDiseaseMedicineOutlookPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#surgePrep')
  const page = root.querySelector<HTMLElement>('#page-inventory')
  if (!host || !page) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card planning-card'; panel.id = 'medicineOutlook'; panel.setAttribute('aria-labelledby', 'medicineOutlookTitle')
  panel.innerHTML = `<style>
    #medicineOutlook{min-width:0;margin-top:16px;padding:0!important;border:1px solid #d5dfe9;border-radius:10px;overflow:hidden;background:#fff;box-shadow:0 1px 3px rgba(26,43,60,.06)}
    #medicineOutlook [hidden]{display:none!important}
    #medicineOutlook .planning-heading{background:#0f2a44;color:#f8fafc;padding:13px 20px;margin:0;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px}
    #medicineOutlook .planning-heading .chart-title{margin:0;font-size:15px;font-weight:700;color:#f8fafc;letter-spacing:-.01em}
    #medicineOutlook .mo-head-right{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
    #medicineOutlook .mo-export-btn{border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#f8fafc;border-radius:6px;padding:4px 11px;font-size:11.5px;font-weight:600;cursor:pointer}
    #medicineOutlook .mo-export-btn:hover{background:rgba(255,255,255,.18)}
    #medicineOutlook .planning-heading .planning-label{padding:4px 10px;border-radius:999px;font-size:11px;font-weight:600;background:rgba(255,255,255,.12);color:#e2ecf5;border:1px solid rgba(255,255,255,.24);white-space:nowrap}
    #medicineOutlook .mo-inner{padding:20px 22px;display:grid;gap:18px}
    #medicineOutlook .planning-meta{margin:0;font-size:12.5px;color:#4a6080;line-height:1.45}
    #medicineOutlook #medicineOutlookStatus{margin:0;font-size:12.5px;color:#4a6080}
    #medicineOutlook .mo-note{margin:0;font-size:11.5px;color:#64748b;line-height:1.45}
    #medicineOutlook .mo-season-bar{padding:8px 14px;border-left:3px solid #1e3a5f;background:#f4f7fb;border-radius:6px;color:#1e3a5f;font-size:12px}
    #medicineOutlook .mo-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(15rem,100%),1fr));gap:14px}
    #medicineOutlook .mo-card{padding:14px 16px;border:1px solid #e2e8f0;border-left:4px solid #0f2a44;border-radius:8px;background:#f8fafc;display:flex;flex-direction:column;justify-content:space-between;gap:8px}
    #medicineOutlook .mo-card--dengue{border-left-color:#0f2a44}
    #medicineOutlook .mo-card--lepto{border-left-color:#335c81}
    #medicineOutlook .mo-card--typhoid{border-left-color:#64748b}
    #medicineOutlook .mo-card-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
    #medicineOutlook .mo-card-top span{font-size:11.5px;font-weight:750;text-transform:uppercase;letter-spacing:.05em;color:#334155}
    #medicineOutlook .mo-card-val{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
    #medicineOutlook .mo-card strong{display:block;font-size:22px;font-weight:750;color:#0f2a44;font-variant-numeric:tabular-nums;line-height:1.15;letter-spacing:-.02em}
    #medicineOutlook .mo-share{font-size:11.5px;font-weight:700;color:#475569;font-variant-numeric:tabular-nums}
    #medicineOutlook .mo-share-track{height:5px;background:#e2e8f0;border-radius:999px;overflow:hidden}
    #medicineOutlook .mo-share-fill{height:100%;border-radius:999px}
    #medicineOutlook .mo-card small{display:block;font-size:11.5px;color:#64748b;line-height:1.35}
    #medicineOutlook .mo-lit{display:inline-block!important;width:fit-content;padding:2px 8px;border-radius:999px;font-size:10.5px!important;font-weight:600;border:1px solid transparent}
    #medicineOutlook .mo-lit--ok{background:#e8eff6;color:#0f2a44!important;border-color:#cbd9e6}
    #medicineOutlook .mo-lit--part{background:#f1f5f9;color:#334155!important;border-color:#cbd5e1}
    #medicineOutlook .mo-lit--muted{background:#f8fafc;color:#64748b!important;border-color:#e2e8f0}
    #medicineOutlook .mo-table-card{border:1px solid #d5dfe9;border-radius:8px;overflow:hidden;background:#fff}
    #medicineOutlook .mo-toolbar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:10px 14px;background:#f8fafc;border-bottom:1px solid #e2e8f0}
    #medicineOutlook .mo-filters{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
    #medicineOutlook .mo-filters span{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#64748b;margin-right:4px}
    #medicineOutlook .mo-fbtn{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:4px 11px;font-size:11.5px;font-weight:650;cursor:pointer;transition:background .12s ease,color .12s ease}
    #medicineOutlook .mo-fbtn:hover{background:#eef4ff;border-color:#94a3b8}
    #medicineOutlook .mo-fbtn[aria-pressed="true"]{background:#0f2a44;color:#fff;border-color:#0f2a44}
    #medicineOutlook .mo-table-wrap{overflow-x:auto;max-width:100%}
    #medicineOutlook table{width:100%;border-collapse:collapse;font-size:12.5px}
    #medicineOutlook caption{text-align:left;font-weight:700;font-size:12.5px;color:#0f2a44;padding:11px 14px 8px;background:#fff;border-bottom:1px solid #eef2f7}
    #medicineOutlook thead th{background:#f8fafc;color:#475569;font-size:10.5px;font-weight:750;text-transform:uppercase;letter-spacing:.04em;padding:9px 14px;border-bottom:1px solid #dbe4ee;text-align:left;white-space:nowrap}
    #medicineOutlook thead th.c,#medicineOutlook td.c{text-align:center}
    #medicineOutlook th,#medicineOutlook td{padding:10px 14px;border-bottom:1px solid #eef2f7;text-align:left;vertical-align:middle}
    #medicineOutlook tbody tr:not(.mo-group-row):hover{background:#f8fafc}
    #medicineOutlook th.n,#medicineOutlook td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
    #medicineOutlook .mo-need-cell{display:inline-flex;flex-direction:column;align-items:flex-end;gap:4px;min-width:98px}
    #medicineOutlook .mo-need-bar{display:block;height:4px;background:#e2e8f0;border-radius:999px;overflow:hidden;width:88px}
    #medicineOutlook .mo-need-fill{display:block;height:100%;background:#1e3a5f;border-radius:999px}
    #medicineOutlook .mo-range{color:#64748b;font-size:12px}
    #medicineOutlook .mo-group-row th{background:#f4f7fb;color:#0f2a44;font-weight:750;font-size:12px;padding:8px 14px;border-top:1px solid #d5dfe9;border-left:3px solid #0f2a44}
    #medicineOutlook tbody[data-group="rehydration"] .mo-group-row th{border-left-color:#2c5282}
    #medicineOutlook tbody[data-group="typhoid"] .mo-group-row th{border-left-color:#475569}
    #medicineOutlook tbody[data-group="lepto"] .mo-group-row th{border-left-color:#64748b}
    #medicineOutlook .mo-group-row small{display:inline;margin-left:8px;font-weight:400;color:#64748b;font-size:11.5px}
    #medicineOutlook th.mo-product{font-weight:600;color:#0f172a;padding-left:20px}
    #medicineOutlook .mo-pill{display:inline-block;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:600;white-space:nowrap;border:1px solid transparent}
    #medicineOutlook .mo-pill--green{background:#e8eff6;color:#0f2a44;border-color:#cbd9e6}
    #medicineOutlook .mo-pill--amber{background:#f1f5f9;color:#334155;border-color:#cbd5e1}
    #medicineOutlook .mo-pill--navy{background:#edf2f7;color:#1e3a5f;border-color:#c5d5e6}
    #medicineOutlook .mo-pill--slate{background:#f8fafc;color:#64748b;border-color:#e2e8f0}
    #medicineOutlook .mo-pill--red{background:#f8fafc;color:#334155;border-color:#94a3b8}
    #medicineOutlook details{border:1px solid #d5dfe9;border-radius:8px;background:#f8fafc;overflow:hidden}
    #medicineOutlook details summary{cursor:pointer;font-size:12.5px;font-weight:700;color:#0f2a44;padding:10px 14px;list-style:none;display:flex;justify-content:space-between;align-items:center}
    #medicineOutlook details summary::after{content:'▾';color:#64748b;font-size:12px}
    #medicineOutlook details[open] summary{border-bottom:1px solid #e2e8f0;background:#f1f5f9}
    #medicineOutlook details[open] summary::after{content:'▴'}
    #medicineOutlook .mo-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;padding:10px 14px;border-radius:6px;background:#f8fafc;border:1px solid #eef2f7}
  </style>
  <div class="planning-heading">
    <h2 class="chart-title" id="medicineOutlookTitle">Medicine outlook</h2>
    <div class="mo-head-right">
      <button type="button" id="medicineOutlookExport" class="mo-export-btn" hidden>Export CSV</button>
      <span class="planning-label planning-label--review">Territory need · not a sales forecast</span>
    </div>
  </div>
  <div class="mo-inner">
    <p class="planning-meta" id="medicineOutlookMeta">7 DOH-mapped provinces (Albay excluded) · territory medicine need with widest low–high range.</p>
    <p id="medicineOutlookStatus" role="status">Open Seasonal &amp; Health to load the medicine outlook.</p>
    <div id="medicineOutlookBody" hidden style="display:grid;gap:18px">
      <div class="mo-cards" id="medicineOutlookCards"></div>
      <p class="mo-note mo-season-bar" id="medicineOutlookSeason" hidden></p>
      <div class="mo-table-card">
        <div class="mo-toolbar">
          <div class="mo-filters" id="medicineOutlookFilters" role="group" aria-label="Filter medicines by preparation action"></div>
        </div>
        <div class="mo-table-wrap" tabindex="0" role="region" aria-label="Estimated medicine need by product"><table id="medicineOutlookNeed"></table></div>
      </div>
      <details><summary>Cases by province</summary><div class="mo-table-wrap" tabindex="0" role="region" aria-label="Expected cases by province"><table id="medicineOutlookProvinces"></table></div></details>
      <div class="mo-foot">
        <p class="mo-note" id="medicineOutlookLimits">Reported cases only · WHO/PSMID doses not clinically reviewed · territory need, not a purchase order.</p>
        <p class="mo-note" id="medicineOutlookSource"></p>
      </div>
    </div>
  </div>`
  host.append(panel)
  const el = (id: string) => panel.querySelector<HTMLElement>('#medicineOutlook' + id)!
  let loaded = false, disposed = false, controller: AbortController | null = null
  let currentData: OutlookData | null = null
  let activeFilter = 'all'

  const renderNeedTable = (v: OutlookData) => {
    const month = monthLabel(v.month)
    const prepPillCls = (n: NeedRow) => {
      const k = actionKey(n)
      return k === 'buffer' ? 'mo-pill--green' : k === 'tender' ? 'mo-pill--amber' : k === 'ondemand' ? 'mo-pill--navy' : 'mo-pill--slate'
    }
    const checkPillCls = (vText: string) =>
      vText.startsWith('CONFIRMED') ? 'mo-pill--green'
      : vText.startsWith('PARTLY') ? 'mo-pill--amber'
      : 'mo-pill--red'

    const groups = groupNeed(v.territory_need).map((g) => ({
      ...g,
      items: activeFilter === 'all' ? g.items : g.items.filter((n) => actionKey(n) === activeFilter),
    })).filter((g) => g.items.length > 0)

    el('Need').innerHTML = `<caption>Medicine need in the territory by purpose, ${esc(month)}</caption><thead><tr><th scope="col" style="width:30%">Medicine group and product</th>`
      + `<th scope="col" class="n" style="width:14%">Expected need</th><th scope="col" class="n" style="width:13%">Widest range</th><th scope="col" class="c" style="width:9%">Sold before</th><th scope="col" style="width:22%">How MedShield should prepare</th><th scope="col" class="c" style="width:12%">Dose source</th></tr></thead>`
      + groups.map(g => {
        const maxMid = Math.max(...g.items.map(i => i.units_mid), 1)
        return `<tbody class="mo-group" data-group="${g.id}"><tr class="mo-group-row"><th scope="rowgroup" colspan="6">${esc(g.name)}<small>· ${esc(g.for)}</small></th></tr>`
          + g.items.map(n => {
            const barW = Math.max(8, Math.round((n.units_mid / maxMid) * 100))
            return `<tr><th scope="row" class="mo-product">${esc(n.product)}</th><td class="n"><span class="mo-need-cell"><strong>${num(n.units_mid)} ${esc(n.unit)}s</strong><span class="mo-need-bar" aria-hidden="true"><span class="mo-need-fill" style="width:${barW}%"></span></span></span></td>`
              + `<td class="n mo-range">${num(n.units_low)}–${num(n.units_high)}</td>`
              + `<td class="c"><span class="mo-pill ${n.catalogue_status === 'CARRIED' ? 'mo-pill--green' : 'mo-pill--slate'}">${n.catalogue_status === 'CARRIED' ? 'Yes' : 'No'}</span></td>`
              + `<td><span class="mo-pill ${prepPillCls(n)}" title="${esc(prepareTitle(n))}">${esc(prepareText(n))}</span></td>`
              + `<td class="c"><span class="mo-pill ${checkPillCls(n.protocol_verification)}">${checkText(n.protocol_verification)}</span></td></tr>`
          }).join('') + '</tbody>'
      }).join('')
  }

  const renderFilters = (v: OutlookData) => {
    const flat = groupNeed(v.territory_need).flatMap((g) => g.items)
    const counts = { all: flat.length, buffer: 0, tender: 0, ondemand: 0, review: 0 }
    for (const item of flat) counts[actionKey(item)]++
    const defs: Array<[string, string]> = [
      ['all', `All (${counts.all})`],
      ['buffer', `Buffer (${counts.buffer})`],
      ['tender', `Tender (${counts.tender})`],
      ['ondemand', `On demand (${counts.ondemand})`],
      ['review', `Review (${counts.review})`],
    ]
    el('Filters').innerHTML = `<span>Filter action:</span>` + defs.map(([k, lbl]) =>
      `<button type="button" class="mo-fbtn" data-mo-filter="${k}" aria-pressed="${String(activeFilter === k)}">${lbl}</button>`,
    ).join('')
  }

  const onFilterClick = (event: Event) => {
    const btn = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('button[data-mo-filter]')
    if (!btn || !currentData) return
    activeFilter = btn.dataset.moFilter || 'all'
    renderFilters(currentData)
    renderNeedTable(currentData)
  }
  const onExportClick = () => {
    if (!currentData) return
    const lines = [['group', 'product', 'generic', 'expected_mid', 'range_low', 'range_high', 'unit', 'sold_before', 'preparation', 'dose_source', 'month'].join(',')]
    for (const g of groupNeed(currentData.territory_need)) {
      for (const n of g.items) {
        lines.push([g.name, n.product, n.generic, Math.round(n.units_mid), Math.round(n.units_low), Math.round(n.units_high), n.unit,
          n.catalogue_status === 'CARRIED' ? 'Yes' : 'No', prepareText(n), checkText(n.protocol_verification), currentData.month].map(csvCell).join(','))
      }
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `medshield-medicine-outlook-${currentData.month}.csv`
    document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url)
  }
  panel.addEventListener('click', onFilterClick)
  el('Export').addEventListener('click', onExportClick)

  const render = (v: OutlookData) => {
    currentData = v
    activeFilter = 'all'
    const month = monthLabel(v.month)
    el('Title').textContent = `Medicine outlook · ${month}`
    el('Export').hidden = false
    const totalMid = Math.max(v.diseases.reduce((s, d) => s + d.cases_mid, 0), 1)
    const consistencyMeta = (c?: DiseaseRow['literature_consistency']) =>
      c === 'consistent' ? { label: 'Literature: consistent', cls: 'mo-lit--ok' }
      : c === 'partly_consistent' ? { label: 'Literature: partly consistent', cls: 'mo-lit--part' }
      : c === 'inconsistent' ? { label: 'Literature: inconsistent', cls: 'mo-lit--muted' }
      : c === 'unavailable' ? { label: 'Literature: unavailable', cls: 'mo-lit--muted' }
      : null
    const cardTone = (disease: string) =>
      disease === 'Dengue' ? { cls: 'mo-card--dengue', fill: '#0f2a44' }
      : disease === 'Leptospirosis' ? { cls: 'mo-card--lepto', fill: '#335c81' }
      : { cls: 'mo-card--typhoid', fill: '#64748b' }

    el('Cards').innerHTML = v.diseases.map(d => {
      const lit = consistencyMeta(d.literature_consistency)
      const tone = cardTone(d.disease)
      const share = Math.round((d.cases_mid / totalMid) * 100)
      return `<div class="mo-card ${tone.cls}"><div class="mo-card-top"><span>${esc(d.disease)}</span>${lit ? `<small class="mo-lit ${lit.cls}">${esc(lit.label)}</small>` : ''}</div>`
        + `<div class="mo-card-val"><strong>${num(d.cases_mid)} cases</strong><span class="mo-share">${share}% of burden</span></div>`
        + `<div class="mo-share-track" aria-hidden="true"><div class="mo-share-fill" style="width:${Math.max(4, share)}%;background:${tone.fill}"></div></div>`
        + `<small>Range ${num(d.cases_low)}–${num(d.cases_high)}</small><small>${esc(basisText(d.basis))}</small>`
        + `</div>`
    }).join('')
    renderFilters(v)
    renderNeedTable(v)
    el('Provinces').innerHTML = `<caption>Expected cases by province, ${esc(month)}</caption><thead><tr><th scope="col">Province</th><th scope="col">Disease</th>`
      + `<th scope="col" class="n">Cases</th><th scope="col" class="n">Range</th><th scope="col" class="n">Per 100,000 people</th></tr></thead><tbody>`
      + v.provinces.map(p => `<tr><th scope="row">${esc(provinceName(p.province))}</th><td>${esc(p.disease)}</td><td class="n">${num(p.cases_mid)}</td>`
        + `<td class="n">${num(p.cases_low)}–${num(p.cases_high)}</td><td class="n">${p.cases_per_100k_mid.toFixed(1)}</td></tr>`).join('') + '</tbody>'
    el('Source').textContent = `Outlook ${v.source.payload_sha256.slice(0, 10)}… (D033 · D024)`
    el('Status').textContent = ''; el('Body').hidden = false
  }
  // Item 8: place the outlook month on each territory's own rain season (early-warning item 5). Failure hides the line only.
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const season = async (month: string, signal: AbortSignal) => {
    const line = el('Season'); line.hidden = true
    try {
      const ew = await getJson<{territories: {territory: string; climate?: {observed_season: {peak_months: string[]; prepare_by: string} | null}}[]}>('/api/external/early-warning', {signal})
      if (disposed || signal.aborted) return
      const m = MON[Number(month.slice(5)) - 1], idx = MON.indexOf(m)
      const groups: Record<string, string[]> = {in: [], soon: [], past: []}
      for (const t of ew.territories) {
        const s = t.climate?.observed_season; if (!s) continue
        const start = MON.indexOf(s.peak_months[0]), dist = (start - idx + 12) % 12
        groups[s.peak_months.includes(m) ? 'in' : dist <= 3 ? 'soon' : 'past'].push(t.territory)
      }
      const parts = [groups.in.length ? `${groups.in.length} in wettest season (${groups.in.join(', ')})` : '', groups.soon.length ? `${groups.soon.length} starting within 3 mo` : '',
        groups.past.length ? `${groups.past.join(', ')} past peak` : ''].filter(Boolean)
      if (!parts.length) return
      line.textContent = `${monthLabel(month)} rain window: ${parts.join(' · ')}.`
      line.hidden = false
    } catch { /* season context is optional; the outlook stands on its own */ }
  }
  const load = async () => {
    if (disposed || loaded) return
    controller?.abort(); controller = new AbortController(); const signal = controller.signal
    loaded = true; el('Status').textContent = 'Loading the medicine outlook…'
    try { const v = await getJson<OutlookData>('/api/planning/disease-medicine-outlook', {signal}); if (!disposed && !signal.aborted) { render(v); void season(v.month, signal) } }
    catch {
      if (disposed || signal.aborted) return
      loaded = false; el('Body').hidden = true
      el('Status').textContent = 'Medicine outlook unavailable (the saved outlook could not be verified). No substitute cases or medicine needs were used.'
    }
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    const navPage = (event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page')
    if (navPage === 'seasonal-outlook' || navPage === 'inventory') void load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active') || root.querySelector('#page-seasonal-outlook')?.classList.contains('active')) void load()
  return () => { disposed = true; controller?.abort(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
