/** Activity coverage is a count of observed months, not proof of complete reporting. */
export function overviewDescriptiveSummary(
  rows: Array<{ period?: unknown; revenue?: unknown; missing?: unknown; evidence?: unknown }>,
  selectedMonths: string[],
) {
  const eligibleMonths = [...new Set(selectedMonths)]
    .filter(period => /^\d{4}-(0[1-9]|1[0-2])$/.test(period)).sort()
  const allowed = new Set(eligibleMonths)
  const totals = new Map<string, number>()
  for (const row of rows) {
    const period = String(row.period || '').slice(0, 7)
    if (!allowed.has(period) || row.missing || row.evidence === 'estimate'
      || row.evidence === 'unavailable' || row.revenue == null || row.revenue === '') continue
    const revenue = Number(row.revenue)
    if (!Number.isFinite(revenue)) continue
    totals.set(period, (totals.get(period) || 0) + revenue)
  }
  const averages = Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, '0')
    const observations = [...totals.entries()].filter(([period]) => period.slice(5, 7) === month)
    return {
      month,
      count: observations.length,
      revenue: observations.length
        ? observations.reduce((sum, [, value]) => sum + value, 0) / observations.length : null,
    }
  })
  const years = [...new Set(eligibleMonths.map(period => period.slice(0, 4)))]
  const coverage = years.map(year => {
    const periods = eligibleMonths.filter(period => period.startsWith(year + '-'))
    const observed = periods.filter(period => totals.has(period)).length
    return { year, observed, unavailable: periods.length - observed, total: periods.length }
  })
  return { months: [...totals.entries()].sort(([first], [second]) => first.localeCompare(second)).map(([period, revenue]) => ({ period, revenue })), averages, coverage }
}

/** Compare only observed monthly pairs; a nonpositive prior total has no percentage. */
export function overviewMatchedGrowth(
  currentRows: Array<{ period?: unknown; revenue?: unknown; missing?: unknown; evidence?: unknown }>,
  priorRows: Array<{ period?: unknown; revenue?: unknown; missing?: unknown; evidence?: unknown }>,
) {
  const observed = (rows: typeof currentRows) => rows.filter(row => !row.missing
    && row.evidence !== 'estimate' && row.evidence !== 'unavailable'
    && /^\d{4}-\d{2}$/.test(String(row.period)) && row.revenue != null
    && row.revenue !== '' && Number.isFinite(Number(row.revenue)))
  const current = observed(currentRows)
  const prior = new Map(observed(priorRows).map(row => [String(row.period), Number(row.revenue)]))
  const pairs = current.flatMap(row => {
    const period = String(row.period)
    const previousPeriod = String(Number(period.slice(0, 4)) - 1) + period.slice(4)
    return prior.has(previousPeriod) ? [{ period, current: Number(row.revenue), previous: prior.get(previousPeriod)! }] : []
  })
  const currentTotal = pairs.reduce((sum, row) => sum + row.current, 0)
  const previousTotal = pairs.reduce((sum, row) => sum + row.previous, 0)
  const matchedMonths = pairs.map(row => row.period).sort()
  return { count: pairs.length, available: current.length, current: currentTotal, previous: previousTotal,
    matchedMonths,
    rate: pairs.length && previousTotal > 0 ? (currentTotal - previousTotal) / previousTotal * 100 : null }
}

export const OVERVIEW_ANALYTICS_SCRIPT = `const overviewDescriptiveSummary = ${overviewDescriptiveSummary.toString()};\nconst overviewMatchedGrowth = ${overviewMatchedGrowth.toString()};` + String.raw`
let overviewTrendMeasure = 'both';

function renderOverviewTrendSelection() {
  const canvas = document.getElementById('overviewBaselineChart');
  const chart = canvas && Chart.getChart(canvas);
  const card = canvas?.closest('.chart-card');
  if (!chart || !card) return;
  if (typeof overviewSectorData !== 'undefined' && overviewSectorData) {
    renderOverviewTrendComparison(chart, card);
    return;
  }
  let select = document.getElementById('overviewTrendMeasureSelect');
  if (!select) {
    const control = document.createElement('label');
    control.className = 'descriptive-measure-control';
    control.innerHTML = 'Show <select id="overviewTrendMeasureSelect"><option value="sales">Net sales</option><option value="profit">Gross profit</option><option value="both">Sales and gross profit</option></select>';
    card.querySelector('.chart-header').append(control);
    select = control.querySelector('select');
    select.addEventListener('change', () => { overviewTrendMeasure = select.value; renderOverviewTrendSelection(); });
    const finding = document.createElement('p'); finding.id = 'overviewTrendReading'; finding.className = 'analytical-finding'; finding.setAttribute('aria-live', 'polite');
    const values = document.createElement('details'); values.id = 'overviewTrendSummary'; values.className = 'chart-method';
    const heading = document.createElement('summary'); heading.textContent = 'Trend summary and reading notes';
    values.append(heading, finding);
    card.querySelector('.chart-wrap').after(values);
    const cue = document.createElement('p'); cue.id = 'overviewTrendReadCue'; cue.className = 'analytical-review-prompt';
    values.append(cue);
  }
  const daily = descriptiveUsesDailyGrain();
  if (daily) overviewTrendMeasure = 'sales';
  select.value = overviewTrendMeasure;
  select.disabled = daily;
  const visibleValues = [];
  chart.data.datasets.forEach((dataset, index) => {
    const profit = dataset.label.includes('Gross Profit');
    const visible = overviewTrendMeasure === 'both' || (overviewTrendMeasure === 'profit' ? profit : !profit);
    chart.setDatasetVisibility(index, visible);
    if (visible) visibleValues.push(...dataset.data.filter(value => value != null && Number.isFinite(Number(value))).map(Number));
  });
  const axisTitle = overviewTrendMeasure === 'both' ? 'Sales and gross profit (₱)' : overviewTrendMeasure === 'profit' ? 'Gross profit (₱)' : 'Net sales (₱)';
  chart.options.scales.y = diagnosticAxis(visibleValues, axisTitle, 'left', true);
  chart.options.plugins.legend.display = chart.data.datasets.filter((_, index) => chart.isDatasetVisible(index)).length > 1;
  // The selector controls visibility, bounds and narrative together. The legend is a key.
  chart.options.plugins.legend.labels.filter = item => chart.isDatasetVisible(item.datasetIndex);
  chart.options.plugins.legend.onClick = () => {};
  chart.update('none');
  const rows = getDescriptiveDisplayRows();
  const describe = (metric, name) => {
    const observed = rows.filter(row => row.evidence === 'actual' && row[metric] != null && Number.isFinite(Number(row[metric])));
    if (!observed.length) return 'No recorded ' + name + ' in this selection; estimates cannot establish an observed trend.';
    const first = observed[0], last = observed[observed.length - 1];
    if (observed.length === 1) return 'Only one period has recorded ' + name + ' (' + descriptivePointLabel(first.period) + '): ' + formatCurrency(first[metric]) + '. More observations are needed to describe movement.';
    if (descriptiveYearNeedsCoverageNote(first.period) || descriptiveYearNeedsCoverageNote(last.period)) return 'Recorded ' + name + ' totals: ' + descriptivePointLabel(first.period) + ' ' + formatCurrency(first[metric]) + '; ' + descriptivePointLabel(last.period) + ' ' + formatCurrency(last[metric]) + '. Totals use client-provided records; compare years using matched recorded months.';
    const change = Number(last[metric]) - Number(first[metric]);
    return 'From ' + descriptivePointLabel(first.period) + ' to ' + descriptivePointLabel(last.period) + ', recorded ' + name + (change > 0 ? ' rose by ' : change < 0 ? ' fell by ' : ' was unchanged at ') + formatCurrency(change === 0 ? first[metric] : Math.abs(change)) + '.';
  };
  document.getElementById('overviewTrendReading').textContent = overviewTrendMeasure === 'both'
    ? describe('revenue', 'sales') + ' ' + describe('income', 'gross profit')
    : overviewTrendMeasure === 'profit' ? describe('income', 'gross profit') : describe('revenue', 'sales');
  document.getElementById('overviewTrendReadCue').textContent = (daily ? 'Daily detail shows sales only. ' : 'Both measures use the same peso scale. ')
    + (typeof overviewSectorData!=='undefined'&&overviewSectorData?'Observed records only; unavailable gaps stay blank. ':'Dashed sections and triangles are gap estimates; unavailable gaps stay blank. ')+'Endpoint change does not imply continuous growth or explain a cause.';
  const title = card.querySelector('.chart-title');
  const titleText = title && Array.from(title.childNodes).find(node => node.nodeType === 3);
  if (titleText) titleText.textContent = overviewTrendMeasure === 'profit' ? 'How did gross profit change? ' : overviewTrendMeasure === 'both' ? 'How did sales and gross profit change? ' : 'How did sales change? ';
  canvas.setAttribute('aria-label', axisTitle + ' over ' + descriptivePeriodLabel() + '; observed values and labeled gap estimates');
}

function renderOverviewPredictiveSummary() {
  const output = document.getElementById('overview-predictive-output');
  const limit = document.getElementById('overview-predictive-limit');
  if (!output || !limit) return;
  const forecastCanvas = document.getElementById('overviewForecastChart');
  const hasPlot = forecastCanvas && Boolean(Chart.getChart(forecastCanvas));
  if (forecastCanvas) forecastCanvas.closest('.overview-inline-chart').hidden = !hasPlot;
  if (hasPlot) Chart.getChart(forecastCanvas).resize();
  const empty = document.getElementById('overview-predictive-empty');
  if (empty) empty.hidden = hasPlot;
  const loaded = typeof forecastValidationData !== 'undefined' && forecastValidationData;
  const loading = typeof forecastValidationState !== 'undefined' && forecastValidationState === 'loading';
  output.setAttribute('aria-busy', String(loading));
  const tileResult = document.getElementById('overview-predictive-result');
  if (tileResult) ['outlookValue','outlookPeriod','outlookUnit','outlookStatus','outlookScope'].forEach(key => delete tileResult.dataset[key]);
  const status = document.getElementById('forecastStatus').textContent;
  let errorNote = '';
  if (loaded) {
    const modelSelect = document.getElementById('forecastModel');
    const result = loaded.views[document.getElementById('forecastHorizon').value]?.models?.[modelSelect.value];
    const points = (result?.candidate_estimates?.length ? result.candidate_estimates : result?.forecast) || [];
    const estimated = points.filter(point => typeof point.prediction === 'number' && Number.isFinite(point.prediction)).length;
    const metrics = result?.metrics;
    if (tileResult) tileResult.textContent = points.length ? estimated + ' of ' + points.length + ' months estimated' : 'No estimates';
    const modelName = modelSelect.selectedOptions?.[0]?.textContent?.trim() || modelSelect.value;
    output.textContent = modelName + ' · ' + (Number.isFinite(metrics?.wape) ? 'Historical error ' + metrics.wape.toLocaleString('en-PH', {maximumFractionDigits: 1}) + '%' : 'Historical error unavailable');
    if (Number.isFinite(metrics?.wape)) errorNote = 'Past forecasts missed by ' + metrics.wape.toLocaleString('en-PH', {maximumFractionDigits: 1})
      + '% of the observed total (' + (metrics.n ?? 0) + ' scored observations checked). Historical WAPE; future accuracy is not established. ';
  } else {
    if (tileResult) tileResult.textContent = loading ? 'Loading estimates' : 'Estimates unavailable';
    output.textContent = status;
  }
  if (empty) empty.textContent = loading ? 'Loading (can take up to a minute)' : loaded ? 'No numerical evidence for this chart.' : status;
  const labels = hasPlot ? Chart.getChart(forecastCanvas).data.labels : [];
  const range = labels?.length ? 'Preview: ' + labels[0] + ' – ' + labels.at(-1) + ' (' + labels.length + ' calendar months). ' : '';
  limit.textContent = errorNote + range + 'Overview filters do not change the Forecast Modeling scope. The preview shows up to 18 months. ' + (loaded
    ? document.getElementById('forecastStatus').textContent
    : 'No approved published forecast is established by this overview. Research and baseline estimates require separate model acceptance.');
  if (loaded) {
    const model = document.getElementById('forecastModel').value;
    const horizon = document.getElementById('forecastHorizon').value;
    const result = loaded.views[horizon]?.models?.[model];
    const approved = loaded.status === 'published' && loaded.publication_status === 'approved' && loaded.run_id && loaded.release_id;
    const estimates = approved ? [] : result?.candidate_estimates || [];
    const first = (estimates.length ? estimates : result?.forecast || []).find(point => typeof point.prediction === 'number' && Number.isFinite(point.prediction));
    if (first && tileResult) {
      tileResult.dataset.outlookValue = String(first.prediction);
      tileResult.dataset.outlookPeriod = String(first.period);
      tileResult.dataset.outlookUnit = loaded.scope.unit;
      tileResult.dataset.outlookStatus = estimates.length ? 'Unpublished baseline estimate' : approved ? 'Published prediction' : 'Unapproved prediction';
      tileResult.dataset.outlookScope = loaded.scope.sector || 'selected forecast';
    }
    if (first) limit.textContent += ' First available ' + (estimates.length ? 'unpublished baseline estimate' : approved ? 'published prediction' : 'unapproved prediction')
      + ': ' + first.period + ' · ' + first.prediction.toLocaleString('en-PH', { maximumFractionDigits: 2 }) + ' ' + loaded.scope.unit + '.';
  }
}

function renderOverviewAnalyticsSections(page, summary) {
  let sections = document.getElementById('overviewAnalyticsSections');
  if (!sections) {
    sections = document.createElement('div');
    sections.id = 'overviewAnalyticsSections';
    sections.className = 'overview-analytics-grid';
    for (const [key, title, question, chartLabel, action] of [
      ['descriptive', 'Recorded sales', 'What happened?', 'View monthly sales', 'Explore current metrics and trends'],
      ['diagnostic', 'Largest monthly change', 'What changed, and what needs investigation?', 'View sales changes', 'Investigate recorded change'],
      ['predictive', 'Sales outlook', 'What could happen next?', 'View forecast evidence', 'Review forecasts'],
      ['prescriptive', 'Before planning', 'What should we review or do next?', 'Review sales coverage', 'Review planning assumptions']
    ]) {
      const card = document.createElement('section');
      card.className = 'chart-card overview-analytics-card';
      card.setAttribute('aria-labelledby', 'overview-' + key + '-title');
      const triggerId = 'overview-' + key + '-chart-toggle';
      const detail = document.createElement('section');
      detail.className = 'chart-card overview-analytics-detail';
      detail.id = 'overview-' + key + '-detail';
      detail.hidden = true;
      detail.setAttribute('aria-labelledby', triggerId);

      card.innerHTML = '<h2 id="overview-' + key + '-title">' + title + '</h2>'
        + '<p class="overview-tile-result" id="overview-' + key + '-result"></p>'
        + '<p class="overview-analytics-output" id="overview-' + key + '-output"></p>'
        + '<button type="button" class="overview-analytics-toggle" id="' + triggerId + '" aria-expanded="false" aria-controls="' + detail.id + '">' + chartLabel + '</button>';
      detail.innerHTML = '<p class="overview-analytics-question">' + question + '</p>'
        + '<div class="overview-inline-chart" hidden><canvas id="' + (key === 'predictive' ? 'overviewForecastChart' : 'overview-' + key + '-chart') + '" role="img" aria-label="' + title + ' analytics chart; scope and interpretation below"></canvas></div>'
        + '<p class="overview-inline-empty" id="overview-' + key + '-empty" role="status">Source evidence unavailable for this chart.</p>'
        + '<div class="overview-analytics-notes"><strong>Scope and interpretation</strong><p class="overview-analytics-limit" id="overview-' + key + '-limit"></p></div>'
        + '<div class="overview-analytics-actions"><button type="button" class="overview-analytics-action">' + (key === 'predictive' ? 'Open full Forecast' : action) + '</button></div>';

      if (key === 'prescriptive') {
        const tile = document.createElement('div');
        tile.className = 'overview-coverage-tile';
        tile.innerHTML = '<p id="overview-coverage-count" style="font-size:24px;font-weight:700;margin:16px 0 8px"></p><progress id="overview-prescriptive-chart" aria-label="Selected elapsed months with sales records" style="width:100%;height:10px;accent-color:#1E3A5F"></progress><p>Observed sales records; this does not certify complete reporting.</p>';
        detail.querySelector('.overview-inline-chart').replaceWith(tile);
        detail.querySelector('.overview-inline-empty').remove();
      }

      const actions = detail.querySelector('.overview-analytics-actions');
      actions.querySelector('button').addEventListener('click', () => {
        if (key === 'descriptive') {
          document.getElementById('overviewBaselineChart')?.closest('.chart-card')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
          document.getElementById('overviewTrendMeasureSelect')?.focus({ preventScroll: true });
        } else if (key === 'diagnostic') {
          openDiagnosticDrilldown();
        } else {
          const destination = key === 'predictive' ? 'forecast' : 'inventory';
          const nav = page.closest('.medshield-root')?.querySelector('.nav-item[onclick*="\'' + destination + '\'"]');
          showPage(destination, nav);
        }
      });
      if (key === 'predictive') {
        const load = document.createElement('button');
        load.type = 'button'; load.className = 'overview-analytics-action'; load.textContent = 'Refresh forecast chart';
        load.addEventListener('click', () => window.dispatchEvent(new CustomEvent('medshield:forecast-change')));
        actions.append(load);
      }

      const trigger = card.querySelector('button');
      trigger.addEventListener('click', () => {
        const previous = sections.querySelector('.overview-analytics-toggle[aria-expanded="true"]');
        if (previous) {
          document.getElementById(previous.getAttribute('aria-controls')).hidden = true;
          previous.setAttribute('aria-expanded', 'false');
        }
        if (previous === trigger) return;
        detail.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        const canvas = detail.querySelector('canvas');
        if (canvas) requestAnimationFrame(() => Chart.getChart(canvas)?.resize());
      });
      // Keep the panel next in keyboard order. The grid places it after the card's visual row.
      sections.append(card, detail);
    }
    const details = document.createElement('details');
    details.id = 'overviewAnalyticsDetails';
    details.className = 'dashboard-supporting-evidence';
    const label = document.createElement('summary');
    label.textContent = 'Explore sales, forecasts and planning';
    details.append(label, sections);
    page.querySelector('.overview-decision-kpis').after(details);
    if (typeof renderForecastValidation === 'function') renderForecastValidation();
  }
  const output = key => document.getElementById('overview-' + key + '-output');
  const result = key => document.getElementById('overview-' + key + '-result');
  const limit = key => document.getElementById('overview-' + key + '-limit');
  const monthName = period => new Date(Date.UTC(Number(period.slice(0, 4)), Number(period.slice(5, 7)) - 1, 1)).toLocaleString('en-PH', { month: 'short', timeZone: 'UTC' });
  const monthSpan = (from, to) => from.slice(0, 4) === to.slice(0, 4) ? monthName(from) + ' to ' + monthName(to) + ' ' + to.slice(0, 4) : monthName(from) + ' ' + from.slice(0, 4) + ' to ' + monthName(to) + ' ' + to.slice(0, 4);
  const observed = summary.months.length;
  const total = summary.coverage.reduce((sum, row) => sum + row.total, 0);
  const missing = total - observed;
  const scope = (typeof overviewBuyerSector === 'undefined' ? 'All' : overviewBuyerSector) + ' · ' + descriptivePeriodLabel();
  result('descriptive').textContent = observed ? document.getElementById('kpiOverviewTotalRevenue').textContent : 'Unavailable';
  output('descriptive').textContent = observed
    ? observed + ' of ' + total + ' months recorded'
    : 'Recorded metrics unavailable for this selection.';
  limit('descriptive').textContent = scope + '. Trends, gross margin and coverage below use the selected financial scope; estimates are excluded.';

  // Compare adjacent closed months only: a gap or an open month is not a change.
  const closed = summary.months.filter(row => row.period < descriptivePhtDate().slice(0, 7)).sort((a, b) => a.period.localeCompare(b.period));
  const monthIndex = period => Number(period.slice(0, 4)) * 12 + Number(period.slice(5, 7));
  const changes = closed.slice(1).flatMap((row, index) => monthIndex(row.period) - monthIndex(closed[index].period) === 1
    ? [{ from: closed[index], to: row, change: row.revenue - closed[index].revenue }] : []);
  const largest = changes.sort((a, b) => Math.abs(b.change) - Math.abs(a.change))[0];
  const draw = (key, labels, datasets, axis, hasValues) => {
    const canvas = document.getElementById('overview-' + key + '-chart');
    canvas.closest('.overview-inline-chart').hidden = !hasValues;
    document.getElementById('overview-' + key + '-empty').hidden = hasValues;
    if (!hasValues) { Chart.getChart(canvas)?.destroy(); return; }
    canvas.setAttribute('aria-label', key === 'diagnostic' ? 'Adjacent closed-month net-sales changes in pesos. Missing months excluded; not verified causes.'
      : 'Observed monthly net sales in pesos; missing months remain gaps.');
    createChart(canvas.id, { type: key === 'descriptive' ? 'line' : 'bar', data: { labels, datasets },
      options: { responsive: true, maintainAspectRatio: false, animation: false, spanGaps: false,
        plugins: { legend: { display: false } },
        datasets: { bar: { maxBarThickness: 48 } },
        scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 6, maxRotation: 0 } },
          y: { beginAtZero: true, title: { display: true, text: axis } } } } });
  };
  const periods = summary.coverage.flatMap(row => Array.from({length: 12}, (_, index) => row.year + '-' + String(index + 1).padStart(2, '0')))
    .filter(period => descriptivePeriodIncludes(period) && !descriptiveIsFuturePeriod(period));
  const sales = new Map(summary.months.map(row => [row.period, row.revenue]));
  draw('descriptive', periods, [{ label: 'Observed net sales (₱)', data: periods.map(period => sales.get(period) ?? null), borderColor: '#1E3A5F', backgroundColor: '#1E3A5F', pointRadius: 2, tension: 0 }], 'Net sales (₱)', observed > 0);
  const chronological = [...changes].sort((a, b) => a.to.period.localeCompare(b.to.period));
  draw('diagnostic', chronological.map(row => row.to.period), [{ label: 'Change vs preceding month (₱)', data: chronological.map(row => row.change), backgroundColor: chronological.map(row => row.change < 0 ? '#B45309' : '#1E3A5F'), borderRadius: 3 }], 'Change (₱)', changes.length > 0);
  document.getElementById('overview-coverage-count').textContent = observed + ' of ' + total + ' months observed';
  const coverageBar = document.getElementById('overview-prescriptive-chart');
  coverageBar.max = total || 1;
  coverageBar.value = observed;
  coverageBar.setAttribute('aria-valuetext', observed + ' of ' + total + ' months observed');
  coverageBar.hidden = !total;
  document.getElementById('overview-prescriptive-chart').setAttribute('aria-description', 'Data-readiness review only; not an inventory allocation or procurement recommendation.');
  result('diagnostic').textContent = largest ? (largest.change > 0 ? '+' : '') + formatCurrency(largest.change) : 'No comparison';
  output('diagnostic').textContent = largest
    ? monthSpan(largest.from.period, largest.to.period)
    : 'No adjacent closed-month observations to compare in this selection.';
  output('diagnostic').title = largest ? 'Adjacent closed months ' + largest.from.period + ' → ' + largest.to.period : '';
  limit('diagnostic').textContent = scope + '. This localizes a recorded change, not its business cause. Investigate itemized product and area contributions; contract amounts cannot establish itemized drivers. Partial boundary months can affect comparisons.';

  renderOverviewPredictiveSummary();

  result('prescriptive').textContent = !observed ? 'No recorded sales'
    : missing > 0 ? missing + (missing === 1 ? ' month' : ' months') + ' without records' : 'All selected months recorded';
  output('prescriptive').textContent = !observed
    ? 'Restore source evidence or select a period with recorded sales'
    : missing > 0 ? 'Check coverage before planning'
    : 'Validate stock, supplier, lead-time and expiry inputs before planning';
  limit('prescriptive').textContent = 'Review guidance based on selected coverage, not an optimized order. Prescriptive Planning has its own scope and entered assumptions. Scenarios do not authorize procurement or execute purchases.';
}

function installOverviewDecisionLayout(page) {
  const grid = page.querySelector('.kpi-grid');
  if (!grid || document.getElementById('kpiOverviewGrossProfit')) return;
  const revenueCard = document.getElementById('kpiOverviewTotalRevenue')?.closest('.kpi-card');
  if (!revenueCard) return;
  grid.replaceChildren(revenueCard);
  revenueCard.querySelector('.kpi-sub')?.remove();
  revenueCard.querySelector('.kpi-tag')?.remove();
  revenueCard.querySelector('.kpi-icon-badge')?.remove();
  grid.classList.add('overview-decision-kpis');
  revenueCard.querySelector('.kpi-label').textContent = 'Net sales';
  for (const [id, title, note] of [
    ['GrossProfit', 'Gross profit', 'Before operating expenses'],
    ['MatchedGrowth', 'Change vs last year', 'Matched observations only'],
    ['ObservationCoverage', 'Sales record coverage', 'Months with sales / selected months']
  ]) {
    const card = document.createElement('section'); card.className = 'kpi-card';
    card.innerHTML = '<div class="kpi-label">'+title+'</div><div class="kpi-value" id="kpiOverview'+id+'">Unavailable</div><p class="overview-kpi-note" id="overview'+id+'Note">'+note+'</p>';
    grid.append(card);
  }
  const status = document.createElement('footer'); status.id = 'overviewPublicationStrip';
  status.className = 'overview-publication-strip'; status.setAttribute('aria-label', 'Evidence and publication status');
  status.innerHTML = '<span data-financial-status><strong>Sales</strong> · Candidate</span><span class="kpi-card-forecast"><strong>Forecast</strong> · Unpublished</span><span><strong>Planning</strong> · Scenarios only</span><details><summary>Publication limits</summary><p data-publication-limits>Sales approval is being checked. Historical disease and weather context is available in Sales Diagnostics. Forecast publication and operational planning retain their separate requirements.</p></details>';
  grid.after(status);
  for (const title of ['Evidence and publication status', 'Planning review', 'Model Publication Status', 'Active Decision Focus']) {
    const heading = Array.from(page.querySelectorAll('.chart-title')).find(node => node.textContent.trim() === title);
    const card = heading?.closest('.chart-card'); const parent = card?.parentElement;
    if (card) card.remove();
    if (parent?.classList.contains('chart-grid-2') && !parent.children.length) parent.remove();
  }
}

function renderOverviewDecisionSummary(page, summary, source, selectedMonths) {
  installOverviewDecisionLayout(page);
  const approved = page.closest('.medshield-root')?.dataset.financialPublication === 'approved';
  page.querySelector('[data-financial-status]').textContent = approved ? 'Sales · Financial scope approved' : 'Sales · Candidate';
  page.querySelector('[data-publication-limits]').textContent = (approved
    ? 'Descriptive financial reporting is approved. Product identity and derived mappings retain their separate review status. '
    : 'Sales business approval is pending. ') + 'Historical DOH and PAGASA observations and NASA POWER monthly proxies are available in Sales Diagnostics. Forecast research remains unpublished; external model joins require a separate supported methodology. Planning uses reviewed scenario assumptions and does not execute purchases.';
  page.querySelector('#kpiOverviewTotalRevenue').closest('.kpi-card').querySelector('.kpi-label').textContent = 'Net sales';
  if (page.closest('.medshield-root')?.dataset.analyticalScope === 'itemized_product_sales') {
    page.querySelector('[data-financial-status]').textContent = 'Sales · Original itemized records';
    page.querySelector('[data-publication-limits]').textContent = 'Itemized product sales only. Contracts without product details and unmatched replacement rows are excluded. These are not complete company totals. Earlier stored forecasts and STL require reevaluation on this corrected population. Product units and planning inputs retain their separate review requirements.';
    page.querySelector('#kpiOverviewTotalRevenue').closest('.kpi-card').querySelector('.kpi-label').textContent = 'Itemized net sales';
  }
  const finance=DATA.release?.financial_scope;
  if(finance) {
    page.querySelector('[data-financial-status]').textContent='Financial scope · '+finance.label;
    page.querySelector('[data-publication-limits]').textContent=finance.note+' Product, area, diagnostic and model analyses retain their itemized population and independent acceptance requirements.';
    page.querySelector('#kpiOverviewTotalRevenue').closest('.kpi-card').querySelector('.kpi-label').textContent=finance.unreconciled?'Recorded net amount — unreconciled':finance.id==='contracts'?'Recorded contract net amount':'Itemized net sales';
    page.querySelector('#kpiOverviewGrossProfit').closest('.kpi-card').querySelector('.kpi-label').textContent=finance.unreconciled?'Supported gross profit — unreconciled':finance.id==='contracts'?'Supported contract gross profit':'Gross profit';
  }
  const observed = getDescriptiveMonthlyRows().filter(row => !descriptiveIsFuturePeriod(row.period) && row.revenue != null && Number.isFinite(Number(row.revenue)));
  const independentProfit = typeof overviewSectorData !== 'undefined' && overviewSectorData;
  const profitRows = independentProfit ? getDescriptiveSourceRows().filter(row => descriptivePeriodIncludes(row.period)
    && !descriptiveIsFuturePeriod(row.period) && row.income != null && Number.isFinite(Number(row.income))) : observed;
  const hasProfit = independentProfit ? profitRows.length > 0 : observed.length > 0 && observed.every(row => row.income != null && Number.isFinite(Number(row.income)));
  const scopeLabel = (independentProfit ? overviewBuyerSector + ' · ' : '') + descriptivePeriodLabel();
  const salesNote = document.getElementById('overviewRevenueEvidence');
  if (salesNote) {
    const existing = salesNote.textContent || '';
    const estimateStart = existing.indexOf('Gap estimate:');
    salesNote.textContent = scopeLabel + ' · ' + (estimateStart >= 0 ? existing.slice(estimateStart) : 'Recorded net sales; gap estimates excluded');
  }
  document.getElementById('kpiOverviewTotalRevenue').textContent = observed.length ? formatCurrency(observed.reduce((sum,row)=>sum+Number(row.revenue),0)) : 'No observations';
  document.getElementById('kpiOverviewGrossProfit').textContent = hasProfit
    ? formatCurrency(profitRows.reduce((sum,row) => sum + Number(row.income),0)) : 'Unavailable';
  document.getElementById('overviewGrossProfitNote').textContent = hasProfit
    ? scopeLabel + ' · Before operating expenses · ' + profitRows.length + (independentProfit ? ' periods with eligible profit; sales coverage may differ' : ' observed source periods')
    : 'Complete profit values are required for all observed sales periods.';
  const elapsed = summary.coverage.reduce((sum,row) => sum + row.total,0);
  const count = summary.coverage.reduce((sum,row) => sum + row.observed,0);
  document.getElementById('kpiOverviewObservationCoverage').textContent = elapsed ? count + ' of ' + elapsed : 'Unavailable';
  const latestRecorded = summary.months.at(-1)?.period;
  const coverageNote = document.getElementById('overviewObservationCoverageNote');
  coverageNote.replaceChildren();
  const coverageBasis = document.createElement('span'); coverageBasis.className = 'overview-kpi-basis';
  coverageBasis.textContent = elapsed ? 'months with sales records' : 'No elapsed months in this selection';
  const coverageDetail = document.createElement('span'); coverageDetail.className = 'overview-kpi-detail';
  coverageDetail.textContent = (elapsed ? (elapsed-count) + (elapsed-count === 1 ? ' month' : ' months') + ' without sales records · ' : '') + (latestRecorded ? 'latest ' + latestRecorded + ' · ' : '') + 'completeness not confirmed';
  coverageNote.append(coverageBasis, coverageDetail);
  if (elapsed) {
    const meter = document.createElement('span'); meter.className = 'overview-kpi-meter'; meter.setAttribute('role', 'img');
    meter.setAttribute('aria-label', count + ' of ' + elapsed + ' elapsed months recorded');
    const fill = document.createElement('span'); fill.style.width = (count / elapsed * 100).toFixed(1) + '%'; meter.append(fill);
    coverageNote.prepend(meter);
  }
  const priorSource = descriptivePeriod === 'custom'
    ? descriptiveCustomMonthlyRows(shiftIsoYear(customDateStart,-1), shiftIsoYear(customDateEnd,-1)) : dashboardMonthlyRows();
  // A current-month snapshot may be partial; do not compare it to last year's full month.
  const closedRows = source.filter(row => String(row.period) < descriptivePhtDate().slice(0,7));
  const latestYear = closedRows.map(row => String(row.period).slice(0,4)).sort().at(-1);
  // All-time totals have no single prior year. Give this card an explicit latest-year scope.
  const growthRows = descriptivePeriod === 'all' ? closedRows.filter(row => String(row.period).startsWith(latestYear + '-')) : closedRows;
  const growth = overviewMatchedGrowth(growthRows, priorSource);
  const growthValue = document.getElementById('kpiOverviewMatchedGrowth');
  const growthNote = document.getElementById('overviewMatchedGrowthNote');
  growthValue.closest('.kpi-card').querySelector('.kpi-label').textContent = descriptivePeriod === 'all' ? 'Latest-year sales growth' : 'Sales growth vs prior year';
  growthValue.textContent = growth.rate == null ? 'Unavailable'
    : (growth.rate > 0 ? '+' : '') + growth.rate.toFixed(1) + '%';
  const comparisonScope = descriptivePeriod === 'all' ? (latestYear ? latestYear + ' vs ' + (Number(latestYear)-1) + ' · ' : '') : 'Selected dates vs one year earlier · ';
  growthNote.textContent = comparisonScope + growth.count + '/' + growth.available + ' observed month pairs matched · ' + (growth.count ? formatCurrency(growth.previous) + ' → ' + formatCurrency(growth.current) + ' (' + (growth.current-growth.previous > 0 ? '+' : '') + formatCurrency(growth.current-growth.previous) + ')' : 'No prior-year matches')
      + (growth.count && growth.previous <= 0 ? '. Percentage requires positive prior sales.' : '') + '. Open current month and estimates excluded.' + (descriptivePeriod === 'custom' ? ' Boundary months use selected dates only.' : '');
  let basis = document.getElementById('overviewMatchedGrowthBasis');
  if (!basis) {
    basis = document.createElement('p'); basis.id = 'overviewMatchedGrowthBasis'; basis.className = 'overview-kpi-basis';
    growthValue.after(basis);
  }
  const matchedFirst = growth.matchedMonths[0], matchedLast = growth.matchedMonths.at(-1);
  const monthShort = period => new Date(Date.UTC(Number(period.slice(0, 4)), Number(period.slice(5, 7)) - 1, 1)).toLocaleString('en-PH', { month: 'short', timeZone: 'UTC' });
  const sameYearSpan = matchedFirst && matchedFirst.slice(0, 4) === matchedLast.slice(0, 4);
  const spanText = year => matchedFirst.slice(5) === matchedLast.slice(5) ? monthShort(matchedFirst) + ' ' + year : monthShort(matchedFirst) + '–' + monthShort(matchedLast) + ' ' + year;
  basis.replaceChildren(sameYearSpan ? spanText(matchedLast.slice(0, 4)) + ' vs ' + spanText(String(Number(matchedLast.slice(0, 4)) - 1))
    : descriptivePeriod === 'all' ? 'vs. the same recorded months last year' : 'vs. the same dates one year earlier');
  if (growth.available) { const matchedCount = document.createElement('span'); matchedCount.className = 'overview-kpi-matched'; matchedCount.textContent = ' · ' + growth.count + ' of ' + growth.available + ' months matched'; basis.append(matchedCount); }
  let comparisonMonths = document.getElementById('overviewComparisonMonths');
  if (!comparisonMonths) {
    comparisonMonths = document.createElement('details');
    comparisonMonths.id = 'overviewComparisonMonths';
    const title = document.createElement('summary');
    title.textContent = 'Month pairs';
    comparisonMonths.append(title, document.createElement('p'), document.createElement('p'));
    basis.after(comparisonMonths);
  }
  if (growthNote.parentElement !== comparisonMonths) { growthNote.classList.add('overview-kpi-detail'); comparisonMonths.querySelector('summary').after(growthNote); }
  const matched = new Set(growth.matchedMonths);
  const excluded = selectedMonths.filter(period => (!latestYear || descriptivePeriod !== 'all' || period.startsWith(latestYear + '-')) && !matched.has(period));
  const [includedText, excludedText] = comparisonMonths.querySelectorAll('p:not(#overviewMatchedGrowthNote)');
  includedText.textContent = 'Matched months: ' + (growth.matchedMonths.join(', ') || 'None');
  excludedText.textContent = 'Excluded months: ' + (excluded.join(', ') || 'None');
}

// The page's own Export CSV button (same element, id and handler) lives in the header beside Filters.
function overviewAdoptExport() {
  const exportButton = document.getElementById('overviewTrendExport');
  const actions = document.querySelector('#overviewPageHeader .overview-page-actions');
  if (!exportButton || !actions || exportButton.parentElement === actions) return;
  exportButton.classList.add('overview-export-button');
  actions.insertBefore(exportButton, document.getElementById('overviewFiltersButton'));
}

// One Filters button for the shared filter panel; the active scope stays visible while it is closed.
function renderOverviewHeader(summary, selectedMonths) {
  const filters = document.getElementById('filterBar');
  if (!filters?.parentElement) return;
  let header = document.getElementById('overviewPageHeader');
  if (!header) {
    header = document.createElement('header');
    header.id = 'overviewPageHeader';
    header.className = 'overview-page-header';
    let title = document.getElementById('overviewWelcomeHeading');
    if (!title) { title = document.createElement('h1'); title.id = 'overviewWelcomeHeading'; title.textContent = 'Recorded sales overview'; }
    title.classList.remove('overview-welcome'); title.classList.add('overview-page-title');
    const scope = document.createElement('p'); scope.id = 'overviewScopeSummary'; scope.className = 'overview-scope-summary';
    scope.setAttribute('aria-live', 'polite'); scope.setAttribute('aria-label', 'Active filters');
    const heading = document.createElement('div'); heading.className = 'overview-page-heading'; heading.append(title, scope);
    const actions = document.createElement('div'); actions.className = 'overview-page-actions';
    const button = document.createElement('button'); button.type = 'button'; button.id = 'overviewFiltersButton'; button.className = 'overview-filters-button';
    button.setAttribute('aria-controls', 'filterBar'); button.setAttribute('aria-expanded', 'false');
    button.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" width="16" height="16"><path d="M1.5 2.5h13l-5 6v4.5l-3 1.5v-6z" fill="currentColor"/></svg><span>Filters</span>';
    const approval = document.createElement('p'); approval.id = 'overviewApprovalStatus'; approval.className = 'overview-approval-status';
    actions.append(approval, button);
    header.append(heading, actions);
    filters.before(header);
    filters.dataset.overviewCollapsed = 'true';
    const setOpen = open => { button.setAttribute('aria-expanded', String(open)); filters.dataset.overviewCollapsed = String(!open); };
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      setOpen(open);
      if (open) [...filters.querySelectorAll('select, input, button')].find(control => !control.disabled && control.getClientRects().length)?.focus();
    });
    filters.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !dashboardPageIsActive('overview') || button.getAttribute('aria-expanded') !== 'true') return;
      setOpen(false); button.focus();
    });
  }
  const sector = typeof overviewBuyerSector === 'undefined' ? 'All' : overviewBuyerSector;
  const finance = DATA.release?.financial_scope;
  const contracts = !finance ? 'Contract scope unavailable' : finance.unreconciled ? finance.label
    : finance.id === 'contracts' ? 'Contracts only' : finance.id === 'itemized' ? 'Contracts excluded' : finance.label;
  const monthLabel = period => new Date(Date.UTC(Number(period.slice(0, 4)), Number(period.slice(5, 7)) - 1, 1)).toLocaleString('en-PH', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const latest = summary.months.at(-1)?.period;
  const first = selectedMonths[0], last = latest && selectedMonths.length && latest < selectedMonths.at(-1) ? latest : selectedMonths.at(-1);
  const dates = descriptivePeriod === 'custom' || !first || !last ? descriptivePeriodLabel() : monthLabel(first) + '–' + monthLabel(last);
  const parts = [sector === 'All' ? 'All buyers' : sector + ' buyers', contracts, dates];
  if (typeof comparisonMode !== 'undefined' && comparisonMode === 'yoy') parts.push('Year-over-year');
  const scope = document.getElementById('overviewScopeSummary');
  scope.replaceChildren(...parts.flatMap((part, index) => { const span = document.createElement('span'); span.textContent = part; return index ? [' · ', span] : [span]; }));
  const approved = document.querySelector('.medshield-root')?.dataset.financialPublication === 'approved';
  overviewAdoptExport();
  const approval = document.getElementById('overviewApprovalStatus');
  approval.dataset.state = approved ? 'approved' : 'pending';
  approval.textContent = approved ? 'Sales approved' : 'Approval pending';
}

// Publishes the figures the Monthly Overview needs, from the same rows, prior-year rows and coverage the page already uses.
// The shared layout draws monthly columns or the existing annual aggregation as a line; daily detail stays separate.
function overviewPublishMonthly(summary, selectedMonths) {
  let detail = { active: false };
  if (dashboardPageIsActive('overview') && !descriptiveUsesDailyGrain()) {
    const yearly = descriptiveUsesYearlyGrain();
    const source = new Map(getDescriptiveSourceRows().map(row => [String(row.period), row]));
    const rows = yearly ? selectedMonths.map(period => source.get(period) || {period, missing:true}) : getDescriptiveDisplayRows();
    const prior = yearly ? selectedMonths.map(period => source.get(String(Number(period.slice(0,4))-1)+period.slice(4))) : getDescriptivePriorDisplayRows();
    const recorded = row => Boolean(row) && !row.missing && row.evidence !== 'estimate' && row.evidence !== 'unavailable' && row.revenue != null && Number.isFinite(Number(row.revenue));
    const num = value => value != null && Number.isFinite(Number(value)) ? Number(value) : null;
    const openMonth = descriptivePhtDate().slice(0, 7);
    detail = {
      active: true,
      interval: yearly ? 'yearly' : 'monthly',
      years: yearly ? getDescriptiveDisplayRows().map(row => ({period:String(row.period), recorded:recorded(row), open:false,
        net:num(row.revenue), profit:num(row.income), basis:num(row.margin_revenue_basis), observedMonths:row.observed_months,
        priorPeriod:'', priorNet:null, priorProfit:null, priorBasis:null})) : undefined,
      periodMode: descriptivePeriod,
      sector: typeof overviewBuyerSector === 'undefined' ? 'All' : overviewBuyerSector,
      approved: document.querySelector('.medshield-root')?.dataset.financialPublication === 'approved',
      coverage: { recorded: summary.coverage.reduce((sum, row) => sum + row.observed, 0), elapsed: summary.coverage.reduce((sum, row) => sum + row.total, 0) },
      months: rows.map((row, index) => {
        const before = prior[index], ok = recorded(row), beforeOk = recorded(before);
        return { period: String(row.period), recorded: ok, open: String(row.period) >= openMonth,
          net: ok ? num(row.revenue) : null, profit: ok ? num(row.income) : null, basis: ok ? num(row.margin_revenue_basis) : null,
          priorPeriod: String(before?.period || ''), priorNet: beforeOk ? num(before.revenue) : null,
          priorProfit: beforeOk ? num(before.income) : null, priorBasis: beforeOk ? num(before.margin_revenue_basis) : null };
      }),
    };
  }
  window.dispatchEvent(new CustomEvent('medshield:overview-monthly', { detail }));
}

function renderOverviewAnalytics() {
  if (!dashboardPageIsActive('overview')) return;
  const page = document.getElementById('page-overview');
  let section = document.getElementById('overviewAnalyticalViews');
  if (!section) {
    section = document.createElement('section');
    section.id = 'overviewAnalyticalViews';
    section.className = 'overview-analytical-views';
    section.setAttribute('aria-label', 'Observed sales patterns and coverage');
    section.innerHTML = '<section id="overviewPatternDetails" class="chart-card" aria-labelledby="overviewPatternTitle"><h2 id="overviewPatternTitle" class="chart-title">Monthly averages and coverage</h2><div class="overview-descriptive-grid">'
      + '<section class="chart-card" id="overviewMonthAverageCard" aria-labelledby="overviewMonthAverageTitle"><div class="chart-header"><div><h2 class="chart-title" id="overviewMonthAverageTitle">Average net sales by month</h2><p class="chart-subtitle" id="overviewMonthAverageNote"></p></div></div><div class="chart-wrap overview-summary-chart"><canvas id="overviewMonthAverageChart" role="img" aria-label="Average observed net sales by calendar month; values and sample counts in the table below"></canvas></div><p id="overviewMonthAverageEmpty" class="overview-empty-note" role="status" hidden></p><details class="overview-chart-notes"><summary>Method and observed month counts</summary><p>Each bar is the mean of observed year-month net-sales totals in the selected period. Sample counts may differ. Zero and negative sales are retained; missing months and gap estimates are excluded. Partial-month totals can affect comparisons. This describes sales activity and does not establish recurring seasonality or disease effects. Display grain and Y/Y matching do not change this selected-scope summary.</p><div class="overview-summary-table"><table id="overviewMonthAverageTable" class="product-table" aria-label="Calendar-month average sales and observed sample counts"></table></div></details></section>'
      + '<section class="chart-card" id="overviewCoverageCard" aria-labelledby="overviewCoverageTitle"><div class="chart-header"><div><h2 class="chart-title" id="overviewCoverageTitle">Sales record coverage by year</h2><p class="chart-subtitle" id="overviewCoverageNote"></p></div></div><div class="chart-wrap overview-summary-chart"><canvas id="overviewCoverageChart" role="img" aria-label="Observed and unavailable months by year within the selected elapsed period; exact counts in the table below"></canvas></div><p id="overviewCoverageEmpty" class="overview-empty-note" role="status" hidden></p><details class="overview-chart-notes"><summary>Coverage denominator and values</summary><p>Each denominator counts calendar months intersecting the selected period through the current Philippine month. Future months are excluded. A month is observed when it has a finite source net-sales total, including zero or negative sales. Current and boundary months may be partial. These counts do not prove complete reporting within a month. Display grain and Y/Y matching do not change this selected-scope summary.</p><div class="overview-summary-table"><table id="overviewCoverageTable" class="product-table" aria-label="Observed and unavailable month counts with selected-period denominators"></table></div></details></section></div></section>'
      + '<div class="chart-card" id="overviewCalendarCard"><div class="chart-header"><div><h2 class="chart-title">Monthly sales calendar</h2><p class="chart-subtitle" id="overviewCalendarNote"></p></div></div><div id="overviewSalesCalendar"></div><p class="overview-calendar-key"><span><i data-kind="low"></i>Low &gt;₱0 and &lt;₱5M</span><span><i data-kind="mid"></i>Mid ₱5M–&lt;₱10M</span><span><i data-kind="high"></i>High ≥₱10M</span><span><i data-kind="zero">0</i>Zero</span><span><i data-kind="negative">−</i>Negative</span><span><i data-kind="missing">–</i>Missing</span><span><i data-kind="outside"></i>Outside period</span></p><p class="overview-calendar-note">Colour bands show sales amounts, not performance targets. Missing months have no recorded value.</p><details class="overview-chart-notes"><summary>How to read this calendar</summary><p>Monthly net sales use the same color scale across the selection. Darker cells show larger absolute amounts. Select a month for its value. Estimates are excluded. Gray cells have no observation in the selected scope. Partial months and coverage differences can affect comparisons; this is not a seasonality index. Display grain and Y/Y matching do not change this selected-scope calendar.</p><p id="overviewCalendarMethod"></p></details></div>'
      + '<section id="overviewProfitExplore" class="chart-card overview-profit-explore"><div class="chart-header"><div><h2 class="chart-title">Gross margin over time</h2><p class="chart-subtitle" id="overviewProfitNote"></p></div></div><div class="chart-wrap"><canvas id="overviewMarginChart" role="img" aria-label="Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below"></canvas></div><p id="overviewMarginLatest" class="overview-margin-latest"></p><details class="chart-method"><summary>Margin calculation, values and coverage</summary><p id="overviewProfitMethod" class="overview-chart-notes"></p><div class="overview-summary-table" tabindex="0" role="region" aria-label="Scrollable trend values"><table id="overviewTrendValues" class="product-table" aria-label="Selected sector trend values and coverage"></table></div></details></section>';
    page.append(section);
  }
  const monthlySource = descriptivePeriod === 'custom' ? descriptiveCustomMonthlyRows(customDateStart, customDateEnd) : dashboardMonthlyRows();
  const source = monthlySource.filter(row => descriptivePeriodIncludes(row.period)
    && !descriptiveIsFuturePeriod(row.period) && !row.missing && row.evidence !== 'estimate'
    && row.revenue != null && Number.isFinite(Number(row.revenue)));
  const years = [...new Set(descriptiveAxisPeriods().map(period => String(period).slice(0, 4)))]
    .filter(year => /^\d{4}$/.test(year) && !descriptiveIsFuturePeriod(year));
  const selectedMonths = years.flatMap(year => Array.from({length:12}, (_, index) => year + '-' + String(index + 1).padStart(2, '0')))
    .filter(period => descriptivePeriodIncludes(period) && !descriptiveIsFuturePeriod(period));
  const summary = overviewDescriptiveSummary(source, selectedMonths);
  renderOverviewDecisionSummary(page, summary, source, selectedMonths);
  renderOverviewHeader(summary, selectedMonths);
  renderOverviewAnalyticsSections(page, summary);
  overviewPublishMonthly(summary, selectedMonths);
  const trendCard = document.getElementById('overviewBaselineChart')?.closest('.chart-card');
  const analyticsDetails = document.getElementById('overviewAnalyticsDetails');
  const publicationStrip = document.getElementById('overviewPublicationStrip');
  if (trendCard && publicationStrip && publicationStrip.parentElement !== trendCard) trendCard.append(publicationStrip);
  // Moving a card that is already in place would detach it and drop focus from its controls.
  if (trendCard && analyticsDetails && analyticsDetails.previousElementSibling !== trendCard) analyticsDetails.before(trendCard);
  const months = new Map(summary.months.map(row => [row.period, row.revenue]));
  const calendar = document.getElementById('overviewSalesCalendar');
  calendar.replaceChildren();
  const max = Math.max(0, ...Array.from(months.values()).map(value => Math.abs(value)));
  const names = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const compactMoney = value => new Intl.NumberFormat('en-PH', {style:'currency',currency:'PHP',notation:'compact',maximumFractionDigits:1}).format(value);
  const NAVY = '#0F2A44', GRID = '#E2E8F0', BAR = '#6C97CF', BAR_PEAK = '#1F4E8C', RECORDED = '#23805B', MISSING = '#DDE3EC';
  const hatchPattern = (() => { const tile = document.createElement('canvas'); tile.width = tile.height = 8; const g = tile.getContext('2d'); if (!g) return '#F4F7FB';
    g.fillStyle = '#F4F7FB'; g.fillRect(0, 0, 8, 8); g.strokeStyle = '#B8C4D6'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 8); g.lineTo(8, 0); g.stroke(); return g.createPattern(tile, 'repeat') || '#F4F7FB'; })();
  const legendItem = (text, fill, stroke) => ({ text, fillStyle: fill, strokeStyle: stroke || fill, lineWidth: 1, pointStyle: 'rect', fontColor: NAVY });
  const drawSummary = (id, hasValues, configuration, emptyId, message) => {
    const canvas = document.getElementById(id);
    const wrap = canvas.closest('.chart-wrap');
    wrap.hidden = !hasValues;
    const empty = document.getElementById(emptyId); empty.hidden = hasValues; empty.textContent = hasValues ? '' : message;
    if (hasValues) createChart(id, configuration);
    else { const chart = Chart.getChart(canvas); if (chart) chart.destroy(); }
  };
  document.getElementById('overviewMonthAverageNote').textContent = months.size + ' recorded months · Estimates excluded';
  const averageValues = summary.averages.map(row => row.revenue);
  const peakAverage = averageValues.reduce((best, value, index) => value != null && (best < 0 || value > averageValues[best]) ? index : best, -1);
  drawSummary('overviewMonthAverageChart', months.size > 0, {
    type:'bar', data:{labels:names,datasets:[{label:'Average net sales (₱)',data:averageValues,backgroundColor:summary.averages.map((row,index)=>row.revenue == null ? BAR : row.revenue < 0 ? '#C0392B' : index === peakAverage ? BAR_PEAK : BAR),borderRadius:3}]},
    options: {
      responsive:true, maintainAspectRatio:false, animation:false,
      plugins: {legend:{display:true,position:'bottom',align:'start',onClick:()=>{},labels:{color:NAVY,usePointStyle:true,pointStyle:'rect',boxWidth:10,boxHeight:10,padding:12,font:{size:12},
        generateLabels:() => [legendItem('Average net sales', BAR), ...(peakAverage >= 0 ? [legendItem('Highest average · ' + ['January','February','March','April','May','June','July','August','September','October','November','December'][peakAverage], BAR_PEAK)] : [])]}},
        tooltip:{callbacks:{
        label:context=>context.raw == null ? 'No observed month' : 'Average: '+formatCurrency(context.raw),
        afterLabel:context=>summary.averages[context.dataIndex].count+' observed year-months'
      }}},
      scales: {x:{grid:{display:false},ticks:{color:NAVY,maxRotation:0,minRotation:0,autoSkip:false,font:{size:11}}},y:{beginAtZero:true,grid:{color:GRID},ticks:{callback:compactMoney,color:NAVY,maxTicksLimit:5},title:{display:true,text:'Net sales (₱)',color:NAVY}}}
    }
  }, 'overviewMonthAverageEmpty', 'No observed net sales in this selection. Missing months are excluded from averages.');
  document.getElementById('overviewMonthAverageTable').innerHTML = '<thead><tr><th scope="col">Calendar month</th><th scope="col">Mean net sales</th><th scope="col">Observed months</th></tr></thead><tbody>'+summary.averages.map((row,index)=>'<tr><th scope="row">'+names[index]+'</th><td>'+(row.revenue == null ? 'Unavailable' : formatCurrency(row.revenue))+'</td><td>'+row.count+'</td></tr>').join('')+'</tbody>';
  const selectedMonthCount = summary.coverage.reduce((sum,row)=>sum+row.total,0);
  const observedMonthCount = summary.coverage.reduce((sum,row)=>sum+row.observed,0);
  document.getElementById('overviewCoverageNote').textContent = observedMonthCount+' of '+selectedMonthCount+' elapsed months recorded';
  const recordedLabels = { id: 'overviewRecordedCounts', afterDatasetsDraw(chart) {
    const meta = chart.getDatasetMeta(0), ctx = chart.ctx; if (!meta || chart.getDatasetMeta(0).hidden) return;
    ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.font = '700 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    meta.data.forEach((bar, index) => { const value = chart.data.datasets[0].data[index]; if (value > 0 && Math.abs(bar.base - bar.y) >= 13) ctx.fillText(String(value), bar.x, (bar.y + bar.base) / 2); });
    ctx.restore(); } };
  drawSummary('overviewCoverageChart', selectedMonthCount > 0, {
    type:'bar', plugins:[recordedLabels], data:{labels:summary.coverage.map(row=>row.year+(row.year===descriptivePhtDate().slice(0,4)?' YTD':row.total<12?' · selected months':'')),datasets:[{label:'Recorded',data:summary.coverage.map(row=>row.observed),backgroundColor:RECORDED,borderRadius:2},{label:'Missing',data:summary.coverage.map(row=>row.unavailable),backgroundColor:MISSING,borderRadius:2},{label:'Outside period',data:summary.coverage.map(row=>Math.max(0, 12 - row.total)),backgroundColor:hatchPattern,borderColor:'#B8C4D6',borderWidth:1,borderRadius:2}]},
    options: {
      responsive:true, maintainAspectRatio:false, animation:false,
      plugins: {legend:{display:true,position:'bottom',align:'start',onClick:()=>{},labels:{color:NAVY,usePointStyle:true,pointStyle:'rect',boxWidth:10,boxHeight:10,padding:12,font:{size:12}}},tooltip:{callbacks:{afterLabel:context=>{
        const row=summary.coverage[context.dataIndex];return row.observed+' of '+row.total+' elapsed months recorded';
      }}}},
      scales: {x:{stacked:true,grid:{display:false},ticks:{maxRotation:0,minRotation:0,autoSkip:false,color:NAVY,font:{size:10},callback:function(value){const label=String(this.getLabelForValue(value)); const m=/^20(\d{2}) YTD$/.exec(label); return m?[m[1],'YTD']:label}}},y:{stacked:true,beginAtZero:true,max:12,grid:{color:GRID},ticks:{stepSize:3,color:NAVY},title:{display:true,text:'Months',color:NAVY}}}
    }
  }, 'overviewCoverageEmpty', 'No elapsed calendar months fall within this selection. Future months are excluded.');
  document.getElementById('overviewCoverageTable').innerHTML = '<thead><tr><th scope="col">Year</th><th scope="col">Observed</th><th scope="col">Unavailable</th><th scope="col">Selected elapsed months</th></tr></thead><tbody>'+summary.coverage.map(row=>'<tr><th scope="row">'+row.year+'</th><td>'+row.observed+'</td><td>'+row.unavailable+'</td><td>'+row.total+'</td></tr>').join('')+'</tbody>';
  const table = document.createElement('table');
  table.className = 'overview-heatmap';
  table.setAttribute('aria-label', 'Monthly net sales calendar. Colour bands show sales amounts, not performance targets.');
  const header = table.createTHead().insertRow();
  ['Year', ...names].forEach(name => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = name; header.append(th); });
  const body = table.createTBody();
  const BAND_MID = 5000000, BAND_HIGH = 10000000;
  let peakPeriod = null;
  months.forEach((value, period) => { if (peakPeriod === null || value > months.get(peakPeriod)) peakPeriod = period; });
  const detail = document.createElement('p'); detail.id = 'overviewCalendarValue'; detail.className = 'overview-heatmap-tip';
  detail.setAttribute('aria-live', 'polite'); detail.textContent = months.size ? 'Hover or focus a month to see its exact value or status.' : 'Try a period with observed sales.';
  years.forEach(year => {
    const tr = body.insertRow();
    const th = document.createElement('th'); th.scope = 'row'; th.textContent = descriptivePointLabel(year); tr.append(th);
    names.forEach((name, index) => {
      const period = year + '-' + String(index + 1).padStart(2, '0');
      const value = months.get(period);
      const outside = !descriptivePeriodIncludes(period) || descriptiveIsFuturePeriod(period);
      const cell = tr.insertCell();
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'overview-heatmap-cell';
      const caption = period + ': ' + (outside ? 'Outside the selected period' : value == null ? 'No observation in selected scope' : formatCurrency(value) + ' observed net sales');
      const kind = outside ? 'outside' : value == null ? 'missing' : value < 0 ? 'negative' : value === 0 ? 'zero' : value >= BAND_HIGH ? 'high' : value >= BAND_MID ? 'mid' : 'low';
      button.dataset.kind = kind;
      button.textContent = kind === 'zero' ? '0' : kind === 'negative' ? '−' : kind === 'missing' ? '–' : '';
      const peak = period === peakPeriod && !outside && value != null;
      if (peak) button.dataset.peak = 'true';
      button.title = caption + (peak ? ' · highest recorded month' : '');
      button.setAttribute('aria-label', caption);
      const show = () => { detail.textContent = caption + (peak ? ' · highest recorded month' : ''); };
      button.addEventListener('mouseenter', show); button.addEventListener('focus', show);
      button.onclick = () => {
        show();
        if (value != null && !outside) openDiagnosticDrilldown({ period, label: period });
      };
      cell.append(button);
    });
  });
  calendar.append(table);
  table.style.display = months.size ? '' : 'none';
  section.querySelector('.overview-calendar-key').style.display = months.size ? '' : 'none';
  calendar.append(detail);
  const highest = [...months.entries()].sort((a,b) => b[1] - a[1])[0];
  document.getElementById('overviewCalendarNote').textContent = highest
    ? 'Highest observed month: ' + highest[0] + ' · ' + formatCurrency(highest[1])
    : 'No observed monthly sales in this selection.';
  document.getElementById('overviewCalendarMethod').textContent = descriptivePeriodLabel() + '. Observed sales only; partial periods may affect comparisons.';

  const values = getDescriptiveDisplayRows();
  const rates = values.map(row=>typeof overviewPeriodMargin==='function'?overviewPeriodMargin(row):null);
  const count = rates.filter(value=>value!=null).length;
  const sector = typeof overviewBuyerSector==='undefined'?'All':overviewBuyerSector;
  document.getElementById('overviewProfitNote').textContent = sector+' · '+descriptivePeriodLabel()+' · '+count+'/'+values.length+' periods have an interpretable margin';
  document.getElementById('overviewProfitMethod').textContent = 'Gross profit ÷ net sales from the same margin-eligible records × 100, before operating expenses. Missing or nonpositive denominators stay unavailable. Signed adjustments are retained. Recorded-month coverage and selected dates remain visible; this does not explain a business cause.';
  const marginLabels = values.map(row=>descriptivePointLabel(row.period));
  const marginPartial = marginLabels.map(label=>/YTD/.test(String(label)));
  const RISE = '#23805B', FALL = '#C2413A';
  createChart('overviewMarginChart', {
    type:'line', data:{labels:marginLabels,datasets:[{label:'Gross margin (%)',data:rates,borderColor:NAVY,borderWidth:2.5,pointRadius:4.5,pointHoverRadius:6,pointBorderWidth:2,pointBorderColor:NAVY,
      pointBackgroundColor:context=>marginPartial[context.dataIndex]?'#FFFFFF':NAVY,tension:0,spanGaps:false,fill:false,
      segment:{borderColor:context=>context.p1.parsed.y>=context.p0.parsed.y?RISE:FALL}}]},
    options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{tooltip:{callbacks:{label:context=>context.raw==null?'Unavailable':Number(context.raw).toFixed(2)+'%'}},
      legend:{display:true,position:'top',align:'start',onClick:()=>{},labels:{color:NAVY,usePointStyle:true,pointStyle:'line',boxWidth:22,padding:12,font:{size:12},
        generateLabels:()=>[{text:'Increase',strokeStyle:RISE,fillStyle:RISE,lineWidth:3,pointStyle:'line',fontColor:NAVY},{text:'Decrease',strokeStyle:FALL,fillStyle:FALL,lineWidth:3,pointStyle:'line',fontColor:NAVY}]}}},
      scales:{x:{grid:{display:false},ticks:{color:NAVY,maxRotation:0,minRotation:0,autoSkip:false,font:{size:11},callback:function(value){return String(this.getLabelForValue(value)).replace(/^20(\d{2}) YTD$/, '$1 YTD')}}},y:{grid:{color:GRID},title:{display:true,text:'Gross margin (%)',color:NAVY},ticks:{color:NAVY,maxTicksLimit:6,callback:value=>Number(Number(value).toFixed(1)).toLocaleString('en-PH')+'%'}}}}
  });
  const latestMargin = (() => { for (let i = rates.length - 1; i >= 0; i--) if (rates[i] != null) return i; return -1; })();
  const marginLatest = document.getElementById('overviewMarginLatest');
  if (marginLatest) {
    marginLatest.replaceChildren();
    if (latestMargin >= 0) {
      const strong = document.createElement('strong'); strong.textContent = String(marginLabels[latestMargin]) + ' ≈' + Number(rates[latestMargin]).toFixed(0) + '%';
      const partialYear = marginPartial[latestMargin], yearKey = String(values[latestMargin].period).slice(0, 4);
      const recorded = [...months.keys()].filter(period => period.startsWith(yearKey + '-')).sort();
      const note = document.createElement('span');
      note.textContent = partialYear && recorded.length ? 'Partial year · ' + names[Number(recorded[0].slice(5, 7)) - 1] + '–' + names[Number(recorded.at(-1).slice(5, 7)) - 1] + ' ' + yearKey : '';
      if (partialYear) { const marker = document.createElement('i'); marker.className = 'overview-margin-hollow'; marker.setAttribute('aria-hidden', 'true'); marginLatest.append(marker); }
      marginLatest.append(note, strong);
    }
  }
  const marginTable=document.getElementById('overviewTrendValues'); marginTable.replaceChildren();
  const marginHeader=marginTable.createTHead().insertRow();
  ['Period','Sector','Net sales','Gross profit','Margin revenue basis','Gross margin','Coverage/status'].forEach(value=>{const th=document.createElement('th');th.scope='col';th.textContent=value;marginHeader.append(th);});
  const marginBody=marginTable.createTBody();
  values.forEach((row,index)=>{
    const tr=marginBody.insertRow();
    [descriptivePointLabel(row.period),sector,row.revenue==null?'Unavailable':formatCurrency(row.revenue),row.income==null?'Unavailable':formatCurrency(row.income),row.margin_revenue_basis==null?'Unavailable':formatCurrency(row.margin_revenue_basis),rates[index]==null?'Unavailable':rates[index].toFixed(2)+'%',(row.observed_months!=null?row.observed_months+'/12 observed months (sales) · ':'')+(row.profit_observed_months!=null?row.profit_observed_months+'/12 profit months · ':'')+(row.evidence||'unavailable')].forEach(value=>tr.insertCell().textContent=value);
  });
  if(typeof renderOverviewSectorScope==='function')renderOverviewSectorScope();
}
`

export const OVERVIEW_ANALYTICS_STYLE = `
#page-overview.active { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3, 12px); }
#page-overview > * { min-width: 0; margin-bottom: 0 !important; }
#page-overview .overview-analytics-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
#page-overview .overview-analytics-card { display: flex; flex-direction: column; align-items: stretch; gap: 8px; min-width: 0; margin: 0; padding: 16px; overflow-wrap: anywhere; }
.overview-analytics-card header { display: flex; flex-direction: column; gap: 6px; }
.overview-analytics-card h2 { margin: 0; font-size: 16px; line-height: 1.3; color: var(--text-primary); }
.overview-analytics-card p { margin: 0; line-height: 1.6; }
#page-overview .overview-inline-chart { position: relative; height: 240px; min-height: 240px; min-width: 0; margin: 8px 0; }
#page-overview .overview-inline-chart canvas { max-width: 100%; }
#page-overview .overview-inline-empty { display: flex; align-items: center; justify-content: center; min-height: 240px; padding: 24px; text-align: center; background: var(--bg-elevated, #F3F6FA); border: 1px dashed var(--border); border-radius: 8px; font-size: 13px; color: var(--text-secondary); }
#page-overview .overview-analytics-card [hidden] { display: none !important; }
.overview-analytics-notes { font-size: 12px; color: var(--text-secondary); line-height: 1.6; }
.overview-analytics-notes summary { cursor: pointer; font-weight: 600; }
.overview-analytics-notes p { padding-top: 8px; }
.overview-analytics-question { font-size: 12px; color: var(--text-secondary); }
.overview-chart-caption { font-size: 12px; color: var(--text-secondary); font-weight: 600; }
.overview-analytics-output { font-size: 14px; font-weight: 600; color: var(--text-primary); }
.overview-analytics-limit { font-size: 12px; color: var(--text-secondary); }
.overview-analytics-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; }
.overview-analytics-action { align-self: flex-start; padding: 10px 14px; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-surface); color: var(--text-primary); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; text-align: left; }
.overview-analytics-action:hover { border-color: var(--text-secondary); }
.overview-analytics-action:focus-visible { outline: 2px solid #D97706; outline-offset: 3px; }
#page-overview .overview-decision-kpis { gap: var(--space-3, 12px); grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
#page-overview .overview-decision-kpis .kpi-card { min-width: 0; padding: var(--space-3, 12px) var(--space-4, 16px); }
@media (max-width: 1231px) { #page-overview .overview-decision-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } }
#overviewAnalyticalViews { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; margin-bottom: 20px; }
#overviewAnalyticalViews > .chart-card { min-width: 0; min-height: 0; margin-bottom: 0; }
#overviewPatternTitle { font-size: 13px; font-weight: 700; color: var(--text-primary); }
#overviewPatternDetails .overview-descriptive-grid { margin-top: 18px; }
#overviewAnalyticalViews .overview-descriptive-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
#overviewAnalyticalViews .overview-descriptive-grid > .chart-card { min-width: 0; min-height: 0; margin-bottom: 0; }
#overviewAnalyticalViews .overview-summary-chart { height: 250px !important; min-height: 0 !important; }
#overviewAnalyticalViews [hidden] { display: none !important; }
#overviewAnalyticalViews .overview-summary-table { max-height: 300px; overflow: auto; margin-top: 12px; }
#overviewAnalyticalViews .overview-summary-table table { min-width: 340px; }
#overviewAnalyticalViews .overview-empty-note { padding: 18px 0; color: var(--text-secondary); font-size: 12px; line-height: 1.5; }
#overviewSalesCalendar { max-height: 360px; overflow: auto; }
.overview-calendar-key + .overview-chart-notes { margin-top: 10px; }
.overview-calendar-key { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 11px; color: var(--text-secondary); margin-top: 10px; }
.overview-chart-notes { margin-top: 12px; color: var(--text-secondary); font-size: 12px; line-height: 1.6; }
.overview-chart-notes summary { cursor: pointer; font-weight: 600; }
.overview-chart-notes p { margin-top: 8px; max-width: 90ch; }
#overviewProfitExplore > summary { cursor: pointer; font-size: 13px; font-weight: 700; color: var(--text-primary); }
.overview-profit-content { margin-top: 18px; }
#overviewProfitExplore .chart-wrap { height: 320px !important; min-height: 0 !important; }
#page-overview .chart-card:has(#overviewBaselineChart) .chart-wrap { height: 300px !important; min-height: 0 !important; }
#overviewTrendComparison > .chart-header .chart-subtitle { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 900px) {
  #page-overview .overview-analytics-grid { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  #overviewAnalyticalViews .overview-descriptive-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 540px) {
  #page-overview .overview-decision-kpis .kpi-card {
    min-height: 0; justify-content: flex-start; gap: var(--space-1, 4px);
    --compact-card-inline-padding: var(--space-3, 12px);
  }
  #page-overview .overview-decision-kpis .kpi-card-header { margin-bottom: 0; }
  #page-overview .overview-analytics-card { padding: 16px; }
  #overviewAnalyticalViews .overview-summary-chart { height: 230px !important; }
  #overviewProfitExplore .chart-wrap { height: 260px !important; }
  #page-overview .chart-card:has(#overviewBaselineChart) .chart-wrap { height: 280px !important; }
}
`
