import {getJson} from './api-client'

type DiseaseRow = {disease: string; basis: string; cases_low: number; cases_mid: number; cases_high: number}
type ProvinceRow = {province: string; disease: string; cases_low: number; cases_mid: number; cases_high: number; cases_per_100k_mid: number}
type NeedRow = {disease: string; generic: string; product: string; unit: string; catalogue_status: string; protocol_verification: string
  units_low: number; units_mid: number; units_high: number}
export type OutlookData = {month: string; label: string; protocol_status: string; diseases: DiseaseRow[]; provinces: ProvinceRow[]
  territory_need: NeedRow[]; source: {payload_sha256: string}; sales_forecast: false; procurement_approved: false}

const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const num = (v: number) => Math.round(v).toLocaleString('en-PH')
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]!))
export const provinceName = (id: string) => id.replace('PH-PROVINCE-', '').toLowerCase().split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')
export const monthLabel = (ym: string) => `${MONTH[Number(ym.slice(5)) - 1]} ${ym.slice(0, 4)}`
/** Plain-language basis for each disease line. */
export const basisText = (basis: string) => basis.startsWith('CASE_FORECAST')
  ? 'Forecast from recent cases and the season (weather did not improve it)'
  : 'Typical for this month in past years (no reliable forecast)'
const checkText = (v: string) => v.startsWith('CONFIRMED') ? 'Dose checked' : v.startsWith('PARTLY') ? 'Partly checked' : v.startsWith('NOT') ? 'Not confirmed' : 'Assumption'

/** Disease & Weather Medicine Outlook (decision 033): expected cases and territory medicine need, never a sales forecast. */
export function installDiseaseMedicineOutlookPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#surgePrep')
  const page = root.querySelector<HTMLElement>('#page-inventory')
  if (!host || !page) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card planning-card'; panel.id = 'medicineOutlook'; panel.setAttribute('aria-labelledby', 'medicineOutlookTitle')
  panel.innerHTML = `<style>
    #medicineOutlook{min-width:0;margin-top:var(--space-4)}
    #medicineOutlook [hidden]{display:none!important}
    #medicineOutlook .mo-note{font-size:var(--text-sm);color:var(--text-secondary)}
    #medicineOutlook .mo-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(14rem,100%),1fr));gap:var(--space-3);margin:var(--space-3) 0}
    #medicineOutlook .mo-card{padding:var(--space-3);border:1px solid var(--border);border-radius:var(--radius-control);background:var(--bg-card)}
    #medicineOutlook .mo-card strong{display:block;font-size:var(--text-lg);font-variant-numeric:tabular-nums}
    #medicineOutlook .mo-card small{display:block;color:var(--text-secondary)}
    #medicineOutlook .mo-table-wrap{overflow-x:auto;max-width:100%}
    #medicineOutlook table{width:100%;border-collapse:collapse;font-size:var(--text-sm)}
    #medicineOutlook th,#medicineOutlook td{padding:var(--space-2);border-bottom:1px solid var(--border);text-align:left;vertical-align:top}
    #medicineOutlook th.n,#medicineOutlook td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
    #medicineOutlook caption{text-align:left;font-weight:650;padding-bottom:var(--space-2)}
  </style>
  <div class="planning-heading"><h2 class="chart-title" id="medicineOutlookTitle">Medicine outlook</h2><span class="planning-label planning-label--review">Territory need · not a sales forecast</span></div>
  <p class="planning-meta" id="medicineOutlookMeta">Expected disease cases next month in the 7 provinces with DOH data, and the medicines treating them would need.</p>
  <p id="medicineOutlookStatus" role="status">Open Inventory Planning to load the medicine outlook.</p>
  <div id="medicineOutlookBody" hidden>
    <div class="mo-cards" id="medicineOutlookCards"></div>
    <div class="mo-table-wrap"><table id="medicineOutlookNeed"></table></div>
    <details><summary>Cases by province</summary><div class="mo-table-wrap"><table id="medicineOutlookProvinces"></table></div></details>
    <p class="mo-note" id="medicineOutlookLimits">Reported cases only (true illness is higher). Doses come from Philippine and WHO guidelines, checked against the sources but not clinically reviewed. This is need across the whole territory, not MedShield's share, and it is not a purchase order.</p>
    <p class="mo-note" id="medicineOutlookSource"></p>
  </div>`
  host.append(panel)
  const el = (id: string) => panel.querySelector<HTMLElement>('#medicineOutlook' + id)!
  let loaded = false, disposed = false, controller: AbortController | null = null

  const render = (v: OutlookData) => {
    const month = monthLabel(v.month)
    el('Title').textContent = `Medicine outlook · ${month}`
    el('Cards').innerHTML = v.diseases.map(d => `<div class="mo-card"><span>${esc(d.disease)}</span><strong>${num(d.cases_mid)} cases</strong>`
      + `<small>Range ${num(d.cases_low)}–${num(d.cases_high)}</small><small>${esc(basisText(d.basis))}</small></div>`).join('')
    el('Need').innerHTML = `<caption>Medicine need in the territory, ${esc(month)}</caption><thead><tr><th scope="col">Medicine</th><th scope="col">For</th>`
      + `<th scope="col" class="n">Expected need</th><th scope="col" class="n">Range</th><th scope="col">Sold by MedShield before</th><th scope="col">Dose source</th></tr></thead><tbody>`
      + v.territory_need.map(n => `<tr><th scope="row">${esc(n.product)}</th><td>${esc(n.disease)}</td><td class="n">${num(n.units_mid)} ${esc(n.unit)}s</td>`
        + `<td class="n">${num(n.units_low)}–${num(n.units_high)}</td><td>${n.catalogue_status === 'CARRIED' ? 'Yes' : 'No'}</td><td>${checkText(n.protocol_verification)}</td></tr>`).join('') + '</tbody>'
    el('Provinces').innerHTML = `<caption>Expected cases by province, ${esc(month)}</caption><thead><tr><th scope="col">Province</th><th scope="col">Disease</th>`
      + `<th scope="col" class="n">Cases</th><th scope="col" class="n">Range</th><th scope="col" class="n">Per 100,000 people</th></tr></thead><tbody>`
      + v.provinces.map(p => `<tr><th scope="row">${esc(provinceName(p.province))}</th><td>${esc(p.disease)}</td><td class="n">${num(p.cases_mid)}</td>`
        + `<td class="n">${num(p.cases_low)}–${num(p.cases_high)}</td><td class="n">${p.cases_per_100k_mid.toFixed(1)}</td></tr>`).join('') + '</tbody>'
    el('Source').textContent = `Source: candidate outlook ${v.source.payload_sha256.slice(0, 12)}… (decision 033). Planning aid for preparedness; authorizes no purchase.`
    el('Status').textContent = ''; el('Body').hidden = false
  }
  const load = async () => {
    if (disposed || loaded) return
    controller?.abort(); controller = new AbortController(); const signal = controller.signal
    loaded = true; el('Status').textContent = 'Loading the medicine outlook…'
    try { const v = await getJson<OutlookData>('/api/planning/disease-medicine-outlook', {signal}); if (!disposed && !signal.aborted) render(v) }
    catch {
      if (disposed || signal.aborted) return
      loaded = false; el('Body').hidden = true
      el('Status').textContent = 'Medicine outlook unavailable (the saved outlook could not be verified). No substitute cases or medicine needs were used.'
    }
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page="inventory"]')) void load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) void load()
  return () => { disposed = true; controller?.abort(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
