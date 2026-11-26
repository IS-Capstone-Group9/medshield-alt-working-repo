const LEGACY_FILTER_STATE = `let comparisonMode = 'single';
let selectedYear = 'all';`

const DESCRIPTIVE_FILTER_STATE = `let comparisonMode = 'single';
let descriptivePeriod = 'all';
let descriptiveGranularity = 'auto';
let selectedYear = descriptivePhtDate().slice(0, 4);
let customDateStart = descriptivePhtDate().slice(0, 4) + '-01-01';
let customDateEnd = descriptivePhtDate();`

const LEGACY_YEAR_ROWS = `function getYearRowsForMode() {
  return diagnosticYears().map(year => dashboardAnnualRows().find(row => String(row.year) === String(year))
    || { year: String(year), revenue: null, income: null, transactions: 0, missing: true });
}`

const DESCRIPTIVE_YEAR_ROWS = `function getYearRowsForMode() {
  const totals = new Map();
  getDescriptiveMonthlyRows().forEach(row => {
    const year = String(row.period).slice(0, 4);
    const total = totals.get(year) || { year, revenue: 0, income: 0, transactions: null };
    total.revenue += Number(row.revenue) || 0;
    if (row.income != null && Number.isFinite(Number(row.income))) total.income += Number(row.income);
    totals.set(year, total);
  });
  return [...totals.values()].sort((left, right) => Number(left.year) - Number(right.year));
}`

const DESCRIPTIVE_MONTH_ROWS = `function getMonthlyRowsForMode() {
  const rows = getDescriptiveDisplayRows();
  const priorRows = getDescriptivePriorDisplayRows();
  const scope = descriptivePeriodLabel();
  const yoy = comparisonMode === 'yoy';
  const currentRevenue = {
    label: 'Net Sales Revenue' + (DATA.release?.financial_scope?.unreconciled ? ' — unreconciled' : '') + ' · ' + scope,
    data: rows.map(row => row.revenue),
    borderColor: getColor(),
    backgroundColor: getColor(0.12),
    fill: true,
    tension: 0,
    borderWidth: 2.5,
    pointRadius: descriptiveUsesDailyGrain() ? 1.5 : 3,
    spanGaps: false
  };
  const currentProfit = {
    label: 'Gross Profit' + (DATA.release?.financial_scope?.unreconciled ? ' — unreconciled' : '') + ' · ' + scope,
    data: rows.map(row => row.income == null ? null : row.income),
    borderColor: getAmber(),
    backgroundColor: getAmber(0.08),
    fill: false,
    tension: 0,
    borderWidth: 2.2,
    pointRadius: descriptiveUsesDailyGrain() ? 1.5 : 3,
    spanGaps: false
  };
  const priorRevenue = {
    label: 'Prior-year Net Sales Revenue',
    data: priorRows.map(row => row.revenue),
    borderColor: getColor(0.55),
    backgroundColor: 'transparent',
    borderDash: [7, 5],
    fill: false,
    tension: 0,
    borderWidth: 2,
    pointRadius: descriptiveUsesDailyGrain() ? 1 : 2,
    spanGaps: false
  };
  const priorProfit = {
    label: 'Prior-year Gross Profit',
    data: priorRows.map(row => row.income == null ? null : row.income),
    borderColor: getAmber(0.55),
    backgroundColor: 'transparent',
    borderDash: [7, 5],
    fill: false,
    tension: 0,
    borderWidth: 2,
    pointRadius: descriptiveUsesDailyGrain() ? 1 : 2,
    spanGaps: false
  };
  return {
    labels: rows.map(row => descriptivePointLabel(row.period)),
    datasets: (yoy
      ? [currentRevenue, priorRevenue, currentProfit, priorProfit]
      : [currentRevenue, currentProfit]
    ).filter(dataset => !descriptiveUsesDailyGrain() || !dataset.label.includes('Gross Profit'))
  };
}`

const LEGACY_SELECTED_METRICS = `  const selectedRevenue = yearRowsForMode.reduce((sum, row) => sum + Number(row.revenue), 0);
  const selectedProfit = yearRowsForMode.reduce((sum, row) => sum + Number(row.income), 0);
  const selectedMargin = grossMarginPercent(selectedProfit, selectedRevenue);
  const hasAnnualValues = yearRowsForMode.some(row => !row.missing);`

const DESCRIPTIVE_SELECTED_METRICS = `  const descriptiveRows = getDescriptiveMonthlyRows();
  const selectedRevenue = descriptiveRows.reduce((sum, row) => sum + Number(row.revenue), 0);
  const incomeRows = descriptiveRows.filter(row => row.income != null && Number.isFinite(Number(row.income)));
  const selectedProfit = incomeRows.reduce((sum, row) => sum + Number(row.income), 0);
  const hasAnnualValues = descriptiveRows.length > 0;
  const hasProfitValues = incomeRows.length === descriptiveRows.length && descriptiveRows.length > 0;
  const hasMarginBasis = descriptiveRows.length > 0 && descriptiveRows.every(row => row.margin_revenue_basis != null && Number.isFinite(Number(row.margin_revenue_basis)));
  const selectedMarginBasis = hasMarginBasis ? descriptiveRows.reduce((sum, row) => sum + Number(row.margin_revenue_basis), 0) : null;
  const selectedMargin = hasProfitValues && selectedMarginBasis != null ? grossMarginPercent(selectedProfit, selectedMarginBasis) : null;
  const profitCard = document.getElementById('salesGrossProfit')?.closest('.kpi-card');
  if (profitCard) {
    let basis = profitCard.querySelector('[data-sales-margin-basis]');
    if (!basis) {
      basis = document.createElement('p');
      basis.className = 'kpi-sub';
      basis.dataset.salesMarginBasis = '';
      profitCard.append(basis);
    }
    basis.textContent = selectedMarginBasis == null ? 'Margin-eligible net sales unavailable'
      : formatCurrency(selectedMarginBasis) + ' margin-eligible net sales'
        + (selectedRevenue > 0 ? ' · ' + (100 * selectedMarginBasis / selectedRevenue).toFixed(2) + '% of recorded net sales' : '');
  }`

const LEGACY_SET_YEAR = `function setYear(year, targetEl) {
  var yearVal = typeof year === 'string' ? year : (targetEl && targetEl.value ? targetEl.value : 'all');
  selectedYear = yearVal;
  
  var selectEl = document.getElementById('topbarYearSelect');
  if (selectEl && selectEl.value !== yearVal) {
    selectEl.value = yearVal;
  }
  
  refreshComparison();
}`

const LEGACY_REFRESH_COMPARISON = `function refreshComparison() {
  buildCharts();
  buildTables();
}`

const RESPONSIVE_REFRESH_COMPARISON = `function refreshComparison() {
  buildCharts();
  const activePage = document.querySelector('.page.active');
  if (activePage && activePage.id === 'page-products') buildTables();
}`

const DESCRIPTIVE_SET_YEAR = `function setYear(year, targetEl) {
  var yearVal = typeof year === 'string' ? year : (targetEl && targetEl.value ? targetEl.value : String(new Date().getFullYear()));
  selectedYear = yearVal;
  var selectEl = document.getElementById('topbarYearSelect');
  if (selectEl && selectEl.value !== yearVal) selectEl.value = yearVal;
  if (descriptivePeriod === 'custom' && /^\\d{4}$/.test(yearVal)) {
    var requestedEnd = yearVal + '-12-31';
    setCustomDateRange(yearVal + '-01-01', requestedEnd > descriptivePhtDate() ? descriptivePhtDate() : requestedEnd);
    return;
  }
  refreshComparison();
}`

export const DESCRIPTIVE_PERIOD_SCRIPT = String.raw`
let descriptivePhtDateValue = '';
let descriptivePhtDateCheckedAt = 0;
let descriptiveObservedWindowCache = null;
const descriptivePointFormatters = {
  daily: new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
  monthly: new Intl.DateTimeFormat('en-PH', { month: 'short', year: '2-digit', timeZone: 'UTC' })
};

function descriptivePageIsActive(name) {
  const page = document.getElementById('page-' + name);
  return Boolean(page && page.classList.contains('active'));
}

function descriptiveOptionalChart(id, caption) {
  const canvas = document.getElementById(id);
  const wrap = canvas?.closest('.chart-wrap') || canvas?.closest('.area-chart-wrap');
  if (!wrap || wrap.parentElement?.tagName === 'DETAILS') return;
  const detail = document.createElement('details');
  const summary = document.createElement('summary'); summary.textContent = caption;
  wrap.parentElement.insertBefore(detail, wrap); detail.append(summary, wrap);
  detail.addEventListener('toggle', () => { if (detail.open) Chart.getChart(canvas)?.resize(); });
}

// One series per measure: estimates connect to their adjacent observations.
// Segment styling preserves evidence without introducing artificial nulls.
function descriptiveEvidenceLine(dataset, rows) {
  const evidence = rows.map(row => row.evidence);
  return { ...dataset, evidence, fill: false, tension: 0, spanGaps: false,
    pointStyle: evidence.map(value => value === 'estimate' ? 'triangle' : 'circle'),
    segment: { borderDash: context => evidence[context.p0DataIndex] === 'estimate' || evidence[context.p1DataIndex] === 'estimate'
      ? [6, 4] : (dataset.borderDash || []) }
  };
}

function descriptiveEvidenceTooltip(context) {
  const status = context.dataset.evidence?.[context.dataIndex] === 'estimate' ? 'Gap estimate' : 'Observed';
  return context.dataset.label + ' · ' + status + ': ' + (context.raw == null ? 'Unavailable' : formatCurrency(Number(context.raw)));
}

function descriptiveTrendSummary(rows) {
  const observed = rows.filter(row => row.evidence === 'actual' && row.revenue != null && Number.isFinite(Number(row.revenue)));
  if (!observed.length) return 'No observed sales in this selection; estimates cannot establish an observed trend.';
  const first = observed[0], last = observed[observed.length - 1];
  if (observed.length === 1) return 'One observed period (' + descriptivePointLabel(first.period) + '): ' + formatCurrency(first.revenue) + '. More observed periods are needed to describe movement.';
  const change = Number(last.revenue) - Number(first.revenue);
  return 'Observed endpoints: ' + descriptivePointLabel(first.period) + ' ' + formatCurrency(first.revenue) + ' → ' + descriptivePointLabel(last.period) + ' ' + formatCurrency(last.revenue)
    + '; ' + (change > 0 ? 'increase ' : change < 0 ? 'decrease ' : 'no change ') + formatCurrency(Math.abs(change))
    + '. ' + observed.length + '/' + rows.length + ' displayed periods observed; endpoint change does not imply continuous growth or explain its cause.';
}

function descriptivePhtDate() {
  const now = Date.now();
  if (descriptivePhtDateValue && now - descriptivePhtDateCheckedAt < 60000) return descriptivePhtDateValue;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  descriptivePhtDateValue = String(values.year) + '-' + String(values.month) + '-' + String(values.day);
  descriptivePhtDateCheckedAt = now;
  return descriptivePhtDateValue;
}

function shiftIsoPeriod(period, months) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(period));
  if (!match) return '';
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1 + months, 1));
  return date.getUTCFullYear() + '-' + String(date.getUTCMonth() + 1).padStart(2, '0');
}

function shiftIsoDate(dateValue, days) {
  const date = new Date(String(dateValue) + 'T00:00:00Z');
  if (Number.isNaN(date.getTime())) return '';
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function shiftIsoYear(dateValue, years) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateValue));
  if (!match) return '';
  const targetYear = Number(match[1]) + years;
  const month = Number(match[2]);
  const day = Number(match[3]);
  const lastDay = new Date(Date.UTC(targetYear, month, 0)).getUTCDate();
  return String(targetYear) + '-' + String(month).padStart(2, '0') + '-' + String(Math.min(day, lastDay)).padStart(2, '0');
}

function descriptiveLatestObservedDate() {
  const bounds = descriptiveAllowedDateBounds();
  const source = typeof overviewSectorData !== 'undefined' && dashboardPageIsActive('overview') && overviewSectorData ? overviewSectorData : DATA.monthly;
  if (descriptiveObservedWindowCache?.source === source && descriptiveObservedWindowCache.end === bounds.end) return descriptiveObservedWindowCache.value;
  const periods = dashboardRawMonthlyRows('All').filter(row => !row.missing && row.evidence !== 'estimate')
    .map(row => String(row.period || '').slice(0,7))
    .filter(period => /^\d{4}-(0[1-9]|1[0-2])$/.test(period) && period >= bounds.start.slice(0,7) && period <= bounds.end.slice(0,7)).sort();
  const last = periods.at(-1);
  const monthEnd = last ? new Date(Date.UTC(Number(last.slice(0,4)),Number(last.slice(5,7)),0)).toISOString().slice(0,10) : null;
  const value = monthEnd && monthEnd < bounds.end ? monthEnd : monthEnd ? bounds.end : null;
  descriptiveObservedWindowCache = {source,end:bounds.end,value};
  return value;
}

function descriptiveLatestObservedMonth() {
  return (descriptiveLatestObservedDate() || descriptiveAllowedDateBounds().end).slice(0, 7);
}

function descriptiveAllowedDateBounds() {
  const capstone = document.getElementById('analysisScopeSelect')?.value === 'capstone';
  const today = descriptivePhtDate();
  return {start:'2017-01-01',end:capstone && today > '2026-09-30' ? '2026-09-30' : today};
}

function syncDescriptiveFilterControls() {
  descriptiveObservedWindowCache = null;
  const bounds = descriptiveAllowedDateBounds();
  const start = document.getElementById('customDateStart'), end = document.getElementById('customDateEnd');
  if (start) { start.min = bounds.start; start.max = descriptivePeriod === 'custom' && customDateEnd < bounds.end ? customDateEnd : bounds.end; }
  if (end) { end.min = descriptivePeriod === 'custom' && customDateStart > bounds.start ? customDateStart : bounds.start; end.max = bounds.end; }
  const periodSelect = document.getElementById('descriptivePeriodSelect');
  if (periodSelect) periodSelect.value = descriptivePeriod;
  const supportsComparison = dashboardPageIsActive('overview') || dashboardPageIsActive('revenue');
  const comparison = document.getElementById('descriptiveComparisonSelect')?.closest('.dashboard-filter-field');
  if (comparison) comparison.hidden = !supportsComparison;
  const granularity = document.getElementById('chartGranularitySelect');
  if (granularity) {
    const resolved = descriptiveUsesDailyGrain() ? 'Daily' : descriptiveUsesYearlyGrain() ? 'Yearly' : 'Monthly';
    granularity.options[0].textContent = 'Automatic · ' + resolved.toLowerCase();
  }
  const summary = document.getElementById('dashboardFilterSummary');
  if (summary && typeof getDiagnosticScope === 'function') {
    const selected = getDiagnosticScope();
    const latest = descriptiveLatestObservedDate();
    const format = date => { const parts = Object.fromEntries(new Intl.DateTimeFormat('en-PH',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).formatToParts(new Date(date+'T00:00:00Z')).map(p=>[p.type,p.value])); return parts.day+' '+parts.month+' '+parts.year; };
    summary.textContent = selected ? format(selected.start_date) + ' – ' + format(selected.end_date)
      + ' · ' + (descriptiveUsesDailyGrain() ? 'Daily' : descriptiveUsesYearlyGrain() ? 'Yearly' : 'Monthly')
      + (supportsComparison && comparisonMode === 'yoy' ? ' · Year-over-year' : '')
      + (latest ? ' · Latest recorded month: ' + latest.slice(0,7) : ' · No recorded sales in this data range') : 'No recorded dates available.';
  }
}

function descriptiveCustomDayCount() {
  const start = new Date(String(customDateStart) + 'T00:00:00Z');
  const end = new Date(String(customDateEnd) + 'T00:00:00Z');
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return 0;
  return Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
}

function descriptiveUsesDailyGrain() {
  return descriptiveGranularity === 'auto' && descriptivePeriod === 'custom' && descriptiveCustomDayCount() <= 31;
}

function descriptiveUsesYearlyGrain() {
  return descriptiveGranularity === 'yearly' || (descriptiveGranularity === 'auto' && descriptivePeriod === 'all');
}

function descriptivePeriodIncludes(value) {
  const text = String(value || '');
  const bounds = descriptiveAllowedDateBounds();
  if (text.length >= 7 && (text.slice(0,7) < bounds.start.slice(0,7) || text.slice(0,7) > bounds.end.slice(0,7))) return false;
  if (text.length === 10 && (text < bounds.start || text > bounds.end)) return false;
  if (/^\d{4}$/.test(text) && (text < bounds.start.slice(0,4) || text > bounds.end.slice(0,4))) return false;
  if (descriptivePeriod === 'all') {
    const year = Number(text.slice(0, 4));
    if (typeof overviewStudyActive === 'function' && overviewStudyActive() && (year < overviewStudy.startYear || year > overviewStudy.endYear)) return false;
    const legacyStudy = typeof overviewStudyActive === 'function' && overviewStudyActive() && !overviewSectorData?.observations?.end;
    const recordedEnd = legacyStudy ? null : descriptiveLatestObservedDate();
    if (recordedEnd && text.length >= 7 && text.slice(0,7) > recordedEnd.slice(0,7)) return false;
    return /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(text)
      && year >= 2017 && year <= Number(descriptivePhtDate().slice(0, 4));
  }
  if (descriptivePeriod === 'custom') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text >= customDateStart && text <= customDateEnd;
    const month = text.slice(0, 7);
    return /^\d{4}-\d{2}$/.test(month) && month >= customDateStart.slice(0, 7) && month <= customDateEnd.slice(0, 7);
  }
  const months = Number(descriptivePeriod);
  const end = descriptiveLatestObservedMonth();
  const start = shiftIsoPeriod(end, -(months - 1));
  const month = text.slice(0, 7);
  return /^\d{4}-\d{2}$/.test(month) && month >= start && month <= end;
}

function descriptiveDailySalesRows(sector) {
  if (typeof overviewScopedDays === 'function' && (dashboardPageIsActive('overview') || dashboardPageIsActive('revenue')) && overviewSectorData) return overviewScopedDays(sector).map(row=>({...row,period:row.date,evidence:'actual'}));
  if (typeof salesSectorsData === 'undefined' || !salesSectorsData || !Array.isArray(salesSectorsData.rows)) return [];
  const totals = new Map();
  salesSectorsData.rows.forEach(row => {
    const date = String(row.date || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    const total = totals.get(date) || { period: date, revenue: null, income: null, margin_revenue_basis: null, evidence: 'actual' };
    for (const metric of ['revenue', 'income', 'margin_revenue_basis']) {
      if (row[metric] != null && Number.isFinite(Number(row[metric]))) total[metric] = (total[metric] || 0) + Number(row[metric]);
    }
    totals.set(date, total);
  });
  return [...totals.values()].sort((left, right) => left.period.localeCompare(right.period));
}

function descriptiveCustomMonthlyRows(startDate, endDate, sector = overviewBuyerSector) {
  if (typeof overviewScopedDays === 'function' && (dashboardPageIsActive('overview') || dashboardPageIsActive('revenue')) && overviewSectorData) return overviewSectorMonths(overviewScopedDays(sector).filter(row=>row.date>=startDate && row.date<=endDate),dashboardPageIsActive('revenue')?'All':sector);
  const fullMonths = () => dashboardMonthlyRows(sector).filter(row => {
    const period = String(row.period);
    const monthEnd = new Date(Date.UTC(Number(period.slice(0, 4)), Number(period.slice(5, 7)), 0)).toISOString().slice(0, 10);
    // A current month snapshot is YTD as of today; historical boundary months need exact dates.
    const currentYtd = period === descriptivePhtDate().slice(0, 7) && endDate === descriptivePhtDate();
    return period + '-01' >= startDate && (monthEnd <= endDate || currentYtd);
  });
  if (typeof salesSectorsData === 'undefined' || !salesSectorsData || !Array.isArray(salesSectorsData.rows)) {
    return fullMonths();
  }
  const totals = new Map();
  salesSectorsData.rows.forEach(row => {
    const date = String(row.date || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < startDate || date > endDate) return;
    const period = date.slice(0, 7);
    const total = totals.get(period) || { period, revenue: null, income: null, margin_revenue_basis: null, evidence: 'actual' };
    for (const metric of ['revenue', 'income', 'margin_revenue_basis']) {
      if (row[metric] != null && Number.isFinite(Number(row[metric]))) total[metric] = (total[metric] || 0) + Number(row[metric]);
    }
    totals.set(period, total);
  });
  if (!salesSectorsData.rows.some(row => /^\d{4}-\d{2}-\d{2}$/.test(String(row.date || "")))) return fullMonths();
  return [...totals.values()].sort((left, right) => left.period.localeCompare(right.period));
}

function descriptivePreviousPeriod(period) {
  const text = String(period || '');
  if (/^\d{4}$/.test(text)) return String(Number(text) - 1);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return shiftIsoYear(text, -1);
  return /^(\d{4})-(\d{2})(-\d{2})?$/.test(text)
    ? String(Number(text.slice(0, 4)) - 1) + text.slice(4)
    : '';
}

function descriptiveIsFuturePeriod(period) {
  const text = String(period || '');
  const today = descriptivePhtDate();
  if (/^\d{4}$/.test(text)) return text > today.slice(0, 4);
  return text.length === 7 ? text > today.slice(0, 7) : text > today;
}

function descriptiveDayDistance(left, right) {
  const leftDate = new Date(String(left) + 'T00:00:00Z');
  const rightDate = new Date(String(right) + 'T00:00:00Z');
  if (Number.isNaN(leftDate.getTime()) || Number.isNaN(rightDate.getTime())) return Infinity;
  return Math.abs(leftDate.getTime() - rightDate.getTime()) / 86400000;
}

function descriptiveWeightedEstimate(period, sourceRows) {
  if (typeof overviewScopedDays === 'function' && (dashboardPageIsActive('overview') || dashboardPageIsActive('revenue')) && overviewSectorData) return null;
  const text = String(period || '');
  if (!/^(\d{4})-(\d{2})(-\d{2})?$/.test(text)) return null;
  if (descriptiveIsFuturePeriod(text)) return null;
  // Historical gap annotations must not become current-year sales or forecasts
  // beyond the last source observation when the calendar rolls over.
  if (Number(text.slice(0, 4)) >= Number(descriptivePhtDate().slice(0, 4))) return null;
  const observedPeriods = sourceRows.filter(row => !row.missing && row.evidence !== 'estimate'
    && row.revenue != null && Number.isFinite(Number(row.revenue)))
    .map(row => String(row.period)).sort();
  if (!observedPeriods.length || text > observedPeriods[observedPeriods.length - 1]) return null;
  if (descriptivePeriod === 'custom' && text.length === 7) {
    const monthEnd = new Date(Date.UTC(Number(text.slice(0, 4)), Number(text.slice(5, 7)), 0)).toISOString().slice(0, 10);
    if (text + '-01' < customDateStart || monthEnd > customDateEnd) return null;
  }
  const byPeriod = new Map(sourceRows.map(row => [String(row.period), row]));
  let candidates = [1, 2, 3].map((yearsBack, index) => ({
    row: byPeriod.get(String(Number(text.slice(0, 4)) - yearsBack) + text.slice(4)),
    weight: [0.6, 0.3, 0.1][index]
  })).filter(candidate => candidate.row && candidate.row.revenue != null && candidate.row.evidence !== 'estimate' && Number.isFinite(Number(candidate.row.revenue)));
  if (!candidates.length && text.length === 10) {
    candidates = [1, 2, 3].flatMap((yearsBack, index) => {
      const target = String(Number(text.slice(0, 4)) - yearsBack) + text.slice(4);
      const nearest = sourceRows
        .map(row => ({ row, distance: descriptiveDayDistance(row.period, target) }))
        .filter(candidate => candidate.distance <= 7 && Number.isFinite(Number(candidate.row.revenue)))
        .sort((left, right) => left.distance - right.distance)[0];
      return nearest ? [{ row: nearest.row, weight: [0.6, 0.3, 0.1][index] / (1 + nearest.distance) }] : [];
    });
  }
  if (!candidates.length) return null;
  const totalWeight = candidates.reduce((sum, candidate) => sum + candidate.weight, 0);
  const incomeCandidates = candidates.filter(candidate => candidate.row.income != null && Number.isFinite(Number(candidate.row.income)));
  const incomeWeight = incomeCandidates.reduce((sum, candidate) => sum + candidate.weight, 0);
  return {
    period: text,
    revenue: candidates.reduce((sum, candidate) => sum + Number(candidate.row.revenue) * candidate.weight, 0) / totalWeight,
    income: incomeWeight
      ? incomeCandidates.reduce((sum, candidate) => sum + Number(candidate.row.income) * candidate.weight, 0) / incomeWeight
      : null,
    evidence: 'estimate',
    estimate_method: 'recency_weighted_same_calendar_period',
    source_periods: candidates.map(candidate => String(candidate.row.period)),
    missing: false
  };
}

function getDescriptiveSourceRows(sector) {
  if (descriptiveUsesDailyGrain()) return descriptiveDailySalesRows(sector);
  if (descriptivePeriod === 'custom') return descriptiveCustomMonthlyRows(customDateStart, customDateEnd, sector);
  return dashboardMonthlyRows(sector);
}

function getDescriptiveDetailedRows() {
  if (typeof salesSectorsData === 'undefined' || !salesSectorsData || !Array.isArray(salesSectorsData.rows)) return [];
  return salesSectorsData.rows.filter(row => {
    const date = String(row.date || '');
    if (descriptiveUsesDailyGrain() && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    if (descriptivePeriod === 'custom' && !date) {
      const period = String(row.period || '');
      if (!/^\d{4}-\d{2}$/.test(period)) return false;
      const end = new Date(Date.UTC(Number(period.slice(0,4)), Number(period.slice(5,7)), 0)).toISOString().slice(0,10);
      if (period + '-01' < customDateStart || end > customDateEnd) return false;
    }
    return descriptivePeriodIncludes(date || row.period) && !descriptiveIsFuturePeriod(date || row.period);
  }).map(row => ({ ...row, evidence: row.evidence || 'actual' }));
}

function getDescriptiveAreaRows() {
  const totals = new Map();
  getDescriptiveDetailedRows().filter(row => row.evidence !== 'estimate').forEach(row => {
    const area = String(row.area || row.territory || 'Unknown');
    const total = totals.get(area) || { area, revenue: null, income: null, margin_revenue_basis: null, estimated: false };
    for (const metric of ['revenue', 'income', 'margin_revenue_basis']) {
      if (row[metric] != null && Number.isFinite(Number(row[metric]))) total[metric] = (total[metric] || 0) + Number(row[metric]);
    }
    totals.set(area, total);
  });
  return [...totals.values()].sort((left, right) => (right.revenue || 0) - (left.revenue || 0));
}

function getDescriptiveMonthlyRows() {
  return getDescriptiveSourceRows().filter(row => descriptivePeriodIncludes(row.period) && row.revenue != null && row.evidence !== 'estimate' && !row.missing);
}

function descriptiveAxisPeriods() {
  const allowed = descriptiveAllowedDateBounds();
  // Monthly Sales trend and Overview use the same all-history calendar span.
  const salesMonthlyHistory = dashboardPageIsActive('revenue') && descriptivePeriod === 'all'
    && !descriptiveUsesYearlyGrain() && typeof overviewSectorData !== 'undefined' && Boolean(overviewSectorData);
  if (typeof overviewStudyActive === 'function' && (overviewStudyActive() || salesMonthlyHistory)) {
    const firstYear = Math.max(overviewStudy.startYear,Number(allowed.start.slice(0,4)));
    const lastYear = Math.min(overviewStudy.endYear,Number(allowed.end.slice(0,4)));
    const years = Math.max(0,lastYear-firstYear+1);
    const recordedEnd = overviewSectorData?.observations?.end?.slice(0,7);
    const end = recordedEnd ? [recordedEnd,descriptiveLatestObservedMonth()].sort()[0] : String(lastYear)+'-12';
    return descriptiveUsesYearlyGrain() ? Array.from({length:years},(_,i)=>String(firstYear+i))
      : Array.from({length:years*12},(_,i)=>String(firstYear+Math.floor(i/12))+'-'+String(i%12+1).padStart(2,'0')).filter(period=>period<=end && period<=allowed.end.slice(0,7));
  }
  if (descriptiveUsesYearlyGrain()) {
    if (descriptivePeriod === 'custom') {
      const firstYear = Number(customDateStart.slice(0, 4));
      const lastYear = Number(customDateEnd.slice(0, 4));
      return Array.from({ length: lastYear - firstYear + 1 }, (_, index) => String(firstYear + index));
    }
    if (descriptivePeriod !== 'all') {
      const months = Number(descriptivePeriod);
      const end = descriptiveLatestObservedMonth();
      const start = shiftIsoPeriod(end, -(months - 1));
      const firstYear = Math.max(Number(start.slice(0, 4)), Number(allowed.start.slice(0,4)));
      const lastYear = Number(end.slice(0, 4));
      return Array.from({ length: lastYear - firstYear + 1 }, (_, index) => String(firstYear + index));
    }
    const years = new Set();
    (typeof overviewSectorData !== 'undefined' && overviewSectorData && dashboardPageIsActive('overview') ? DATA.monthly : dashboardRawMonthlyRows()).forEach(row => {
      const year = String(row.period || '').slice(0, 4);
      if (/^\d{4}$/.test(year) && descriptivePeriodIncludes(year) && !descriptiveIsFuturePeriod(year)) years.add(Number(year));
    });
    if (!years.size) {
      for (let y = 2017; y <= Number(allowed.end.slice(0, 4)); y++) years.add(y);
    }
    const observed = [...years].filter(Number.isInteger).sort((left, right) => left - right);
    if (!observed.length) return [];
    return Array.from({ length: observed[observed.length - 1] - observed[0] + 1 }, (_, index) => String(observed[0] + index));
  }
  if (descriptivePeriod === 'custom') {
    if (descriptiveUsesDailyGrain()) {
      return Array.from({ length: descriptiveCustomDayCount() }, (_, index) => shiftIsoDate(customDateStart, index));
    }
    const start = customDateStart.slice(0, 7), end = customDateEnd.slice(0, 7), periods = [];
    for (let period = start; period && period <= end; period = shiftIsoPeriod(period, 1)) periods.push(period);
    return periods;
  }
  if (descriptivePeriod === 'all') {
    const observed = dashboardRawMonthlyRows(typeof overviewSectorData !== 'undefined' && overviewSectorData && dashboardPageIsActive('overview') ? 'All' : undefined)
      .map(row => String(row.period || ''))
      .filter(period => /^\d{4}-\d{2}$/.test(period) && descriptivePeriodIncludes(period) && !descriptiveIsFuturePeriod(period))
      .sort();
    const start = observed[0] || '2017-01';
    const end = observed[observed.length - 1] || descriptiveLatestObservedMonth();
    const periods = [];
    for (let period = start; period && period <= end; period = shiftIsoPeriod(period, 1)) periods.push(period);
    return periods;
  }
  const months = Number(descriptivePeriod);
  const end = descriptiveLatestObservedMonth();
  const start = shiftIsoPeriod(end, -(months - 1));
  return Array.from({ length: months }, (_, index) => shiftIsoPeriod(start, index)).filter(period => period >= allowed.start.slice(0,7));
}

function getDescriptiveDisplayRows(sector) {
  const sourceRows = getDescriptiveSourceRows(sector);
  const independentFinancials = typeof overviewSectorData !== 'undefined' && overviewSectorData && dashboardPageIsActive('overview');
  if (descriptiveUsesYearlyGrain()) {
    if (comparisonMode === 'yoy') return descriptiveAxisPeriods().map(period => {
      const matched = descriptiveYearComparison(period, sector);
      return { period, revenue: matched.current, income: matched.currentIncome, margin_revenue_basis:matched.currentMarginBasis, observed_months: matched.matchedMonths,
        evidence: matched.matchedMonths ? 'actual' : 'unavailable', missing: !matched.matchedMonths };
    });
    const totals = new Map();
    sourceRows.forEach(row => {
      const period = String(row.period || '');
      const financialObservation = independentFinancials && row.income != null && Number.isFinite(Number(row.income));
      if (!/^\d{4}-\d{2}$/.test(period) || descriptiveIsFuturePeriod(period) || !descriptivePeriodIncludes(period) || (row.revenue == null && !financialObservation) || row.evidence === 'estimate' || row.missing) return;
      const year = period.slice(0, 4);
      const total = totals.get(year) || { period: year, revenue: 0, income: 0, marginBasis: 0, basisComplete: true, incomeComplete: true, observedMonths: new Set(), profitMonths: new Set(), evidence: 'actual' };
      total.revenue += Number(row.revenue) || 0;
      if (row.income == null || !Number.isFinite(Number(row.income))) {
        if (!independentFinancials) total.incomeComplete = false;
      }
      else { total.income += Number(row.income); total.profitMonths.add(period.slice(5, 7)); }
      if (row.margin_revenue_basis == null || !Number.isFinite(Number(row.margin_revenue_basis))) {
        if (!independentFinancials || row.income != null) total.basisComplete = false;
      }
      else total.marginBasis += Number(row.margin_revenue_basis);
      if (row.revenue != null) total.observedMonths.add(period.slice(5, 7));
      totals.set(year, total);
    });
    return descriptiveAxisPeriods().map(period => {
      const total = totals.get(period);
      return total
        ? { period, revenue: total.observedMonths.size ? total.revenue : null, income: total.incomeComplete && total.profitMonths.size ? total.income : null, margin_revenue_basis:total.basisComplete && total.profitMonths.size?total.marginBasis:null, evidence: 'actual', observed_months: total.observedMonths.size, profit_observed_months: total.profitMonths.size }
        : { period, revenue: null, income: null, evidence: 'unavailable', missing: true, observed_months: 0 };
    });
  }
  const source = new Map(sourceRows.map(row => [String(row.period), row]));
  const estimateRows = descriptivePeriod === 'custom' && !descriptiveUsesDailyGrain() ? dashboardMonthlyRows(sector) : sourceRows;
  return descriptiveAxisPeriods().map(period => source.get(period)
    || descriptiveWeightedEstimate(period, estimateRows)
    || { period, revenue: null, income: null, evidence: 'unavailable', missing: true });
}

// Compare the exact selected monthly populations, including custom boundary dates.
// This is shared by the yearly overlays and the growth chart/table.
function descriptiveYearComparison(year, sector) {
  const selected = getDescriptiveSourceRows(sector).filter(row => String(row.period).startsWith(String(year) + '-')
    && descriptivePeriodIncludes(row.period) && !descriptiveIsFuturePeriod(row.period));
  const priorRows = descriptivePeriod === 'custom'
    ? descriptiveCustomMonthlyRows(shiftIsoYear(customDateStart, -1), shiftIsoYear(customDateEnd, -1), sector)
    : dashboardRawMonthlyRows(sector);
  const prior = new Map(priorRows.map(row => [String(row.period), row]));
  let current = 0, previous = 0, currentIncome = 0, previousIncome = 0, matchedMonths = 0;
  const matchedPeriods = [];
  let currentIncomeComplete = true, previousIncomeComplete = true;
  let currentMarginBasis=0, previousMarginBasis=0, currentBasisComplete=true, previousBasisComplete=true;
  const observed = row => row && !row.missing && row.evidence !== 'estimate'
    && row.revenue != null && Number.isFinite(Number(row.revenue));
  selected.forEach(row => {
    const base = prior.get(descriptivePreviousPeriod(row.period));
    if (!observed(row) || !observed(base)) return;
    current += Number(row.revenue); previous += Number(base.revenue); matchedMonths++;
    matchedPeriods.push(String(row.period));
    if (row.income == null || !Number.isFinite(Number(row.income))) currentIncomeComplete = false;
    else currentIncome += Number(row.income);
    if (base.income == null || !Number.isFinite(Number(base.income))) previousIncomeComplete = false;
    else previousIncome += Number(base.income);
    if(row.margin_revenue_basis==null)currentBasisComplete=false;else currentMarginBasis+=Number(row.margin_revenue_basis);
    if(base.margin_revenue_basis==null)previousBasisComplete=false;else previousMarginBasis+=Number(base.margin_revenue_basis);
  });
  return { current: matchedMonths ? current : null, previous: matchedMonths ? previous : null, matchedMonths, matchedPeriods,
    currentIncome: matchedMonths && currentIncomeComplete ? currentIncome : null,
    previousIncome: matchedMonths && previousIncomeComplete ? previousIncome : null,
    currentMarginBasis:matchedMonths&&currentBasisComplete?currentMarginBasis:null,
    previousMarginBasis:matchedMonths&&previousBasisComplete?previousMarginBasis:null };
}

function getDescriptivePriorDisplayRows(sector) {
  if (descriptiveUsesYearlyGrain()) {
    return descriptiveAxisPeriods().map(period => {
      const matched = descriptiveYearComparison(period, sector);
      return { period: descriptivePreviousPeriod(period), revenue: matched.previous, income: matched.previousIncome, margin_revenue_basis:matched.previousMarginBasis,
        observed_months: matched.matchedMonths, evidence: matched.matchedMonths ? 'actual' : 'unavailable', missing: !matched.matchedMonths };
    });
  }
  const sourceRows = descriptivePeriod === 'custom' && !descriptiveUsesDailyGrain()
    ? descriptiveCustomMonthlyRows(shiftIsoYear(customDateStart, -1), shiftIsoYear(customDateEnd, -1), sector)
    : getDescriptiveSourceRows(sector);
  const source = new Map(sourceRows.map(row => [String(row.period), row]));
  const estimateRows = descriptivePeriod === 'custom' && !descriptiveUsesDailyGrain() ? dashboardMonthlyRows(sector) : sourceRows;
  const usedPriorPeriods = new Set();
  return descriptiveAxisPeriods().map(period => {
    const priorPeriod = descriptivePreviousPeriod(period);
    // Feb 28 and Feb 29 must not count the same prior-year day twice.
    if (usedPriorPeriods.has(priorPeriod)) return { period: priorPeriod, revenue: null, income: null,
      evidence: 'unavailable', missing: true, alignment_note: 'Prior day already matched after leap-day clamping' };
    usedPriorPeriods.add(priorPeriod);
    return source.get(priorPeriod)
      || descriptiveWeightedEstimate(priorPeriod, estimateRows)
      || { period: priorPeriod, revenue: null, income: null, evidence: 'unavailable', missing: true };
  });
}

function descriptivePeriodLabel() {
  if (descriptiveUsesYearlyGrain()) {
    const years = descriptiveAxisPeriods();
    const scope = descriptivePeriod === 'all' ? 'All Time' : descriptivePeriod === 'custom' ? 'Custom Range' : 'Last ' + descriptivePeriod + ' Months';
    return years.length
      ? scope + ' · ' + years[0] + '–' + descriptiveYearLabel(years[years.length - 1]) + ' · Yearly'
      : scope + ' · Yearly';
  }
  if (descriptivePeriod === 'custom') {
    const formatter = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    return formatter.format(new Date(customDateStart + 'T00:00:00Z')) + ' – ' + formatter.format(new Date(customDateEnd + 'T00:00:00Z'));
  }
  if (descriptivePeriod === 'all') {
    const periods = descriptiveAxisPeriods();
    return 'All Time · ' + (periods.length ? periods[0] + '–' + periods[periods.length - 1] + ' · ' : '') + 'Monthly';
  }
  const end = descriptiveLatestObservedMonth();
  const formatter = new Intl.DateTimeFormat('en-PH', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  return 'Last ' + descriptivePeriod + ' Months · through ' + formatter.format(new Date(end + '-01T00:00:00Z'));
}

function descriptivePointLabel(period, sector) {
  const text = String(period);
  if (/^\d{4}$/.test(text)) return descriptiveYearLabel(text, sector);
  const date = new Date(text.length === 7 ? text + '-01T00:00:00Z' : text + 'T00:00:00Z');
  if (Number.isNaN(date.getTime())) return text;
  return (descriptiveUsesDailyGrain() ? descriptivePointFormatters.daily : descriptivePointFormatters.monthly).format(date);
}

function descriptiveYearLabel(yearValue, sector) {
  const year = String(yearValue);
  const currentYear = descriptivePhtDate().slice(0, 4);
  const dates = descriptivePeriod !== 'all' && typeof getDiagnosticScope === 'function' ? getDiagnosticScope() : null;
  if (year === currentYear && (!dates || dates.start_date <= year+'-01-01' && dates.end_date === descriptivePhtDate())) return year + ' YTD';
  const bounded = dates && (dates.start_date > year + '-01-01' || dates.end_date < year + '-12-31');
  return year + (bounded ? ' · selected dates' : '');
}

function descriptiveYearNeedsCoverageNote(yearValue, sector) {
  const year = String(yearValue);
  if (!/^\d{4}$/.test(year)) return false;
  if (year === descriptivePhtDate().slice(0, 4)) return true;
  const months = new Set(dashboardRawMonthlyRows(sector).filter(row => String(row.period).startsWith(year + '-') && (row.revenue != null || (typeof overviewSectorData !== 'undefined' && overviewSectorData && dashboardPageIsActive('overview') && row.income != null)) && !row.missing && row.evidence !== 'estimate').map(row=>String(row.period).slice(5,7)));
  const dates = descriptivePeriod !== 'all' && typeof getDiagnosticScope === 'function' ? getDiagnosticScope() : null;
  const bounded = dates && (dates.start_date > year + '-01-01' || dates.end_date < year + '-12-31');
  return months.size > 0 && (months.size < 12 || bounded);
}

function setCustomDateRange(startValue, endValue) {
  const bounds = descriptiveAllowedDateBounds(), today = bounds.end, minimum = bounds.start;
  const validDate = value => { const date = new Date(value+'T00:00:00Z'); return /^\d{4}-\d{2}-\d{2}$/.test(String(value)) && Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value; };
  const valid = validDate(startValue) && validDate(endValue)
    && startValue >= minimum && startValue <= endValue && endValue <= today;
  const startInput = document.getElementById('customDateStart');
  const endInput = document.getElementById('customDateEnd');
  const error = document.getElementById('customDateError');
  if (!valid) {
    if (error) error.textContent = 'Choose valid dates between ' + minimum + ' and ' + today + '. From must be on or before To.';
    if (startInput) startInput.value = customDateStart;
    if (endInput) endInput.value = customDateEnd;
    return false;
  }
  if (error) error.textContent = '';
  customDateStart = String(startValue);
  customDateEnd = String(endValue);
  selectedYear = customDateStart.slice(0, 4);
  if (startInput) {
    startInput.value = customDateStart;
    startInput.min = minimum;
    startInput.max = customDateEnd;
  }
  if (endInput) {
    endInput.value = customDateEnd;
    endInput.min = customDateStart;
    endInput.max = today;
  }
  if (descriptivePeriod === 'custom') {
    refreshComparison();
    if (descriptivePageIsActive('products') && typeof renderProductPrioritizationTimeline === 'function') renderProductPrioritizationTimeline();
  }
  return true;
}

function openCustomDateCalendar(input) {
  if (!input) return;
  try {
    input.focus({ preventScroll: true });
    if (typeof input.showPicker === 'function') input.showPicker();
  } catch (_) {
    input.focus({ preventScroll: true });
  }
}

function setDescriptivePeriod(value, focusCustom = true) {
  descriptivePeriod = ['3', '6', '12', 'all', 'custom'].includes(String(value)) ? String(value) : '12';
  if (descriptivePeriod === 'custom') {
    const bounds = descriptiveAllowedDateBounds();
    let start = customDateStart < bounds.start ? bounds.start : customDateStart;
    let end = customDateEnd > bounds.end ? bounds.end : customDateEnd;
    if (start > end) { start = bounds.start; end = bounds.end; }
    customDateStart = start; customDateEnd = end;
    const startInput = document.getElementById('customDateStart'), endInput = document.getElementById('customDateEnd');
    if (startInput) startInput.value = start;
    if (endInput) endInput.value = end;
    const error = document.getElementById('customDateError'); if (error) error.textContent = '';
  }
  const periodSelect = document.getElementById('descriptivePeriodSelect');
  if (periodSelect && periodSelect.value !== descriptivePeriod) periodSelect.value = descriptivePeriod;
  const yearWrap = document.getElementById('singleYearWrap');
  if (yearWrap) yearWrap.style.display = 'none';
  const rangeWrap = document.getElementById('customDateRangeWrap');
  if (rangeWrap) rangeWrap.style.display = descriptivePeriod === 'custom' ? 'flex' : 'none';
  if (descriptivePeriod === 'custom' && focusCustom) openCustomDateCalendar(document.getElementById('customDateStart'));
  refreshComparison();
  if (descriptivePageIsActive('products') && typeof renderProductPrioritizationTimeline === 'function') renderProductPrioritizationTimeline();
}

function setDescriptiveGranularity(value) {
  descriptiveGranularity = ['auto', 'monthly', 'yearly'].includes(String(value)) ? String(value) : 'auto';
  const select = document.getElementById('chartGranularitySelect');
  if (select && select.value !== descriptiveGranularity) select.value = descriptiveGranularity;
  refreshComparison();
  if (typeof renderProductPrioritizationTimeline === 'function') renderProductPrioritizationTimeline();
  if (typeof renderSalesSectors === 'function') renderSalesSectors();
  if (typeof renderSalesHeatmap === 'function') renderSalesHeatmap();
}

function setDescriptiveComparisonMode(value) {
  comparisonMode = String(value) === 'yoy' ? 'yoy' : 'single';
  const select = document.getElementById('descriptiveComparisonSelect');
  if (select && select.value !== comparisonMode) select.value = comparisonMode;
  refreshComparison();
}
document.addEventListener('change', function(event) {
  if (event.target && event.target.id === 'analysisScopeSelect') {
    descriptiveObservedWindowCache = null;
    setDescriptivePeriod(descriptivePeriod,false);
  }
  if (event.target && event.target.id === 'descriptivePeriodSelect') setDescriptivePeriod(event.target.value);
  if (event.target && event.target.id === 'chartGranularitySelect') setDescriptiveGranularity(event.target.value);
  if (event.target && event.target.id === 'descriptiveComparisonSelect') setDescriptiveComparisonMode(event.target.value);
  if (event.target && (event.target.id === 'customDateStart' || event.target.id === 'customDateEnd')) {
    const start = document.getElementById('customDateStart');
    const end = document.getElementById('customDateEnd');
    if (start && end) {
      const updated = setCustomDateRange(start.value, end.value);
      if (updated && event.target.id === 'customDateStart') openCustomDateCalendar(end);
    }
  }
});
`

export function patchDescriptivePeriodFilters(script: string): string {
  let patched = script
    .replace(LEGACY_FILTER_STATE, DESCRIPTIVE_FILTER_STATE)
    .replace(
      "const FILTERBAR_PAGES = new Set(['overview', 'revenue']);",
      "const FILTERBAR_PAGES = new Set(['overview', 'revenue', 'products', 'territory']);",
    )
  if (patched === script) throw new Error('Unable to initialize descriptive period state.')

  patched = patched.replace(LEGACY_YEAR_ROWS, DESCRIPTIVE_YEAR_ROWS)
  if (!patched.includes(DESCRIPTIVE_YEAR_ROWS)) throw new Error('Unable to patch descriptive KPI rows.')

  patched = patched.replace(LEGACY_SET_YEAR, DESCRIPTIVE_SET_YEAR)
  if (!patched.includes(DESCRIPTIVE_SET_YEAR)) throw new Error('Unable to patch custom date compatibility.')

  patched = patched.replace(LEGACY_REFRESH_COMPARISON, RESPONSIVE_REFRESH_COMPARISON)
  if (!patched.includes(RESPONSIVE_REFRESH_COMPARISON)) throw new Error('Unable to patch responsive filter refresh.')

  const monthlyPattern = /function getMonthlyRowsForMode\(\) \{[\s\S]*?\}\n\nfunction baseChartOptions\(\)/
  patched = patched.replace(monthlyPattern, `${DESCRIPTIVE_MONTH_ROWS}\n\nfunction baseChartOptions()`)
  if (!patched.includes(DESCRIPTIVE_MONTH_ROWS)) throw new Error('Unable to patch descriptive chart rows.')

  patched = patched.replace(LEGACY_SELECTED_METRICS, DESCRIPTIVE_SELECTED_METRICS)
    .replace("salesGrossProfit: hasAnnualValues ? formatCurrency(selectedProfit) : 'Unavailable'", "salesGrossProfit: hasProfitValues ? formatCurrency(selectedProfit) : 'Unavailable'")
    .replace(
      "  const periodNote = document.querySelector('[data-sales-metric-period]');",
      `  const overviewRevenue = document.getElementById('kpiOverviewTotalRevenue');
  const overviewEvidenceRows = getDescriptiveDisplayRows();
  const overviewActualRows = getDescriptiveMonthlyRows();
  const overviewEstimateRows = overviewEvidenceRows.filter(row => row.evidence === 'estimate' && row.revenue != null);
  const overviewActualRevenue = overviewActualRows.reduce((sum, row) => sum + Number(row.revenue), 0);
  const overviewEstimatedRevenue = overviewEstimateRows.reduce((sum, row) => sum + Number(row.revenue), 0);
  if (overviewRevenue) overviewRevenue.textContent = overviewActualRows.length ? formatCurrency(overviewActualRevenue) : 'No observations';
  const overviewRevenueCard = overviewRevenue ? overviewRevenue.closest('.kpi-card') : null;
  const overviewRevenueLabel = overviewRevenueCard ? overviewRevenueCard.querySelector('.kpi-label') : null;
  if (overviewRevenueLabel) overviewRevenueLabel.textContent = 'Observed Net Sales · ' + descriptivePeriodLabel();
  let overviewBreakdown = document.getElementById('overviewRevenueEvidence');
  if (!overviewBreakdown && overviewRevenue) {
    overviewBreakdown = document.createElement('div');
    overviewBreakdown.id = 'overviewRevenueEvidence';
    overviewBreakdown.style.cssText = 'font-size:12px;line-height:1.6;margin:8px 0;overflow-wrap:anywhere';
    overviewRevenue.insertAdjacentElement('afterend', overviewBreakdown);
  }
  if (overviewBreakdown) overviewBreakdown.textContent = overviewEstimateRows.length
    ? 'Gap estimate: ' + formatCurrency(overviewEstimatedRevenue) + ' · Combined: ' + formatCurrency(overviewActualRevenue + overviewEstimatedRevenue) + ' (actual + estimate)'
    : 'Observed sales only; no gap estimates included';
  const overviewGrowthTag = document.getElementById('kpiOverviewGrowthTag');
  if (overviewGrowthTag) overviewGrowthTag.textContent = descriptiveUsesDailyGrain() && !hasAnnualValues
    ? 'Daily transaction data unavailable'
    : 'Observed sales only';
  const periodNote = document.querySelector('[data-sales-metric-period]');`,
    )
    .replace("if (periodNote) periodNote.textContent = 'Selected years: ' + yearRowsForMode.map(row => row.year).join(', ') + (yearRowsForMode.some(row => row.missing) ? ' · Missing annual values excluded from totals' : '');", "if (periodNote) periodNote.textContent = 'Selected period: ' + descriptivePeriodLabel() + (descriptiveRows.length ? '' : ' · No observations available');\n  renderSalesMetricContext(hasAnnualValues ? selectedRevenue : null, hasProfitValues ? selectedProfit : null);")
  if (!patched.includes(DESCRIPTIVE_SELECTED_METRICS)) throw new Error('Unable to patch descriptive KPI metrics.')
  patched = patched
    .replace(
      'const monthlyDataForMode = getMonthlyRowsForMode();',
      'const monthlyDataForMode = getMonthlyRowsForMode();\n  const descriptiveAreaRows = getDescriptiveAreaRows();',
    )
    .replaceAll('DATA.by_area.map((row) => row.area)', 'descriptiveAreaRows.map((row) => row.area)')
    .replaceAll('DATA.by_area.map((row) => row.revenue)', 'descriptiveAreaRows.map((row) => row.revenue)')
    .replaceAll(
      '(DATA.by_area.length ? DATA.by_area : MOCK_BY_AREA)',
      'descriptiveAreaRows',
    )
  return patched
}
