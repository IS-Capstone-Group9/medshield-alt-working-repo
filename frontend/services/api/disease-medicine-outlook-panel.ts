import {getJson} from './api-client'

type DiseaseRow = {disease: string; basis: string; cases_low: number; cases_mid: number; cases_high: number}
type ProvinceRow = {province: string; disease: string; cases_low: number; cases_mid: number; cases_high: number; cases_per_100k_mid: number}
type NeedRow = {disease: string; generic: string; product: string; unit: string; catalogue_status: string; protocol_verification: string
  units_low: number; units_mid: number; units_high: number
  medshield_match?: 'exact_generic' | 'not_classified' | 'unavailable'
  medshield_pattern?: {abc: string; demand_pattern: string; large_order_led: boolean; reading: string; reading_label: string} | null}
// Item 4: how MedShield's own sales of this generic behave, so the planner knows how to prepare (decision 024 candidate attribute).
const PREPARE: Record<string, string> = {forecast: 'Prepare from the routine forecast', buffer: 'Prepare from the forecast with a larger buffer',
  on_demand: 'Order on demand and review', readiness: 'Large orders lead: plan readiness for tenders', too_few: 'Too few MedShield sales to classify'}
const prepareText = (n: NeedRow) => n.medshield_match === 'exact_generic' && n.medshield_pattern
  ? `${PREPARE[n.medshield_pattern.reading] ?? n.medshield_pattern.reading_label} (class ${n.medshield_pattern.abc}, ${n.medshield_pattern.demand_pattern})`
  : n.medshield_match === 'not_classified' ? 'Not classified: no exact MedShield ingredient match' : n.medshield_match === 'unavailable' ? 'MedShield pattern unavailable' : '–'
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

/** Medicine groups by purpose, in display order. */
export const MEDICINE_GROUPS = [
  {id: 'fever', name: 'Fever relief', for: 'Dengue, leptospirosis and typhoid'},
  {id: 'rehydration', name: 'Rehydration for dengue', for: 'Dengue patients at home (oral) and in hospital (IV)'},
  {id: 'typhoid', name: 'Antibiotics for typhoid', for: 'Typhoid after floods contaminate water'},
  {id: 'lepto', name: 'Antibiotics for leptospirosis', for: 'Leptospirosis after floodwater exposure'},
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
    #medicineOutlook .mo-group-row th{background:var(--accent-light);font-weight:650}
    #medicineOutlook .mo-group-row small{display:block;font-weight:400;color:var(--text-secondary)}
    #medicineOutlook th.mo-product{font-weight:400;padding-left:var(--space-4)}
    #medicineOutlook caption{text-align:left;font-weight:650;padding-bottom:var(--space-2)}
  </style>
  <div class="planning-heading"><h2 class="chart-title" id="medicineOutlookTitle">Medicine outlook</h2><span class="planning-label planning-label--review">Territory need · not a sales forecast</span></div>
  <p class="planning-meta" id="medicineOutlookMeta">Expected disease cases next month in the 7 provinces with approved DOH data (Albay is not covered yet), and the medicines treating them would need. Need ranges are the widest possible spread: low multiplies the three lows (cases, share treated, dose) and high the three highs.</p>
  <p id="medicineOutlookStatus" role="status">Open Inventory Planning to load the medicine outlook.</p>
  <div id="medicineOutlookBody" hidden>
    <div class="mo-cards" id="medicineOutlookCards"></div>
    <p class="mo-note" id="medicineOutlookSeason" hidden></p>
    <div class="mo-table-wrap" tabindex="0" role="region" aria-label="Estimated medicine need by product"><table id="medicineOutlookNeed"></table></div>
    <details><summary>Cases by province</summary><div class="mo-table-wrap" tabindex="0" role="region" aria-label="Expected cases by province"><table id="medicineOutlookProvinces"></table></div></details>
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
    el('Need').innerHTML = `<caption>Medicine need in the territory by purpose, ${esc(month)}</caption><thead><tr><th scope="col">Medicine group and product</th>`
      + `<th scope="col" class="n">Expected need</th><th scope="col" class="n">Widest range</th><th scope="col">Sold by MedShield before</th><th scope="col">How MedShield should prepare</th><th scope="col">Dose source</th></tr></thead>`
      + groupNeed(v.territory_need).map(g => `<tbody class="mo-group" data-group="${g.id}"><tr class="mo-group-row"><th scope="rowgroup" colspan="6">${esc(g.name)}<small>${esc(g.for)}</small></th></tr>`
        + g.items.map(n => `<tr><th scope="row" class="mo-product">${esc(n.product)}</th><td class="n">${num(n.units_mid)} ${esc(n.unit)}s</td>`
          + `<td class="n">${num(n.units_low)}–${num(n.units_high)}</td><td>${n.catalogue_status === 'CARRIED' ? 'Yes' : 'No'}</td><td>${esc(prepareText(n))}</td><td>${checkText(n.protocol_verification)}</td></tr>`).join('') + '</tbody>').join('')
    el('Provinces').innerHTML = `<caption>Expected cases by province, ${esc(month)}</caption><thead><tr><th scope="col">Province</th><th scope="col">Disease</th>`
      + `<th scope="col" class="n">Cases</th><th scope="col" class="n">Range</th><th scope="col" class="n">Per 100,000 people</th></tr></thead><tbody>`
      + v.provinces.map(p => `<tr><th scope="row">${esc(provinceName(p.province))}</th><td>${esc(p.disease)}</td><td class="n">${num(p.cases_mid)}</td>`
        + `<td class="n">${num(p.cases_low)}–${num(p.cases_high)}</td><td class="n">${p.cases_per_100k_mid.toFixed(1)}</td></tr>`).join('') + '</tbody>'
    el('Source').textContent = `Source: candidate outlook ${v.source.payload_sha256.slice(0, 12)}… (decision 033). Preparation guidance comes from MedShield's own sales pattern for the same generic, matched by exact name (ingredient segments, decision 024, Oct 2024–Sep 2026). Planning aid for preparedness; authorizes no purchase.`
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
      const parts = [groups.in.length ? `inside the wettest window for ${groups.in.join(', ')}` : '', groups.soon.length ? `wettest window starts within 3 months for ${groups.soon.join(', ')}` : '',
        groups.past.length ? `past the wettest window for ${groups.past.join(', ')}` : ''].filter(Boolean)
      if (!parts.length) return
      line.textContent = `${monthLabel(month)} on each province's own rain season (NASA POWER): ${parts.join('; ')}. Prepare-by months are on Seasonal & Health Outlook → Disease & weather signals.`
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
