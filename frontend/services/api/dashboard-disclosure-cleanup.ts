/**
 * Hides unnecessary secondary <details> drop-downs across the dashboard while
 * keeping interactive controls, toolbar menus, open primary content wrappers,
 * and required provenance/gate/reconciliation disclosures visible.
 *
 * Elements are hidden via attribute + high-specificity CSS (not deleted), so
 * panel runtimes that still write into ids inside them keep working. A
 * MutationObserver re-applies the rule when panels re-render.
 */

const HIDDEN_ATTR = 'data-ms-hidden-disclosure'
const UNWRAP_ATTR = 'data-ms-unwrap-disclosure'

// Always hidden even if they hold selects, open state, or methodology/coverage
// text — these are wordy methodology walls or Research-only stacks.
const FORCE_HIDE_SELECTOR = [
  '.ia-dx-foot details',
  'details.ia-model',
  '#page-forecast .analytical-output-notes',
  '#meSourceDetails',
  '#forecastResearchDetails',
  '#externalRegressionDetails',
  '#forecastResearchPanel details.dashboard-supporting-evidence',
  '#confirmedAreaReviewDetails',
  '#salesAdditionalStudies',
  '#dcWhyContext',
].join(',')

// Useful tables/panels that should render directly without a dropdown toggle bar.
const UNWRAP_SELECTOR = [
  '#productLookupDetails',
  '#productIngredientDetails',
  '#caCatalogContext',
  '#caAreaProductsContext',
  '#productPatternsDetails',
].join(',')

// Interactive menus, pickers, toolbar controls, and explicit opt-ins that must
// remain visible as <details> elements.
const KEEP_DETAILS_SELECTOR = [
  '.chart-business-answer details',
  '.ovm-values',
  '.product-catalog-evidence',
  '.product-evidence-technical',
  '#productConcentrationDetails',
  '#productConcentrationComparison',
  '#productExactAmounts',
  '#productAbcShareValues',
  '#ppStudyEvidence',
  '#productResearchDetails',
  '#productCommercialDetails',
  '#productIngredientResearchDetails',
  '.analytics-output-hub__menu',
  '.dashboard-page-toolbar .analytics-output-hub__help',
  '#quantityProductPicker',
  '#quantityMoreFilters',
  '#salesDataEvidence',
  '[data-intake-correction]',
  '[data-ms-keep-visible]',
  // Borderline operational detail tables kept pending user review:
  '#mdMarginDriversDetails',
  '#planPanelDetails',
  '#familyAbcDetails',
].join(',')

// A drop-down is never hidden when it holds a working control (a selector or
// input that drives a panel) or explicit opt-in, unless matched by FORCE_HIDE_SELECTOR.
const PROTECTED_CONTENT = [
  'select',
  'input:not([type="hidden"])',
  'textarea',
  '[data-ms-keep-visible]',
  '#salesReconciliationStatus',
].join(',')

// Only the attribute is toggled (the injected style hides it), so a panel's own
// `hidden` state is never overwritten.
function unhide(el: Element) {
  el.removeAttribute(HIDDEN_ATTR)
}

function hide(el: Element | null | undefined) {
  if (!el || el.hasAttribute(HIDDEN_ATTR)) return
  el.setAttribute(HIDDEN_ATTR, '')
}

function isForceHidden(details: HTMLDetailsElement) {
  if (details.matches(FORCE_HIDE_SELECTOR)) return true
  const sum = Array.from(details.children).find((c) => c.tagName === 'SUMMARY')?.textContent?.trim() ?? ''
  if (sum.startsWith('Optional regional summary')) return true
  return false
}

function isProtected(details: HTMLDetailsElement) {
  if (isForceHidden(details)) return false
  return (
    details.open ||
    details.matches(KEEP_DETAILS_SELECTOR) ||
    !!details.querySelector(PROTECTED_CONTENT)
  )
}

export function hideDashboardDisclosures(root: ParentNode) {
  // Unwrap useful panels so they display directly without a collapsible summary bar.
  root.querySelectorAll<HTMLDetailsElement>(UNWRAP_SELECTOR).forEach((details) => {
    unhide(details)
    if (!details.open) details.open = true
    if (!details.hasAttribute(UNWRAP_ATTR)) details.setAttribute(UNWRAP_ATTR, '')
  })
  // Content can be injected after a drop-down was first hidden; restore it if it now holds protected content.
  root.querySelectorAll<HTMLDetailsElement>(`details[${HIDDEN_ATTR}]`).forEach((details) => {
    if (isProtected(details)) unhide(details)
  })
  // Hide every closed non-essential or force-hidden <details> drop-down across all dashboard pages.
  root.querySelectorAll<HTMLDetailsElement>(`details:not([${HIDDEN_ATTR}]):not([${UNWRAP_ATTR}])`).forEach((details) => {
    if (!isProtected(details)) hide(details)
  })
  // Product Sales: "Products to review" card.
  hide(root.querySelector('#ppReview'))
  // Product Sales: "Sales value and months with records" card.
  hide(root.querySelector('#productBubbleChart')?.closest('.chart-card'))
  // Area ranking: "Advanced ranking settings" panel (already removed by dashboard-mcda; kept as a guard).
  hide(root.querySelector('#areaAdvancedSettings'))
}

export function installDashboardDisclosureCleanup(root: HTMLElement, activeListeners: any[]) {
  const styleId = 'ms-hidden-disclosure-style'
  let style = document.getElementById(styleId) as HTMLStyleElement | null
  if (!style) {
    style = document.createElement('style')
    style.id = styleId
    document.head.append(style)
  }
  // Out-rank page-scoped overrides such as `#page-overview #overviewMonthly details:not([hidden])`.
  style.textContent =
    `[${HIDDEN_ATTR}],` +
    `.medshield-root details[${HIDDEN_ATTR}],` +
    `#page-overview #overviewMonthly details[${HIDDEN_ATTR}]:not([data-ms-never])` +
    `{display:none !important}` +
    `.medshield-root details[${UNWRAP_ATTR}] > summary{display:none !important}` +
    `.medshield-root details[${UNWRAP_ATTR}]{border:0 !important;background:transparent !important;padding:0 !important;box-shadow:none !important}`
  hideDashboardDisclosures(root)
  let frame = 0
  const observer = new MutationObserver(() => {
    if (frame) return
    frame = window.requestAnimationFrame(() => {
      frame = 0
      hideDashboardDisclosures(root)
    })
  })
  observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['open'] })
  activeListeners.push({
    target: { removeEventListener: () => { observer.disconnect(); if (frame) cancelAnimationFrame(frame) } },
    type: 'mutation',
    listener: () => {},
  })
}
