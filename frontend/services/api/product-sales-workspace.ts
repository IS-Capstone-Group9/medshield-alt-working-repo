/** Product Sales presentation. Existing runtime panels retain their data and handlers. */
const P = '#page-products'
const VIEWS = [
  { key: 'overview', label: 'Sales summary', question: 'Which products bring in sales?', help: 'Start with the totals, then compare products and check items that need review.' },
  { key: 'explorer', label: 'Find a product', question: 'Find a product’s sales', help: 'Search the names in your sales records. Open View evidence to check a product’s figures.' },
  { key: 'studies', label: 'Planning studies', question: 'What can help with planning?', help: 'Review historical sales patterns. These studies do not approve stock purchases.' },
] as const
type ProductView = typeof VIEWS[number]['key']
const LOADED = ['#caCatalogContext', '#caAreaProductsContext', '#productIngredientDetails', '#productIngredientResearchDetails', '#productPatternsDetails']
const KPIS = [
  { source: 'Recorded net sales', label: 'Net sales', note: 'Recorded sales after adjustments' },
  { source: 'Margin on matching revenue', label: 'Gross margin', note: 'Share left after product costs, before other expenses. Uses sales with recorded costs.' },
  { source: 'Margin record coverage', label: 'Records with costs', note: 'Share of sales records with matching sales and cost figures' },
  { source: '', label: 'Recorded product names', note: 'Different recorded names may refer to the same item' },
]

export const PRODUCT_PAGE_STYLE = `
.medshield-root .content:has(> ${P}.active){--product-card-border:#d5dee9;--product-gap:20px;--product-inset:20px;max-width:none;padding:24px!important}
.medshield-root .content :is(#productPageHeader,${P},#productFilterGroup){font-family:var(--font-inter,'Inter',system-ui,sans-serif);font-size:13px;line-height:1.5}
.medshield-root .content :is(#productPageHeader,${P},#productFilterGroup) :is(h1,h2,h3,h4,.chart-title,p,dt,dd,strong,label,button,summary,select,input,th,td){font-family:inherit!important}
.content:has(> ${P}.active)>#productPageHeader{display:flex}
#productPageHeader{display:none;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;margin:0 0 var(--product-gap);color:#0f2a44}
#productPageHeader>.pph-context{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;min-width:0;flex:1 1 280px}
#productPageHeader .pph-scope{margin:0;font-size:13.5px;line-height:1.45;color:#526477;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#productPageHeader .pph-status{display:inline-flex;align-items:center;margin:0;padding:2px 10px;border-radius:999px;background:#fdf0d2;border:1px solid #e7c26b;color:#7a4f08;font-size:12px;font-weight:600;white-space:nowrap}
#productPageHeader .pph-status[data-state="approved"]{background:#e1f2ea;border-color:#8cc7a8;color:#1f6146}
#productPageHeader .pph-actions{display:flex;align-items:center;gap:12px}
#productPageHeader .pph-filters{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px!important;padding:0 16px;border:1px solid #0f2a44;border-radius:8px;background:#0f2a44;color:#fff;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
#productPageHeader .pph-filters:hover{background:#1e3a5f;border-color:#1e3a5f}
#productPageHeader .pph-filters[aria-expanded="true"]{background:#fff;color:#0f2a44}
#productPageHeader .analytics-output-hub{margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important}
#productPageHeader .analytics-output-hub__help{display:none!important}
#productPageHeader .analytics-output-hub__menu>summary{min-height:44px;padding:0 16px;font-size:13px;background:#fff;color:#0f2a44;border-color:#b9cbd9}
.content:has(> ${P}.active) #filterBar[data-product-collapsed="true"]{display:none!important}
.content:has(> ${P}.active) #filterBar #dashboardFilterToggle{display:none!important}
.content:has(> ${P}.active) #filterBar #dashboardFilterControls{display:flex!important}
#productFilterGroup{display:none;flex-direction:column;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid #cbd2d9}
.content:has(> ${P}.active) #productFilterGroup{display:flex}
#productFilterGroup h3{margin:0;font-size:13px;font-weight:600;color:#526477}
#productFilterGroup .pfg-controls{display:flex;flex-wrap:wrap;gap:12px 20px}
#productFilterGroup label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}
#productFilterGroup select{max-width:100%;font-size:13px}
#productFilterGroup .pfg-note{margin:0;font-size:13px;line-height:1.5;color:#526477}
${P}.active{display:flex!important;flex-direction:column;gap:var(--product-gap);padding:0;color:#0f2a44}
${P}>:not(.pp-tabs):not(.pp-view):not(.pp-native-exports){display:none!important}
${P}>.pp-native-exports{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${P}>.pp-tabs,${P}>.pp-view{width:100%;min-width:0;margin:0!important}
${P} .pp-tabs{display:flex;gap:5px;padding:5px;border:1px solid #cbd2d9;border-radius:9px;background:#fff}
${P} .pp-tabs button{flex:1;min-width:0;min-height:44px;padding:10px 8px;border:0;border-radius:6px;background:transparent;color:#1e3a5f;font:inherit;font-size:13px;font-weight:600;white-space:normal;cursor:pointer}
${P} .pp-tabs button[aria-selected="true"]{background:#1e3a5f;color:#fff}
${P} .pp-tabs button:hover:not([aria-selected="true"]){background:#edf5ff}
${P} :is(button,summary,input,select):focus-visible,#productPageHeader :is(button,summary):focus-visible{outline:3px solid #2f6db5;outline-offset:3px}
${P} .pp-view{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--product-gap);align-items:start}
${P} .pp-view:focus-visible{outline:2px solid #2f6db5;outline-offset:4px}
${P} .pp-view[hidden],${P} [hidden]{display:none!important}
${P} .pp-view>*{grid-column:1/-1;min-width:0;margin:0!important}
${P} .pp-intro h2{margin:0 0 6px;font-size:17px!important;line-height:1.4}
${P} .pp-intro p{margin:0;color:#526477;max-width:85ch}
${P} .pp-help{padding:12px 16px;border:1px solid var(--product-card-border);border-radius:12px;background:#fff}
${P} .pp-help>summary{cursor:pointer;min-height:44px;align-content:center;font-weight:600}
${P} .pp-help[open]>summary{margin-bottom:12px}
${P} .pp-help dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px;margin:0}
${P} .pp-help dt{font-weight:600;color:#0f2a44}
${P} .pp-help dd{font-size:13px;margin:4px 0 0;color:#526477}
${P} :is(.chart-card,.pp-card){min-width:0;background:#fff!important;padding:var(--product-inset)!important;border:1px solid var(--product-card-border)!important;border-radius:12px;box-shadow:0 1px 3px rgb(15 42 68 / 5%)!important}
.medshield-root .content ${P} :is(.chart-title,.chart-card>h2,.pp-card h3){margin:0!important;font-size:17px!important;line-height:1.4!important;font-weight:700;letter-spacing:-.015em;color:#0f2a44}
.medshield-root .content ${P} :is(p,dt,label,select,summary,.chart-subtitle,.analytical-finding){font-size:13px;line-height:1.55;overflow-wrap:anywhere}
${P} .chart-header{gap:12px;margin-bottom:16px;flex-wrap:wrap}
${P} .chart-subtitle{font-size:13px;line-height:1.5;color:#526477}
${P} .pp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--product-gap)}
${P} .pp-kpi{display:flex;flex-direction:column;gap:6px;min-width:0;padding:var(--product-inset);background:#fff;border:1px solid var(--product-card-border);border-radius:12px;box-shadow:0 1px 3px rgb(15 42 68 / 5%)}
${P} .pp-kpi dt{font-size:13px;font-weight:600;color:#526477}
${P} .pp-kpi dd{margin:0;font-size:clamp(21px,1.8vw,28px);line-height:1.2;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
${P} .pp-kpi dd.pp-na{font-size:17px;letter-spacing:0;color:#486278}
${P} .pp-note,${P} .pp-kpi dd.pp-note{font-size:13px;font-weight:400;line-height:1.5;color:#486278}
${P} #productAnalyticalLayout{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:var(--product-gap);align-items:stretch}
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
${P} #ppReviewList strong{font-size:14px;overflow-wrap:anywhere}
${P} #productGroupHelp{margin:12px 0;max-width:65ch}
${P} .pp-link{align-self:start;min-height:44px;margin-top:16px;padding:8px 14px;border:1px solid #cbd2d9;border-radius:6px;background:#fff;color:#1e3a5f;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
${P} #productCommercialDetails{border:0;background:transparent;padding:0}
${P} #productCommercialDetails>summary{display:list-item;cursor:pointer;font-weight:600;padding:12px 0;color:#0f2a44}
${P} #productCommercialReview .commercial-metrics,${P} #productCommercialReview>.commercial-note:first-of-type{display:none!important}
${P} #productLookupDetails,${P} :is(${LOADED.join(',')}){border:0!important;background:transparent!important;padding:0!important;box-shadow:none!important}
${P} #productLookupDetails>summary,${P} :is(${LOADED.join(',')})>summary{display:none!important}
${P} :is(#productLookupDetails,${LOADED.join(',')})>.chart-card{margin-top:0!important}
${P} #caCatalogContext,${P} #productIngredientDetails{grid-column:span 1}
${P} #caAreaProductsContext{grid-column:1/-1}
${P} #productLookupDetails [data-product-scroll]{max-height:none!important;overflow:visible!important}
.medshield-root .content ${P}[data-product-workspace="true"] #productTable{min-width:0}
${P} #productTable .product-evidence-row>td{padding:0!important;text-align:left;white-space:normal}
${P} #productTable .product-evidence-panel{min-width:0;padding:16px;background:#f1f6fb;border-block:1px solid var(--product-card-border);font-size:13px;line-height:1.5;overflow-wrap:anywhere}
${P} #productTable .product-evidence-panel h3{margin:0 0 16px;font-size:15px;line-height:1.4}
${P} #productTable .product-evidence-panel dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:16px 24px;max-height:none;overflow:visible;margin:0 0 16px}
${P} #productTable .product-evidence-panel dl>div{min-width:0}
${P} #productTable .product-evidence-panel dt{font-size:12px;font-weight:600;color:#526477;margin:0 0 4px}
${P} #productTable .product-evidence-panel dd{font-size:13px;line-height:1.5;margin:0;font-variant-numeric:tabular-nums}
${P} #productTable .product-evidence-panel p{margin:8px 0;max-width:110ch}
${P} #productTable .product-evidence-panel .btn{min-height:44px;margin-top:8px}
${P} #productTable .product-evidence-panel>.product-evidence-summary{grid-template-columns:repeat(4,minmax(0,1fr))}
${P} #productTable .product-evidence-note{font-size:13px;color:#526477}
${P} #productTable .product-evidence-technical{margin-top:16px;padding-top:12px;border-top:1px solid var(--product-card-border)}
${P} #productTable :is(.product-evidence-technical,.product-evidence-aliases)>summary{cursor:pointer;font-size:13px;font-weight:600;min-height:44px;display:list-item;align-content:center}
${P} #productTable .product-evidence-technical dl{margin:16px 0}
${P} #productTable .product-evidence-technical p{font-size:12px;color:#526477}
@media(max-width:900px){${P} #productTable .product-evidence-panel>.product-evidence-summary{grid-template-columns:repeat(2,minmax(0,1fr))}}
${P} :is(#productConcentrationDetails,#productResearchDetails,#ppStudyEvidence)>summary{min-height:44px;padding:10px 14px;border:1px solid #cbd2d9;border-radius:6px;background:#fff;color:#1e3a5f;font-size:14px;font-weight:600;cursor:pointer}
${P} :is(#productConcentrationDetails,#productResearchDetails,#ppStudyEvidence)[open]>summary{margin-bottom:16px}
${P} #ppPlanningList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;list-style:none;margin:20px 0 0;padding:0}
${P} #ppPlanningList li{min-width:0;padding:16px;background:#edf5ff;border-radius:6px;display:flex;flex-direction:column;gap:7px;overflow-wrap:anywhere}
${P} .pp-label{font-size:13px;font-weight:600;color:#526477}
${P} .pp-metric,${P} .pp-note-text{font-size:13px;line-height:1.5;color:#526477}
${P} .pp-value{font-size:22px;font-weight:700;line-height:1.3;font-variant-numeric:tabular-nums}
${P} #ppPlanningList .pp-link{margin-top:auto}
${P} #ppPlanningList .pp-note-text{margin-bottom:9px}
${P} .pp-tag{align-self:start;font-size:12px;padding:3px 8px;background:#edf5ff;border:1px solid #cbd2d9;border-radius:6px}
${P} #ppStudyEvidence{display:grid;gap:20px;min-width:0}
@media(max-width:1050px){${P} .pp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:900px){${P} #productAnalyticalLayout{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){
 .medshield-root .content:has(> ${P}.active){--product-gap:16px;--product-inset:16px;padding:16px!important}
 #productPageHeader .pph-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%}
 #productPageHeader .pph-actions>*{width:100%;min-width:0}
 #productPageHeader .analytics-output-hub{display:block!important}
 #productPageHeader :is(.analytics-output-hub__heading,.analytics-output-hub__more){display:block;width:100%}
 #productPageHeader .analytics-output-hub__menu{width:100%}
 #productPageHeader .analytics-output-hub__menu>summary{width:100%;justify-content:center}
 #productPageHeader .analytics-output-hub__menu-panel{left:0;right:auto}
 #productFilterGroup .pfg-controls>label{flex:1 1 160px;min-width:0}
 ${P} .pp-tabs button{padding:9px 4px}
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
 ${P} .pp-view #productTable tbody tr.product-evidence-row{display:block;padding:0;margin-top:-12px;border-top:0}
 ${P} .pp-view #productTable tbody tr.product-evidence-row>td{display:block!important;padding:0!important}
 ${P} #productTable .product-evidence-panel>.product-evidence-summary{grid-template-columns:minmax(0,1fr)}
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
  header.innerHTML = '<div class="pph-context"><p class="pph-scope" id="productScopeText" aria-live="polite"></p><span class="pph-status" id="productPublicationStatus"></span></div><div class="pph-actions"></div>'
  const actions = header.querySelector<HTMLElement>('.pph-actions')!
  const filterButton = document.createElement('button'); filterButton.type = 'button'; filterButton.className = 'pph-filters'; filterButton.id = 'productFiltersButton'
  filterButton.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 2.5h13l-5 6v4.5l-3 1.5v-6z" fill="currentColor"/></svg><span>Filters</span>'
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
    group.innerHTML = '<h3>Product filters</h3><div class="pfg-controls" id="productFilterControls"></div><p class="pfg-note">Category applies to all product results. “Products to include” affects the ranking, table and export. Sales groups use all selected products.</p>'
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
    const panel = document.createElement('section'); panel.id = `ppView-${view.key}`; panel.className = 'pp-view'; panel.tabIndex = 0; panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', button.id)
    const intro = document.createElement('div'); intro.className = 'pp-intro'
    const heading = document.createElement('h2'); heading.textContent = view.question
    const help = document.createElement('p'); help.textContent = view.help; intro.append(heading, help); panel.append(intro)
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
  const kpiValues = KPIS.map(k => { const item = document.createElement('div'); item.className = 'pp-kpi'; item.innerHTML = `<dt>${k.label}</dt><dd aria-live="polite">Loading…</dd><dd class="pp-note">${k.note}</dd>`; kpis.append(item); return item.querySelector('dd')! })
  overview.append(kpis)
  const review = document.createElement('section'); review.id = 'ppReview'; review.className = 'pp-card'; review.setAttribute('aria-labelledby', 'ppReviewTitle')
  review.innerHTML = '<h3 id="ppReviewTitle">Products to review</h3><p class="pp-note">Each item shows what to check next. Open View sales evidence to check its figures.</p><ol id="ppReviewList" aria-label="Products to review"></ol>'
  const reviewButton = document.createElement('button'); reviewButton.type = 'button'; reviewButton.className = 'pp-link'; reviewButton.textContent = 'View sales evidence'; reviewButton.setAttribute('aria-controls', 'productCommercialDetails'); reviewButton.setAttribute('aria-expanded', 'false'); review.append(reviewButton)
  reviewButton.addEventListener('click', () => {
    const details = page.querySelector<HTMLDetailsElement>('#productCommercialDetails'); if (!details) return
    details.open = !details.open; reviewButton.setAttribute('aria-expanded', String(details.open)); reviewButton.textContent = details.open ? 'Hide sales evidence' : 'View sales evidence'
  })
  overview.append(review)
  const guide = document.createElement('details'); guide.id = 'productReadingGuide'; guide.className = 'pp-help'
  guide.innerHTML = '<summary>What these figures mean</summary><dl><div><dt>Net sales</dt><dd>Recorded sales after financial adjustments. Rankings and sales groups use sales before negative adjustments, so their amounts can differ from net sales.</dd></div><div><dt>Gross margin</dt><dd>The share left after product costs, using sales with matching costs. It is not net profit. Example: 20% means ₱20 left from each ₱100 of those sales, before other expenses.</dd></div><div><dt>Records with costs</dt><dd>Out of all selected sales records, the percentage with matching sales and cost figures. Example: 60% means 60 of every 100 records support the margin calculation.</dd></div><div><dt>Recorded product names</dt><dd>Names found in sales records. Multiple names may refer to the same product.</dd></div><div><dt>Sales groups A, B and C</dt><dd>Groups based on each product’s share of sales before adjustments. A contributes the most. These groups do not set buying priority.</dd></div><div><dt>Short amounts</dt><dd>K means thousand and M means million. Example: ₱1.5M means ₱1,500,000.</dd></div><div><dt>Candidate results</dt><dd>Results that still need review before being relied on for decisions. A product family groups related names; proposed links between names still need review.</dd></div></dl>'
  overview.append(guide)
  const groupHelp = document.createElement('p'); groupHelp.id = 'productGroupHelp'; groupHelp.className = 'pp-note'
  groupHelp.textContent = 'Top bar: share of sales value. Bottom bar: share of recorded product names. A, B and C group products by sales contribution.'
  cleanups.push(() => groupHelp.remove())
  const planning = document.createElement('section'); planning.id = 'ppPlanning'; planning.className = 'pp-card'; planning.setAttribute('aria-labelledby', 'ppPlanningTitle')
  planning.innerHTML = '<h3 id="ppPlanningTitle">Findings from past sales</h3><p class="pp-note">Studies may cover different dates. Open Study details and evidence for their full results and limits.</p><ul id="ppPlanningList"></ul><p class="pp-note">Before ordering, check current stock, supplier lead times and expiry dates.</p>'
  const studyEvidence = document.createElement('details'); studyEvidence.id = 'ppStudyEvidence'; studyEvidence.innerHTML = '<summary>Study details and evidence</summary>'
  studies.append(planning, studyEvidence)
  const studyFocus = new Map<HTMLElement, string | null>()
  const openStudy = (selector: string) => {
    const target = page.querySelector<HTMLElement>(selector); if (!target) return
    for (let parent = target.parentElement; parent && parent !== page; parent = parent.parentElement) if (parent instanceof HTMLDetailsElement) parent.open = true
    if (!studyFocus.has(target)) studyFocus.set(target, target.getAttribute('tabindex'))
    target.tabIndex = -1; target.focus(); target.scrollIntoView({block: 'start', behavior: 'smooth'})
  }
  cleanups.push(() => studyFocus.forEach((previous, target) => { if (previous === null) target.removeAttribute('tabindex'); else target.setAttribute('tabindex', previous) }))
  const opened = new Map<HTMLDetailsElement, boolean>()
  const keepOpen = (details: HTMLDetailsElement) => { if (!opened.has(details)) opened.set(details, details.open); details.removeAttribute('name'); details.open = true }

  const tick = () => {
    if (!page.classList.contains('active')) return
    const scopeSelect = root.querySelector<HTMLSelectElement>('#financialScopeSelect')
    const summary = text(root, '#dashboardFilterSummary'), range = summary.split(' · ')[0] || 'Selected dates'
    const category = root.querySelector<HTMLSelectElement>('#productCategorySelect'), cohort = root.querySelector<HTMLSelectElement>('#productCohortSelect')
    const business = root.querySelector<HTMLSelectElement>('#productBusinessCategorySelect')
    const scopeText = [scopeSelect?.selectedOptions[0]?.text, range, business && business.value !== 'All' ? business.value : 'All categories', category && category.value !== 'All' ? category.value : '', cohort?.selectedOptions[0]?.text].filter(Boolean).join(' · ')
    const scopeEl = header.querySelector('#productScopeText')!; if (scopeEl.textContent !== scopeText) scopeEl.textContent = scopeText
    const approved = root.dataset.financialPublication === 'approved', candidate = text(root, '.data-freshness-bar > div').split(' · ')[0] || 'Candidate data'
    const status = header.querySelector<HTMLElement>('#productPublicationStatus')!, statusText = approved ? 'Sales approved' : `${candidate} · Approval pending`
    if (status.textContent !== statusText) status.textContent = statusText
    status.dataset.state = approved ? 'approved' : 'pending'
    for (const selector of LOADED) { const details = page.querySelector<HTMLDetailsElement>(selector); if (details && (!details.open || details.hasAttribute('name'))) keepOpen(details) }
    const lookup = page.querySelector<HTMLDetailsElement>('#productLookupDetails'); if (lookup && !lookup.open) keepOpen(lookup)
    move('#productAnalyticalLayout', overview)
    const groupChart = page.querySelector('#productAbcShareCard .pp-share-chart')
    if (groupChart && groupHelp.nextElementSibling !== groupChart) groupChart.before(groupHelp)
    if (review.previousElementSibling?.id !== 'productAnalyticalLayout') overview.append(review)
    move('#productCommercialDetails', overview)
    move('#pcPanel', overview)
    move('#bizTaxonomyPanel', overview)
    move('#productLookupDetails', explorer); move('#productIngredientDetails', explorer); move('#caCatalogContext', explorer); move('#caAreaProductsContext', explorer); move('#productConcentrationDetails', explorer)
    move('#productIngredientResearchDetails', studyEvidence); move('#productPatternsDetails', studyEvidence); move('#productResearchDetails', studies); move('#planPanel', studies)
    order(overview, [overview.querySelector('.pp-intro'), kpis, guide, page.querySelector('#productAnalyticalLayout'), page.querySelector('#pcPanel'), page.querySelector('#bizTaxonomyPanel'), review, page.querySelector('#productCommercialDetails')])
    order(explorer, [explorer.querySelector('.pp-intro'), ...['#productLookupDetails', '#productIngredientDetails', '#caCatalogContext', '#caAreaProductsContext', '#productConcentrationDetails'].map(selector => page.querySelector<HTMLElement>(selector))])
    order(studies, [studies.querySelector('.pp-intro'), planning, page.querySelector('#planPanel'), studyEvidence, page.querySelector('#productResearchDetails')])
    for (const [selector, label] of [['#productConcentrationDetails > summary', 'More about sales groups'], ['#productResearchDetails > summary', 'How sales grouping was tested'], ['#caCatalog > h2', 'Product catalog'], ['#caAreaProducts > h2', 'Products by recorded group'], ['#productLookupDetails .chart-title', 'Product sales records']]) {
      const el = page.querySelector(selector); if (el && el.textContent !== label) el.textContent = label
    }
    const lookupNote = page.querySelector('#productLookupDetails .chart-subtitle')
    const lookupHelp = 'Search by product name. Sales share and groups use sales before adjustments. Downloads include all selected products.'
    if (lookupNote && lookupNote.textContent !== lookupHelp) lookupNote.textContent = lookupHelp
    for (const el of page.querySelectorAll<HTMLElement>('#caCatalogStatus,#caAreaStatus,#aiStatus,#segStatus,#familyAbcStatus,#dxSurvivalStatus,#dpProfile [role="status"]')) {
      const fixed = (el.textContent ?? '').replace(/(Close and reopen|Reopen) (this section|Products|the page) to retry/g, 'Reload the page to retry')
      if (fixed !== el.textContent) el.textContent = fixed
    }
    const metrics = new Map([...page.querySelectorAll<HTMLElement>('#productCommercialReview .commercial-metrics > div')].map(g => [text(g, 'dt'), text(g, 'dd')]))
    const reviewStatus = text(page, '#productCommercialReview > [role="status"]')
    const reviewLoading = !reviewStatus || /loading/i.test(reviewStatus)
    KPIS.forEach((k, i) => {
      const count = page.dataset.productNameCount
      const original = k.source
        ? metrics.get(k.source) || (reviewLoading ? 'Loading…' : 'Unavailable')
        : count !== undefined && count !== ''
          ? Number(count).toLocaleString('en-PH')
          : reviewLoading ? 'Loading…' : 'Unavailable'
      const pesos = original.startsWith('₱') ? Number(original.replace(/[₱,\s]/g, '')) : NaN
      const value = Number.isFinite(pesos) ? new Intl.NumberFormat('en-PH', {style:'currency',currency:'PHP',notation:'compact',maximumFractionDigits:2}).format(pesos) : original
      if (kpiValues[i].textContent !== value) kpiValues[i].textContent = value
      kpiValues[i].title = original
      kpiValues[i].classList.toggle('pp-na', !/[\d₱]/.test(value))
      const note = kpiValues[i].parentElement?.querySelector('.pp-note')
      const explanation = unavailable(value) && i === 1 ? 'A margin needs matching sales and cost figures.' : unavailable(value) && i === 2 ? 'We do not have enough detail to count records with costs.' : k.note
      if (note && note.textContent !== explanation) note.textContent = explanation
    })
    const items = [...page.querySelectorAll<HTMLElement>('#productCommercialActions li > strong')].slice(0, 3).map(s => { const [name, ...reason] = (s.textContent ?? '').split(' — '); return { name: name.trim(), reason: reason.join(' — ').trim() } })
    const list = review.querySelector('#ppReviewList')!, listKey = JSON.stringify(items) + reviewStatus
    if (list.getAttribute('data-key') !== listKey) {
      list.setAttribute('data-key', listKey)
      list.replaceChildren(...(items.length ? items.map(item => {
        const li = document.createElement('li'), title = document.createElement('strong'), reason = document.createElement('p')
        title.textContent = item.name; reason.className = 'pp-note'; reason.textContent = item.reason || 'Review the sales evidence'; li.append(title, reason); return li
      }) : [Object.assign(document.createElement('li'), { textContent: reviewStatus ? 'Review queue unavailable.' : 'Loading review queue…' })]))
    }
    const study = (label: string, panel: string, valueSel: string, metric: string, help: string, tag = '') => {
      const el = page.querySelector(panel), valueNode = el?.querySelector(valueSel)
      // Supporting <small> text is context, not part of the headline percentage.
      const value = valueNode ? [...valueNode.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join(' ').trim() : ''
      const status = el ? text(el, '[role="status"], [id$="Status"]') : ''
      const missing = unavailable(value) ? (/loading/i.test(status) || !el ? 'Loading…' : 'Unavailable') : ''
      return { label, panel, tag, isFamily: panel === '#familyAbc', metric, value: missing || value, note: help }
    }
    const results = [
      study('Do big orders dominate sales?', '#ingredientSegments', '#segReadiness', 'Share of medicine sales', 'Ingredients led by large orders can make monthly sales uneven. Review the full study before choosing a stock buffer.'),
      study('Which products belong together?', '#familyAbc', '#familyAbcFinding', '', 'Uses proposed links between product names. Check the links before treating them as one product family.', 'Product links need review'),
      study('Do new groups keep selling?', '#dxSurvival', '#dxSurvY2', 'Sold in year two', 'Share of newly recorded product families still selling in year two. First recorded does not mean a product launch.'),
      study('How do product groups sell?', '#dpProfile', '#dpClassLarge', 'Sales from big-order groups', 'Describes groups whose sales were led by large orders. These past patterns are not reliable stock rules.'),
    ]
    const pl = planning.querySelector('#ppPlanningList')!, plKey = JSON.stringify(results)
    if (pl.getAttribute('data-key') !== plKey) {
      pl.setAttribute('data-key', plKey)
      // Rebuilding cards must not drop keyboard focus from a study button.
      const focusedLabel = pl.contains(document.activeElement) ? document.activeElement?.getAttribute('aria-label') : null
      pl.replaceChildren(...results.map(r => {
        const li = document.createElement('li'); li.innerHTML = '<span class="pp-label"></span><span class="pp-metric"></span><strong class="pp-value"></strong><span class="pp-note-text"></span>'
        li.querySelector('.pp-label')!.textContent = r.label
        li.querySelector('.pp-metric')!.textContent = /^(Unavailable|Loading…)$/.test(r.value) || r.isFamily ? '' : r.metric
        li.querySelector('.pp-value')!.textContent = r.isFamily && !/^(Unavailable|Loading…)$/.test(r.value) ? 'Suggested product groups' : r.value
        li.querySelector('.pp-note-text')!.textContent = r.value === 'Unavailable' ? 'We could not load this study. Refresh the page to try again.' : r.value === 'Loading…' ? 'Loading study results…' : r.note
        if (r.tag) { const tag = document.createElement('span'); tag.className = 'pp-tag'; tag.textContent = r.tag; li.append(tag) }
        if (!/^(Unavailable|Loading…)$/.test(r.value)) {
          const button = document.createElement('button'); button.type = 'button'; button.className = 'pp-link'; button.textContent = 'Read this study'; button.setAttribute('aria-controls', r.panel.slice(1)); button.setAttribute('aria-label', 'Read this study: ' + r.label)
          button.addEventListener('click', () => openStudy(r.panel)); li.append(button)
        }
        return li
      }))
      if (focusedLabel) [...pl.querySelectorAll<HTMLButtonElement>('button')].find(b => b.getAttribute('aria-label') === focusedLabel)?.focus()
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
