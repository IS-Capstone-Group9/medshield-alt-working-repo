import {esc} from './panel-kit'

type Workaround = {label: string; use: string; target: string; tabPanel?: string}

// These actions reuse the dashboard's source-backed views and their availability states.
export const MODEL_WORKAROUNDS: ReadonlyMap<string, Workaround> = new Map([
  ['split_total', {
    label: 'Open routine and large-order sales',
    use: 'Review recorded sales by order size. Keep the six-month mean as the total forecast reference.',
    target: '#salesStreams',
  }],
  ['day15', {
    label: 'Open day-20 replay',
    use: 'Review the day-20 estimate on past months. A current estimate needs sales recorded through day 20.',
    target: '#monthEndEstimate',
  }],
  ['signals', {
    label: 'Open area indicators',
    use: 'Review reported disease cases and estimated rainfall by area for seasonal planning.',
    target: '#ewWarning',
  }],
  ['category_link', {
    label: 'Open cases and related sales',
    use: 'Compare reported cases and related product sales as descriptive evidence.',
    target: '#dsDiseaseSales',
  }],
  ['surge_alerts', {
    label: 'Open preparedness calendar',
    use: 'Use seasonal reminders to prepare and review the optional buffer scenario.',
    target: '#surgePrep',
  }],
  ['weather_ranges', {
    label: 'Open quarterly sales range',
    use: 'Review the historical quarterly range and its coverage for budgeting.',
    target: '#qrRange',
  }],
  ['typhoon_disruption', {
    label: 'Open typhoon preparedness',
    use: 'Use seasonal reminders to review delivery plans against confirmed local disruptions.',
    target: '#surgePrep',
  }],
  ['segment_chance', {
    label: 'Open Government order range',
    use: 'Use the candidate Government order-value range for readiness. Confirm timing against dated orders.',
    target: '#readinessPanel',
  }],
  ['abc_classifiers', {
    label: 'Open baseline and XGBoost comparison',
    use: 'Review the historical comparison beside descriptive ABC. The prior-year class performed better in validation.',
    target: '[data-abc-research]',
    tabPanel: 'ppView-studies',
  }],
])

export function modelWorkaroundButton(id: string, workaround: Workaround) {
  return `<button type="button" class="btn btn-secondary" data-open-model-workaround="${esc(id)}">${esc(workaround.label)}</button>`
}

export function followModelWorkaround(root: HTMLElement, event: Event) {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-open-model-workaround]')
  const workaround = MODEL_WORKAROUNDS.get(button?.dataset.openModelWorkaround ?? '')
  const target = workaround && root.querySelector<HTMLElement>(workaround.target)
  const page = target?.closest<HTMLElement>('.page')
  if (!target || !page) return

  const changesPage = !page.classList.contains('active')
  if (changesPage) {
    const destination = page.id.slice('page-'.length)
    root.querySelector<HTMLElement>(`[data-dashboard-page="${CSS.escape(destination)}"]`)?.click()
  }
  const tabPanel = workaround.tabPanel ?? (page.id === 'page-forecast' ? undefined : target.closest<HTMLElement>('[role="tabpanel"][hidden]')?.id)
  if (page.id === 'page-forecast') page.dispatchEvent(new CustomEvent('medshield:reveal-forecast', {detail: target}))
  if (tabPanel) page.querySelector<HTMLButtonElement>(`[role="tab"][aria-controls="${CSS.escape(tabPanel)}"][aria-selected="false"]`)?.click()
  for (let details = target.closest('details:not([open])'); details; details = target.closest('details:not([open])')) {
    (details as HTMLDetailsElement).open = true
  }

  const heading = target.querySelector<HTMLElement>('h2') ?? target
  heading.tabIndex = -1
  if (!workaround.tabPanel) {
    // A panel can hide its heading while loading or unavailable; its section still takes focus.
    const focusTarget = () => {
      const visible = heading.getClientRects().length ? heading : target
      visible.tabIndex = -1
      visible.focus()
    }
    if (changesPage) window.setTimeout(() => {
      if (target.isConnected && page.classList.contains('active')) focusTarget()
    }, 0)
    else focusTarget()
    return
  }
  // The current Product workspace moves its live nodes after navigation. Wait until
  // the destination owns the section, then focus it after sidebar focus has settled.
  const destination = page.querySelector<HTMLElement>('#' + CSS.escape(workaround.tabPanel))
  const deadline = performance.now() + 2000
  const focusSection = () => {
    if (!heading.isConnected || !page.classList.contains('active')) return
    if ((!destination || destination.contains(target)) && heading.getClientRects().length) {
      heading.focus(); return
    }
    if (performance.now() < deadline) window.requestAnimationFrame(focusSection)
  }
  window.requestAnimationFrame(focusSection)
}
