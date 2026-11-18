/**
 * Summary first, detail on request (.agents/rules/ux-ui-design-rules.md §5).
 * On the descriptive pages, every gateway analytics card keeps its title, status, finding, headline numbers and one
 * chart visible; its tables, table headings, table controls and sub-disclosures move into one closed "Details"
 * disclosure at the bottom of the card. Nodes are moved, not copied, so ids and renderers keep working.
 * Mark an element with data-summary-keep to leave it visible (e.g. controls that drive the summary chart).
 */
const PAGES = ['#page-overview', '#page-revenue', '#page-products', '#page-territory', '#page-weather-validation', '#page-forecast']
const CARDS = '[data-runtime-panel], #confirmedAreaReview'
// Owned elsewhere (the page summary card copies these lines) or long by nature: always detail.
const ALWAYS_DETAIL = '#areaReviewAllocation, #areaReviewTakeaway, section[aria-labelledby="areaReviewActionsHeading"]'
// Area Prioritization's own compact disclosures stay where they are (their toggles are used directly).
const KEEP_IN_PLACE = '#confirmedAreaReview > details'
const TABLE_REGION = '.table-responsive-wrap, [class$="-scroll"], [class*="-scroll "], .area-review-scroll'

const isTable = (el: Element) => el.matches(TABLE_REGION) || el.tagName === 'TABLE' || (!!el.querySelector('table') && !el.querySelector('canvas') && el.tagName !== 'DL')
const isLabel = (el: Element) => /^H[3-6]$/.test(el.tagName) || el.tagName === 'LABEL' || /-controls\b/.test(el.className) || (el.tagName === 'P' && !el.matches('.chart-subtitle, [role="status"], .analytical-finding'))
const isCaveat = (el: Element) => el.matches('.chart-subtitle')

export function applySummaryLayout(card: HTMLElement) {
  if (card.dataset.summaryLayout === 'done') return
  const children = [...card.children].filter(el => el.tagName !== 'STYLE' && !el.matches('h2, .chart-title'))
  const move = new Set<Element>()
  for (const el of children) if (!el.hasAttribute('data-summary-keep') && !el.matches(KEEP_IN_PLACE) && (isTable(el) || el.tagName === 'DETAILS' || el.matches(ALWAYS_DETAIL))) move.add(el)
  // Headings, controls and short notes that introduce a moved table go with it; controls right after a table too.
  for (let i = children.length - 1; i >= 0; i--) { const el = children[i], next = children[i + 1]
    if (!move.has(el) && next && move.has(next) && isLabel(el) && !el.hasAttribute('data-summary-keep') && i > 0) move.add(el) }
  for (let i = 1; i < children.length; i++) { const el = children[i]
    if (!move.has(el) && move.has(children[i - 1]) && /-controls\b/.test(el.className) && !el.hasAttribute('data-summary-keep')) move.add(el) }
  card.dataset.summaryLayout = 'done'
  if (!move.size && !children.some(isCaveat)) return
  const details = document.createElement('details'); details.className = 'summary-layout-details'; details.id = (card.id || 'card') + 'Details'
  const summary = document.createElement('summary'), tables = [...move].reduce((n, el) => n + (el.tagName === 'TABLE' ? 1 : el.querySelectorAll('table').length), 0)
  summary.textContent = tables ? `Details · ${tables} table${tables === 1 ? '' : 's'}` : 'Details'
  details.append(summary)
  // Sub-disclosures move whole, so their ids and toggles keep working.
  for (const el of children) if (move.has(el)) details.append(el)
  // Notes and caveats are reading aids, not the finding: they sit at the end of Details.
  const notes = [...card.children].filter(el => isCaveat(el) && !details.contains(el))
  if (notes.length) { const h = document.createElement('h3'); h.textContent = 'About this data'; details.append(h, ...notes) }
  card.append(details)
}

const STYLE = `.summary-layout-details{margin:var(--space-3,12px) 0 0;border-top:1px solid var(--border-color,#e2e8f0);padding-top:var(--space-2,8px)}
.summary-layout-details>summary{cursor:pointer;font-weight:600;font-size:13px;padding:var(--space-2,8px) 0;color:var(--text-primary)}
.summary-layout-details>summary:focus-visible{outline:2px solid var(--accent,#1e3a5f);outline-offset:2px}
.summary-layout-details>details{margin:var(--space-2,8px) 0}.medshield-root [data-runtime-panel] [role="status"]{font-size:12px;color:var(--text-secondary);margin:2px 0 var(--space-2,8px)}
.medshield-root [data-runtime-panel] .analytical-finding{font-size:15px;line-height:1.5;margin:var(--space-2,8px) 0}
.summary-layout-details .chart-subtitle{font-size:12px;color:var(--text-secondary)}
.summary-layout-details>h3{font-size:13px;margin:var(--space-4,16px) 0 var(--space-2,8px)}`

export function installDescriptiveSummaryLayout(root: HTMLElement) {
  const style = document.createElement('style'); style.textContent = STYLE; root.append(style)
  // The page summary card answers the page's question, so it leads the page (as on Overview); later renders insert above it.
  const leadSummary = () => { const page = root.querySelector('#page-products'), hub = page?.querySelector(':scope > .analytics-output-hub')
    if (page && hub && page.firstElementChild !== hub) page.prepend(hub) }
  const scan = () => { PAGES.forEach(sel => root.querySelectorAll<HTMLElement>(`${sel} ${CARDS}`).forEach(applySummaryLayout)); leadSummary() }
  scan()
  const pages = PAGES.map(sel => root.querySelector(sel)).filter((p): p is Element => !!p)
  let frame = 0
  const observer = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; scan() }) })
  pages.forEach(p => observer.observe(p, {childList: true, subtree: true}))
  return () => { observer.disconnect(); cancelAnimationFrame(frame); style.remove() }
}
