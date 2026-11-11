function disclosure(label: string, content?: Element, group?: string) {
  const details = document.createElement('details')
  details.className = 'dashboard-supporting-evidence'
  if (group) details.setAttribute('name', group)
  const summary = document.createElement('summary')
  summary.textContent = label
  details.append(summary)
  if (content) details.append(content)
  return details
}

export function installDashboardPageLayout(root: HTMLElement) {
  const wrappers: Element[] = []
  const forecast = root.querySelector('[data-forecast-validation]')
  const plotNote = forecast?.querySelector('#forecastPlotScope')
  const estimates = forecast?.querySelector('#forecastEstimatePanel')
  if (plotNote && estimates) plotNote.after(estimates)
  const metrics = forecast?.querySelector('#forecastMetrics')
  if (plotNote && metrics) plotNote.after(metrics)
  const research = forecast?.parentElement?.querySelectorAll(
    ':scope > :is(.current-research, .tournament-research, .regional-php-research, .unit-research)',
  )
  if (forecast && research?.length) {
    const group = disclosure('Historical forecast research')
    group.id = 'forecastResearchDetails'
    research.forEach(panel => {
      const label = panel.getAttribute('aria-label') ?? 'Forecast study'
      group.append(disclosure(`${label} · Research only`, panel, 'forecast-research'))
    })
    forecast.after(group)
    wrappers.push(group)
  }

  // Method notes follow the outputs they explain, so the KPIs come first.
  const salesOutputs = root.querySelector('#page-revenue #salesOutputSections')
  if (salesOutputs) salesOutputs.after(...root.querySelectorAll('#page-revenue [data-metric-definitions], #page-revenue #salesScopeNotes'))

  const abc = root.querySelector('[data-abc-research]')
  if (abc) {
    const group = disclosure('ABC classifier · Retrospective research')
    group.id = 'productResearchDetails'
    const page = abc.parentElement
    group.append(abc)
    page?.append(group)
    wrappers.push(group)
  }

  // Each panel disposes itself; only the disclosure wrappers belong to this step.
  return () => wrappers.forEach(wrapper => wrapper.remove())
}
