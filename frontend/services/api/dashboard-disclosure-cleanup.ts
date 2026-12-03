/**
 * Hides secondary drop-downs ("Details", "Method & source details", …) and two
 * supporting cards across the dashboard. Elements are hidden, not deleted, so
 * runtimes that still write into ids inside them keep working. A MutationObserver
 * re-applies the rule when panels re-render.
 */

const HIDDEN_ATTR = 'data-ms-hidden-disclosure'

// Matched against the start of a <details> element's own <summary> text.
const HIDDEN_SUMMARY_PREFIXES = [
  'Details',
  'View yearly values',
  'View sector details',
  'Sales, margins and source details',
  'How this comparison works',
  'Calculation and exact values',
  'Definitions, coverage & source details',
  'What these figures mean',
  'Exact amounts and negative adjustments',
  'Exact shares and method',
  'Classification & reconciliation details',
  'Method & source details',
  'More about sales groups',
  'Compare sales and product counts',
  'Inspect recurring versus occasional sellers',
  'Chart notes',
  'Advanced ranking settings',
  'How this answer was made',
  'How to read & Details',
]

function hide(el: Element | null | undefined) {
  if (!el || el.hasAttribute(HIDDEN_ATTR)) return
  el.setAttribute(HIDDEN_ATTR, '')
  ;(el as HTMLElement).hidden = true
}

function summaryText(details: HTMLDetailsElement) {
  const summary = Array.from(details.children).find((c) => c.tagName === 'SUMMARY')
  return (summary?.textContent ?? '').replace(/\s+/g, ' ').trim()
}

export function hideDashboardDisclosures(root: ParentNode) {
  root.querySelectorAll<HTMLDetailsElement>(`details:not([${HIDDEN_ATTR}])`).forEach((details) => {
    const text = summaryText(details)
    if (HIDDEN_SUMMARY_PREFIXES.some((prefix) => text.startsWith(prefix))) hide(details)
  })
  // Product Sales: "Products to review" card.
  hide(root.querySelector('#ppReview'))
  // Product Sales: "Sales value and months with records" card.
  hide(root.querySelector('#productBubbleChart')?.closest('.chart-card'))
  // Area ranking: "Advanced ranking settings" panel (already removed by dashboard-mcda; kept as a guard).
  hide(root.querySelector('#areaAdvancedSettings'))
}

export function installDashboardDisclosureCleanup(root: HTMLElement, activeListeners: any[]) {
  if (!document.getElementById('ms-hidden-disclosure-style')) {
    const style = document.createElement('style')
    style.id = 'ms-hidden-disclosure-style'
    style.textContent = `[${HIDDEN_ATTR}]{display:none !important}`
    document.head.append(style)
  }
  hideDashboardDisclosures(root)
  let frame = 0
  const observer = new MutationObserver(() => {
    if (frame) return
    frame = window.requestAnimationFrame(() => {
      frame = 0
      hideDashboardDisclosures(root)
    })
  })
  observer.observe(root, { childList: true, subtree: true, characterData: true })
  activeListeners.push({
    target: { removeEventListener: () => { observer.disconnect(); if (frame) cancelAnimationFrame(frame) } },
    type: 'mutation',
    listener: () => {},
  })
}
