/** Product Sales presentation. Existing runtime panels retain their data and handlers. */
const P = '#page-products'
const VIEWS = [
  { key: 'overview', label: 'Sales overview' },
  { key: 'explorer', label: 'Product explorer' },
  { key: 'studies', label: 'Planning studies' },
] as const
type ProductView = typeof VIEWS[number]['key']
const LOADED = ['#caCatalogContext', '#caAreaProductsContext', '#productIngredientDetails', '#productIngredientResearchDetails', '#productPatternsDetails']
const KPIS = [
  { source: 'Recorded net sales', label: 'Net sales', note: 'After recorded adjustments' },
  { source: 'Margin on matching revenue', label: 'Gross margin', note: 'Sales with paired cost records' },
  { source: 'Margin record coverage', label: 'Sales with cost records', note: 'Share of recorded net sales' },
  { source: '', label: 'Recorded product names', note: 'Source names may include aliases' },
]

export const PRODUCT_PAGE_STYLE = `
.medshield-root .content:has(> ${P}.active){--product-card-border:#cbd2d9;max-width:none;padding:24px!important}
.content:has(> ${P}.active)>#productPageHeader{display:flex}
#productPageHeader{display:none;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin:0 0 20px;color:#0f2a44}
#productPageHeader h1{margin:0!important;font-size:28px!important;line-height:1.2;font-weight:700;letter-spacing:-.02em}
#productPageHeader .pph-scope{margin:8px 0 0;font-size:14px;color:#486278;font-variant-numeric:tabular-nums}
#productPageHeader .pph-status{display:inline-block;margin-top:8px;padding:3px 9px;border-radius:6px;background:#edf5ff;border:1px solid #cbd2d9;color:#1e3a5f;font-size:12px;font-weight:600}
#productPageHeader .pph-status[data-state="approved"]{background:#e1f2ea;border-color:#8cc7a8;color:#1f6146}
#productPageHeader .pph-actions{display:flex;align-items:center;gap:10px}
#productPageHeader .pph-filters{min-height:44px;padding:0 16px;border:1px solid #0f2a44;border-radius:6px;background:#0f2a44;color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
#productPageHeader .pph-filters[aria-expanded="true"]{background:#fff;color:#0f2a44}
#productPageHeader .analytics-output-hub{margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important}
#productPageHeader .analytics-output-hub__help{display:none!important}
#productPageHeader .analytics-output-hub__menu>summary{min-height:44px;padding:0 16px;font-size:14px;background:#fff;color:#0f2a44;border-color:#cbd2d9}
.content:has(> ${P}.active) #filterBar[data-product-collapsed="true"]{display:none!important}
.content:has(> ${P}.active) #filterBar #dashboardFilterToggle{display:none!important}
.content:has(> ${P}.active) #filterBar #dashboardFilterControls{display:flex!important}
#productFilterGroup{display:none;flex-direction:column;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid #cbd2d9}
.content:has(> ${P}.active) #productFilterGroup{display:flex}
#productFilterGroup h3{margin:0;font-size:14px;font-weight:600}
#productFilterGroup .pfg-controls{display:flex;flex-wrap:wrap;gap:12px}
#productFilterGroup label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}
#productFilterGroup .pfg-note{margin:0;font-size:12px;color:#486278}
${P}.active{display:flex!important;flex-direction:column;gap:20px;color:#0f2a44}
${P}>:not(.pp-tabs):not(.pp-view):not(.pp-native-exports){display:none!important}
${P}>.pp-native-exports{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${P}>.pp-tabs,${P}>.pp-view{width:100%;min-width:0;margin:0!important}
${P} .pp-tabs{display:flex;gap:5px;padding:5px;border:1px solid #cbd2d9;border-radius:9px;background:#fff}
${P} .pp-tabs button{flex:1;min-width:0;min-height:44px;padding:10px 8px;border:0;border-radius:6px;background:transparent;color:#1e3a5f;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
${P} .pp-tabs button[aria-selected="true"]{background:#1e3a5f;color:#fff}
${P} .pp-tabs button:hover:not([aria-selected="true"]){background:#edf5ff}
${P} :is(button,summary,input,select):focus-visible,#productPageHeader :is(button,summary):focus-visible{outline:3px solid #2f6db5;outline-offset:3px}
${P} .pp-view{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:start}
${P} .pp-view[hidden],${P} [hidden]{display:none!important}
${P} .pp-view>*{grid-column:1/-1;min-width:0;margin:0!important}
${P} :is(.chart-card,.pp-card){min-width:0;background:#fff!important;padding:20px!important;border:1px solid var(--product-card-border,#cbd2d9)!important;border-radius:10px;box-shadow:0 1px 2px rgba(15,42,63,.04)}
${P} :is(.chart-title,.pp-card h3){margin:0!important;font-size:18px!important;line-height:1.35;font-weight:700}
${P} .chart-subtitle{font-size:13px;line-height:1.5;color:#486278}
${P} .pp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
${P} .pp-kpi{display:grid;grid-template-rows:minmax(38px,auto) auto minmax(40px,auto);gap:8px;min-width:0;padding:20px;background:#fff;border:1px solid #cbd2d9;border-radius:10px}
${P} .pp-kpi dt{font-size:14px;font-weight:600;color:#3d566a}
${P} .pp-kpi dd{margin:0;font-size:30px;line-height:1.2;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
${P} .pp-kpi dd.pp-na{font-size:17px;letter-spacing:0;color:#486278}
${P} .pp-note{font-size:13px;line-height:1.5;color:#486278}
${P} #productAnalyticalLayout{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:20px;align-items:stretch}
${P} #productAnalyticalLayout>*{min-width:0;margin:0!important}
${P} #productPriorityScope>p:first-child{display:none}
${P} #productPriorityScope .product-ranking-controls{display:none!important}
${P} #productPriorityExport{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important}
${P} #productFinding{margin:12px 0 16px;padding:10px 12px;border-radius:5px;background:#edf5ff;font-size:14px;line-height:1.5}
${P} #productChartCountLabel{display:flex;align-items:center;gap:7px;font-size:12px;color:#486278}
${P} #productChartCountLabel select{min-height:36px;border:1px solid #cbd2d9;border-radius:6px;background:#fff;padding:5px 8px;color:#0f2a44;font:inherit}
${P} #productAnalyticalLayout .chart-card>details:not(#productExactAmounts):not(#productAbcShareValues){display:none!important}
${P} :is(#productExactAmounts,#productAbcShareValues){margin-top:20px;border-top:1px solid #cbd2d9;padding-top:12px}
${P} :is(#productExactAmounts,#productAbcShareValues)>summary{min-height:36px;cursor:pointer;font-size:13px;font-weight:600}
${P} :is(#productExactAmounts,#productAbcShareValues) p{font-size:13px;line-height:1.6}
${P} #productAbcShareScope{display:none}
${P} #productSpreadFinding{display:flex;flex-direction:column;gap:5px;margin:20px 0;color:#0f2a44;font-size:14px}
${P} #productSpreadFinding strong{font-size:27px;line-height:1.25;font-weight:700;font-variant-numeric:tabular-nums}
${P} #productAbcShareCard>.pp-share-chart{height:170px!important;min-height:0!important;margin:12px 0 20px}
${P} .product-share-donut{display:none}
${P} .product-share-visual{display:block;margin:12px 0}
${P} #productSalesGroupKey li{min-height:58px;padding:10px 0;font-size:13px}
${P} #productSalesGroupKey small{display:block;margin-top:3px;font-size:12px;color:#486278}
${P} #productShareBasis{margin:12px 0 0;color:#486278;font-size:12px;line-height:1.5}
${P} #ppReviewList{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin:16px 0 0;padding:0;list-style:none}
${P} #ppReviewList li{min-width:0;padding-top:12px;border-top:1px solid #cbd2d9}
${P} #ppReviewList summary{cursor:pointer;font-size:14px;font-weight:600;overflow-wrap:anywhere}
${P} #ppReviewList details p{font-size:13px;color:#486278;line-height:1.5}
${P} .pp-link{align-self:start;min-height:44px;margin-top:16px;padding:8px 14px;border:1px solid #cbd2d9;border-radius:6px;background:#fff;color:#1e3a5f;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
${P} #productCommercialDetails{border:0;background:transparent;padding:0}
${P} #productCommercialDetails>summary{display:none}
${P} #productCommercialReview .commercial-metrics,${P} #productCommercialReview>.commercial-note:first-of-type{display:none!important}
${P} #productLookupDetails,${P} :is(${LOADED.join(',')}){border:0!important;background:transparent!important;padding:0!important;box-shadow:none!important}
${P} #productLookupDetails>summary,${P} :is(${LOADED.join(',')})>summary{display:none!important}
${P} :is(#productLookupDetails,${LOADED.join(',')})>.chart-card{margin-top:0!important}
${P} #caCatalogContext,${P} #productIngredientDetails{grid-column:span 1}
${P} #caAreaProductsContext{grid-column:1/-1}
${P} #productLookupDetails [data-product-scroll]{max-height:none!important;overflow:visible!important}
${P} :is(#productConcentrationDetails,#productResearchDetails,#ppStudyEvidence)>summary{min-height:44px;padding:10px 14px;border:1px solid #cbd2d9;border-radius:6px;background:#fff;color:#1e3a5f;font-size:14px;font-weight:600;cursor:pointer}
${P} :is(#productConcentrationDetails,#productResearchDetails,#ppStudyEvidence)[open]>summary{margin-bottom:16px}
${P} #ppPlanningList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;list-style:none;margin:20px 0 0;padding:0}
${P} #ppPlanningList li{min-width:0;padding:16px;background:#edf5ff;border-radius:6px;display:flex;flex-direction:column;gap:7px;overflow-wrap:anywhere}
${P} .pp-label{font-size:14px;font-weight:600;color:#3d566a}
${P} .pp-metric,${P} .pp-note-text{font-size:14px;line-height:1.5;color:#486278}
${P} .pp-value{font-size:26px;font-weight:700;line-height:1.25;font-variant-numeric:tabular-nums}
${P} .pp-tag{align-self:start;font-size:12px;padding:3px 8px;background:#edf5ff;border:1px solid #cbd2d9;border-radius:6px}
${P} #ppStudyEvidence{display:grid;gap:20px;min-width:0}
@media(max-width:1050px){${P} .pp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:900px){${P} #productAnalyticalLayout{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){
 .medshield-root .content:has(> ${P}.active){padding:16px!important}
 #productPageHeader h1{font-size:25px!important}#productPageHeader .pph-actions{width:100%}
 ${P}.active,${P} .pp-view,${P} #productAnalyticalLayout{gap:16px}
 ${P} .pp-tabs button{font-size:12px;padding:9px 4px}
 ${P} :is(.chart-card,.pp-card){padding:16px!important}
 ${P} .pp-kpis{gap:12px}${P} .pp-kpi{padding:14px;grid-template-rows:minmax(42px,auto) auto minmax(44px,auto)}${P} .pp-kpi dd{font-size:24px}
 ${P} .pp-view,${P} #ppReviewList,${P} #ppPlanningList{grid-template-columns:minmax(0,1fr)}
 ${P} #caCatalogContext,${P} #productIngredientDetails{grid-column:1/-1}
 ${P} #productSpreadFinding strong{font-size:25px}
 ${P} #productChartCountLabel{flex-wrap:wrap}
 ${P} .pp-view #productTable thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 ${P} .pp-view #productTable tbody{display:block}
 ${P} .pp-view #productTable tbody tr{display:grid;grid-template-columns:minmax(0,1fr) auto;padding:6px;margin-bottom:12px;border:1px solid #cbd2d9;border-radius:6px}
 ${P} .pp-view #productTable tbody td:nth-child(1),${P} .pp-view #productTable tbody td:nth-child(4),${P} .pp-view #productTable tbody td:nth-child(5){display:none}
 ${P} .pp-view #productTable tbody td:nth-child(2),${P} .pp-view #productTable tbody td:nth-child(3),${P} .pp-view #productTable tbody td:nth-child(6){display:block;min-width:0;font-size:13px;padding:8px 5px}
 ${P} .pp-view #productTable tbody td:nth-child(3){text-align:right;font-variant-numeric:tabular-nums}
 ${P} .pp-view #productTable tbody td:nth-child(6){grid-column:1/-1}
 ${P} .pp-view #productTable tbody td::before{display:none}
 ${P} .pp-view #productTable tbody td:nth-child(3)::before{display:inline;content:'₱';font-weight:400;color:inherit}
 ${P} .pp-view #productTable tbody td[colspan]{grid-column:1/-1}
}`

const text = (root: ParentNode, selector: string) => root.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
const unavailable = (value: string) => !value || value === '–' || /unavailable|loading/i.test(value)

export function installProductPageLayout(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>(P)
  if (!page) return () => {}
  page.dataset.productWorkspace = 'true'
  const style = document.createElement('style')
  style.dataset.productPageLayout = 'true'; style.textContent = PRODUCT_PAGE_STYLE; document.head.append(style)
  const cleanups: (() => void)[] = [() => style.remove()]
  const filters = root.querySelector<HTMLElement>('#filterBar')
  const header = document.createElement('header'); header.id = 'productPageHeader'
  header.innerHTML = '<div><h1>Product Prioritization</h1><p class="pph-scope" id="productScopeText" aria-live="polite"></p><span class="pph-status" id="productPublicationStatus"></span></div><div class="pph-actions"></div>'
  const actions = header.querySelector<HTMLElement>('.pph-actions')!
  const filterButton = document.createElement('button'); filterButton.type = 'button'; filterButton.className = 'pph-filters'; filterButton.id = 'productFiltersButton'; filterButton.textContent = 'Filters'
  filterButton.setAttribute('aria-controls', 'filterBar'); filterButton.setAttribute('aria-expanded', 'false'); actions.append(filterButton)
  if (filters?.parentElement) {
    filters.before(header); filters.dataset.productCollapsed = 'true'
    const setOpen = (open: boolean) => {
      filterButton.setAttribute('aria-expanded', String(open)); filters.dataset.productCollapsed = String(!open)
      if (open) [...filters.querySelectorAll<HTMLElement>('select,input,button')].find(c => !(c as HTMLButtonElement).disabled && c.getClientRects().length)?.focus()
    }
    const onClick = () => setOpen(filterButton.getAttribute('aria-expanded') !== 'true')
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !page.classList.contains('active') || filterButton.getAttribute('aria-expanded') !== 'true') return
      setOpen(false); filterButton.focus()
    }
    filterButton.addEventListener('click', onClick); filters.addEventListener('keydown', onKey)
    const group = document.createElement('section'); group.id = 'productFilterGroup'; group.setAttribute('aria-label', 'Product filters')
    group.innerHTML = '<h3>Product filters</h3><div class="pfg-controls" id="productFilterControls"></div><p class="pfg-note">Category affects all product results. Products to include limits the ranking, table and export; sales groups use every matching name.</p>'
    filters.append(group)
    cleanups.push(() => { filterButton.removeEventListener('click', onClick); filters.removeEventListener('keydown', onKey); delete filters.dataset.productCollapsed; group.remove(); header.remove() })
  }
  const hub = page.querySelector<HTMLElement>(':scope > .analytics-output-hub')
  const menuTitle = hub?.querySelector<HTMLElement>('.analytics-output-hub__menu > summary')
  const previousMenuText = menuTitle?.textContent ?? ''
  if (hub && filters?.parentElement) { actions.prepend(hub); if (menuTitle) menuTitle.textContent = 'Exports' }
  cleanups.push(() => { if (menuTitle) menuTitle.textContent = previousMenuText; if (hub?.parentElement === actions) page.prepend(hub) })

  const nav = document.createElement('div'); nav.className = 'pp-tabs'; nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'Product views')
  const panels = new Map<ProductView, HTMLElement>()
  let selected: ProductView = 'overview'
  const selectView = (key: ProductView) => {
    selected = key
    nav.querySelectorAll<HTMLButtonElement>('button').forEach(button => { const active = button.dataset.productView === key; button.setAttribute('aria-selected', String(active)); button.tabIndex = active ? 0 : -1 })
    panels.forEach((panel, name) => { panel.hidden = name !== key })
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')))
  }
  for (const view of VIEWS) {
    const button = document.createElement('button'); button.type = 'button'; button.id = `ppTab-${view.key}`; button.dataset.productView = view.key; button.textContent = view.label
    button.setAttribute('role', 'tab'); button.setAttribute('aria-controls', `ppView-${view.key}`)
    const panel = document.createElement('section'); panel.id = `ppView-${view.key}`; panel.className = 'pp-view'; panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', button.id)
    button.addEventListener('click', () => selectView(view.key))
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const index = VIEWS.findIndex(v => v.key === selected)
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? VIEWS.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : VIEWS.length - 1)) % VIEWS.length
      selectView(VIEWS[next].key); nav.querySelector<HTMLButtonElement>(`#ppTab-${VIEWS[next].key}`)?.focus()
    })
    nav.append(button); panels.set(view.key, panel)
  }
  page.prepend(nav); panels.forEach(panel => page.append(panel)); selectView('overview')
  const nativeExports = document.createElement('div'); nativeExports.className = 'pp-native-exports'; nativeExports.id = 'productNativeExports'; page.append(nativeExports)
  const overview = panels.get('overview')!, explorer = panels.get('explorer')!, studies = panels.get('studies')!
  const borrowed = new Set<HTMLElement>()
  const move = (selector: string, target: HTMLElement) => {
    const element = page.querySelector<HTMLElement>(selector)
    if (element && element.parentElement !== target) { borrowed.add(element); target.append(element) }
  }
  const order = (target: HTMLElement, children: (HTMLElement | null)[]) => {
    children.filter((child): child is HTMLElement => Boolean(child)).forEach((child, index) => {
      if (target.children[index] !== child) target.insertBefore(child, target.children[index] ?? null)
    })
  }
  const kpis = document.createElement('dl'); kpis.className = 'pp-kpis'; kpis.setAttribute('aria-label', 'Sales figures')
  const kpiValues = KPIS.map(k => { const item = document.createElement('div'); item.className = 'pp-kpi'; item.innerHTML = `<dt>${k.label}</dt><dd aria-live="polite">Loading…</dd><span class="pp-note">${k.note}</span>`; kpis.append(item); return item.querySelector('dd')! })
  overview.append(kpis)
  const review = document.createElement('section'); review.id = 'ppReview'; review.className = 'pp-card'; review.setAttribute('aria-labelledby', 'ppReviewTitle')
  review.innerHTML = '<h3 id="ppReviewTitle">Products to review</h3><p class="pp-note">Check the sales evidence before comparing margins.</p><ol id="ppReviewList" aria-label="Products to review"></ol>'
  const reviewButton = document.createElement('button'); reviewButton.type = 'button'; reviewButton.className = 'pp-link'; reviewButton.textContent = 'View sales evidence'; reviewButton.setAttribute('aria-controls', 'productCommercialDetails'); reviewButton.setAttribute('aria-expanded', 'false'); review.append(reviewButton)
  reviewButton.addEventListener('click', () => {
    const details = page.querySelector<HTMLDetailsElement>('#productCommercialDetails'); if (!details) return
    details.open = !details.open; reviewButton.setAttribute('aria-expanded', String(details.open)); reviewButton.textContent = details.open ? 'Hide sales evidence' : 'View sales evidence'
  })
  overview.append(review)
  const planning = document.createElement('section'); planning.id = 'ppPlanning'; planning.className = 'pp-card'; planning.setAttribute('aria-labelledby', 'ppPlanningTitle')
  planning.innerHTML = '<h3 id="ppPlanningTitle">Planning evidence</h3><p class="pp-note">Historical findings · Study periods differ · Research only</p><ul id="ppPlanningList"></ul><p class="pp-note">For planning review. Verify stock and requirements before any purchase.</p>'
  const studyEvidence = document.createElement('details'); studyEvidence.id = 'ppStudyEvidence'; studyEvidence.innerHTML = '<summary>Study details and evidence</summary>'
  studies.append(planning, studyEvidence)
  const opened = new Map<HTMLDetailsElement, boolean>()
  const keepOpen = (details: HTMLDetailsElement) => { if (!opened.has(details)) opened.set(details, details.open); details.removeAttribute('name'); details.open = true }

  const tick = () => {
    if (!page.classList.contains('active')) return
    const scopeSelect = root.querySelector<HTMLSelectElement>('#financialScopeSelect')
    const summary = text(root, '#dashboardFilterSummary'), range = summary.split(' · ')[0] || 'Selected dates'
    const latest = /Latest recorded month: (\d{4})-(\d{2})/.exec(summary), endYear = /(\d{4})\s*$/.exec(range)?.[1]
    const cutoff = latest && endYear === latest[1] && latest[2] !== '12' ? ` · ${latest[1]} data through ${new Date(Date.UTC(+latest[1], +latest[2] - 1, 1)).toLocaleString('en-PH', {month: 'short', timeZone: 'UTC'})} ${latest[1]}` : ''
    const category = root.querySelector<HTMLSelectElement>('#productCategorySelect'), cohort = root.querySelector<HTMLSelectElement>('#productCohortSelect')
    const scopeText = [scopeSelect?.selectedOptions[0]?.text, range + cutoff, category && category.value !== 'All' ? category.value : 'All categories', cohort?.selectedOptions[0]?.text].filter(Boolean).join(' · ')
    const scopeEl = header.querySelector('#productScopeText')!; if (scopeEl.textContent !== scopeText) scopeEl.textContent = scopeText
    const approved = root.dataset.financialPublication === 'approved', candidate = text(root, '.data-freshness-bar > div').split(' · ')[0] || 'Candidate data'
    const status = header.querySelector<HTMLElement>('#productPublicationStatus')!, statusText = approved ? 'Sales approved' : `${candidate} · Approval pending`
    if (status.textContent !== statusText) status.textContent = statusText
    status.dataset.state = approved ? 'approved' : 'pending'
    for (const selector of LOADED) { const details = page.querySelector<HTMLDetailsElement>(selector); if (details && (!details.open || details.hasAttribute('name'))) keepOpen(details) }
    const lookup = page.querySelector<HTMLDetailsElement>('#productLookupDetails'); if (lookup && !lookup.open) keepOpen(lookup)
    move('#productAnalyticalLayout', overview)
    if (review.previousElementSibling?.id !== 'productAnalyticalLayout') overview.append(review)
    move('#productCommercialDetails', overview)
    move('#productLookupDetails', explorer); move('#productIngredientDetails', explorer); move('#caCatalogContext', explorer); move('#caAreaProductsContext', explorer); move('#productConcentrationDetails', explorer)
    move('#productIngredientResearchDetails', studyEvidence); move('#productPatternsDetails', studyEvidence); move('#productResearchDetails', studies)
    order(overview, [kpis, page.querySelector('#productAnalyticalLayout'), review, page.querySelector('#productCommercialDetails')])
    order(explorer, ['#productLookupDetails', '#productIngredientDetails', '#caCatalogContext', '#caAreaProductsContext', '#productConcentrationDetails'].map(selector => page.querySelector<HTMLElement>(selector)))
    order(studies, [planning, studyEvidence, page.querySelector('#productResearchDetails')])
    for (const [selector, label] of [['#productConcentrationDetails > summary', 'More sales concentration details'], ['#productResearchDetails > summary', 'ABC research results and limitations'], ['#caCatalog > h2', 'Product catalog'], ['#caAreaProducts > h2', 'Products by recorded group'], ['#productLookupDetails .chart-title', 'Find a product']]) {
      const el = page.querySelector(selector); if (el && el.textContent !== label) el.textContent = label
    }
    for (const el of page.querySelectorAll<HTMLElement>('#caCatalogStatus,#caAreaStatus,#aiStatus,#segStatus,#familyAbcStatus,#dxSurvivalStatus,#dpProfile [role="status"]')) {
      const fixed = (el.textContent ?? '').replace(/(Close and reopen|Reopen) (this section|Products|the page) to retry/g, 'Reload the page to retry')
      if (fixed !== el.textContent) el.textContent = fixed
    }
    const metrics = new Map([...page.querySelectorAll<HTMLElement>('#productCommercialReview .commercial-metrics > div')].map(g => [text(g, 'dt'), text(g, 'dd')]))
    const reviewStatus = text(page, '#productCommercialReview > [role="status"]')
    KPIS.forEach((k, i) => {
      const count = page.dataset.productNameCount
      const original = k.source ? metrics.get(k.source) || (reviewStatus ? 'Unavailable' : 'Loading…') : count !== undefined && count !== '' ? Number(count).toLocaleString('en-PH') : 'Unavailable'
      const pesos = original.startsWith('₱') ? Number(original.replace(/[₱,\s]/g, '')) : NaN
      const value = Number.isFinite(pesos) ? new Intl.NumberFormat('en-PH', {style:'currency',currency:'PHP',notation:'compact',maximumFractionDigits:2}).format(pesos) : original
      if (kpiValues[i].textContent !== value) kpiValues[i].textContent = value
      kpiValues[i].title = original
      kpiValues[i].classList.toggle('pp-na', !/[\d₱]/.test(value))
    })
    const items = [...page.querySelectorAll<HTMLElement>('#productCommercialActions li > strong')].slice(0, 3).map(s => { const [name, ...reason] = (s.textContent ?? '').split(' — '); return { name: name.trim(), reason: reason.join(' — ').trim() } })
    const list = review.querySelector('#ppReviewList')!, listKey = JSON.stringify(items) + reviewStatus
    if (list.getAttribute('data-key') !== listKey) {
      list.setAttribute('data-key', listKey)
      list.replaceChildren(...(items.length ? items.map(item => {
        const li = document.createElement('li'), details = document.createElement('details'), title = document.createElement('summary'), reason = document.createElement('p')
        title.textContent = item.name; reason.textContent = item.reason || 'Review the sales evidence'; details.append(title, reason); li.append(details); return li
      }) : [Object.assign(document.createElement('li'), { textContent: reviewStatus ? 'Review queue unavailable.' : 'Loading review queue…' })]))
    }
    const study = (label: string, panel: string, valueSel: string, labelSel: string, tag = '') => {
      const el = page.querySelector(panel), value = el ? text(el, valueSel) : '', status = el ? text(el, '[role="status"], [id$="Status"]') : ''
      const missing = unavailable(value) ? (/loading/i.test(status) || !el ? 'Loading…' : 'Unavailable') : ''
      return { label, tag, metric: el ? text(el, labelSel) : '', value: missing || value, note: unavailable(value) ? status || 'Not loaded yet' : text(el!, '.analytical-finding') }
    }
    const results = [study('Ingredient planning', '#ingredientSegments', '.seg-metrics dd', '.seg-metrics dt'), study('Product families', '#familyAbc', '#familyAbcFinding', 'h2', 'Candidate mapping'), study('New-product retention', '#dxSurvival', '#dxSurvY2', '#dxSurvival dl dt'), study('Product-group sales', '#dpProfile', 'dl dd', 'dl dt')]
    const pl = planning.querySelector('#ppPlanningList')!, plKey = JSON.stringify(results)
    if (pl.getAttribute('data-key') !== plKey) {
      pl.setAttribute('data-key', plKey)
      pl.replaceChildren(...results.map(r => {
        const li = document.createElement('li'); li.innerHTML = '<span class="pp-label"></span><span class="pp-metric"></span><strong class="pp-value"></strong><span class="pp-note-text"></span>'
        li.querySelector('.pp-label')!.textContent = r.label
        li.querySelector('.pp-metric')!.textContent = /^(Unavailable|Loading…)$/.test(r.value) || r.label === 'Product families' ? '' : r.metric
        li.querySelector('.pp-value')!.textContent = r.label === 'Product families' && !/^(Unavailable|Loading…)$/.test(r.value) ? 'See study details' : r.value
        li.querySelector('.pp-note-text')!.textContent = r.value === 'Unavailable' ? 'Study unavailable. Reload the page to retry.' : r.value === 'Loading…' ? 'Loading study evidence…' : r.note
        if (r.tag) { const tag = document.createElement('span'); tag.className = 'pp-tag'; tag.textContent = r.tag; li.append(tag) }
        return li
      }))
    }
  }
  const timer = window.setInterval(tick, 400); tick()
  return () => {
    window.clearInterval(timer)
    borrowed.forEach(element => { if (element.isConnected) page.append(element) })
    while (nativeExports.firstChild) page.append(nativeExports.firstChild)
    nativeExports.remove()
    opened.forEach((open, element) => { element.open = open })
    nav.remove(); panels.forEach(panel => panel.remove()); delete page.dataset.productWorkspace; delete page.dataset.productNameCount
    cleanups.reverse().forEach(fn => fn())
  }
}
