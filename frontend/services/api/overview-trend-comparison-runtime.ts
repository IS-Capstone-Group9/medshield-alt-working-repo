/** Shares existing observed/matched-period calculations without changing the selected sector. */
export const OVERVIEW_TREND_COMPARISON_SCRIPT = String.raw`
function installOverviewTrendComparison(card) {
  if (document.getElementById('overviewTrendPanels')) return;
  installOverviewSectorControls();
  document.getElementById('overviewTrendMeasureSelect')?.closest('label')?.remove();
  document.getElementById('overviewTrendReading')?.remove();
  document.getElementById('overviewTrendReadCue')?.remove();
  document.getElementById('overviewTrendSummary')?.remove();
  card.id = 'overviewTrendComparison';
  const controls = document.createElement('label');
  controls.className = 'descriptive-measure-control';
  controls.innerHTML = 'Show <select id="overviewTrendMeasureSelect"><option value="both">Sales + profit</option><option value="sales">Net sales</option><option value="profit">Gross profit</option></select>';
  card.querySelector('.chart-header').append(controls);
  controls.querySelector('select').addEventListener('change', event => {
    overviewTrendMeasure = event.target.value;
    renderOverviewTrendSelection();
  });
  const panels = document.createElement('div'); panels.id = 'overviewTrendPanels';
  panels.innerHTML = '<article id="overviewSelectedPanel" class="overview-trend-panel" aria-labelledby="overviewSelectedTitle">'
    + '<header class="overview-trend-panel-header"><h3 id="overviewSelectedTitle">Selected sector</h3></header>'
    + '<p id="overviewSelectedCoverage" class="chart-subtitle"></p>'
    + '<p id="overviewSelectedEmpty" class="overview-trend-empty" role="status" hidden></p><div class="overview-trend-actions"></div>'
    + '<details class="overview-trend-values"><summary>Values and coverage</summary><p id="overviewTrendReading" class="analytical-finding"></p><div class="overview-trend-table-scroll" role="region" tabindex="0" aria-label="Selected sector trend values"><table id="overviewSelectedTrendValues" class="product-table"></table></div></details></article>';
  const selected = panels.querySelector('#overviewSelectedPanel');
  const buyerControl = document.getElementById('overviewBuyerSectorControl');
  const filterControls = document.getElementById('dashboardFilterControls');
  if (filterControls) {
    const field = document.createElement('div'); field.className = 'dashboard-filter-field overview-buyer-filter';
    const buyerSelect = buyerControl.querySelector('select');
    const buyerLabel = document.createElement('label'); buyerLabel.htmlFor = buyerSelect.id; buyerLabel.textContent = 'Buyer sector';
    buyerSelect.classList.add('topbar-select');
    buyerControl.replaceChildren(buyerLabel, buyerSelect); buyerControl.removeAttribute('class');
    field.append(buyerControl); filterControls.prepend(field);
  } else {
    buyerControl.classList.add('descriptive-measure-control');
    card.querySelector('.chart-header').append(buyerControl);
  }
  const takeaway = document.createElement('p'); takeaway.id = 'overviewTrendTakeaway'; takeaway.className = 'overview-trend-takeaway'; takeaway.setAttribute('aria-live', 'polite');
  card.querySelector('.chart-header').after(takeaway);
  selected.querySelector('#overviewSelectedEmpty').before(document.getElementById('overviewBaselineChart').closest('.chart-wrap'));
  selected.querySelector('#overviewSelectedEmpty').after(selected.querySelector('#overviewSelectedCoverage'));
  selected.querySelector('.overview-trend-actions').append(document.getElementById('overviewTrendExport'));
  const cue = document.createElement('p'); cue.id = 'overviewTrendReadCue'; cue.className = 'analytical-review-prompt';
  const help = document.createElement('details'); help.className = 'chart-method';
  const helpTitle = document.createElement('summary'); helpTitle.textContent = 'How to read this graph';
  help.append(helpTitle, cue);
  const primary = document.createElement('div');
  primary.id = 'overviewPrimaryPanels';
  const ranking = document.createElement('aside');
  ranking.id = 'overviewSalesRanking';
  ranking.setAttribute('aria-labelledby', 'overviewRankingTitle');
  ranking.innerHTML = '<h3 id="overviewRankingTitle"></h3><p class="overview-ranking-scope"></p><ol role="list"></ol>'
    + '<p class="overview-ranking-empty" hidden>No recorded values for this selection.</p>';
  primary.append(panels, ranking);
  const footer = document.createElement('div'); footer.className = 'overview-chart-footer';
  const footerActions = document.createElement('div'); footerActions.className = 'overview-chart-footer-actions';
  footerActions.append(selected.querySelector('.overview-trend-values'), help, selected.querySelector('.overview-trend-actions'));
  footer.append(selected.querySelector('#overviewSelectedCoverage'), footerActions);
  const notes = card.querySelector('[data-overview-trend-notes]');
  if (notes) notes.before(primary, footer); else card.append(primary, footer);
  const style = document.createElement('style');
  style.textContent = [
    '#overviewTrendComparison{min-width:0;container-type:inline-size}',
    '#overviewPrimaryPanels{display:grid;grid-template-columns:minmax(0,1fr) minmax(13rem,.36fr);gap:var(--space-5,20px);align-items:start;margin-top:var(--space-4,16px)}',
    '#overviewTrendPanels{min-width:0}',
    '#overviewSalesRanking{min-width:0;border-inline-start:1px solid var(--border);padding-inline-start:var(--space-5,20px)}',
    '#overviewSalesRanking h3{margin:0;color:var(--text-primary);font-size:15px;font-weight:650}',
    '#overviewSalesRanking p{margin:var(--space-1,4px) 0 0;color:var(--text-secondary);font-size:13px;line-height:1.5}',
    '#overviewSalesRanking ol{margin:var(--space-2,8px) 0 0;padding:0;list-style:none;counter-reset:overview-rank}',
    '#overviewSalesRanking li{counter-increment:overview-rank;display:grid;grid-template-columns:1.5rem minmax(0,1fr) auto;align-items:baseline;gap:var(--space-2,8px);min-height:40px;padding:var(--space-2,8px) 0;font-size:13px;border-bottom:1px solid var(--border);overflow-wrap:anywhere}',
    '#overviewSalesRanking li:last-child{border-bottom:0}',
    '#overviewSalesRanking li::before{content:counter(overview-rank);color:var(--text-secondary);font-variant-numeric:tabular-nums}',
    '#overviewSalesRanking strong{font-variant-numeric:tabular-nums;white-space:nowrap}',
    '#overviewSalesRanking [hidden]{display:none}',
    '@container(max-width:680px){#overviewPrimaryPanels{grid-template-columns:minmax(0,1fr)}#overviewSalesRanking{border-inline-start:0;padding-inline-start:0;border-block-start:1px solid var(--border);padding-block-start:var(--space-4,16px)}}',
    '#overviewTrendPanels .overview-trend-panel-header{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%)}',
    '#overviewTrendComparison>.chart-header{margin-bottom:var(--space-1,4px)}',
    '#overviewSelectedCoverage{margin:var(--space-1,4px) 0 0}',
    '#overviewTrendComparison details,#overviewTrendComparison .overview-trend-actions{display:inline-block;vertical-align:middle;margin:var(--space-2,8px) var(--space-4,16px) 0 0}',
    '#overviewTrendComparison details[open]{display:block;margin-right:0}',
    '#overviewTrendPanels h3{font-size:15px;margin:0}',
    '#overviewTrendPanels label{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:12px}',
    '#overviewTrendPanels select{max-width:100%;padding:7px;border:1px solid var(--border,#c8d8e6);border-radius:5px;background:var(--bg-surface,#fff);color:var(--text-primary)}',
    '#overviewTrendPanels .chart-subtitle{min-height:22px;margin:8px 0 12px;line-height:1.5}',
    '#overviewTrendPanels .analytical-finding{font-size:12px;line-height:1.6;margin:10px 0}',
    '#overviewTrendPanels .chart-wrap{height:300px!important;min-height:0!important;border:0!important;border-radius:0;background:transparent!important}',
    '#overviewTrendComparison>.chart-header{align-items:center;gap:12px;flex-wrap:wrap}',
    '#overviewTrendComparison>.chart-header .descriptive-measure-control{display:flex;align-items:center;flex-wrap:wrap;gap:8px}',
    '#overviewTrendPanels .overview-trend-actions{margin-top:12px}',
    '#overviewTrendPanels .overview-trend-values{margin-top:12px;font-size:12px}',
    '#overviewTrendPanels summary{cursor:pointer;font-weight:600}',
    '#overviewTrendPanels .overview-trend-table-scroll{overflow:auto;max-height:280px;margin-top:8px}',
    '#overviewTrendPanels table{min-width:520px;width:100%;font-size:12px}',
    '#overviewTrendPanels th,#overviewTrendPanels td{padding:8px;text-align:right}',
    '#overviewTrendPanels th:first-child,#overviewTrendPanels td:first-child{text-align:left}',
    '#overviewTrendPanels .overview-trend-empty{min-height:300px;display:flex;align-items:center;justify-content:center;text-align:center;color:var(--text-secondary);font-size:13px;padding:20px;background:var(--bg-elevated,#f4f8fb);border-radius:8px}',
    '#overviewTrendPanels [hidden]{display:none!important}',
    '#overviewTrendPanels :focus-visible{outline:2px solid #D97706;outline-offset:2px}',
    '#overviewTrendReadCue{font-size:12px;line-height:1.6;margin-top:12px}',
    '@container(max-width:540px){',
    '#overviewPrimaryPanels{margin-top:var(--space-2,8px)}',
    '#overviewTrendComparison>.chart-header{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-2,8px) var(--space-3,12px)}',
    '#overviewTrendComparison>.chart-header>:first-child{grid-column:1/-1}',
    '#overviewTrendComparison>.chart-header>.chart-badge{display:none}',
    '#overviewTrendComparison>.chart-header .chart-title{display:block}',
    '#overviewTrendComparison>.chart-header .descriptive-measure-control{display:grid;min-width:0;gap:var(--space-1,4px)}',
    '#overviewTrendComparison>.chart-header .descriptive-measure-control select{width:100%;min-width:0}',
    '}',
    '@media(max-width:1000px){#overviewTrendPanels{grid-template-columns:minmax(0,1fr)}',
    '#overviewTrendPanels .analytical-finding{min-height:0}',
    '#overviewTrendPanels .chart-subtitle{min-height:0}',
    '}',
    '@media(max-width:540px){',
    '#overviewTrendPanels .chart-wrap{height:260px!important}',
    '#overviewTrendPanels .overview-trend-empty{min-height:260px}',
    '}'
  ].join('\n');
  card.append(style);
}

const overviewRankingCurrency = new Intl.NumberFormat('en-PH', {
  style: 'currency', currency: 'PHP', notation: 'compact', maximumFractionDigits: 1
});

function renderOverviewSalesRanking(rows) {
  const profit = overviewTrendMeasure === 'profit';
  const metric = profit ? 'income' : 'revenue';
  const ranking = document.getElementById('overviewSalesRanking');
  const list = ranking.querySelector('ol');
  const recorded = rows.filter(row => row.evidence === 'actual' && row[metric] != null && Number.isFinite(Number(row[metric])));
  recorded.sort((a, b) => Number(b[metric]) - Number(a[metric]) || a.period.localeCompare(b.period));
  ranking.querySelector('h3').textContent = profit ? 'Highest gross profit' : 'Highest net sales';
  ranking.querySelector('.overview-ranking-scope').textContent = comparisonMode === 'yoy' && descriptiveUsesYearlyGrain()
    ? 'Recorded periods · matched months' : 'Recorded periods in this chart';
  const items = recorded.slice(0, 5).map(row => {
    const item = document.createElement('li');
    const label = document.createElement('span');
    const months = profit ? row.profit_observed_months : row.observed_months;
    label.textContent = descriptivePointLabel(row.period, overviewBuyerSector)
      + (months != null && months < 12 ? ' · ' + months + ' mo.' : '');
    const amount = document.createElement('strong');
    amount.textContent = overviewRankingCurrency.format(row[metric]);
    amount.title = diagnosticCurrency(row[metric]);
    item.append(label, amount);
    return item;
  });
  list.replaceChildren(...items);
  list.hidden = !items.length;
  ranking.querySelector('.overview-ranking-empty').hidden = !!items.length;
}

function overviewTrendDescription(rows, sector) {
  const describe = (metric, name) => {
    const observed = rows.filter(row => row.evidence === 'actual' && row[metric] != null && Number.isFinite(Number(row[metric])));
    if (!observed.length) return 'No recorded ' + name + ' in this selection.';
    const first = observed[0], last = observed[observed.length - 1];
    const pointLabel = period => descriptivePointLabel(period, sector);
    if (observed.length === 1) return pointLabel(first.period) + ' recorded ' + name + ': ' + formatCurrency(first[metric]) + '. Only one period observed.';
    if (descriptiveYearNeedsCoverageNote(first.period, sector) || descriptiveYearNeedsCoverageNote(last.period, sector)) return 'Recorded ' + name + ': ' + pointLabel(first.period) + ' ' + formatCurrency(first[metric]) + '; ' + pointLabel(last.period) + ' ' + formatCurrency(last[metric]) + '. Totals use client-provided records; compare years using matched recorded months.';
    const change = Number(last[metric]) - Number(first[metric]);
    return 'From ' + pointLabel(first.period) + ' to ' + pointLabel(last.period) + ', recorded ' + name + (change > 0 ? ' rose by ' : change < 0 ? ' fell by ' : ' was unchanged at ') + formatCurrency(change === 0 ? first[metric] : Math.abs(change)) + '.';
  };
  return overviewTrendMeasure === 'both' ? describe('revenue', 'sales') + ' ' + describe('income', 'gross profit')
    : overviewTrendMeasure === 'profit' ? describe('income', 'gross profit') : describe('revenue', 'sales');
}

// Short takeaway from the displayed rows: latest recorded total and whether it is the highest shown.
function overviewTrendTakeaway(rows, sector) {
  const profit = overviewTrendMeasure === 'profit';
  const metric = profit ? 'income' : 'revenue';
  const name = profit ? 'gross profit' : 'net sales';
  const recorded = rows.filter(row => row.evidence === 'actual' && row[metric] != null && Number.isFinite(Number(row[metric])));
  if (!recorded.length) return 'No recorded ' + name + ' in this selection.';
  const who = sector === 'All' ? 'Recorded' : sector;
  const last = recorded[recorded.length - 1];
  const top = recorded.reduce((best, row) => Number(row[metric]) > Number(best[metric]) ? row : best, recorded[0]);
  const lastMonth = dashboardMonthlyRows().filter(row => String(row.period).startsWith(String(last.period)) && !row.missing && row.revenue != null).map(row => String(row.period)).sort().at(-1) || '';
  const partial = /^\d{4}$/.test(last.period) && (profit ? last.profit_observed_months : last.observed_months) < 12;
  const when = partial && lastMonth.startsWith(last.period)
    ? 'through ' + new Date(Date.UTC(Number(lastMonth.slice(0, 4)), Number(lastMonth.slice(5, 7)) - 1, 1)).toLocaleString('en-PH', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    : 'in ' + descriptivePointLabel(last.period, sector);
  const amount = overviewRankingCurrency.format(last[metric]);
  if (recorded.length === 1) return who + ' ' + name + ' were ' + amount + ' ' + when + '.';
  return top === last
    ? who + ' ' + name + ' reached ' + amount + ' ' + when + ', the highest total shown.'
    : who + ' ' + name + ' were ' + amount + ' ' + when + '; the highest shown was ' + overviewRankingCurrency.format(top[metric]) + ' in ' + descriptivePointLabel(top.period, sector) + '.';
}

function renderOverviewTrendComparison(chart, card) {
  installOverviewTrendComparison(card);
  const daily = descriptiveUsesDailyGrain();
  if (daily) overviewTrendMeasure = 'sales';
  const control = document.getElementById('overviewTrendMeasureSelect'); control.value = overviewTrendMeasure; control.disabled = daily;
  const selectedRows = getDescriptiveDisplayRows();
  const selectedPrior = getDescriptivePriorDisplayRows();
  renderOverviewSalesRanking(selectedRows);
  const currentYear = descriptivePhtDate().slice(0, 4);
  const labels = selectedRows.map(row => {
    if (!/^\d{4}$/.test(row.period)) return descriptivePointLabel(row.period);
    const months = row.observed_months;
    return months != null && months < 12 ? row.period + (row.period === currentYear || row === selectedRows.at(-1) ? ' YTD' : ' · ' + months + ' mo.') : row.period;
  });
  // Missing-record estimates: chart-only dashed bridges, linear between the recorded months on both
  // sides of a gap. Never added to rows, tables, exports, coverage counts or totals. A gap without a
  // recorded month on both sides stays a gap rather than being extrapolated.
  chart.data.datasets = chart.data.datasets.filter(dataset => !dataset.missingRecordEstimate);
  // Blue net sales, amber gross profit (set before the dashed gap estimates copy their colour).
  for (const dataset of chart.data.datasets) {
    const name = String(dataset.label || '');
    if (/^Net Sales Revenue/.test(name)) { dataset.borderColor = '#1F5FA8'; dataset.backgroundColor = '#1F5FA8'; }
    if (/^Gross Profit/.test(name)) { dataset.borderColor = '#B7791F'; dataset.backgroundColor = '#B7791F'; }
  }
  if (!daily && !descriptiveUsesYearlyGrain()) {
    for (const base of chart.data.datasets.slice()) {
      if (!/^(Net Sales Revenue|Gross Profit)/.test(String(base.label || ''))) continue;
      const values = base.data.map(value => value == null || !Number.isFinite(Number(value)) ? null : Number(value));
      const estimate = values.map(() => null), anchor = values.map(() => false);
      let bridged = false;
      for (let i = 0; i < values.length; i++) {
        if (values[i] != null) continue;
        let end = i;
        while (end < values.length && values[end] == null) end++;
        const start = i - 1;
        if (start >= 0 && end < values.length) {
          for (let k = i; k < end; k++) estimate[k] = values[start] + (values[end] - values[start]) * (k - start) / (end - start);
          estimate[start] = values[start]; estimate[end] = values[end];
          anchor[start] = true; anchor[end] = true;
          bridged = true;
        }
        i = end;
      }
      if (bridged) chart.data.datasets.push({
        label: 'Estimated ' + base.label + ' (missing records)', data: estimate, missingRecordEstimate: true, estimateAnchor: anchor,
        borderColor: base.borderColor, backgroundColor: 'transparent', borderDash: [6, 4], fill: false, tension: 0, spanGaps: false,
      });
    }
  }
  const tooltip = chart.options.plugins.tooltip || (chart.options.plugins.tooltip = {});
  if (!tooltip.missingRecordFilter) {
    const previous = tooltip.filter;
    tooltip.filter = (item, ...rest) => !(item.dataset.missingRecordEstimate && item.dataset.estimateAnchor?.[item.dataIndex])
      && (previous ? previous(item, ...rest) : true);
    tooltip.missingRecordFilter = true;
  }
  const visibleValues = [];
  for (const current of [chart]) {
    current.data.labels = labels;
    current.data.datasets.forEach((dataset, index) => {
      const profit = dataset.label.includes('Gross Profit');
      const visible = overviewTrendMeasure === 'both' || (overviewTrendMeasure === 'profit' ? profit : !profit);
      current.setDatasetVisibility(index, visible);
      if (visible) visibleValues.push(...dataset.data.filter(value => value != null && Number.isFinite(Number(value))).map(Number));
    });
  }
  const axisTitle = overviewTrendMeasure === 'both' ? 'Sales and gross profit (₱)' : overviewTrendMeasure === 'profit' ? 'Gross profit (₱)' : 'Net sales (₱)';
  for (const current of [chart]) {
    current.data.datasets.forEach(dataset => {
      // Keep isolated observations visible even when a long series hides its markers.
      dataset.pointRadius = context => {
        const i = context.dataIndex, values = context.dataset.data;
        const isolated = values[i] != null && values[i - 1] == null && values[i + 1] == null;
        return labels.length <= 24 || isolated || dataset.evidence?.[i] === 'estimate' ? 2.5 : 0;
      };
      dataset.pointHoverRadius = 5;
      dataset.pointHitRadius = 10;
      dataset.borderWidth = 2.5;
      // A partial year (YTD or fewer than 12 recorded months) gets a hollow marker.
      dataset.pointBackgroundColor = context => /YTD|mo\./.test(String(labels[context.dataIndex])) ? '#FFFFFF' : dataset.borderColor;
      dataset.pointBorderColor = dataset.borderColor; dataset.pointBorderWidth = 2;
    });
    current.options.scales.y = diagnosticAxis(visibleValues, axisTitle, 'left', true);
    current.options.scales.y.grid = { drawTicks: false };
    current.options.scales.y.border = { display: false };
    // Thin the axis evenly but always keep the last (often partial-year) label.
    const tickStep = Math.max(1, Math.ceil(labels.length / (current.canvas.clientWidth < 480 ? 4 : 5)));
    current.options.scales.x.ticks = { ...current.options.scales.x.ticks, autoSkip: false, maxTicksLimit: 5, maxRotation: 0, minRotation: 0,
      callback: (value, index) => index === labels.length - 1 || (index % tickStep === 0 && labels.length - 1 - index >= tickStep / 2) ? labels[index] : null };
    current.options.scales.x.grid = { display: false };
    current.options.scales.x.border = { display: false };
    current.options.plugins.legend.display = current.data.datasets.filter((_, i) => current.isDatasetVisible(i)).length > 1;
    current.options.plugins.legend.labels.usePointStyle = true;
    current.options.plugins.legend.labels.pointStyle = 'line';
    current.options.plugins.legend.labels.padding = 10;
    current.options.plugins.legend.labels.filter = item => current.isDatasetVisible(item.datasetIndex);
    current.options.plugins.legend.onClick = () => {};
    current.update('none');
  }
  for (const [prefix, sector, rows, prior, current] of [
    ['Selected',overviewBuyerSector,selectedRows,selectedPrior,chart]
  ]) {
    const observed = rows.filter(row => row.evidence === 'actual' && row.revenue != null).length;
    const profitObserved = rows.filter(row => row.evidence === 'actual' && row.income != null).length;
    const visible = current.data.datasets.some((dataset, i) => current.isDatasetVisible(i) && dataset.data.some(value => value != null));
    current.canvas.closest('.chart-wrap').hidden = !visible;
    const empty = document.getElementById('overview'+prefix+'Empty'); empty.hidden = visible;
    empty.textContent = observed ? 'No recorded values for this measure in ' + sector + '.' : 'No recorded observations for this selection · ' + sector + '.';
    const comparisonNote = comparisonMode !== 'yoy' ? '' : descriptiveUsesYearlyGrain()
      ? ' · matched observed month pairs' : ' · prior-year overlay; missing matches stay unavailable';
    const coverageNote = rows.some(row => (row.observed_months != null && row.observed_months < 12) || (row.profit_observed_months != null && row.profit_observed_months < 12)) ? ' · Year coverage varies' : '';
    document.getElementById('overview'+prefix+'Coverage').textContent = sector + ' · Recorded periods — Sales: ' + observed + '/' + rows.length + ' · Gross profit: ' + profitObserved + '/' + rows.length + comparisonNote + coverageNote;
    document.getElementById('overviewTrendReading').textContent = overviewTrendDescription(rows, sector);
    current.canvas.setAttribute('aria-label', sector + ': ' + axisTitle + ' over ' + descriptivePeriodLabel() + '. Exact values and coverage in the following table.');
    const table = document.getElementById('overview'+prefix+'TrendValues'); table.replaceChildren();
    const header = table.createTHead().insertRow();
    const headings = ['Period','Sector','Net sales','Gross profit','Coverage/status'];
    if (comparisonMode === 'yoy') headings.push('Prior period','Prior sales','Prior gross profit');
    headings.forEach(label => { const th = document.createElement('th'); th.scope='col'; th.textContent=label; header.append(th); });
    const body = table.createTBody();
    rows.forEach((row, index) => {
      const values = [descriptivePointLabel(row.period, sector),sector,diagnosticCurrency(row.revenue),diagnosticCurrency(row.income),
        (row.observed_months != null ? row.observed_months + '/12 observed sales months · ' : '') + (row.profit_observed_months != null ? row.profit_observed_months + '/12 profit months · ' : '') + row.evidence];
      if (comparisonMode === 'yoy') values.push(prior[index]?.period, diagnosticCurrency(prior[index]?.revenue ?? null), diagnosticCurrency(prior[index]?.income ?? null));
      const tr = body.insertRow(); values.forEach(value => tr.insertCell().textContent = value);
    });
    document.getElementById('overviewTrendExport').disabled = !rows.length;
  }
  const title = card.querySelector('.chart-title');
  const text = Array.from(title.childNodes).find(node => node.nodeType === 3);
  const grain = daily ? 'Daily' : descriptiveUsesYearlyGrain() ? 'Yearly' : 'Monthly';
  const measureName = overviewTrendMeasure === 'profit' ? 'gross profit' : overviewTrendMeasure === 'sales' ? 'net sales' : 'net sales and gross profit';
  if (text) text.textContent = grain + ' ' + measureName + ' ';
  const subtitle = card.querySelector('.chart-subtitle');
  if (subtitle) subtitle.textContent = 'Recorded periods' + (selectedRows.some(row => (row.observed_months != null && row.observed_months < 12) || (row.profit_observed_months != null && row.profit_observed_months < 12)) ? ' · Coverage varies by year' : '');
  document.getElementById('overviewSelectedTitle').textContent = overviewBuyerSector === 'All' ? 'All sectors' : overviewBuyerSector;
  document.getElementById('overviewTrendExport').textContent = 'Export CSV';
  if (typeof overviewAdoptExport === 'function') overviewAdoptExport();
  document.getElementById('overviewTrendTakeaway').textContent = overviewTrendTakeaway(selectedRows, overviewBuyerSector);
  document.getElementById('overviewTrendReadCue').textContent = (daily ? 'Daily detail shows sales only. ' : '')
    + 'Blue: net sales. Amber: gross profit before operating expenses. The peso scale includes signed adjustments. Totals use the client-provided records. Recorded sales/profit month counts and matched Y/Y populations are shown in the values table. Months without records have no recorded value. Endpoint changes do not establish continuous growth or a cause.';
}
`;
