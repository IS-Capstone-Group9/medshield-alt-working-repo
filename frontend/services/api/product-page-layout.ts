/**
 * Product Prioritization layout, matching the shared page design (Overview, Sales Diagnostics, Forecast):
 * a page header with Filters and Exports, then four plain sections — Sales overview, Sales review, Sales
 * breakdowns and Planning evidence. Panels are placed with CSS grid order (several re-insert themselves
 * when they redraw), lazily loaded panels are kept open so they load, and every value shown here is read
 * from an existing panel; nothing is recalculated.
 */
const P = '#page-products'
const SECTIONS = [
  {key: 'sales', title: 'Sales overview', order: 10},
  {key: 'review', title: 'Sales review', order: 20},
  {key: 'breakdowns', title: 'Sales breakdowns', order: 30},
  {key: 'planning', title: 'Planning evidence', order: 40},
]
// Disclosures that must stay open so their panels load; their own titles are hidden.
const LOADED = ['#caCatalogContext', '#caAreaProductsContext', '#productIngredientDetails', '#productIngredientResearchDetails', '#productPatternsDetails']
const LOADED_SEL = LOADED.join(', ')
// Detail views opened by one named action (the disclosure's summary, restyled as a button).
const ACTIONS: [string, string][] = [
  ['#productLookupDetails', 'Search products and exact sales'],
  ['#productConcentrationDetails', 'Sales concentration details'],
  ['#productResearchDetails', 'ABC research & methods'],
]
// Compact summaries that expand in place: the context disclosure, its action label and what stays visible.
const COMPACT: {id: string; label: string; title: string}[] = [
  {id: '#caAreaProductsContext', label: 'View products by area', title: 'Products by area'},
  {id: '#productIngredientDetails', label: 'View ingredient sales', title: 'Sales by active ingredient'},
]
const KPIS: {source: string; label: string; note: string}[] = [
  {source: 'Recorded net sales', label: 'Net sales', note: ''},
  {source: 'Margin on matching revenue', label: 'Gross margin', note: 'Sales with recorded costs'},
  {source: 'Margin record coverage', label: 'Margin record coverage', note: 'Share of net sales with cost records'},
]

export const PRODUCT_PAGE_STYLE = `
.content:has(> ${P}.active) > #productPageHeader{display:flex}
#productPageHeader{display:none;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 24px;margin:0 0 16px;color:#0f2a3f}
#productPageHeader h1{margin:0!important;font-size:34px!important;line-height:1.15;font-weight:700;letter-spacing:-.01em}
#productPageHeader .pph-scope{margin:6px 0 0;font-size:15px;color:#3d566a;font-variant-numeric:tabular-nums}
#productPageHeader .pph-status{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:999px;background:#fdf0d2;border:1px solid #e7c26b;color:#7a4f08;font-size:13px;font-weight:600}
#productPageHeader .pph-status[data-state="approved"]{background:#e1f2ea;border-color:#8cc7a8;color:#1f6146}
#productPageHeader .pph-actions{display:flex;align-items:center;gap:10px}
#productPageHeader .pph-filters{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid #0f2a44;border-radius:8px;background:#0f2a44;color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer}
#productPageHeader .pph-filters[aria-expanded="true"]{background:#fff;color:#0f2a44}
#productPageHeader :is(.pph-filters,summary):focus-visible{outline:3px solid #f4be47;outline-offset:2px}
#productPageHeader .analytics-output-hub{margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important}
#productPageHeader .analytics-output-hub__help{display:none!important}
#productPageHeader .analytics-output-hub__menu>summary{min-height:44px;padding:0 16px;font-size:15px;background:#fff;color:#0f2a44;border-color:#b9cbd9}
.content:has(> ${P}.active) #filterBar[data-product-collapsed="true"]{display:none!important}
.content:has(> ${P}.active) #filterBar #dashboardFilterToggle{display:none!important}
.content:has(> ${P}.active) #filterBar #dashboardFilterControls{display:flex!important}
#productFilterGroup{display:none;flex-direction:column;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid var(--border)}
.content:has(> ${P}.active) #productFilterGroup{display:flex}
#productFilterGroup h3{margin:0;font-size:13px;font-weight:600;color:#3d566a}
#productFilterGroup .pfg-controls{display:flex;flex-wrap:wrap;gap:12px}
#productFilterGroup label{display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:600;color:#3d566a}
#productFilterGroup .pfg-note{margin:0;font-size:12px;color:#5a7183}

${P}.active{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:20px;align-items:start;color:#0f2a3f}
${P}>*{grid-column:1/-1;order:90;min-width:0;margin:0!important}
${P}>.pp-section{margin-top:12px!important}
${P}>.pp-section h2{margin:0;font-size:22px!important;font-weight:700;color:#0f2a3f}
${P} .chart-card{background:#fff!important;padding:22px!important;border:1px solid #d3dfe8!important;border-radius:12px;box-shadow:0 1px 3px rgba(15,42,63,.08)}
${P} .pp-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
${P} .pp-kpi{background:#fff;border:1px solid #d3dfe8;border-radius:12px;padding:20px 22px;box-shadow:0 1px 3px rgba(15,42,63,.08);display:flex;flex-direction:column;gap:4px}
${P} .pp-kpi dt{font-size:15px;font-weight:600;color:#3d566a}
${P} .pp-kpi dd{margin:0;font-size:30px;line-height:1.2;font-weight:700;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
${P} .pp-kpi dd.pp-na{font-size:17px;font-weight:600;color:#5a7183}
${P} .pp-kpi .pp-note{font-size:14px;color:#5a7183}
${P} #productAnalyticalLayout{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:20px;align-items:stretch}
${P} #productAnalyticalLayout>*{margin:0!important;min-width:0}
${P} #productPriorityScope .product-ranking-controls>:not(#productPriorityExport),${P} #productPriorityScope .product-ranking-controls details{display:none!important}
${P} #productPriorityExport{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important}
${P} #productAnalyticalLayout .chart-card>details:not(#productExactAmounts):not(#productAbcShareValues){display:none!important}
${P} #productSummaryNote,${P} #productPriorityScope>p:first-child{color:#5a7183}
${P} :is(${ACTIONS.map(([id]) => id).join(',')}){background:transparent!important;border:0!important;padding:0!important;box-shadow:none!important}
${P} :is(${ACTIONS.map(([id]) => id).join(',')})>summary{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px!important;border:1px solid #b9cbd9!important;border-radius:8px;background:#fff!important;color:#1d5fd1;font-size:15px;font-weight:600;list-style:none;cursor:pointer}
${P} :is(${ACTIONS.map(([id]) => id).join(',')})>summary::-webkit-details-marker{display:none}
${P} :is(${ACTIONS.map(([id]) => id).join(',')})>summary::marker{content:''}
${P} :is(${ACTIONS.map(([id]) => id).join(',')})>summary:focus-visible{outline:3px solid #f4be47;outline-offset:2px}
${P} :is(${ACTIONS.map(([id]) => id).join(',')})[open]{grid-column:1/-1}
${P} :is(${ACTIONS.map(([id]) => id).join(',')})[open]>summary{margin-bottom:12px}
${P} #productResearchDetails>summary::after{content:'Candidate research';font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:#fdf0d2;color:#7a4f08}
${P} :is(${LOADED_SEL}){border:0!important;background:transparent!important;padding:0!important;box-shadow:none!important}
${P} :is(${LOADED_SEL})>summary{display:none!important}
${P} :is(${LOADED_SEL})>.chart-card{margin-top:0!important}
${P} #productCommercialDetails{display:none}
${P} #productCommercialDetails[open]{display:block;grid-column:1/-1}
${P} #productCommercialDetails>summary{display:none!important}
${P} #productCommercialReview .commercial-metrics,${P} #productCommercialReview>.commercial-note:first-of-type{display:none!important}
${P} #caCatalogDetails>summary{color:#1d5fd1;font-weight:600}
${P} [data-pp-compact="true"] :is(#caAreaControls,#caAreaPlot,#caAreaProductsDetails,#aiMetrics,#aiPlot,#aiRankingList,#aiDemandDetails,#aiEvidence){display:none!important}
${P} [data-pp-compact="false"]{grid-column:1/-1}
${P} .pp-expand,${P} .pp-card button.pp-link{align-self:flex-start;display:inline-flex;align-items:center;min-height:44px;margin-top:12px;padding:0 16px;border:1px solid #b9cbd9;border-radius:8px;background:#fff;color:#1d5fd1;font:inherit;font-size:15px;font-weight:600;cursor:pointer}
${P} :is(.pp-expand,.pp-link):focus-visible{outline:3px solid #f4be47;outline-offset:2px}
${P} .pp-card{background:#fff;border:1px solid #d3dfe8;border-radius:12px;padding:22px;box-shadow:0 1px 3px rgba(15,42,63,.08);display:flex;flex-direction:column;gap:12px}
${P} .pp-card h3{margin:0!important;font-size:18px!important;font-weight:700}
${P} .pp-card ol,${P} .pp-card ul{margin:0;padding:0;list-style:none;display:grid;gap:10px}
${P} .pp-card li{display:flex;flex-direction:column;gap:2px;padding-bottom:10px;border-bottom:1px solid #e8eef3;overflow-wrap:anywhere}
${P} .pp-card li:last-child{border-bottom:0;padding-bottom:0}
${P} .pp-card li strong{font-size:15px;font-weight:600}
${P} .pp-card li span{font-size:14px;color:#5a7183}
${P} .pp-card .pp-value{font-size:20px;font-weight:700;color:#0f2a3f;font-variant-numeric:tabular-nums}
${P} .pp-card .pp-label{font-size:13px;font-weight:600;color:#3d566a}
${P} .pp-tag{align-self:flex-start;font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:#fdf0d2;color:#7a4f08}
${P} .pp-planning{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
${P} .pp-planning li{border:0;padding:0}
${P} [data-pp-studies="false"]{display:none!important}
${P}>.pp-section[data-pp="sales"]{order:10}${P}>.pp-kpis{order:11}${P}>#productAnalyticalLayout{order:12}
${P}>#productLookupDetails{order:13;grid-column:span 6}${P}>#productConcentrationDetails{order:14;grid-column:span 4}
${P}>.pp-section[data-pp="review"]{order:20}${P}>#ppReview{order:21;grid-column:span 5}${P}>#caCatalogContext{order:22;grid-column:span 5}${P}>#productCommercialDetails{order:23}
${P}>.pp-section[data-pp="breakdowns"]{order:30}${P}>#caAreaProductsContext{order:31;grid-column:span 5}${P}>#productIngredientDetails{order:32;grid-column:span 5}
${P}>.pp-section[data-pp="planning"]{order:40}${P}>#ppPlanning{order:41}${P}>#productIngredientResearchDetails{order:42;grid-column:span 5}${P}>#productPatternsDetails{order:43;grid-column:span 5}${P}>#productResearchDetails{order:44}
@media(max-width:900px){
  ${P}.active{grid-template-columns:minmax(0,1fr)}
  ${P}>*{grid-column:1/-1!important}
  ${P} .pp-kpis,${P} #productAnalyticalLayout{grid-template-columns:minmax(0,1fr)}
  ${P} .pp-planning{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:600px){
  #productPageHeader h1{font-size:28px}
  #productPageHeader .pph-actions{width:100%}
  #productPageHeader .pph-actions>*{flex:1}
  #productPageHeader .analytics-output-hub__menu>summary{width:100%;justify-content:center}
  ${P}.active{gap:16px}
  ${P} .chart-card,${P} .pp-card{padding:16px!important}
  ${P} .pp-kpi{padding:16px}
  ${P} .pp-kpi dd{font-size:24px}
  ${P} .pp-planning{grid-template-columns:minmax(0,1fr)}
}`

const text = (root: ParentNode, selector: string) => root.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
const unavailable = (value: string) => !value || value === '–' || /unavailable|loading/i.test(value)

export function installProductPageLayout(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>(P)
  if (!page) return () => {}
  const style = document.createElement('style')
  style.dataset.productPageLayout = 'true'
  style.textContent = PRODUCT_PAGE_STYLE
  document.head.append(style)
  const cleanups: (() => void)[] = [() => style.remove()]

  // ---- Header: title, applied scope, status, Filters and Exports ----
  const filters = root.querySelector<HTMLElement>('#filterBar')
  const header = document.createElement('header'); header.id = 'productPageHeader'
  header.innerHTML = '<div><h1>Product Prioritization</h1><p class="pph-scope" aria-live="polite"><span id="productScopeText"></span><span class="pph-status" id="productPublicationStatus"></span></p></div><div class="pph-actions"></div>'
  const actions = header.querySelector<HTMLElement>('.pph-actions')!
  const filterButton = document.createElement('button'); filterButton.type = 'button'; filterButton.className = 'pph-filters'; filterButton.id = 'productFiltersButton'
  filterButton.setAttribute('aria-controls', 'filterBar'); filterButton.setAttribute('aria-expanded', 'false')
  filterButton.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" width="16" height="16"><path d="M1.5 2.5h13l-5 6v4.5l-3 1.5v-6z" fill="currentColor"/></svg><span>Filters</span>'
  actions.append(filterButton)
  if (filters?.parentElement) {
    filters.before(header)
    filters.dataset.productCollapsed = 'true'
    const setOpen = (open: boolean) => {
      filterButton.setAttribute('aria-expanded', String(open)); filters.dataset.productCollapsed = String(!open)
      if (open) [...filters.querySelectorAll<HTMLElement>('select, input, button')].find(c => !(c as HTMLButtonElement).disabled && c.getClientRects().length)?.focus()
    }
    const onClick = () => setOpen(filterButton.getAttribute('aria-expanded') !== 'true')
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !page.classList.contains('active') || filterButton.getAttribute('aria-expanded') !== 'true') return
      setOpen(false); filterButton.focus()
    }
    filterButton.addEventListener('click', onClick); filters.addEventListener('keydown', onKey)
    // Product-only controls (category and inclusion) get their own group in the shared panel.
    const group = document.createElement('section'); group.id = 'productFilterGroup'; group.setAttribute('aria-label', 'Product filters')
    group.innerHTML = '<h3>Product filters</h3><div class="pfg-controls" id="productFilterControls"></div><p class="pfg-note">Category affects all product results. Products to include limits the ranking, table and export; sales groups always use the full selected population.</p>'
    filters.append(group)
    cleanups.push(() => { filterButton.removeEventListener('click', onClick); filters.removeEventListener('keydown', onKey); delete filters.dataset.productCollapsed; group.remove(); header.remove() })
  }
  // Exports: the page's existing outputs menu, moved into the header with its own handlers intact.
  const hub = page.querySelector<HTMLElement>(':scope > .analytics-output-hub')
  const menuTitle = hub?.querySelector<HTMLElement>('.analytics-output-hub__menu > summary')
  const previousMenuText = menuTitle?.textContent ?? ''
  if (hub && filters?.parentElement) { actions.prepend(hub); if (menuTitle) menuTitle.textContent = 'Exports' }
  cleanups.push(() => { if (menuTitle) menuTitle.textContent = previousMenuText; if (hub && hub.parentElement === actions) page.prepend(hub) })

  // ---- Sections ----
  const heads = SECTIONS.map(s => {
    const head = document.createElement('div'); head.className = 'pp-section'; head.dataset.pp = s.key
    const h2 = document.createElement('h2'); h2.textContent = s.title; head.append(h2); page.append(head); return head
  })
  const kpis = document.createElement('dl'); kpis.className = 'pp-kpis'; kpis.setAttribute('aria-label', 'Sales figures')
  const kpiValues = KPIS.map(k => {
    const item = document.createElement('div'); item.className = 'pp-kpi'
    item.innerHTML = `<dt>${k.label}</dt><dd aria-live="polite">Loading…</dd>${k.note ? `<span class="pp-note">${k.note}</span>` : ''}`
    kpis.append(item); return item.querySelector('dd')!
  })
  page.append(kpis)

  const review = document.createElement('section'); review.id = 'ppReview'; review.className = 'pp-card'; review.setAttribute('aria-labelledby', 'ppReviewTitle')
  review.innerHTML = '<h3 id="ppReviewTitle">Products to review</h3><ol id="ppReviewList" aria-label="Products to review"></ol>'
  const reviewButton = document.createElement('button'); reviewButton.type = 'button'; reviewButton.className = 'pp-link'; reviewButton.textContent = 'View sales evidence'
  reviewButton.setAttribute('aria-controls', 'productCommercialDetails'); reviewButton.setAttribute('aria-expanded', 'false')
  review.append(reviewButton); page.append(review)
  reviewButton.addEventListener('click', () => {
    const details = page.querySelector<HTMLDetailsElement>('#productCommercialDetails'); if (!details) return
    details.open = !details.open; reviewButton.setAttribute('aria-expanded', String(details.open))
    reviewButton.textContent = details.open ? 'Hide sales evidence' : 'View sales evidence'
    if (details.open) details.scrollIntoView({block: 'nearest'})
  })

  const planning = document.createElement('section'); planning.id = 'ppPlanning'; planning.className = 'pp-card'; planning.setAttribute('aria-labelledby', 'ppPlanningTitle')
  planning.innerHTML = '<h3 id="ppPlanningTitle">Study results</h3><ul class="pp-planning" id="ppPlanningList"></ul>'
  const studiesButton = document.createElement('button'); studiesButton.type = 'button'; studiesButton.className = 'pp-link'; studiesButton.textContent = 'View planning studies'
  studiesButton.setAttribute('aria-controls', 'productIngredientResearchDetails productPatternsDetails'); studiesButton.setAttribute('aria-expanded', 'false')
  planning.append(studiesButton); page.append(planning)
  const setStudies = (open: boolean) => {
    for (const id of ['#productIngredientResearchDetails', '#productPatternsDetails']) page.querySelector<HTMLElement>(id)?.setAttribute('data-pp-studies', String(open))
    studiesButton.setAttribute('aria-expanded', String(open)); studiesButton.textContent = open ? 'Hide planning studies' : 'View planning studies'
  }
  studiesButton.addEventListener('click', () => setStudies(studiesButton.getAttribute('aria-expanded') !== 'true'))

  // Compact breakdown cards expand in place with one button; the button keeps focus.
  const compactButtons = COMPACT.map(c => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'pp-expand'; button.textContent = c.label
    button.setAttribute('aria-expanded', 'false')
    button.addEventListener('click', () => {
      const context = page.querySelector<HTMLElement>(c.id); if (!context) return
      const open = context.dataset.ppCompact !== 'false'
      context.dataset.ppCompact = String(!open); button.setAttribute('aria-expanded', String(open))
      button.textContent = open ? c.label.replace(/^View/, 'Hide') : c.label
    })
    return {c, button}
  })

  // ---- Keep it current: panels build and redraw their own DOM; a light poll avoids an observer loop ----
  const restore: (() => void)[] = []
  const tick = () => {
    if (!page.classList.contains('active')) return
    // Header scope and status.
    const scopeSelect = root.querySelector<HTMLSelectElement>('#financialScopeSelect')
    const summary = text(root, '#dashboardFilterSummary')
    const range = summary.split(' · ')[0] || 'Selected dates'
    const latest = /Latest recorded month: (\d{4})-(\d{2})/.exec(summary)
    const endYear = /(\d{4})\s*$/.exec(range)?.[1]
    const cutoff = latest && endYear === latest[1] && latest[2] !== '12'
      ? ` · ${latest[1]} data through ${new Date(Date.UTC(+latest[1], +latest[2] - 1, 1)).toLocaleString('en-PH', {month: 'short', timeZone: 'UTC'})} ${latest[1]}` : ''
    const category = root.querySelector<HTMLSelectElement>('#productCategorySelect')
    const cohort = root.querySelector<HTMLSelectElement>('#productCohortSelect')
    const scopeText = [scopeSelect?.selectedOptions[0]?.text, range + cutoff, category && category.value !== 'All' ? category.value : 'All categories', cohort?.selectedOptions[0]?.text].filter(Boolean).join(' · ')
    const scopeEl = header.querySelector('#productScopeText')!; if (scopeEl.textContent !== scopeText) scopeEl.textContent = scopeText
    const approved = root.dataset.financialPublication === 'approved'
    const candidate = (text(root, '.data-freshness-bar > div').split(' · ')[0]) || 'Candidate data'
    const status = header.querySelector<HTMLElement>('#productPublicationStatus')!
    const statusText = approved ? 'Sales approved' : `${candidate} · Approval pending`
    if (status.textContent !== statusText) status.textContent = statusText
    status.dataset.state = approved ? 'approved' : 'pending'

    // These panels can no longer be closed, so their retry advice points to a page reload instead.
    for (const el of page.querySelectorAll<HTMLElement>('#caCatalogStatus, #caAreaStatus, #aiStatus, #segStatus, #familyAbcStatus, #dxSurvivalStatus, [id^="dpProfile"][role="status"], #dpProfile [role="status"]')) {
      const fixed = (el.textContent ?? '').replace(/(Close and reopen|Reopen) (this section|Products|the page) to retry/g, 'Reload the page to retry')
      if (fixed !== el.textContent) el.textContent = fixed
    }
    // Lazily loaded panels stay open (a shared name would make them close each other).
    page.querySelectorAll<HTMLDetailsElement>(`:is(${LOADED_SEL}):is(:not([open]), [name])`).forEach(d => { d.removeAttribute('name'); d.open = true })
    // Named actions.
    for (const [id, label] of ACTIONS) {
      const s = page.querySelector<HTMLElement>(`${id} > summary`)
      if (s && !s.dataset.ppLabel) { restore.push(((el, t) => () => { el.textContent = t; delete el.dataset.ppLabel })(s, s.textContent ?? '')); s.textContent = label; s.dataset.ppLabel = 'true' }
    }
    const catalogSummary = page.querySelector<HTMLElement>('#caCatalogDetails > summary')
    if (catalogSummary && catalogSummary.textContent !== 'Browse catalog') catalogSummary.textContent = 'Browse catalog'
    const catalogTitle = page.querySelector<HTMLElement>('#caCatalog > h2')
    if (catalogTitle && catalogTitle.textContent !== 'Product catalog') catalogTitle.textContent = 'Product catalog'
    for (const {c, button} of compactButtons) {
      const context = page.querySelector<HTMLElement>(c.id); const card = context?.querySelector<HTMLElement>(':scope > .chart-card')
      if (!context || !card) continue
      if (!context.dataset.ppCompact) context.dataset.ppCompact = 'true'
      const h2 = card.querySelector<HTMLElement>(':scope > h2'); if (h2 && h2.textContent !== c.title) h2.textContent = c.title
      if (button.parentElement !== card) card.append(button)
    }
    for (const id of ['#productIngredientResearchDetails', '#productPatternsDetails']) { const el = page.querySelector<HTMLElement>(id); if (el && !el.dataset.ppStudies) el.dataset.ppStudies = 'false' }

    // KPIs mirror the commercial review; an unavailable source stays "Unavailable".
    const metrics = new Map([...page.querySelectorAll<HTMLElement>('#productCommercialReview .commercial-metrics > div')].map(g => [text(g, 'dt'), text(g, 'dd')]))
    const reviewStatus = text(page, '#productCommercialReview > [role="status"]')
    KPIS.forEach((k, i) => {
      const value = metrics.get(k.source) || (reviewStatus ? 'Unavailable' : 'Loading…')
      if (kpiValues[i].textContent !== value) kpiValues[i].textContent = value
      kpiValues[i].classList.toggle('pp-na', !/[\d₱]/.test(value))
    })

    // Products to review: up to three names with the queue's own reason.
    const items = [...page.querySelectorAll<HTMLElement>('#productCommercialActions li > strong')].slice(0, 3).map(s => {
      const [name, ...reason] = (s.textContent ?? '').split(' — ')
      return {name: name.trim(), reason: reason.join(' — ').trim()}
    })
    const list = review.querySelector('#ppReviewList')!
    const listKey = JSON.stringify(items) + reviewStatus
    if (list.getAttribute('data-key') !== listKey) {
      list.setAttribute('data-key', listKey)
      list.replaceChildren(...(items.length ? items.map(item => { const li = document.createElement('li'); const b = document.createElement('strong'); b.textContent = item.name; const r = document.createElement('span'); r.textContent = item.reason || 'Review the sales evidence'; li.append(b, r); return li })
        : [Object.assign(document.createElement('li'), {textContent: reviewStatus ? 'Review queue unavailable.' : 'Loading review queue…'})]))
    }

    // Planning evidence: one short, labelled result per study, with the study's own status when unavailable.
    const study = (label: string, panel: string, valueSel: string, labelSel: string, tag = '') => {
      const el = page.querySelector(panel)
      const value = el ? text(el, valueSel) : ''
      const status = el ? text(el, '[role="status"], [id$="Status"]') : ''
      const missing = unavailable(value) ? (/loading/i.test(status) || !el ? 'Loading…' : 'Unavailable') : ''
      return {label, tag, metric: el ? text(el, labelSel) : '', value: missing || value, note: unavailable(value) ? (status || 'Not loaded yet') : text(el!, '.analytical-finding')}
    }
    const results = [
      study('Ingredient planning', '#ingredientSegments', '.seg-metrics dd', '.seg-metrics dt'),
      study('Product families', '#familyAbc', '#familyAbcFinding', 'h2', 'Candidate mapping'),
      study('New-product retention', '#dxSurvival', '#dxSurvY2', '#dxSurvival dl dt'),
      study('Product-group sales', '#dpProfile', 'dl dd', 'dl dt'),
    ]
    const pl = planning.querySelector('#ppPlanningList')!
    const plKey = JSON.stringify(results)
    if (pl.getAttribute('data-key') !== plKey) {
      pl.setAttribute('data-key', plKey)
      pl.replaceChildren(...results.map(r => {
        const li = document.createElement('li')
        li.innerHTML = '<span class="pp-label"></span><span class="pp-metric"></span><strong class="pp-value"></strong><span class="pp-note-text"></span>'
        li.querySelector('.pp-label')!.textContent = r.label
        li.querySelector('.pp-metric')!.textContent = /^(Unavailable|Loading…)$/.test(r.value) || r.label === 'Product families' ? '' : r.metric
        li.querySelector('.pp-value')!.textContent = r.label === 'Product families' && !/^(Unavailable|Loading…)$/.test(r.value) ? 'See finding' : r.value
        li.querySelector('.pp-note-text')!.textContent = r.note.length > 140 ? r.note.slice(0, 137) + '…' : r.note
        if (r.tag) { const tag = document.createElement('span'); tag.className = 'pp-tag'; tag.textContent = r.tag; li.append(tag) }
        return li
      }))
    }
  }
  const timer = window.setInterval(tick, 400)
  tick()
  return () => {
    window.clearInterval(timer)
    restore.forEach(fn => fn())
    heads.forEach(h => h.remove()); kpis.remove(); review.remove(); planning.remove()
    compactButtons.forEach(({button}) => button.remove())
    cleanups.reverse().forEach(fn => fn())
  }
}
