type Control = { label: string; selector: string }
// includeCollapsed: the panel keeps this reading in a closed method note, so the header is where it shows.
// headline: selectors for a large figure shown above the reading (Overview only).
type Reading = { label: string; selectors: string[]; includeCollapsed?: boolean; headline?: string[] }
type TabPresentation = {
  page: string; name: string; evidence: string; question: string; scope: string; footnote?: string
  readings: Reading[]; outputs: Control[]; sections: Control[]; interpretation: string
}

export const TAB_ANALYTICS_PRESENTATION: readonly TabPresentation[] = [
  {
    page: 'overview', name: 'Overview', evidence: 'Recorded sales',
    question: 'Recorded sales summary',
    footnote: 'Months without records are unknown. Peso figures show sales value.',
    scope: 'Sales summaries follow the selected period. Forecast research and planning assumptions keep their own scope.',
    readings: [
      // The Overview cards sit in a closed disclosure, so collapsed readouts still count here.
      { label: 'Sales so far', includeCollapsed: true, headline: ['#overview-descriptive-result'], selectors: ['#overview-descriptive-output', '#overviewTrendReading'] },
      { label: 'Largest month-to-month change', includeCollapsed: true, headline: ['#overview-diagnostic-result'], selectors: ['#overview-diagnostic-output'] },
    ],
    outputs: [{ label: 'Trend CSV', selector: '#overviewTrendExport' }],
    sections: [
      { label: 'Explore sales patterns', selector: '#overviewBaselineChart' },
      { label: 'Review the four analytics outputs', selector: '#overviewAnalyticsSections' },
      { label: 'Open sales change by buyer sector', selector: '#overviewSectorDetails' },
      { label: 'Open more sales patterns and coverage', selector: '#overviewSalesDetails' },
    ],
    interpretation: 'Observation coverage describes recorded months. Forecast evidence is a separate evaluation; planning readiness does not calculate a purchase order.',
  },
  {
    page: 'revenue', name: 'Sales Analysis', evidence: 'Sales and profit',
    question: 'When did sales go up or down?',
    scope: 'Use the four output tabs below. Territory baseline and Seasonal & disease context are grouped under Sales by Area.',
    readings: [
      { label: 'Showing', selectors: ['#salesOutputScope'] },
      { label: 'What we see', includeCollapsed: true, selectors: [
        '#salesTrendReading', '#diagnosticStatus', '#so1Summary', '#so1FinancialSummary', '#so1Status',
        '#salesMovementCaption', '#heatmapInsight', '#heatmapStatus',
        '#descriptiveStlPanel > p[role="status"]', '#regContextSummary', '#regStatus',
      ] },
    ],
    outputs: [
      { label: 'Territory financial CSV', selector: '#so1FinancialExport' },
      { label: 'Territory comparison CSV', selector: '#so1Export' },
      { label: 'Contribution CSV', selector: '#so1ContributionExport' },
      { label: 'Daily sensitivity CSV', selector: '#so1DailyExport' },
    ],
    sections: [{ label: 'Choose an analytical output', selector: '#salesOutputSections' }],
    interpretation: 'Compare equal observed periods. Gross profit uses supported transaction costs; missing months are not zero sales. Contributions localize change without proving its business cause.',
  },
  {
    page: 'products', name: 'Product Sales', evidence: 'Product sales',
    question: 'Which products bring in the most sales?',
    scope: 'Recorded-sales ranking and ABC classifier evaluation answer separate questions and keep their stated cohorts.',
    readings: [
      { label: 'Top sellers', selectors: ['#productFinding', '#productCommercialStatus'] },
      { label: 'Check next', selectors: ['#productReviewPrompt'] },
    ],
    outputs: [
      { label: 'Selected product rows CSV', selector: '#productPriorityExport' },
      { label: 'ABC evaluation metrics CSV', selector: '[data-abc-metric-export]' },
      { label: 'ABC evaluated cases CSV', selector: '[data-abc-case-export]' },
    ],
    sections: [
      { label: 'Inspect product contribution', selector: '#productPriorityScope' },
      { label: 'Open commercial review', selector: '#productCommercialDetails' },
      { label: 'Open ABC classifier research', selector: '#productResearchDetails' },
      { label: 'Read the product table', selector: '#productTable' },
    ],
    interpretation: 'Pareto and descriptive ABC use the declared positive-sales population before display filtering. A source label is not automatically a verified SKU; classifier performance does not authorize procurement.',
  },
  {
    page: 'territory', name: 'Sales by Area', evidence: 'Sales by delivery area',
    question: 'Which areas sell the most?',
    scope: 'The area review uses its selected year, region and matched observed months. Unallocated and channel labels stay separate.',
    readings: [
      { label: 'Top areas', selectors: ['#areaReviewTakeaway', '#areaReviewStatus'] },
      { label: 'Sales without an area', selectors: ['#areaReviewAllocation'] },
    ],
    outputs: [{ label: 'Area review CSV', selector: '#areaReviewExport' }],
    sections: [
      { label: 'Inspect confirmed-area priorities', selector: '#confirmedAreaReview' },
      { label: 'Inspect unallocated evidence', selector: '#areaReviewUnallocated' },
    ],
    interpretation: 'Mapped-record coverage is different from mapped sales value. Area ABC uses its stated signed-net basis; a hospital or government channel is not a province.',
  },
  {
    page: 'forecast', name: 'Sales Forecasts', evidence: 'Forecast evidence',
    question: 'Review the outlook and past accuracy',
    scope: 'Check target, unit, evaluation window and actual lead. Fixed company, regional and unit research use their own controls.',
    readings: [
      { label: 'Result', headline: ['#qrTotal'], selectors: ['#qrStatus', '#fgFinding', '#forecastUseSummary', '#forecastTakeaway', '#meReplayScope', '#forecastStatus', '[data-tournament-status]', '#unitResearchStatus'] },
      { label: 'How it was tested', selectors: ['#forecastEvaluationScope', '#unitResearchStatus'] },
    ],
    outputs: [
      { label: 'Forecast evaluation CSV', selector: '#forecastExport' },
      { label: 'Tournament CSV', selector: '[data-tournament-export]' },
      { label: 'Regional research CSV', selector: '[data-regional-php-export]' },
      { label: 'Unit pilot CSV', selector: '#unitResearchExport' },
    ],
    sections: [
      { label: 'Read forecast errors', selector: '#forecastMetrics' },
      { label: 'Inspect target dates', selector: '#forecastCalendar' },
      { label: 'Review routine and large-order sales', selector: '#salesStreamsContext' },
      { label: 'Review large-order readiness', selector: '#dxReadinessContext' },
      { label: 'Open historical forecast research', selector: '#forecastResearchDetails' },
    ],
    interpretation: 'PHP sales and ampoules are different targets. Lower error must be judged on comparable cases; unavailable models are not zero-error models. Historical evaluation is not an approved operating forecast.',
  },
  {
    page: 'inventory', name: 'Inventory Planning', evidence: 'Planning',
    question: 'Review stock estimates or build a scenario',
    scope: 'Enter stock, demand, costs, lead time and expiry explicitly. Compare the no-purchase baseline with the calculated scenario.',
    readings: [
      { label: 'Result', selectors: ['#planTakeaway', '#planResultStatus'] },
      { label: 'Based on', selectors: ['#planScope'] },
    ],
    outputs: [
      { label: 'Stock estimates CSV', selector: '#stockPolicyExport' },
      { label: 'Calculated scenario CSV', selector: '#planExport' },
      { label: 'Save entered draft', selector: '[data-draft-save]' },
      { label: 'Dated review snapshot', selector: '[data-supply-export]' },
    ],
    sections: [
      { label: 'Review stock estimates', selector: '#stockPolicy' },
      { label: 'Open medicine watchlist', selector: '#medicineWatchlist' },
      { label: 'Review entered assumptions', selector: '#planAssumptions' },
      { label: 'Inspect feasibility', selector: '#planFeasibilityTable' },
    ],
    interpretation: 'A saved draft contains inputs, not a solved plan. Whole-pack optima and bounded results retain their proof scope. Modeled coverage and expiry exposure are scenarios, not measured company outcomes.',
  },
  {
    page: 'seasonal-outlook', name: 'Seasonal & Health', evidence: 'Seasonal planning context',
    question: 'When do seasonal disease and weather windows peak across our territories?',
    scope: 'Tracks rainfall, temperature, ENSO, and regional health indicators to guide proactive stock readiness and buffer timing.',
    readings: [
      { label: 'Season calendar', selectors: ['#surgePrepStatus', '#medicineOutlookStatus'] },
      { label: 'Regional & climate context', selectors: ['#rmcStatus', '#ewStatus'] },
    ],
    outputs: [
      { label: 'Seasonal readiness CSV', selector: '#surgePrepExport' },
      { label: 'Regional health market CSV', selector: '#rmcExportCsv' },
    ],
    sections: [
      { label: 'Review seasonal preparedness', selector: '#surgePrep' },
      { label: 'Open medicine outlook', selector: '#medicineOutlook' },
      { label: 'Open regional health market', selector: '#regionalMarketContext' },
      { label: 'Open disease & weather signals', selector: '#ewWarning' },
    ],
    interpretation: 'DOH surveillance, NASA POWER rainfall, PhilGEPS awards, and PSA Medicines CPI provide seasonal planning and territory-need context to support proactive buffer reviews.',
  },
  {
    page: 'data', name: 'Data Sources', evidence: 'Data connection',
    question: 'Where does the data come from?',
    scope: 'The serving analytical source is separate from an intake candidate or correction preview.',
    readings: [
      { label: 'Connected to', selectors: ['#sourcePageStatus', '#sourcePageEvidence'] },
      { label: 'New sales file', selectors: ['[data-intake-feedback]'] },
    ],
    outputs: [
      { label: 'Intake CSV template', selector: '[data-intake-template]' },
      { label: 'Candidate issues report', selector: '[data-intake-issues]' },
      { label: 'Classification review report', selector: '[data-intake-classifications]' },
    ],
    sections: [{ label: 'Inspect source evidence', selector: '#sourcePageEvidence' }],
    interpretation: 'Validation and source rechecking are technical evidence. Candidate reports, a correction preview and a template do not approve publication or replace the serving release.',
  },
  {
    page: 'sales-data', name: 'Sales Records', evidence: 'Sales records',
    question: 'Which sales records match my filters?',
    scope: 'Search, year and quality filters define the matching ledger. Financial totals and the ledger export cover all matching pages.',
    readings: [
      { label: 'Records', selectors: ['#salesDataStatus'] },
      { label: 'Totals check', selectors: ['#salesFinancialReconciliation'] },
    ],
    outputs: [{ label: 'Filtered financial ledger CSV', selector: '#salesFinancialExport' }],
    sections: [
      { label: 'Review matching totals', selector: '#salesComputationGrid' },
      { label: 'Inspect source records', selector: '#salesDataTable' },
    ],
    interpretation: 'Source Qty keeps its recorded presentation. Financial and margin eligibility can differ. A paginated table does not limit the matching-record export to the visible page.',
  },
  {
    page: 'weather-validation', name: 'Weather Data Checks', evidence: 'Weather data',
    question: 'What weather data do we have?',
    scope: 'Use this page’s provider, location, year and weather-variable controls. These observations are not an official warning feed.',
    readings: [
      { label: 'Status', selectors: ['#weatherEffectStatus'] },
      { label: 'Coverage', selectors: ['#weatherEffectCount'] },
    ],
    outputs: [],
    sections: [
      { label: 'Inspect weather observations', selector: '#weatherEffectTable' },
      { label: 'Read provider evidence', selector: '#weatherEffectEvidence' },
    ],
    interpretation: 'PAGASA observations and NASA POWER/Open-Meteo proxies keep their own identities and completeness. Agreement or a sales association does not establish disease causation or forecasting benefit.',
  },
]

export const ANALYTICS_OUTPUT_HUB_STYLE = [
  '.analytics-output-hub { margin: 0 0 var(--space-3, 12px); padding: var(--space-4, 16px) var(--space-5, 20px); border: 1px solid var(--border); border-radius: var(--radius-md, 10px); background: var(--bg-surface); color: var(--text-primary); min-width: 0; }',
  '.analytics-output-hub__heading { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4, 16px); }',
  '.analytics-output-hub__heading > div { min-width: 0; }',
  '.analytics-output-hub__evidence { margin: 0 0 var(--space-1, 4px); font-size: 12px; font-weight: 600; color: var(--accent, #117c80); }',
  '.analytics-output-hub h2 { font-size: 20px; line-height: 1.3; margin: 0; }',
  '.analytics-output-hub details p, .analytics-output-hub__export-note { font-size: 13px; line-height: 1.55; color: var(--text-secondary); margin: 0; }',
  '.analytics-output-hub__readings { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4, 16px); margin: var(--space-3, 12px) 0; }',
  '.analytics-output-hub__reading { border-left: 3px solid var(--border); padding-left: var(--space-3, 12px); min-width: 0; }',
  '.analytics-output-hub dt { font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: var(--space-1, 4px); }',
  '.analytics-output-hub dd { font-size: 14px; line-height: 1.5; margin: 0; overflow-wrap: anywhere; }',
  '.analytics-output-hub__menu { position: relative; flex: none; }',
  '.analytics-output-hub__menu > summary { list-style: none; display: inline-flex; align-items: center; gap: var(--space-2, 8px); min-height: 38px; padding: var(--space-2, 8px) 14px; border: 1px solid #b9cbd9; border-radius: 8px; background: #ffffff; color: #0f2a44; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: background .15s ease, border-color .15s ease; }',
  '.analytics-output-hub__menu > summary:hover { background: #f4f7fb; border-color: #8ba6be; }',
  '.analytics-output-hub__menu > summary::-webkit-details-marker { display: none; }',
  ".analytics-output-hub__menu > summary::after { content: ''; width: 6px; height: 6px; margin-top: -3px; border-right: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: rotate(45deg); }",
  '.analytics-output-hub__menu[open] > summary::after { margin-top: 3px; transform: rotate(225deg); }',
  '.analytics-output-hub__menu-panel { position: absolute; right: 0; z-index: 20; width: 300px; max-width: calc(100vw - 48px); margin-top: var(--space-1, 4px); padding: var(--space-2, 8px); display: grid; gap: var(--space-1, 4px); border: 1px solid var(--border); border-radius: var(--radius-md, 10px); background: var(--bg-surface); box-shadow: var(--shadow-md, 0 6px 16px rgba(15, 23, 42, .12)); }',
  '.analytics-output-hub__menu-label { margin: var(--space-1, 4px) var(--space-2, 8px) 0; font-size: 12px; font-weight: 600; color: var(--text-secondary); }',
  '.analytics-output-hub button { border: 0; border-radius: 6px; background: transparent; color: var(--text-primary); font: inherit; font-size: 13px; line-height: 1.4; padding: var(--space-2, 8px); cursor: pointer; min-height: 36px; width: 100%; overflow-wrap: anywhere; text-align: left; }',
  '.analytics-output-hub button:hover:not(:disabled) { background: var(--bg-subtle, rgba(17, 124, 128, .08)); color: var(--accent, #117c80); }',
  '.analytics-output-hub button:focus-visible, .analytics-output-hub summary:focus-visible { outline: 2px solid var(--accent, #117c80); outline-offset: 2px; }',
  '.analytics-output-hub button:disabled { color: var(--text-secondary); opacity: .7; cursor: not-allowed; }',
  '.analytics-output-hub__summary { font-weight: 600 !important; }',
  '.analytics-output-hub__export-note { padding: var(--space-1, 4px) var(--space-2, 8px); font-size: 12px; }',
  '.analytics-output-hub__more { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--space-2, 8px) var(--space-4, 16px); flex: none; max-width: 100%; }',
  '.analytics-output-hub > .analytics-output-hub__help { margin: var(--space-3, 12px) 0 0; padding: var(--space-3, 12px) 0 0; border-top: 1px solid var(--border); border-radius: 0; background: transparent; min-width: 0; }',
  '.analytics-output-hub__help > summary { cursor: pointer; font-size: 13px; font-weight: 600; color: var(--text-secondary); }',
  '.analytics-output-hub__help-content { display: grid; gap: var(--space-3, 12px); margin-top: var(--space-3, 12px); overflow-wrap: anywhere; }',
  '.analytics-output-hub__glossary { display: grid; gap: var(--space-2, 8px); }',
  '.analytics-output-hub__glossary h3 { margin: 0; }',
  '.analytics-output-hub.analytics-output-hub--compact { padding: var(--space-2, 8px) var(--space-4, 16px); }',
  '.analytics-output-hub--compact .analytics-output-hub__heading { align-items: flex-end; justify-content: flex-end; }',
  '.analytics-output-hub--compact .analytics-output-hub__heading > :first-child { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
  '.analytics-output-hub--compact .analytics-output-hub__menu-panel { left: auto; right: 0; }',
  '.analytics-output-hub--compact > .analytics-output-hub__help { margin: var(--space-2, 8px) 0 0; padding: 0; border: 0; }',
  '.analytics-output-hub--compact .analytics-reading-guide__limit { flex-basis: 100%; font-weight: 400; }',
  '.analytics-output-hub.dashboard-page-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 18px; }',
  '.analytics-output-hub.dashboard-page-toolbar .dashboard-toolbar-context { display: flex; flex-direction: column; gap: 2px; flex: 1 1 280px; min-width: 0; }',
  '.analytics-output-hub.dashboard-page-toolbar .dashboard-scope-value { display: block; }',
  '.analytics-output-hub.dashboard-page-toolbar .analytics-reading-guide__limit { flex: 0 1 auto; }',
  '.analytics-output-hub.dashboard-page-toolbar .dashboard-toolbar-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; flex: none; margin-left: auto; position: relative; }',
  '.analytics-output-hub.dashboard-page-toolbar .analytics-output-hub__help { margin: 0; padding: 0; border: 0; background: transparent; }',
  '.analytics-output-hub--overview { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--space-4, 16px); border-radius: 16px; padding: var(--space-4, 16px) var(--space-6, 24px); }',
  '.analytics-output-hub--overview > .analytics-output-hub__heading, .analytics-output-hub--overview > .analytics-output-hub__readings { grid-column: 1 / -1; }',
  '.analytics-output-hub--overview h2 { font-size: 28px; font-weight: 700; color: #0f2a3f; }',
  '.analytics-output-hub--overview .analytics-output-hub__evidence { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
  '.analytics-output-hub--overview .analytics-output-hub__menu > summary { min-width: 220px; justify-content: center; border-color: #1570a6; color: #1570a6; font-size: 15px; font-weight: 500; }',
  '.analytics-output-hub--overview .analytics-output-hub__readings { gap: 0; margin: var(--space-2, 8px) 0 var(--space-3, 12px); }',
  '.analytics-output-hub--overview .analytics-output-hub__reading { border-left: 0; padding: 0 var(--space-6, 24px) 0 0; }',
  '.analytics-output-hub--overview .analytics-output-hub__reading + .analytics-output-hub__reading { border-left: 1px solid var(--border); padding: 0 0 0 var(--space-6, 24px); }',
  '.analytics-output-hub--overview dt { font-size: 16px; font-weight: 500; color: #1570a6; margin: 0; }',
  '.analytics-output-hub__headline { display: block; font-size: 30px; line-height: 1.2; font-weight: 800; color: #0f2a3f; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
  '.analytics-output-hub__note { display: block; margin-top: var(--space-1, 4px); font-size: 15px; color: var(--text-secondary); }',
  '.analytics-output-hub__footnote { margin: 0; padding-top: var(--space-3, 12px); border-top: 1px solid var(--border); font-size: 13px; color: var(--text-secondary); }',
  '.analytics-output-hub--overview > .analytics-output-hub__help { margin-top: 0; text-align: right; }',
  '.analytics-output-hub--overview > .analytics-output-hub__help > summary { color: #1570a6; }',
  '.analytics-output-hub--overview > .analytics-output-hub__help[open] { grid-column: 1 / -1; text-align: left; border-top: 0; }',
  '@media (max-width: 700px) { .analytics-output-hub--overview { padding: var(--space-4, 16px); } .analytics-output-hub--overview .analytics-output-hub__reading, .analytics-output-hub--overview .analytics-output-hub__reading + .analytics-output-hub__reading { padding: 0; border-left: 0; } .analytics-output-hub--overview .analytics-output-hub__reading + .analytics-output-hub__reading { margin-top: var(--space-3, 12px); padding-top: var(--space-3, 12px); border-top: 1px solid var(--border); } .analytics-output-hub--overview .analytics-output-hub__menu > summary { min-width: 0; width: 100%; } .analytics-output-hub--overview .analytics-output-hub__more, .analytics-output-hub--overview .analytics-output-hub__menu { width: 100%; } .analytics-output-hub__headline { font-size: 26px; } }',
  '@media (max-width: 700px) { .analytics-output-hub { padding: var(--space-4, 16px); } .analytics-output-hub h2 { font-size: 18px; } .analytics-output-hub__heading { flex-direction: column; gap: var(--space-2, 8px); } .analytics-output-hub__more { justify-content: flex-start; flex: 1 1 auto; } .analytics-output-hub__menu-panel, .analytics-output-hub--compact.dashboard-page-toolbar .analytics-output-hub__menu-panel { left: 0; right: auto; } .analytics-output-hub__readings { grid-template-columns: 1fr; gap: var(--space-3, 12px); } .analytics-output-hub button { min-height: 44px; } .analytics-output-hub.dashboard-page-toolbar .dashboard-toolbar-actions { margin-left: 0; justify-content: flex-start; } }',
].join('\n')

const installations = new WeakMap<HTMLElement, () => void>()

const ANALYTICS_GLOSSARY = [
  ['Sales scope', 'Recorded sales from January 2017 to September 2026. NDA contract lines and lines without a product are excluded (decisions 026 and 029), so totals are not complete company revenue.'],
  ['WAPE', 'Total absolute prediction error divided by total absolute actual sales, expressed as a percentage; lower is better.'],
  ['Bias', 'Mean prediction minus actual in target units: positive means overforecast, negative means underforecast.'],
  ['Approval pending', 'The required reviewer has not recorded acceptance; technical checks alone do not grant approval.'],
  ['Last observed value', 'A baseline that repeats the latest recorded value available at the forecast origin.'],
] as const

/** Explain existing outputs; never calculate replacement measures or activate models. */
const PAGE_TOOLBAR_SCOPE: Partial<Record<string, { label: string; value: string }>> = {
  territory: { label: 'Area coverage', value: 'Sales rankings by delivery area' },
  forecast: { label: 'Forecast scope', value: 'Company and regional sales outlook' },
  inventory: { label: 'Planning scope', value: 'Stock review and purchase scenarios' },
  'seasonal-outlook': { label: 'Planning context', value: 'Disease, weather & regional health outlook' },
  data: { label: 'Data source', value: 'Serving warehouse status & review gates' },
  'sales-data': { label: 'Sales ledger', value: 'Filtered source records & matching totals' },
  'weather-validation': { label: 'Weather checks', value: 'Provider observations, proxies & coverage' },
}

export function installAnalyticsOutputHub(root: HTMLElement) {
  installations.get(root)?.()
  const style = document.createElement('style')
  style.dataset.analyticsOutputStyle = 'true'
  style.textContent = ANALYTICS_OUTPUT_HUB_STYLE
  document.head.append(style)
  let disposed = false
  let frame = 0
  const bindings: Array<{ hub: HTMLElement; dispose: () => void; refresh: () => void }> = []
  const refreshByPage = new Map<HTMLElement, () => void>()
  const pendingRefreshes = new Set<() => void>()
  const visible = (element: HTMLElement | null): element is HTMLElement =>
    Boolean(element?.isConnected && !element.closest('[hidden], [aria-hidden="true"]') && element.getClientRects().length)
  // A closed disclosure still has layout rects, so a finding inside one is not "displayed".
  // Exports stay reachable from there: they act on the current panel state, not on what is on screen.
  const displayed = (element: HTMLElement | null): element is HTMLElement => visible(element) && element.checkVisibility()
  const sourceReady = () => !disposed && root.dataset.sourceState === 'ready'
  const setText = (element: HTMLElement, value: string) => {
    if (element.textContent !== value) element.textContent = value
  }
  const setDisabled = (button: HTMLButtonElement, value: boolean) => {
    if (button.disabled !== value) button.disabled = value
  }

  for (const definition of TAB_ANALYTICS_PRESENTATION) {
    const page = root.querySelector<HTMLElement>('#page-' + definition.page)
    if (!page) continue
    const compact = definition.page !== 'overview'
    const toolbarScope = PAGE_TOOLBAR_SCOPE[definition.page]
    const hub = document.createElement('section')
    hub.className = 'analytics-output-hub'
    hub.classList.toggle('dashboard-scope-toolbar', compact && definition.page !== 'revenue' && definition.page !== 'products')
    hub.classList.toggle('analytics-output-hub--compact', compact)
    hub.classList.toggle('analytics-output-hub--overview', definition.page === 'overview')
    hub.dataset.analyticsTab = definition.page
    const title = document.createElement('h2')
    title.id = 'analyticsOutputTitle-' + definition.page
    title.textContent = definition.question
    hub.setAttribute('aria-labelledby', title.id)
    const evidence = document.createElement('p')
    evidence.className = 'analytics-output-hub__evidence'
    evidence.textContent = definition.evidence
    const scope = document.createElement('p')
    scope.className = 'analytics-output-hub__scope'
    scope.textContent = definition.scope
    const readings = document.createElement('dl')
    readings.className = 'analytics-output-hub__readings'
    const fields = definition.readings.map(reading => {
      const item = document.createElement('div')
      item.className = 'analytics-output-hub__reading'
      const label = document.createElement('dt')
      label.textContent = reading.label
      const value = document.createElement('dd')
      value.dataset.analyticsReadout = reading.label
      value.setAttribute('aria-live', 'polite')
      item.append(label, value)
      readings.append(item)
      const headline = reading.headline ? document.createElement('strong') : null
      const note = reading.headline ? document.createElement('span') : null
      if (headline && note) {
        headline.className = 'analytics-output-hub__headline'
        note.className = 'analytics-output-hub__note'
        value.append(headline, note)
      }
      return { reading, value, headline, note }
    })
    const menu = document.createElement('details')
    menu.className = 'analytics-output-hub__menu'
    const menuTitle = document.createElement('summary')
    menuTitle.textContent = toolbarScope ? 'Exports' : 'Exports and links'
    const actions = document.createElement('div')
    actions.className = 'analytics-output-hub__menu-panel'
    actions.setAttribute('role', 'group')
    actions.setAttribute('aria-label', definition.name + ' outputs')
    menu.append(menuTitle, actions)
    const summaryButton = document.createElement('button')
    summaryButton.type = 'button'
    summaryButton.className = 'analytics-output-hub__summary'
    summaryButton.dataset.analyticsSummary = definition.page
    summaryButton.textContent = 'Download displayed summary'
    actions.append(summaryButton)
    const outputButtons = definition.outputs.map(output => {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.analyticsNativeOutput = output.selector
      button.textContent = /^(Export|Download)\b/.test(output.label) ? output.label : 'Export ' + output.label
      actions.append(button)
      return { output, button }
    })
    const note = document.createElement('p')
    note.className = 'analytics-output-hub__export-note'
    note.textContent = 'The summary captures displayed text. Use each source-specific export for full values, identities and method details.'
    actions.append(note)
    const jumpLabel = document.createElement('p')
    jumpLabel.className = 'analytics-output-hub__menu-label'
    jumpLabel.textContent = 'Go to'
    actions.append(jumpLabel)
    const sectionButtons = definition.sections.map(section => {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.analyticsSection = section.selector
      button.textContent = section.label
      actions.append(button)
      return { section, button }
    })
    // Reuse the page guide so its evidence tags and limit remain visible in one header.
    const readingGuide = page.querySelector<HTMLDetailsElement>(':scope > [data-analytics-reading]')
    const guidePosition = readingGuide?.nextSibling
    const guideWasOpen = readingGuide?.open ?? false
    const details = readingGuide ?? document.createElement('details')
    details.classList.add('analytics-output-hub__help')
    const detailsTitle = details.querySelector<HTMLElement>(':scope > summary') ?? document.createElement('summary')
    const previousHelpLabel = detailsTitle.getAttribute('aria-label')
    if (!readingGuide) detailsTitle.setAttribute('aria-label', 'Help for ' + definition.name)
    const guideMore = detailsTitle.querySelector<HTMLElement>('.analytics-reading-guide__more')
    const previousMoreText = guideMore?.textContent ?? ''
    if (guideMore) guideMore.textContent = 'Help'
    else detailsTitle.textContent = 'Help'
    if (!readingGuide) details.append(detailsTitle)
    details.open = false
    const interpretation = document.createElement('p')
    interpretation.textContent = definition.interpretation
    const detailsPanel = document.createElement('div')
    detailsPanel.className = 'analytics-output-hub__help-content'
    detailsPanel.append(scope, interpretation)
    details.append(detailsPanel)
    const glossary = document.createElement('section')
    glossary.id = 'analyticsGlossary-' + definition.page
    glossary.className = 'analytics-output-hub__glossary'
    const glossaryTitle = document.createElement('h3')
    glossaryTitle.textContent = 'Key terms'
    glossary.append(glossaryTitle)
    for (const [term, meaning] of ANALYTICS_GLOSSARY) {
      const line = document.createElement('p')
      const label = document.createElement('strong')
      label.textContent = term + ': '
      label.title = meaning
      line.append(label, meaning)
      glossary.append(line)
    }
    detailsPanel.append(glossary)
    const guideTypes = toolbarScope ? detailsTitle.querySelector('.analytics-reading-guide__types') : null
    const guideLimit = toolbarScope ? detailsTitle.querySelector('.analytics-reading-guide__limit') : null
    const helpPanel = toolbarScope ? document.createElement('div') : null
    if (helpPanel) {
      helpPanel.className = 'dashboard-toolbar-help-panel'
      helpPanel.append(...Array.from(details.childNodes).filter(node => node !== detailsTitle))
      details.append(helpPanel)
    }
    const heading = document.createElement('div')
    heading.className = 'analytics-output-hub__heading'
    const headingText = document.createElement('div')
    headingText.append(evidence, title)
    const more = document.createElement('div')
    more.className = 'analytics-output-hub__more'
    more.append(menu)
    heading.append(headingText, more)
    hub.append(heading)
    // Keep summary readouts available without repeating the owning page's result on load.
    if (!['inventory', 'forecast'].includes(definition.page)) {
      (compact ? detailsPanel : hub).append(readings)
    }
    if (definition.footnote) {
      const footnote = document.createElement('p')
      footnote.className = 'analytics-output-hub__footnote'
      footnote.textContent = definition.footnote
      hub.append(footnote)
    }
    const ledgerScope = definition.page === 'sales-data'
      ? page.querySelector<HTMLElement>(':scope > .sales-scope-ledger')
      : null
    const ledgerScopeNext = ledgerScope?.nextSibling ?? null
    if (toolbarScope) {
      const context = document.createElement('div')
      context.className = 'dashboard-toolbar-context'
      const label = document.createElement('span')
      label.className = 'dashboard-scope-label'
      label.textContent = toolbarScope.label
      const value = document.createElement('span')
      value.className = 'dashboard-scope-value'
      value.textContent = toolbarScope.value
      context.append(label, value)
      if (ledgerScope) context.append(ledgerScope)
      if (guideLimit) context.append(guideLimit)
      if (guideTypes) detailsPanel.prepend(guideTypes)
      const toolbarActions = document.createElement('div')
      toolbarActions.className = 'dashboard-toolbar-actions'
      toolbarActions.append(heading, details)
      hub.classList.add('dashboard-page-toolbar')
      hub.prepend(context, toolbarActions)
    } else hub.append(details)
    if (definition.page === 'overview') page.append(hub)
    else page.prepend(hub)
    // The diagnostic shortcut is a page action, so it belongs with the other page actions.
    const shortcut = page.querySelector<HTMLButtonElement>(':scope > [data-diagnostic-shortcut]')
    if (shortcut) actions.append(shortcut)

    const collect = () => fields.map(({ reading }) => {
      const pick = (selectors: string[]) => selectors.map(selector => page.querySelector<HTMLElement>(selector)).find(reading.includeCollapsed ? visible : displayed)
      const read = (element: HTMLElement | undefined) => element?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
      const detail = read(pick(reading.selectors))
      // A headline alone is not a readout: it needs its coverage or month-pair note.
      const head = reading.headline && detail ? read(pick(reading.headline)) : ''
      return { label: reading.label, head, detail, text: [head, detail].filter(Boolean).join(' · ') }
    })
    const exportVisible = (target: HTMLButtonElement | null, selector: string): target is HTMLButtonElement =>
      target !== null && (visible(target) || (definition.page === 'forecast' && selector === '#forecastExport'
        && Boolean(page.querySelector('#forecastOutlookPanel:not([hidden])'))))
    const refresh = () => {
      if (!hub.isConnected || disposed) return
      const ready = sourceReady()
      const current = ready ? collect() : []
      const loading = (!ready && root.dataset.sourceState !== 'unavailable') || current.some(item => /^Loading\b/i.test(item.text))
      fields.forEach(({ value, headline, note }, index) => {
        const fallback = ready ? 'No current readout in this panel yet. Use the controls below.' : loading ? 'Loading (can take up to a minute)' : 'Source unavailable. Reload to retry.'
        if (headline && note) {
          setText(headline, current[index]?.head ?? '')
          headline.hidden = !current[index]?.head
          setText(note, current[index]?.detail || fallback)
        } else setText(value, current[index]?.text || fallback)
      })
      hub.setAttribute('aria-busy', String(loading))
      setDisabled(summaryButton, !ready || loading || !current.some(item => item.text))
      summaryButton.title = summaryButton.disabled ? (loading ? 'Export disabled while source evidence loads.' : 'Export disabled: no displayed evidence.') : 'Download the displayed findings and their limitations.'
      setText(note, loading ? 'Exports disabled while source evidence loads.' : !ready ? 'Exports disabled: source evidence is unavailable.' : 'The summary captures displayed text. Use each source-specific export for full values, identities and method details.')
      for (const { output, button } of outputButtons) {
        const target = page.querySelector<HTMLButtonElement>(output.selector)
        const enabled = ready && exportVisible(target, output.selector) && !target.disabled && target.getAttribute('aria-disabled') !== 'true'
        setDisabled(button, !enabled)
        button.title = enabled ? 'Use the existing output and its current controls.' : 'Open the relevant output panel and load its evidence first.'
      }
      for (const { section, button } of sectionButtons) setDisabled(button, !ready || !page.querySelector(section.selector))
    }
    const click = (event: Event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('button')
      if (!button || button.disabled || !hub.contains(button) || !sourceReady()) return
      const native = button.dataset.analyticsNativeOutput
      if (native) {
        const target = page.querySelector<HTMLButtonElement>(native)
        if (exportVisible(target, native) && !target.disabled && target.getAttribute('aria-disabled') !== 'true') {
          menu.open = false
          menuTitle.focus()
          target.click()
        }
        return
      }
      const section = button.dataset.analyticsSection
      if (section) {
        const target = page.querySelector<HTMLElement>(section)
        if (!target) return
        if (definition.page === 'forecast') page.dispatchEvent(new CustomEvent('medshield:reveal-forecast', { detail: target }))
        const panel = target.closest<HTMLElement>('[role="tabpanel"][hidden]')
        if (panel) page.querySelector<HTMLButtonElement>(`[role="tab"][aria-controls="${panel.id}"]`)?.click()
        for (let closed = target.closest('details:not([open])'); closed; closed = target.closest('details:not([open])')) (closed as HTMLDetailsElement).open = true
        menu.open = false
        target.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
        const focusTarget = target instanceof HTMLDetailsElement
          ? target.querySelector<HTMLElement>(':scope > summary') ?? target
          : target
        if (focusTarget === target && !target.hasAttribute('tabindex')) target.tabIndex = -1
        focusTarget.focus({ preventScroll: true })
        return
      }
      if (!button.dataset.analyticsSummary) {
        menu.open = false
        return
      }
      const current = collect()
      if (!current.some(item => item.text)) return
      const snapshot = {
        schema_version: 'medshield_displayed_tab_summary_v1',
        tab: definition.name,
        captured_at: new Date().toLocaleString('en-PH', { timeZone: 'Asia/Manila' }),
        timezone: 'Asia/Manila',
        evidence_type: definition.evidence,
        scope_note: definition.scope,
        displayed_readouts: current.filter(item => item.text).map(({ label, text }) => ({ label, text })),
        interpretation: definition.interpretation,
        provenance_note: note.textContent,
        source_identity: null,
        source_identity_note: 'Use the source-specific export for its source/run/assumption identities.',
        // G11: point every reader of this summary to the authoritative native exports. Identities are not inferred here:
        // each native export carries its own source/release, so the summary never claims one common release.
        native_outputs: definition.outputs.map(output => {
          const target = page.querySelector<HTMLButtonElement>(output.selector)
          const available = exportVisible(target, output.selector) && !target.disabled && target.getAttribute('aria-disabled') !== 'true'
          return {
            label: output.label,
            control_id: output.selector.replace(/^#/, ''),
            available_at_capture: available,
            unavailable_reason: available ? null : target ? 'Panel not loaded or export disabled when the summary was captured.' : 'Export control not present on this page.',
            source_identity: null,
          }
        }),
        native_outputs_note: 'Values and source identities are authoritative only in these native exports. Panels on one page can use different source cutoffs.',
        approval_granted_by_export: false,
      }
      const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'medshield-' + definition.page + '-displayed-summary.json'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
      menu.open = false
      menuTitle.focus()
    }
    hub.addEventListener('click', click)
    const closeOverlays = (event: Event) => {
      for (const overlay of [menu, details]) {
        if (!overlay.open) continue
        if (event instanceof KeyboardEvent) {
          if (event.key !== 'Escape') continue
          const focused = document.activeElement
          overlay.open = false
          // Focus falls to the body after a click on a disabled item; other controls keep theirs.
          if (overlay.contains(focused) || focused === document.body) overlay.querySelector<HTMLElement>(':scope > summary')?.focus()
        } else if (!overlay.contains(event.target as Node)) {
          overlay.open = false
        }
      }
    }
    document.addEventListener('click', closeOverlays)
    document.addEventListener('keydown', closeOverlays)
    bindings.push({ hub, refresh, dispose: () => {
      hub.removeEventListener('click', click)
      document.removeEventListener('click', closeOverlays)
      document.removeEventListener('keydown', closeOverlays)
      if (shortcut?.isConnected) page.prepend(shortcut)
      if (ledgerScope?.isConnected) {
        page.insertBefore(ledgerScope, ledgerScopeNext?.parentNode === page ? ledgerScopeNext : null)
      }
      if (readingGuide) {
        if (guideTypes) detailsTitle.prepend(guideTypes)
        if (guideLimit) detailsTitle.insertBefore(guideLimit, guideMore)
        detailsPanel.remove()
        if (helpPanel) helpPanel.replaceWith(...Array.from(helpPanel.childNodes))
        readingGuide.classList.remove('analytics-output-hub__help')
        readingGuide.open = guideWasOpen
        if (guideMore) guideMore.textContent = previousMoreText
        if (previousHelpLabel === null) detailsTitle.removeAttribute('aria-label')
        else detailsTitle.setAttribute('aria-label', previousHelpLabel)
        page.insertBefore(readingGuide, guidePosition?.parentNode === page ? guidePosition : null)
      }
      hub.remove()
    } })
    refreshByPage.set(page, refresh)
  }
  const schedule = (refresh?: () => void) => {
    if (disposed) return
    if (refresh) pendingRefreshes.add(refresh)
    else bindings.forEach(binding => pendingRefreshes.add(binding.refresh))
    if (frame) return
    frame = window.requestAnimationFrame(() => {
      frame = 0
      const current = [...pendingRefreshes]
      pendingRefreshes.clear()
      current.forEach(update => update())
    })
  }
  const observer = new MutationObserver(records => {
    // Page-local findings and controls cannot change another page's companion.
    // Source/root changes remain global; navigation dirties both departing and arriving pages.
    for (const target of new Set(records.map(record => record.target))) {
      const element = target instanceof Element ? target : target.parentElement
      if (element?.closest('.analytics-output-hub')) continue
      const page = element?.closest<HTMLElement>('.page')
      const refresh = page ? refreshByPage.get(page) : undefined
      schedule(refresh)
      if (!refresh) return
    }
  })
  observer.observe(root, {
    subtree: true, childList: true, characterData: true, attributes: true,
    attributeFilter: ['class', 'hidden', 'disabled', 'aria-disabled', 'data-source-state', 'open'],
  })
  bindings.forEach(binding => binding.refresh())
  const dispose = () => {
    if (disposed) return
    disposed = true
    observer.disconnect()
    if (frame) window.cancelAnimationFrame(frame)
    pendingRefreshes.clear()
    refreshByPage.clear()
    bindings.forEach(binding => binding.dispose())
    style.remove()
    if (installations.get(root) === dispose) installations.delete(root)
  }
  installations.set(root, dispose)
  return dispose
}
