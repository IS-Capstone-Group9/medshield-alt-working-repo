/**
 * Overview highlights row: four compact cards (buyer-sector change, largest monthly change, sales outlook, planning brief).
 * Each card only mirrors a figure that an existing section already renders and links to that section's details; it
 * calculates nothing. If a source has no value yet, the card says so instead of showing a stand-in.
 */
type Card = { id: string; title: string; target: string; actionLabel: string; read: () => { value: string; note: string } }

const text = (selector: string) => document.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() || ''
const first = (...values: string[]) => values.find(value => value) || ''

const CARDS: Card[] = [
  { id: 'ocSector', title: 'Sales change by buyer sector', target: '#overviewSectorDetails', actionLabel: 'View sector details',
    read: () => ({ value: first(text('#overviewContributionVisual .contribution-total strong'), 'Unavailable'),
      note: first(text('#overviewContributionVisual .contribution-explanation h3'), text('#overviewComparisonStatus'), 'Open the details to load the comparison') }) },
  { id: 'ocChange', title: 'Largest monthly sales change', target: '#overviewAnalyticsDetails', actionLabel: 'View sales changes',
    read: () => ({ value: first(text('#overview-diagnostic-result'), 'No comparison'), note: text('#overview-diagnostic-output') }) },
  { id: 'ocOutlook', title: 'Sales outlook', target: '#overviewAnalyticsDetails', actionLabel: 'View forecast evidence',
    read: () => ({ value: first(text('#overview-predictive-result'), 'Estimates unavailable'), note: text('#overview-predictive-output') }) },
  { id: 'ocBrief', title: 'Planning brief', target: '#mgmtSummaryDisclosure', actionLabel: 'Open planning brief',
    read: () => ({ value: first(text('#mgmtSummarySeason h3'), 'Not loaded'), note: first(text('#mgmtSummarySeason .ms-peaks'), text('#mgmtSummaryStatus'), 'Open to load the brief') }) },
]

export function installOverviewCompactCards(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-overview')
  if (!page) return () => {}
  const row = document.createElement('section')
  row.id = 'overviewCompactCards'
  row.setAttribute('aria-label', 'Overview highlights')
  for (const card of CARDS) {
    const el = document.createElement('article'); el.id = card.id; el.className = 'oc-card'
    el.setAttribute('aria-labelledby', card.id + 'Title')
    el.innerHTML = `<h3 id="${card.id}Title"></h3><p class="oc-value"></p><p class="oc-note"></p><button type="button" class="oc-action"></button>`
    el.querySelector('h3')!.textContent = card.title
    const action = el.querySelector<HTMLButtonElement>('.oc-action')!
    action.textContent = card.actionLabel
    action.addEventListener('click', () => {
      const details = document.querySelector<HTMLDetailsElement>(card.target)
      if (!details) return
      if (details instanceof HTMLDetailsElement) details.open = true
      details.scrollIntoView({ block: 'start', behavior: 'smooth' })
      const focusable = details.querySelector<HTMLElement>(':scope > summary') || details
      focusable.setAttribute('tabindex', '-1'); focusable.focus({ preventScroll: true })
    })
    row.append(el)
  }
  page.append(row)

  let frame = 0
  const set = (el: Element | null, value: string) => { if (el && el.textContent !== value) el.textContent = value }
  const refresh = () => {
    frame = 0
    for (const card of CARDS) {
      const el = row.querySelector<HTMLElement>('#' + card.id)!, { value, note } = card.read()
      set(el.querySelector('.oc-value'), value); set(el.querySelector('.oc-note'), note)
    }
  }
  const schedule = (records?: MutationRecord[]) => {
    // The cards live inside the page, so ignore changes the cards themselves cause.
    if (records && records.every(record => row.contains(record.target))) return
    if (!frame) frame = requestAnimationFrame(refresh)
  }
  const observer = new MutationObserver(schedule)
  observer.observe(page, { childList: true, characterData: true, subtree: true })
  refresh()
  return () => { observer.disconnect(); cancelAnimationFrame(frame); row.remove() }
}
