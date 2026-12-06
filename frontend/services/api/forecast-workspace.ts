const installations = new WeakMap<HTMLElement, () => void>()

type ForecastTask = 'outlook' | 'accuracy' | 'research'
type OutlookView = 'quarterly' | 'monthly' | 'routine'

/** Arrange the existing source-backed panels without recreating their controls or charts. */
export function installForecastWorkspace(root: HTMLElement) {
  installations.get(root)?.()
  const page = root.querySelector<HTMLElement>('#page-forecast')
  const card = page?.querySelector<HTMLElement>('[data-forecast-validation]')
  const monthly = card?.querySelector<HTMLElement>('#forecastOutlook')
  const accuracy = card?.querySelector<HTMLElement>('#forecastAccuracy')
  const studies = page?.querySelector<HTMLDetailsElement>('#forecastResearchDetails')
  if (!page || !card || !monthly || !accuracy || !studies) return () => {}

  const position = document.createComment('monthly forecast position')
  card.before(position)
  const workspace = document.createElement('div')
  workspace.className = 'forecast-workspace'
  position.after(workspace)
  workspace.innerHTML = `
    <div class="dashboard-task-tabs forecast-task-tabs" role="tablist" aria-label="Forecast task"></div>
    <section id="forecastOutlookPanel">
      <div class="forecast-outlook-bar">
        <div class="forecast-outlook-nav" role="group" aria-label="Outlook views">
          <button type="button" data-forecast-outlook="quarterly" aria-controls="forecastQuarterlyView">Quarterly outlook</button>
          <button type="button" data-forecast-outlook="monthly" aria-controls="forecastMonthlyView">Monthly estimates</button>
          <button type="button" data-forecast-outlook="routine" aria-controls="forecastRoutineView">Routine &amp; large orders</button>
        </div>
        <p class="forecast-outlook-note">Revenue planning only · Past accuracy does not guarantee future results or set stock needs</p>
      </div>
      <div id="forecastQuarterlyView" data-forecast-slot="quarterly">
        <div class="forecast-quarter-lower">
          <div class="forecast-quarter-primary"></div>
          <div class="forecast-quarter-side">
            <div class="forecast-day-link">
              <h2 class="chart-title">Month-end estimate on day 20</h2>
              <p data-forecast-day-status>See the current estimate and historical results.</p>
              <button type="button" class="forecast-link" data-forecast-open="accuracy">See past accuracy <span aria-hidden="true">→</span></button>
            </div>
          </div>
        </div>
      </div>
      <div id="forecastMonthlyView" data-forecast-slot="monthly"></div>
      <div id="forecastRoutineView" data-forecast-slot="routine"></div>
    </section>
    <section id="forecastAccuracyPanel">
      <div id="forecastAccuracySummary"></div>
    </section>
    <section id="forecastResearchPanel"></section>`
  const q = <T extends HTMLElement = HTMLElement>(selector: string) => workspace.querySelector<T>(selector)!
  const outlookPanel = q('#forecastOutlookPanel')
  const accuracyPanel = q('#forecastAccuracyPanel')
  const accuracySummary = q('#forecastAccuracySummary')
  const researchPanel = q('#forecastResearchPanel')
  const quarterlySlot = q('#forecastQuarterlyView')
  const quarterlyPrimary = q('.forecast-quarter-primary')
  const quarterlySide = q('.forecast-quarter-side')
  const monthlySlot = q('#forecastMonthlyView')
  const routineSlot = q('#forecastRoutineView')
  const moves: Array<{ element: HTMLElement; marker: Comment }> = []
  const move = (selector: string, parent: HTMLElement, before: ChildNode | null = null) => {
    const element = page.querySelector<HTMLElement>(selector)
    if (!element) return
    const marker = document.createComment('forecast panel position')
    element.before(marker)
    moves.push({ element, marker })
    parent.insertBefore(element, before)
  }
  move('#rfReceipts', quarterlyPrimary)
  move('#qrRange', quarterlySlot, quarterlySlot.firstElementChild)
  move('#fgGlance', routineSlot)
  move('#monthEndEstimate', accuracyPanel)
  move('#prophetComparison', researchPanel)
  move('#modelRegister', researchPanel)
  move('#forecastResearchDetails', researchPanel)
  move('#externalRegressionDetails', researchPanel)

  for (const [id, label] of [
    ['readinessPanel', 'Recorded government orders and method'],
    ['salesStreams', 'Routine sales and large orders · Full evidence'],
    ['dxReadiness', 'Readiness notes'],
  ]) {
    if (!page.querySelector('#' + id)) continue
    const details = document.createElement('details')
    details.className = 'dashboard-supporting-evidence'
    details.id = id + 'Context'
    const summary = document.createElement('summary')
    summary.textContent = label
    details.append(summary)
    routineSlot.append(details)
    move('#' + id, details)
  }
  const quarterlyDayLink = q('.forecast-day-link')
  const monthlyDayLink = quarterlyDayLink.cloneNode(true) as HTMLElement
  monthlyDayLink.classList.add('chart-card', 'forecast-day-strip')
  const monthlyReplay = monthlyDayLink.querySelector<HTMLButtonElement>('[data-forecast-open]')!
  monthlyReplay.dataset.forecastReplay = ''
  monthlyReplay.replaceChildren('View day-20 results ', monthlyReplay.querySelector('span')!)
  monthlySlot.append(card, monthlyDayLink)
  const qrReference = quarterlySlot.querySelector<HTMLElement>('#qrReference')
  if (qrReference) {
    const refMarker = document.createComment('quarterly reference position')
    qrReference.before(refMarker)
    moves.push({ element: qrReference, marker: refMarker })
    quarterlySide.prepend(qrReference)
  }

  const tabs = q('.forecast-task-tabs')
  const tasks = [
    { id: 'outlook', label: 'Outlook', panel: outlookPanel },
    { id: 'accuracy', label: 'Past accuracy', panel: accuracyPanel },
    { id: 'research', label: 'Research', panel: researchPanel },
  ] as const
  const buttons = tasks.map(({ id, label, panel }, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.id = 'forecastTask-' + index
    button.dataset.forecastOpen = id
    button.textContent = label
    button.setAttribute('role', 'tab')
    button.setAttribute('aria-controls', panel.id)
    panel.setAttribute('role', 'tabpanel')
    panel.setAttribute('aria-labelledby', button.id)
    panel.tabIndex = 0
    tabs.append(button)
    return button
  })
  const outlookButtons = [...workspace.querySelectorAll<HTMLButtonElement>('[data-forecast-outlook]')]
  const slots = [...workspace.querySelectorAll<HTMLElement>('[data-forecast-slot]')]
  const heading = card.querySelector<HTMLElement>('[data-forecast-heading]')
  const initialHeading = heading?.textContent
  const initialVisibility = [monthly.hidden, accuracy.hidden]
  const studyWasOpen = studies.open
  let studyOpened = false
  let selected: ForecastTask = 'outlook'
  let view: OutlookView = quarterlySlot.querySelector('#qrRange') ? 'quarterly' : 'monthly'
  let frame = 0

  const select = (task: ForecastTask, focus?: HTMLElement) => {
    selected = task
    const reviewing = task === 'accuracy'
    const host = reviewing ? accuracySummary : monthlySlot
    if (card.parentElement !== host) host.prepend(card)
    monthly.hidden = reviewing
    accuracy.hidden = !reviewing
    if (heading) heading.textContent = reviewing ? 'Monthly forecast accuracy' : 'Monthly sales estimates'
    if (task === 'research' && !studyOpened) {
      studyOpened = true
      studies.open = true
    }
    tasks.forEach(({ id, panel }, index) => {
      panel.hidden = id !== task
      buttons[index].setAttribute('aria-selected', String(id === task))
      buttons[index].tabIndex = id === task ? 0 : -1
    })
    slots.forEach(slot => { slot.hidden = slot.dataset.forecastSlot !== view })
    outlookButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.forecastOutlook === view)))
    window.dispatchEvent(new CustomEvent('medshield:forecast-tab', { detail: { task } }))
    focus?.focus()
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => window.dispatchEvent(new Event('resize')))
  }
  const click = (event: Event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button')
    if (!button) return
    const detail = button.dataset.forecastDetail && workspace.querySelector<HTMLDetailsElement>('#' + button.dataset.forecastDetail)
    if (detail) {
      detail.open = true
      detail.querySelector<HTMLElement>('summary')?.focus()
      return
    }
    const targetView = button.dataset.forecastOutlook as OutlookView | undefined
    const targetTask = button.dataset.forecastOpen as ForecastTask | undefined
    if (targetView) {
      view = targetView
      select('outlook')
    } else if (targetTask) {
      if (targetTask === 'accuracy' && workspace.querySelector('#meReplay:not([hidden])')) workspace.querySelector<HTMLButtonElement>('#meBack')?.click()
      select(targetTask, button.matches('[role="tab"]') ? undefined : tasks.find(task => task.id === targetTask)?.panel)
      if (button.hasAttribute('data-forecast-replay')) workspace.querySelector<HTMLButtonElement>('#meOpenReplay:not([hidden])')?.click()
    }
  }
  const keydown = (event: KeyboardEvent) => {
    const from = buttons.indexOf(event.target as HTMLButtonElement)
    if (from < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
      : (from + (event.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length
    select(tasks[index].id, buttons[index])
  }
  // The page's export menu also links into hidden nested views.
  const reveal = (event: Event) => {
    const target = (event as CustomEvent<HTMLElement>).detail
    if (!target || !workspace.contains(target)) return
    if (monthly.contains(target)) view = 'monthly'
    else if (routineSlot.contains(target)) view = 'routine'
    else if (quarterlySlot.contains(target)) view = 'quarterly'
    const task = accuracy.contains(target) || accuracyPanel.contains(target) && !monthly.contains(target) ? 'accuracy'
      : researchPanel.contains(target) ? 'research' : 'outlook'
    if (task !== selected || task === 'outlook') select(task)
    if (accuracy.contains(target) && workspace.querySelector('#meReplay:not([hidden])')) workspace.querySelector<HTMLButtonElement>('#meBack')?.click()
  }
  const dayStatus = (event: Event) => {
    const message = (event as CustomEvent<string>).detail
    workspace.querySelectorAll<HTMLElement>('.forecast-day-link [data-forecast-day-status]').forEach(element => { element.textContent = message })
  }
  const initialDayStatus = workspace.querySelector<HTMLElement>('#monthEndEstimate')?.dataset.forecastDayStatus
  if (initialDayStatus) dayStatus(new CustomEvent('medshield:forecast-day-status', {detail: initialDayStatus}))
  page.addEventListener('medshield:reveal-forecast', reveal)
  page.addEventListener('medshield:forecast-day-status', dayStatus)
  workspace.addEventListener('click', click)
  tabs.addEventListener('keydown', keydown)
  select('outlook')

  const dispose = () => {
    cancelAnimationFrame(frame)
    page.removeEventListener('medshield:reveal-forecast', reveal)
    page.removeEventListener('medshield:forecast-day-status', dayStatus)
    workspace.removeEventListener('click', click)
    tabs.removeEventListener('keydown', keydown)
    monthly.hidden = initialVisibility[0]
    accuracy.hidden = initialVisibility[1]
    if (heading && initialHeading !== undefined) heading.textContent = initialHeading
    studies.open = studyWasOpen
    quarterlyDayLink.remove()
    moves.forEach(({ element, marker }) => { if (element.isConnected) marker.replaceWith(element); else marker.remove() })
    position.replaceWith(card)
    workspace.remove()
    if (installations.get(root) === dispose) installations.delete(root)
  }
  installations.set(root, dispose)
  return dispose
}
