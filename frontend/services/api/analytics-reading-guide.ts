/** Presentation only: no source values, forecast selection or approval changes. */
export function installAnalyticsReadingGuide(root: HTMLElement) {
  const pages = [
    { id: 'overview', title: 'Review recorded sales and the outlook', kind: 'Observed · Derived · Forecast · Scenario',
      meaning: 'Start with sales, gross profit and recorded-month coverage, then open the detailed analysis.',
      label: 'Coverage', limit: 'Missing months are unknown, not zero. Peso sales do not show how many medicine units are needed.',
      evidence: 'The four analysis cards and their scope notes explain the selected history and the separately evaluated forecasts.' },
    { id: 'revenue', title: 'Compare sales over matching recorded periods', kind: 'Observed · Derived',
      meaning: 'Review sales changes, supported gross profit and seasonal patterns in the available history.',
      label: 'Profit basis', limit: 'Gross profit excludes operating costs. Sales changes show where to investigate.',
      evidence: 'Read the financial tables, comparison dates and coverage notes; absent months are not zero sales.' },
    { id: 'products', title: 'Choose products for commercial review', kind: 'Observed · Derived · Retrospective prediction',
      meaning: 'Compare recorded sales contribution and historical ABC classes, then review the separate classifier evaluation.',
      label: 'Product evidence', limit: 'ABC ranks sales contribution only. Product names and pack units require separate verification.',
      evidence: 'Product contribution tables and the classifier comparison show their populations, periods and evaluation counts.' },
    { id: 'territory', title: 'Choose delivery areas for commercial review', kind: 'Recorded · Calculated · Estimated context',
      meaning: 'Compare sales and matched growth across supported delivery labels; review exploratory geographic priorities separately.',
      label: 'Area coverage', limit: 'Rankings cover confirmed delivery areas. Sales totals do not measure disease risk.',
      evidence: 'Use the area comparison, mapping notes and separate priority-model scope before interpreting a rank.' },
    { id: 'forecast', title: 'Review the sales outlook and past forecast errors', kind: 'Forecast · Retrospective evaluation',
      meaning: 'Compare sales-only forecasts with their historical errors at the stated leads and number of scored cases.',
      label: 'Forecast use', limit: 'Check publication status and units. Past accuracy does not guarantee future accuracy or establish stock needs.',
      evidence: 'The selected-scope evidence table, model comparison and downloadable evidence identify the forecast periods and case counts.' },
    { id: 'inventory', title: 'Review stock estimates and the medicine watchlist', kind: 'Derived',
      meaning: 'Review stock estimates and look up past medicine sales.',
      label: 'Planning limits', limit: 'Stock estimates are in pesos, not packs. Check stock, delivery times, costs and expiry before buying.',
      evidence: 'Stock review lists estimated stock value by product family; the medicine watchlist shows past sales per medicine.' },
    { id: 'seasonal-outlook', title: 'Plan seasonal readiness with disease, weather, and regional health context', kind: 'Seasonal planning context',
      meaning: 'Check wet-season risk windows, territory medicine need, 16-province regional health market indicators, and rainfall/disease signals.',
      label: 'Seasonal planning context', limit: 'Historical disease observations and weather proxies inform readiness scenarios. They are not forecast inputs or verified stock requirements.',
      evidence: 'Use the Seasonal preparedness, Regional health market, and Disease & weather signals tabs to inspect source vintages and coverage.' },
    { id: 'data', title: 'Check the source and its review status', kind: 'Observed · Provenance',
      meaning: 'Check which analytical source is in use and which source-review or publication gates remain open.',
      label: 'Review status', limit: 'Technical checks, completeness and publication approval have separate statuses.',
      evidence: 'The source identity, coverage and review-status fields describe the analytical data available to this dashboard.' },
    { id: 'sales-data', title: 'Inspect the recorded sales behind the summaries', kind: 'Observed',
      meaning: 'Inspect source-labelled sales records and the filters used for the current reporting scope.',
      label: 'Record evidence', limit: 'The ledger preserves signed financial adjustments and source quantities. Physical returns require separate transaction evidence.',
      evidence: 'Use the filtered record table, source fields and export to trace a summary back to its reporting population.' },
    { id: 'weather-validation', title: 'Check whether external evidence is ready to use', kind: 'Observed · Derived · Proxy',
      meaning: 'Review provider coverage, matching dates and validation status before considering an external-data explanation.',
      label: 'Planning use', limit: 'Disease and weather inform seasonal preparedness. The forecast uses the sales baseline.',
      evidence: 'Provider validation, date coverage and join-status notes show what is available and what still needs review.' },
    { id: 'external', title: 'Review external-variable research within its limits', kind: 'Retrospective research · Proxy',
      meaning: 'Inspect the available external-variable research and its validation status.',
      label: 'Research readiness', limit: 'Research needs reviewed joins and issue-time data vintages. Missing or unavailable evidence is not replaced with a forecast.',
      evidence: 'The research panel reports source availability, validation scope and any explicit unavailable reason.' },
  ]

  const financialPages = new Set(['overview', 'revenue', 'products', 'sales-data'])
  pages.forEach(({ id, title, kind, meaning, label, limit, evidence }) => {
    const page = root.querySelector<HTMLElement>(id === 'external' ? '#externalRegressionDetails' : `#page-${id}`)
    if (!page || page.querySelector('[data-analytics-reading]')) return
    // The evidence type and limit stay on screen; the rest is one click away.
    const guide = document.createElement('details')
    guide.className = 'analytics-reading-guide'
    guide.dataset.analyticsReading = id
    const summary = document.createElement('summary')
    const types = document.createElement('span')
    types.className = 'analytics-reading-guide__types'
    for (const type of kind.split(' · ')) {
      const tag = document.createElement('span')
      tag.className = 'analytics-evidence-tag'
      tag.textContent = type
      types.append(tag)
    }
    const limitLine = document.createElement('span')
    limitLine.className = 'analytics-reading-guide__limit'
    const limitLabel = document.createElement('strong')
    limitLabel.textContent = label + ': '
    limitLine.append(limitLabel, limit)
    const more = document.createElement('span')
    more.className = 'analytics-reading-guide__more'
    more.textContent = 'About this page'
    summary.append(types, limitLine, more)
    const heading = document.createElement('h2')
    heading.className = 'chart-title'
    heading.textContent = title
    guide.append(summary, heading)
    const lines = [['Evidence type', kind], ['Use this page to', meaning], ['Where to check', evidence]]
    if (financialPages.has(id)) lines.push(['Financial scope', 'Applies to financial totals. Product, area, quantity, diagnostic and model analyses remain limited to recorded product lines.'])
    for (const [label, value] of lines) {
      const paragraph = document.createElement('p')
      paragraph.className = 'chart-subtitle'
      const name = document.createElement('strong')
      name.textContent = label + ': '
      paragraph.append(name, document.createTextNode(value))
      guide.appendChild(paragraph)
    }
    if (id === 'weather-validation') {
      const planning = document.createElement('button')
      planning.type = 'button'
      planning.className = 'btn btn-secondary'
      planning.textContent = 'Open Seasonal & Health Outlook'
      planning.addEventListener('click', () => {
        const seasonalNav = root.querySelector<HTMLElement>('[data-dashboard-page="seasonal-outlook"]')
        if (seasonalNav) {
          seasonalNav.click()
          const tab = root.querySelector<HTMLButtonElement>('#seasonalTab-preparedness')
          tab?.click()
        } else {
          root.querySelector<HTMLElement>('[data-dashboard-page="inventory"], .nav-item[onclick*="\'inventory\'"]')?.click()
          root.querySelector<HTMLButtonElement>('[aria-controls="planningSeasonalPanel"]')?.click()
        }
        const heading = root.querySelector<HTMLElement>('#surgePrepTitle')
        if (heading?.getClientRects().length) {
          heading.tabIndex = -1
          heading.focus()
        }
      })
      guide.append(planning)
    }
    if (page.tagName === 'DETAILS') page.querySelector('summary')?.after(guide)
    else page.prepend(guide)
  })

}
