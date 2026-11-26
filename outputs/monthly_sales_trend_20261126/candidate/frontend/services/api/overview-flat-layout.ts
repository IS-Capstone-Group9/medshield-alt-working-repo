/**
 * Overview without drop-downs. The three content sections stay open and their titles become plain
 * headings; other disclosures (method notes, value tables, menus) are hidden. Help and the Planning brief guide stay available.
 * Card chart toggles and the measure select are hidden too.
 */
const SECTIONS = '#overviewAnalyticsDetails, #overviewSectorDetails, #overviewSalesDetails'
const KEEP = `${SECTIONS}, .analytics-output-hub__help, #mgmtSummaryDetails`

export const OVERVIEW_FLAT_STYLE = `
#page-overview details:not(${KEEP}),
#page-overview .overview-analytics-toggle,
#page-overview .descriptive-measure-control:has(#overviewTrendMeasureSelect) { display: none !important; }
#page-overview :is(${SECTIONS}) > summary { list-style: none; cursor: default; pointer-events: none; }
#page-overview :is(${SECTIONS}) > summary::-webkit-details-marker { display: none; }
#page-overview :is(${SECTIONS}) > summary::marker { content: ''; }
`

export function installOverviewFlatLayout(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-overview')
  if (!page) return () => {}
  const style = document.createElement('style')
  style.dataset.overviewFlat = 'true'
  style.textContent = OVERVIEW_FLAT_STYLE
  document.head.append(style)
  // Sections are created and re-rendered by runtime scripts, so keep any that appear open.
  // A shared name makes the sections an accordion (opening one closes another), so drop it first.
  const openSections = () => page.querySelectorAll<HTMLDetailsElement>(`:is(${SECTIONS}):is(:not([open]), [name])`).forEach(details => { details.removeAttribute('name'); details.open = true })
  // Section titles are headings now: block click and keyboard toggling.
  const block = (event: Event) => {
    const summary = (event.target as Element | null)?.closest?.('summary')
    if (!summary?.parentElement?.matches(SECTIONS)) return
    if (event instanceof KeyboardEvent && !['Enter', ' '].includes(event.key)) return
    event.preventDefault()
  }
  // Sections are built after this runs, so open them when the source becomes ready and when Overview is shown;
  // no DOM observer, because Overview scripts re-render these sections and an observer would loop with them.
  const settle = () => {
    openSections()
    for (const summary of page.querySelectorAll<HTMLElement>(`:is(${SECTIONS}) > summary`)) summary.tabIndex = -1
  }
  const timer = window.setInterval(settle, 500)
  page.addEventListener('click', block, true)
  page.addEventListener('keydown', block, true)
  settle()
  return () => {
    window.clearInterval(timer)
    page.removeEventListener('click', block, true)
    page.removeEventListener('keydown', block, true)
    style.remove()
  }
}
