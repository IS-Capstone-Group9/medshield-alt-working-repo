export const FORECAST_VALIDATION_MARKUP = String.raw`
<style>
[data-forecast-validation] { margin-top: 10px; max-width: 100%; box-sizing: border-box; overflow-x: hidden; }
[data-forecast-validation] canvas { max-width: 100%; }
[data-forecast-validation] .forecast-controls { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2, 8px) var(--space-3, 12px); margin: var(--space-2, 8px) 0; align-items: end; max-width: 100%; }
[data-forecast-validation] label { font-size: 12px; font-weight: 600; color: var(--text-secondary); max-width: 100%; }
[data-forecast-validation] .forecast-controls > label { min-width: 0; }
[data-forecast-validation] select, [data-forecast-validation] input[type="text"] { display: block; width: 100%; max-width: 100%; box-sizing: border-box; padding: 7px 10px; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-card,#fff); color: var(--text-primary); font-size: 12px; margin-top: 4px; }
[data-forecast-validation] p { line-height: 1.5; margin: var(--space-2, 8px) 0; word-break: break-word; }
[data-forecast-validation] .forecast-hero-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-3, 12px); margin: var(--space-3, 12px) 0; }
[data-forecast-validation] .forecast-hero-card { padding: 14px 16px; border: 1px solid var(--border); border-radius: 8px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04); }
[data-forecast-validation] .forecast-hero-card .hero-label { font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
[data-forecast-validation] .forecast-hero-card .hero-val { font-size: 20px; font-weight: 800; color: var(--text-primary); margin: 4px 0 2px 0; }
[data-forecast-validation] .forecast-hero-card .hero-sub { font-size: 12px; color: var(--text-secondary); }
[data-forecast-validation] .decomp-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin: 16px 0; }
[data-forecast-validation] .decomp-card { background: #FFFFFF; border: 1px solid var(--border); border-radius: 8px; padding: 14px 16px; box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04); }
[data-forecast-validation] .decomp-title { font-size: 12px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
[data-forecast-validation] .decomp-val { font-size: 16px; font-weight: 800; color: var(--accent,#0ea5e9); margin-bottom: 2px; }
[data-forecast-validation] .decomp-desc { font-size: 11px; color: var(--text-muted); line-height: 1.4; }
@media(max-width:900px){[data-forecast-validation] .forecast-hero-grid{grid-template-columns:repeat(2,minmax(0,1fr))}[data-forecast-validation] .decomp-grid{grid-template-columns:1fr}}
@media(max-width:1280px){[data-forecast-validation] .forecast-controls{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){[data-forecast-validation] .forecast-hero-grid{grid-template-columns:1fr}[data-forecast-validation] .chart-header{flex-wrap:wrap}[data-forecast-validation] select{max-width:100%}}
@media(max-width:560px){[data-forecast-validation] .forecast-controls{grid-template-columns:1fr}}
#forecastEstimatePanel{margin:16px 0}
#forecastEstimateTable{width:100%;min-width:0;table-layout:fixed}
#forecastEstimateTable th,#forecastEstimateTable td{white-space:normal;overflow-wrap:anywhere;padding:10px 6px}
#forecastEstimateTable th:first-child{width:24%}
#forecastEstimateTable th:nth-child(2){width:42%}
[data-forecast-validation] .forecast-buyer-scope { grid-column: 1 / -1; width: fit-content; border: 0; padding: 0; margin: 0; min-width: 0; max-width: 100%; }
[data-forecast-validation] .forecast-buyer-scope legend { padding: 0; font-size: 12px; font-weight: 600; color: var(--text-secondary); }
[data-forecast-validation] .forecast-buyer-options { display: flex; flex-wrap: wrap; gap: var(--space-1, 4px) var(--space-2, 8px); padding: var(--space-1, 4px) var(--space-2, 8px); margin-top: var(--space-1, 4px); border: 1px solid var(--border); border-radius: 6px; background: var(--bg-card,#fff); }
[data-forecast-validation] .forecast-buyer-options label { display: inline-flex; align-items: center; gap: 5px; min-height: 24px; cursor: pointer; }
[data-forecast-validation] .forecast-buyer-options input { margin: 0; accent-color: var(--accent,#0ea5e9); }
[data-forecast-validation] .forecast-buyer-options input:focus-visible { outline: 2px solid var(--accent,#0ea5e9); outline-offset: 3px; }
</style>
<div class="chart-card" data-forecast-validation>
  <div class="chart-header"><h2 class="chart-title" data-forecast-heading>Monthly sales estimates</h2><button class="btn btn-secondary" id="forecastExport" onclick="exportForecastValidationCSV()" aria-describedby="forecastExportReason" disabled>Export evidence CSV</button></div>
  <p id="forecastExportReason">Load source evidence to enable this export.</p>
  <progress id="forecastLoadingProgress" aria-label="Loading forecast evidence" hidden></progress>
  <div class="forecast-controls">
    <fieldset class="forecast-buyer-scope"><legend>Buyer scope</legend>
      <input type="hidden" id="forecastSector" value="All">
      <div class="forecast-buyer-options">
        <label><input type="checkbox" value="All" checked onchange="changeForecastScope('sector', this)"> All</label>
        <label><input type="checkbox" value="Government" onchange="changeForecastScope('sector', this)"> Government</label>
        <label><input type="checkbox" value="Private" onchange="changeForecastScope('sector', this)"> Private</label>
        <label><input type="checkbox" value="Internal" onchange="changeForecastScope('sector', this)"> Internal</label>
        <label><input type="checkbox" value="Unknown" onchange="changeForecastScope('sector', this)"> Unknown</label>
      </div>
    </fieldset>
    <label>Product scope<select id="forecastProduct" onchange="changeForecastScope('product')"><option value="">All products — revenue only</option></select></label>
    <label>Target measure<select id="forecastMetric" onchange="changeForecastScope('metric')"><option value="revenue">Recorded net sales (₱)</option><option value="quantity">Delivered source units — eligible only</option></select></label>
    <label>Display window<select id="forecastHorizon" onchange="renderForecastValidation()"><option value="3" selected>3 months from current month</option><option value="6">6 months from current month</option><option value="12">12 months from current month</option></select></label>
  </div>
  <p id="forecastAvailability" role="status" hidden></p>
  <details class="analytical-output-notes" id="forecastSourceDetails"><summary>Source details</summary>
    <p class="analytical-output-scope" id="forecastStatus">Validation status unavailable</p>
    <p id="forecastSource"></p>
  </details>
  <section id="forecastOutlook">
    <div class="forecast-heading forecast-monthly-context">
      <span id="forecastCandidateBadge" class="forecast-candidate" hidden>Unpublished candidate</span>
      <p class="analytical-output-scope" id="forecastCalendar"></p>
    </div>
    <p id="forecastMonthlyMethod" hidden></p>
    <p id="forecastMonthlyPreviewScope" hidden></p>
    <dl class="forecast-metrics" id="forecastMonthlyMetrics" hidden></dl>
    <div class="forecast-split forecast-monthly-results">
      <section class="forecast-side-card" aria-labelledby="forecastChartHeading" id="forecastMonthlyChartCard" hidden>
        <h3 class="chart-title" id="forecastChartHeading">Sales by month</h3>
        <div id="forecastChartKey" class="forecast-chart-key forecast-monthly-key">
          <span id="forecastRecordedKey"><i class="forecast-line-key" aria-hidden="true"></i><span id="forecastRecordedLabel">Recorded sales</span></span>
          <span id="forecastUpcomingKey"><i class="forecast-line-key forecast-line-key-dashed" aria-hidden="true"></i><span id="forecastUpcomingLabel">Unpublished estimates</span></span>
        </div>
        <div class="chart-wrap forecast-chart-wrap forecast-monthly-plot"><canvas id="forecastChart" role="img" aria-label="Recorded and estimated values by month"></canvas></div>
        <p class="chart-subtitle" id="forecastGapNote" hidden></p>
        <p class="chart-subtitle" id="forecastPlotScope" role="status"></p>
        <div class="forecast-card-footer"><p class="analytical-output-scope" id="forecastUseSummary">Forecast use unavailable.</p></div>
        <details id="forecastMonthlyDetails" class="chart-method" hidden><summary>Exact values &amp; method</summary>
          <section id="forecastRecordedDetails" hidden aria-label="Recorded values on the chart">
            <div role="region" tabindex="0" aria-label="Recorded values on the chart" class="forecast-monthly-table"><table id="forecastRecordedTable" class="product-table" aria-label="Recorded values on the chart"></table></div>
          </section>
          <section id="forecastEstimatePanel" hidden aria-label="Monthly estimates">
            <p id="forecastEstimateSummary"></p>
            <div role="region" tabindex="0" aria-label="Monthly estimates" class="forecast-monthly-table"><table id="forecastEstimateTable" class="product-table" aria-label="Monthly estimates"></table></div>
          </section>
        </details>
      </section>
      <aside class="forecast-side-card forecast-error-card" aria-labelledby="forecastMonthlyErrorHeading">
        <h3 class="chart-title" id="forecastMonthlyErrorHeading">Past forecast error</h3>
        <strong id="forecastMonthlyError" class="forecast-error-value" aria-live="polite">Unavailable</strong>
        <p id="forecastMonthlyErrorScope"></p><p id="forecastMonthlyErrorMeaning"></p>
        <div id="forecastMonthlyErrorExample" hidden>
          <h4 id="forecastMonthlyExampleTitle"></h4>
          <dl><div><dt>Estimated</dt><dd id="forecastMonthlyExampleEstimate"></dd></div>
            <div><dt>Recorded</dt><dd id="forecastMonthlyExampleActual"></dd></div>
            <div><dt>Miss</dt><dd><strong id="forecastMonthlyExampleMiss"></strong></dd></div></dl>
        </div>
        <button type="button" class="forecast-link" data-forecast-open="accuracy">See past accuracy <span aria-hidden="true">›</span></button>
      </aside>
    </div>
  </section>
  <section id="forecastAccuracy">
    <p class="analytical-output-takeaway" id="forecastTakeaway">Loading forecast evidence…</p>
  <div class="forecast-hero-grid" id="forecastMetrics">
    <div class="forecast-hero-card"><div class="hero-label" title="Total absolute prediction error divided by total absolute recorded values; lower is better.">Total miss as % of recorded values</div><div class="hero-val" id="kpiForecastWape">Unavailable</div><div class="hero-sub">Lower is better</div></div>
    <div class="forecast-hero-card"><div class="hero-label">Average miss per month</div><div class="hero-val" id="kpiForecastMae">Unavailable</div><div class="hero-sub">Average absolute gap</div></div>
    <div class="forecast-hero-card"><div class="hero-label" title="Mean prediction minus actual: positive means overforecast; negative means underforecast.">Direction of error</div><div class="hero-val" id="kpiForecastBias">Unavailable</div><div class="hero-sub" id="forecastBiasDirection">Average per month</div></div>
  </div>
  <details><summary>Compare historical models</summary>
  <p class="chart-subtitle">Compare errors on common evaluation keys. A lower historical error does not establish future accuracy or model approval.</p>
  <div role="region" tabindex="0" aria-label="Historical model comparison" style="overflow-x:auto"><table id="forecastBenchmarkTable" class="product-table" aria-label="Models compared on common evaluation keys"></table></div>
  </details>
  <details><summary>Backtest error and bias by forecast lead</summary><div role="region" tabindex="0" aria-label="Backtest errors by forecast lead" style="overflow-x:auto"><table id="forecastLeadTable" class="product-table"></table></div></details>
  <details><summary>Monthly actuals, predictions and historical errors</summary><div role="region" tabindex="0" aria-label="Monthly actuals predictions and historical errors" style="overflow-x:auto"><table id="forecastEvidenceTable" class="product-table"></table></div></details>
  <details class="analytical-output-notes"><summary>Validation methods, coverage and source</summary>
    <p id="forecastPastError"></p><p id="forecastErrorContext"></p>
    <p>Larger misses count more (RMSE) · <strong id="kpiForecastRmse">Unavailable</strong></p>
    <p id="forecastWindow"></p>
    <p id="forecastAssumptions">Historical error is retrospective evidence. Revenue measures commercial sales; source units require product eligibility.</p>
    <p id="forecastErrorExplanation"></p>
    <p id="forecastBandNote"></p>
    <p id="forecastReview">Review validation and publication status before using any prediction.</p>
    <p id="forecastEvaluationScope"></p>
    <p id="forecastCoverage"></p>
    <p>Revenue is a commercial measure. It does not establish medicine demand, stock positions or procurement requirements. Disease/weather effects and model decomposition are unavailable unless separately published.</p>
  </details>
  </section>
</div>
`;

export const FORECAST_VALIDATION_SCRIPT = String.raw`
let forecastValidationData = null;
let forecastValidationState = 'idle';
let forecastValidationMessage = '';
let forecastValidationExport = [];
let forecastValidationModel = '';

function syncForecastBuyerScope(scope) {
  const selected = String(scope || 'All').split(',');
  document.getElementById('forecastSector').value = selected.join(',');
  document.querySelectorAll('.forecast-buyer-options input').forEach(control => {
    control.checked = selected.includes(control.value);
  });
}

function changeForecastScope(field, changed) {
  const el = id => document.getElementById(id);
  if (field === 'sector') {
    const controls = [...document.querySelectorAll('.forecast-buyer-options input')];
    if (changed?.value === 'All' && changed.checked) controls.forEach(control => { control.checked = control.value === 'All'; });
    else if (changed?.value !== 'All') controls.find(control => control.value === 'All').checked = false;
    const selected = controls.filter(control => control.checked).map(control => control.value);
    syncForecastBuyerScope(selected.length ? selected.join(',') : 'All');
    el('forecastProduct').value = ''; el('forecastMetric').value = 'revenue';
    setForecastValidationData(null, 'Loading source-backed forecast evidence…');
  }
  window.dispatchEvent(new CustomEvent('medshield:forecast-change'));
}

function setForecastValidationData(data, error) {
  const period = value => typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
  const asOf = data?.source?.as_of?.slice(0, 7);
  // A review estimate cannot overwrite an observed month or masquerade as publication.
  // Decision 039: estimates start the month after the latest recorded sales (origin), even when that month is already past.
  const invalidEstimates = data?.views && Object.values(data.views).some(view => Object.values(view.models || {}).some(model =>
    model.candidate_estimates !== undefined && (!Array.isArray(model.candidate_estimates) || model.candidate_estimates.some(p =>
      !period(p.period) || p.period <= data.origin || p.origin !== data.origin
      || p.actual !== null || p.evidence_role !== 'unpublished_baseline_estimate' || p.publication_approved !== false || p.activation_allowed !== false
      || (p.prediction !== null && (typeof p.prediction !== 'number' || !Number.isFinite(p.prediction)))))));
  if (invalidEstimates) { data = null; error = 'Revenue estimates rejected: source origin, missing-month scope or unpublished status is invalid.'; }
  if (data && (!Array.isArray(data.actuals) || data.actuals.some(r => !period(r.period) || (asOf && r.period >= asOf)) || (data.origin && (!period(data.origin) || (asOf && data.origin >= asOf))))) {
    data = null;
    error = 'Forecast evidence rejected: actuals must be valid closed calendar months before the source as-of month.';
  }
  forecastValidationData = data && data.views && data.scope && data.source && data.models ? data : null;
  forecastValidationState = forecastValidationData ? 'ready' : /^Loading/i.test(error || '') ? 'loading' : error ? 'unavailable' : 'idle';
  forecastValidationMessage = error || '';
  if (forecastValidationData) {
    syncForecastBuyerScope(data.scope.sector);
    ['metric'].forEach(key => {
      const control = document.getElementById('forecastMetric');
      if ([...control.options].some(option => option.value === data.scope[key])) control.value = data.scope[key];
    });
    const product = document.getElementById('forecastProduct');
    product.replaceChildren(new Option('All products — revenue only', ''));
    (data.products || []).forEach(p => product.add(new Option(p, p)));
    product.value = data.scope.product || '';
  }
  renderForecastValidation(error);
  if (typeof renderPredictiveResearch === 'function') renderPredictiveResearch();
}

function renderForecastValidation(error) {
  try { renderForecastValidationContent(error); }
  finally { if (typeof renderOverviewPredictiveSummary === 'function') renderOverviewPredictiveSummary(); }
}

const forecastMonthFormat = new Intl.DateTimeFormat('en-PH', {month:'short', year:'numeric', timeZone:'UTC'});
const forecastMonthLongFormat = new Intl.DateTimeFormat('en-PH', {month:'long', year:'numeric', timeZone:'UTC'});
function forecastMonthText(period, long = false) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period || '')) return '';
  return (long ? forecastMonthLongFormat : forecastMonthFormat).format(new Date(period + '-01T00:00:00Z'));
}

function forecastMonthRange(start, end) {
  const first = forecastMonthText(start), last = forecastMonthText(end);
  if (!first || !last || start === end) return last || first;
  return (start.slice(0, 4) === end.slice(0, 4) ? first.replace(/ \d{4}$/, '') : first) + '–' + last;
}

function forecastShortValue(value, pesoTarget, unit) {
  if (!Number.isFinite(value)) return 'Unavailable';
  const sign = value < 0 ? '−' : '';
  const amount = Math.abs(value).toLocaleString('en-PH', {notation:'compact', maximumFractionDigits:2});
  return pesoTarget ? sign + '₱' + amount : sign + amount + ' ' + unit;
}

function renderMonthlyForecastError(el, metrics, view, matched, pesoTarget, unit) {
  const scored = Number.isFinite(metrics.n) && metrics.n > 0;
  const score = scored && Number.isFinite(metrics.wape) && metrics.wape >= 0 ? metrics.wape : null;
  el('forecastMonthlyError').textContent = score === null ? 'Unavailable'
    : score > 0 && score < 0.1 ? '<0.1%' : score.toLocaleString('en-PH', {minimumFractionDigits:1, maximumFractionDigits:1}) + '%';
  const ordered = [...matched].sort((a, b) => a.period.localeCompare(b.period));
  const latest = ordered.at(-1);
  const datesMatch = scored && ordered.length === metrics.n;
  const dates = forecastMonthRange(datesMatch ? ordered[0].period : view.evaluation_start, datesMatch ? latest.period : view.evaluation_end);
  el('forecastMonthlyErrorScope').textContent = scored ? [dates, metrics.n + (metrics.n === 1 ? ' month tested' : ' months tested')].filter(Boolean).join(' · ') : 'No scored months for this selection.';
  const moneyExplanation = pesoTarget && datesMatch && ordered.every(p => p.actual >= 0) && (score === 0 || score >= 1);
  el('forecastMonthlyErrorMeaning').textContent = score === null
    ? metrics.unavailable_reason === 'zero_absolute_actual_denominator' ? 'The recorded values are zero across the test months.' : 'A percentage error is unavailable for this selection.'
    : moneyExplanation ? 'About ₱' + Math.round(score).toLocaleString('en-PH') + ' of total miss per ₱100 in recorded sales.'
      : 'Total size of the misses as a share of recorded values, measured across the test months.';
  if (!latest) return;
  const diff = latest.prediction - latest.actual;
  el('forecastMonthlyExampleTitle').textContent = forecastMonthText(latest.period, true) + ' example';
  el('forecastMonthlyExampleEstimate').textContent = forecastShortValue(latest.prediction, pesoTarget, unit);
  el('forecastMonthlyExampleActual').textContent = forecastShortValue(latest.actual, pesoTarget, unit);
  el('forecastMonthlyExampleMiss').textContent = diff === 0 ? 'Matched' : forecastShortValue(Math.abs(diff), pesoTarget, unit) + (diff < 0 ? ' low' : ' high');
  el('forecastMonthlyErrorExample').hidden = false;
}

function renderForecastValidationContent(error) {
  const el = id => document.getElementById(id);
  if (!el('forecastStatus')) return;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const fmt = value => finite(value) ? value.toLocaleString('en-PH', {maximumFractionDigits: 2}) : 'Unavailable';
  ['forecastChart', 'overviewForecastChart'].forEach(id => { const canvas = el(id); if (canvas) Chart.getChart(canvas)?.destroy(); });
  ['forecastCalendar','forecastPastError','forecastWindow','forecastPlotScope','forecastBandNote','forecastEvaluationScope','forecastCoverage','forecastBenchmarkTable','forecastLeadTable','forecastEvidenceTable','forecastSource','forecastAssumptions','forecastErrorExplanation','forecastErrorContext','forecastMonthlyMetrics','forecastMonthlyMethod','forecastMonthlyPreviewScope','forecastMonthlyErrorScope','forecastMonthlyErrorMeaning','forecastMonthlyExampleTitle','forecastMonthlyExampleEstimate','forecastMonthlyExampleActual','forecastMonthlyExampleMiss','forecastRecordedTable','forecastGapNote'].forEach(id => { if(el(id)) el(id).textContent = ''; });
  el('forecastUseSummary').textContent = 'Forecast use unavailable.';
  delete el('forecastCalendar').dataset.lastActual;
  ['forecastMonthlyMetrics','forecastMonthlyMethod','forecastMonthlyPreviewScope','forecastCandidateBadge','forecastMonthlyChartCard','forecastMonthlyErrorExample','forecastMonthlyDetails','forecastRecordedDetails','forecastAvailability','forecastGapNote'].forEach(id => { el(id).hidden = true; });
  el('forecastMonthlyDetails').open = false;
  el('forecastMonthlyError').textContent = 'Unavailable';
  el('forecastBiasDirection').textContent = 'Average per month';
  el('forecastEstimatePanel').hidden = true;
  el('forecastEstimateSummary').textContent = '';
  el('forecastEstimateTable').textContent = '';
  el('forecastTakeaway').textContent = 'Forecast evidence unavailable.';
  el('forecastReview').textContent = 'Review validation and publication status before using any prediction.';
  ['kpiForecastMae','kpiForecastWape','kpiForecastRmse','kpiForecastBias'].forEach(id => el(id).textContent = 'Unavailable');
  el('forecastMetrics').querySelectorAll('.hero-sub').forEach(node => { node.textContent = node.textContent.replace(/ · n=.*$/, ''); });
  forecastValidationExport = [];
  forecastValidationModel = '';
  el('forecastExport').disabled = true;
  const data = forecastValidationData;
  const loading = !data && forecastValidationState === 'loading';
  if (loading) el('forecastMonthlyError').textContent = 'Loading…';
  const mainWrap = el('forecastChart').closest('.chart-wrap');
  if (mainWrap) {
    mainWrap.classList.toggle('skeleton', loading);
    mainWrap.hidden = !loading;
  }
  el('forecastMetrics').querySelectorAll('.hero-val').forEach(node => {
    node.classList.toggle('skeleton', loading);
    node.classList.toggle('skeleton-value', loading);
  });
  el('forecastLoadingProgress').hidden = !loading;
  el('forecastStatus').closest('[data-forecast-validation]').setAttribute('aria-busy', String(loading));
  el('forecastExportReason').textContent = loading ? 'Export disabled while source evidence loads.' : 'Load source evidence to enable this export.';
  el('forecastExportReason').classList.remove('dashboard-visually-hidden');
  el('forecastExport').title = el('forecastExportReason').textContent;
  if (!data) {
    const message = loading ? 'Loading (can take up to a minute)' : forecastValidationState === 'unavailable'
      ? 'Source unavailable: ' + (forecastValidationMessage || error || 'Forecast evidence could not be loaded.').replace(/^Source unavailable[:.]?\s*/i, '')
      : 'Forecast evidence not loaded. Refresh the forecast chart or open Forecast Modeling to load it.';
    el('forecastTakeaway').textContent = message;
    el('forecastUseSummary').textContent = loading ? 'Waiting for source evidence before evaluating a forecast.' : 'Forecast use unavailable.';
    el('forecastStatus').textContent = message;
    el('forecastAvailability').textContent = message;
    el('forecastAvailability').hidden = false;
    el('forecastReview').textContent = 'Restore source evidence before evaluating or using a forecast.';
    if (el('overviewForecastStatus')) el('overviewForecastStatus').textContent = el('forecastStatus').textContent;
    return;
  }
  const h = Number(el('forecastHorizon').value);
  const view = data.views[String(h)];
  const [releasedModel] = data.status === 'published' ? Object.keys(view?.models || {}) : [];
  const key = releasedModel || 'recent_mean_6';
  const result = view?.models?.[key];
  forecastValidationModel = result ? key : '';
  const name = data.models[key] || key;
  const protocol = view?.evaluation_protocol || data.evaluation_protocol || 'Unavailable';
  const scope = data.scope.sector.split(',').join(' + ') + ' · ' + (data.scope.product || 'All products') + ' · ' + data.scope.unit;
  const approved = data.status === 'published' && data.publication_status === 'approved' && !!data.run_id && !!data.release_id;
  el('forecastStatus').textContent = (approved ? 'Approved published forecast' : data.status === 'published' ? 'Published model evidence — approval not established' : result ? 'Tested on past months' : 'No eligible forecast evidence') + ' · ' + (data.publication_status || 'Publication status unavailable') + ' · ' + scope;
  if (result) el('forecastStatus').textContent += ' · Origin: ' + (data.origin || 'Unavailable') + ' · ' + h + '-month horizon';
  if (data.scope.sector !== 'All') el('forecastStatus').textContent += ' · Buyer mapping pending';
  el('forecastReview').textContent = approved ? 'Review supported leads, intervals and source freshness before applying the published forecast.' : 'Review benchmark errors and reporting coverage. No approved published forecast is established for this scope.';
  el('forecastAssumptions').textContent = (data.scope.metric === 'revenue' || data.scope.unit === 'PHP' ? 'Revenue research; medicine demand and stock requirements are unverified.' : 'Delivered units are specific to the eligible product and packaging.')
    + (data.scope.sector !== 'All' ? ' Buyer groups follow proposed reporting mappings.' : '') + ' Historical errors do not establish future accuracy.';
  if (el('overviewForecastStatus')) el('overviewForecastStatus').textContent = el('forecastStatus').textContent;
  el('forecastSource').textContent = 'Source: ' + (data.source.file || 'Unavailable') + ' · checksum ' + (data.source.checksum || 'Unavailable') + ' · reporting coverage: ' + (data.reporting_coverage_status || 'Unavailable') + ' · ' + (data.limitations || []).join(' ');
  const pesoTarget = data.scope.metric === 'revenue' || data.scope.unit === 'PHP';
  const targetUnit = esc(pesoTarget ? '₱' : data.scope.unit);
  const comparisons = view?.comparisons || view?.models;
  if (comparisons) {
    const rows = Object.entries(comparisons).map(([model, value]) => {
      const metrics = value.comparison_metrics || {};
      const cells = [esc(data.models[model] || model), fmt(metrics.n), fmt(metrics.mae), fmt(metrics.rmse),
        fmt(metrics.wape), fmt(metrics.bias), esc(value.selection_reason || 'Exploratory benchmark; no champion approval')];
      return '<tr><td>' + cells.join('</td><td>') + '</td></tr>';
    });
    el('forecastBenchmarkTable').innerHTML = '<thead><tr><th>Model</th><th>Common observations</th><th>MAE (' + targetUnit
      + ')</th><th>RMSE (' + targetUnit + ')</th><th>WAPE (%)</th><th>Mean signed bias (' + targetUnit
      + ')</th><th>Selection</th></tr></thead><tbody>' + rows.join('') + '</tbody>';
  }
  if (!result) {
    const unavailable = data.status === 'empty'
      ? 'No recorded net-sales observations for ' + data.scope.sector + ' in this source; missing months are not zero sales.'
      : 'No eligible model evidence for this scope.';
    el('forecastTakeaway').textContent = unavailable;
    el('forecastWindow').textContent = unavailable + ' ' + (data.limitations || []).join(' ');
    el('forecastAvailability').textContent = unavailable;
    el('forecastAvailability').hidden = false;
    return;
  }
  const estimates = approved ? [] : (result.candidate_estimates || []);
  const future = estimates.length ? estimates : result.forecast || [];
  const backtest = result.backtest || [];
  const history = data.actuals.slice(-24);
  const monthNo = p => { const [year, month] = p.split('-').map(Number); return year * 12 + month - 1; };
  const periodName = n => Math.floor(n / 12) + '-' + String(n % 12 + 1).padStart(2, '0');
  const periods = [...history, ...backtest, ...future].map(r => r.period).sort();
  const all = [];
  if (periods.length) for (let n = monthNo(periods[0]), last = monthNo(periods.at(-1)); n <= last; n++) all.push(periodName(n));
  const actual = new Map(data.actuals.map(r => [r.period, r.actual]));
  const past = new Map(backtest.map(r => [r.period, r]));
  const next = new Map(future.map(r => [r.period, r]));
  const points = (map, field) => all.map(p => finite(map.get(p)?.[field]) ? map.get(p)[field] : null);
  const lead = p => p.lead ?? p.lead_months ?? (p.origin ? monthNo(p.period) - monthNo(p.origin) : null);
  el('forecastWindow').textContent = (future.length ? future[0].period + ' to ' + future.at(-1).period + ' · ' + h + ' displayed months · true forecast leads ' + lead(future[0]) + '–' + lead(future.at(-1)) : 'No future points published') + ' · last actual ' + (data.last_actual_period || data.origin || 'Unavailable') + ' · ' + (data.months_since_origin ?? 'Unavailable') + ' closed months behind source as-of ' + data.source.as_of + '.';
  const cutoff = data.last_actual_period || data.origin;
  const targetLabel = pesoTarget ? 'Sales recorded through ' : 'Units recorded through ';
  el('forecastCalendar').textContent = [forecastMonthRange(future[0]?.period, future.at(-1)?.period),
    forecastMonthText(cutoff) ? targetLabel + forecastMonthText(cutoff) : 'Recorded data cutoff unavailable'].filter(Boolean).join(' · ');
  el('forecastCalendar').dataset.lastActual = cutoff || '';
  if (estimates.length) {
    el('forecastEstimatePanel').hidden = false;
    el('forecastCandidateBadge').hidden = false;
    el('forecastEstimateSummary').textContent = future[0].period + ' – ' + future.at(-1).period + ': ' + name + '. Uses recorded sales through ' + data.origin + '. Unpublished planning estimate.';
    el('forecastEstimateTable').innerHTML = '<thead><tr><th>Month</th><th>Estimate (' + esc(data.scope.unit) + ')</th><th>Evidence</th></tr></thead><tbody>' + estimates.map(p => '<tr><th scope="row">' + esc(p.period) + '</th><td>' + fmt(p.prediction) + '</td><td>Unpublished' + (p.missing_reason ? ' · ' + esc(p.missing_reason.replace(/_/g, ' ')) : '') + '</td></tr>').join('') + '</tbody>';
    if (key === 'recent_mean_6') {
      el('forecastMonthlyMethod').textContent = 'Uses the average of the latest six calendar months.';
      el('forecastMonthlyMethod').hidden = false;
    }
  }
  const forecastValues = future.filter(p => finite(p.prediction));
  if (forecastValues.length || estimates.length) {
    const preview = future.slice(0, 3);
    const cards = preview.map(point => {
      const tile = document.createElement('div'), month = document.createElement('dt'), value = document.createElement('dd');
      month.textContent = forecastMonthText(point.period);
      value.textContent = forecastShortValue(point.prediction, pesoTarget, data.scope.unit);
      tile.append(month, value);
      return tile;
    });
    el('forecastMonthlyMetrics').replaceChildren(...cards);
    el('forecastMonthlyMetrics').hidden = false;
    el('forecastMonthlyPreviewScope').hidden = future.length <= preview.length;
    el('forecastMonthlyPreviewScope').textContent = 'First ' + preview.length + ' of ' + future.length + ' requested months';
  }
  // An adjacent recorded endpoint can anchor the line. Missing months remain gaps.
  const futurePlot = points(next,'prediction');
  const firstFuture = futurePlot.findIndex(finite);
  const joinsActual = firstFuture > 0 && finite(actual.get(all[firstFuture - 1]));
  if (joinsActual) futurePlot[firstFuture - 1] = actual.get(all[firstFuture - 1]);
  const datasets = [
    {label:'Observed actuals (' + data.scope.unit + ')',data:all.map(p => finite(actual.get(p)) ? actual.get(p) : null),borderColor:'#1E3A5F',pointRadius:3},
    {label:name + ' tested on past months',data:points(past,'prediction'),borderColor:'#D97706',borderDash:[5,4],pointRadius:3},
    {label:name + (estimates.length ? ' estimate (unpublished)' : ' future prediction'),data:futurePlot,borderColor:'#0EA5E9',borderDash:[6,3],pointRadius:3}
  ];
  // Only draw bounds accompanied by an explicit supported interval definition.
  const supported = p => finite(p.lower) && finite(p.upper) && p.lower <= p.upper && !p.interval_reason && (p.interval_level || p.interval?.nominal_level);
  if (future.some(supported)) {
    datasets.push({label:'Published interval upper',data:all.map(p => supported(next.get(p) || {}) ? next.get(p).upper : null),borderColor:'transparent',backgroundColor:'rgba(14,165,233,0.16)',fill:'+1',pointRadius:0});
    datasets.push({label:'Published interval lower',data:all.map(p => supported(next.get(p) || {}) ? next.get(p).lower : null),borderColor:'transparent',pointRadius:0});
  }
  const compact = value => Number(value).toLocaleString('en-PH',{notation:'compact',maximumFractionDigits:1});
  const options = {responsive:true,maintainAspectRatio:false,spanGaps:false,interaction:{mode:'index',intersect:false},scales:{x:{ticks:{maxTicksLimit:window.innerWidth < 600 ? 7 : 14,maxRotation:0},title:{display:false,text:'Calendar month'}},y:{ticks:{callback:compact},title:{display:true,text:data.scope.unit}}},plugins:{legend:{labels:{boxWidth:12}},tooltip:{callbacks:{label:context => context.dataset.label + ': ' + fmt(context.raw)}}}};
  // Keep the full requested calendar in evidence/CSV, but plot only numerical series.
  // Interior missing months remain gaps; an entirely unavailable future is not a legend item.
  const plotted = datasets.filter(dataset => dataset.data.some(finite));
  const plotEnd = all.findLastIndex((period, index) => plotted.some(dataset => finite(dataset.data[index])));
  const plotLabels = all.slice(0, plotEnd + 1);
  const firstForecastMonth = all.indexOf(future[0]?.period);
  const lastActual = all.slice(0, Math.max(0, firstFuture)).findLastIndex(period => finite(actual.get(period)));
  const estimateIndex = plotted.indexOf(datasets[2]);
  const actualIndex = plotted.indexOf(datasets[0]);
  const hasIntervals = future.some(supported);
  const gapStart = lastActual >= 0 && firstFuture - lastActual > 1 ? lastActual + 1 : -1;
  const monthlyStart = firstFuture >= 0 && lastActual >= 0 ? Math.max(0, lastActual - 5) : 0;
  const displayedActuals = plotLabels.slice(monthlyStart).filter(period => finite(actual.get(period)));
  const monthlyHasPlot = actualIndex >= 0 || estimateIndex >= 0 || hasIntervals;
  const gapNote = gapStart < 0 ? '' : forecastMonthText(all[gapStart], true)
    + (firstFuture - gapStart > 1 ? '–' + forecastMonthText(all[firstFuture - 1], true) : '')
    + ' · No recorded ' + (pesoTarget ? 'sales' : 'units');
  el('forecastGapNote').textContent = gapNote;
  el('forecastGapNote').hidden = !gapNote;
  el('forecastChartHeading').textContent = pesoTarget ? 'Sales by month' : 'Recorded and estimated units by month';
  el('forecastRecordedKey').hidden = actualIndex < 0;
  el('forecastUpcomingKey').hidden = estimateIndex < 0 && !hasIntervals;
  el('forecastRecordedLabel').textContent = pesoTarget ? 'Recorded sales' : 'Recorded units';
  el('forecastUpcomingLabel').textContent = estimates.length ? 'Unpublished estimates' : approved ? 'Published forecast' : 'Future predictions';
  el('forecastMonthlyChartCard').hidden = !monthlyHasPlot && !estimates.length;
  el('forecastChartKey').hidden = !monthlyHasPlot;
  if (displayedActuals.length) {
    el('forecastRecordedDetails').hidden = false;
    el('forecastRecordedTable').innerHTML = '<thead><tr><th>Month</th><th>Recorded (' + esc(data.scope.unit) + ')</th></tr></thead><tbody>'
      + displayedActuals.map(period => '<tr><th scope="row">' + esc(forecastMonthText(period)) + '</th><td>' + fmt(actual.get(period)) + '</td></tr>').join('') + '</tbody>';
  }
  if (!estimates.length && forecastValues.length) {
    el('forecastEstimatePanel').hidden = false;
    el('forecastEstimateTable').innerHTML = '<thead><tr><th>Month</th><th>Prediction (' + esc(data.scope.unit) + ')</th><th>Evidence</th></tr></thead><tbody>'
      + future.map(point => '<tr><th scope="row">' + esc(forecastMonthText(point.period)) + '</th><td>' + fmt(point.prediction) + '</td><td>'
        + (finite(point.prediction) ? approved ? 'Approved forecast' : 'Approval unavailable' : 'Unavailable') + '</td></tr>').join('') + '</tbody>';
  }
  el('forecastMonthlyDetails').hidden = !displayedActuals.length && el('forecastEstimatePanel').hidden;
  ['forecastChart','overviewForecastChart'].forEach(id => {
    if (!el(id)) return;
    const overview = id === 'overviewForecastChart';
    const start = overview ? Math.max(0, plotLabels.length - 18) : 0;
    const chartOptions = overview ? {...options, scales: {...options.scales, x: {...options.scales.x, ticks: {maxTicksLimit: 5, maxRotation: 0}}},
      plugins: {...options.plugins, legend: {...options.plugins.legend, labels: {...options.plugins.legend.labels, usePointStyle: true, filter: item => !/interval lower/.test(item.text)}}}}
      : {...options, animation:false, scales: {
        x: {min: plotLabels[monthlyStart], offset:true, grid:{display:false}, ticks:{maxTicksLimit:14, maxRotation:0, callback: value => {
          const period = plotLabels[Number(value)];
          if (!period) return '';
          const label = forecastMonthText(period);
          return Number(value) === monthlyStart || period.endsWith('-01') ? label.replace(/ (\d{2})(\d{2})$/, ' ’$2') : label.replace(/ \d{4}$/, '');
        }}},
        y: {...options.scales.y, beginAtZero:true, title:{display:true,text:pesoTarget ? 'Net sales (₱)' : data.scope.unit},
          ticks:{callback: value => pesoTarget ? (Number(value) < 0 ? '−' : '') + '₱' + compact(Math.abs(Number(value))) : compact(value)}},
      }, plugins: {...options.plugins, legend:{display:false}}};
    const forecastPresentation = {
      id: 'forecastPresentation',
      beforeDatasetsDraw(chart) {
        const { ctx, chartArea: area, scales: { x } } = chart;
        if (!area) return;
        const upcomingStart = overview ? firstForecastMonth - start : firstFuture >= 0 ? firstFuture : firstForecastMonth;
        const visibleEstimate = estimateIndex >= 0 && chart.isDatasetVisible(estimateIndex);
        if (overview ? firstForecastMonth < 0 || !visibleEstimate : upcomingStart < 0 || !visibleEstimate && !hasIntervals) return;
        const left = Math.max(area.left, x.getPixelForValue(upcomingStart - 0.5));
        ctx.save();
        if (left < area.right) {
          ctx.fillStyle = overview ? 'rgba(18, 109, 161, 0.05)' : 'rgba(18, 109, 161, 0.09)';
          ctx.fillRect(left, area.top, area.right - left, area.bottom - area.top);
        }
        if (!overview && gapStart >= 0) {
          const gapLeft = Math.max(area.left, x.getPixelForValue(gapStart - 0.5));
          ctx.fillStyle = 'rgba(100, 116, 139, 0.12)';
          ctx.fillRect(gapLeft, area.top, Math.max(0, left - gapLeft), area.bottom - area.top);
          if (left - gapLeft >= 56) {
            ctx.fillStyle = '#345164'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '600 11px system-ui, sans-serif';
            const center = (gapLeft + left) / 2, mid = (area.top + area.bottom) / 2;
            ctx.fillText('No data', center, mid);
          }
        }
        ctx.restore();
      },
      afterDatasetsDraw(chart) {
        // Keep the Overview preview's bridge separate from detailed calendar evidence.
        if (!overview || joinsActual || lastActual < start || estimateIndex < 0 || actualIndex < 0
          || !chart.isDatasetVisible(estimateIndex) || !chart.isDatasetVisible(actualIndex)) return;
        const observed = chart.getDatasetMeta(actualIndex).data[lastActual - start];
        const estimate = chart.getDatasetMeta(estimateIndex).data[firstFuture - start];
        const { ctx, data: { datasets } } = chart;
        const series = datasets[estimateIndex];
        ctx.save();
        ctx.strokeStyle = series.borderColor;
        ctx.setLineDash(series.borderDash);
        ctx.beginPath();
        ctx.moveTo(observed.x, observed.y);
        ctx.lineTo(estimate.x, estimate.y);
        ctx.stroke();
        ctx.restore();
      }
    };
    const canvas = el(id);
    if (overview || monthlyHasPlot) new Chart(canvas, {type:'line',plugins:[forecastPresentation],data:{labels:plotLabels.slice(start),datasets:plotted.map(d => ({...d,
      hidden: !overview && d === datasets[1],
      ...(!overview && d === datasets[2] ? {borderColor:'#1478b9',backgroundColor:'#1478b9'} : {}),
      pointRadius: overview && !d.label.includes('interval') ? (d.label.startsWith('Observed') ? 2 : 5) : d.pointRadius,
      pointStyle: d === datasets[2] ? (overview ? 'triangle' : 'rectRot') : d === datasets[1] ? 'rectRot' : 'circle',
      data:d.data.slice(start,plotEnd + 1).map((value, index) => !overview && index < monthlyStart ? null : value)}))},options:chartOptions});
    const wrap = canvas.closest('.chart-wrap');
    if (wrap) {
      wrap.hidden = overview ? !plotted.length : !monthlyHasPlot;
      wrap.dataset.state = 'ready';
    }
  });
  const m = result.metrics || {};
  el('forecastPastError').textContent = finite(m.wape) && finite(m.n)
    ? 'Past error: ' + fmt(m.wape) + '% WAPE across ' + m.n + ' scored months.'
    : 'Past error is unavailable for this selection.';
  const fmtTarget = value => finite(value) ? (pesoTarget ? '₱' + value.toLocaleString('en-PH', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : fmt(value) + ' ' + data.scope.unit) : 'Unavailable';
  const futureCount = forecastValues.length;
  el('forecastPlotScope').textContent = futureCount || hasIntervals
    ? 'Values through ' + (forecastMonthText(plotLabels.at(-1)) || 'unavailable') + '. ' + (joinsActual ? 'Forecast line starts at the last adjacent observed actual. ' : '') + 'Missing months stay blank.'
    : 'Historical chart only' + (plotLabels.length ? ' · through ' + plotLabels.at(-1) : '') + '. Requested future predictions are unavailable; full requested months remain in the evidence table and CSV.';
  el('forecastTakeaway').textContent = name + ': ' + (finite(m.wape) && finite(m.n)
    ? 'historical WAPE ' + fmt(m.wape) + '% across ' + m.n + ' scored months.'
    : 'historical WAPE unavailable.') + ' ' + (futureCount ? futureCount + ' of ' + future.length + ' requested months have an estimate.' : 'No estimates are available for the requested months.');
  el('forecastChart').setAttribute('aria-label', name + ' · ' + scope + (futureCount || hasIntervals ? ' · recorded values and available estimates by month' : ' · recorded values by month. Future predictions unavailable'));
  el('forecastChart').setAttribute('aria-describedby', 'forecastGapNote forecastPlotScope');
  el('kpiForecastMae').textContent = fmtTarget(m.mae);
  el('kpiForecastWape').textContent = finite(m.wape) ? fmt(m.wape) + '%' : 'Unavailable';
  el('kpiForecastRmse').textContent = fmtTarget(m.rmse);
  const bias = fmtTarget(m.bias);
  if (finite(m.bias)) el('forecastBiasDirection').textContent = m.bias < 0 ? 'Ran low on average' : m.bias > 0 ? 'Ran high on average' : 'No average bias';
  const biasValue = el('kpiForecastBias');
  if (bias.startsWith('₱-')) {
    const signedPeso = document.createElement('span');
    signedPeso.className = 'forecast-signed-peso';
    const minus = document.createElement('span');
    minus.textContent = '-';
    signedPeso.append('₱', minus, bias.slice(2));
    biasValue.replaceChildren(signedPeso);
  } else {
    biasValue.textContent = bias;
  }
  el('forecastMetrics').querySelectorAll('.hero-sub').forEach(node => {
    node.textContent = node.textContent.replace(/ · n=.*$/, '') + ' · n=' + (m.n ?? 0);
  });
  const explained = backtest.filter(point => finite(point.actual) && finite(point.prediction) && actual.get(point.period) === point.actual);
  renderMonthlyForecastError(el, m, view, explained, pesoTarget, data.scope.unit);
  el('forecastUseSummary').textContent = approved
    ? 'Published forecast · Review supported scope, leads and source freshness. Historical error does not guarantee future accuracy.'
    : pesoTarget
      ? 'Exploratory revenue estimates · Revenue planning only.'
      : 'Exploratory source-unit estimates · Review only; procurement use is not established.';
  const evaluatedOrigins = [...new Set(explained.map(point => point.origin).filter(Boolean))].sort();
  const evaluatedLeads = explained.map(lead).filter(value => Number.isInteger(value) && value > 0);
  el('forecastErrorContext').textContent = 'Historical error: ' + (view.evaluation_start || 'Unavailable') + ' to ' + (view.evaluation_end || 'Unavailable')
    + ' · backtest origins: ' + (evaluatedOrigins.join(', ') || 'Unavailable')
    + ' · actual leads: ' + (evaluatedLeads.length ? Math.min(...evaluatedLeads) + '–' + Math.max(...evaluatedLeads) : 'Unavailable')
    + '. Displayed future months have no measured error.';
  const methods = {
    seasonal_naive: 'Seasonal naive repeats the origin-known value for the same calendar month; it does not adjust to a new sales level.',
    last_value: 'Last observed value holds the backtest-origin value fixed across the evaluated months.',
    recent_mean_3: 'Recent mean uses the three months available at the backtest origin.',
    recent_mean_6: 'Recent mean uses the six months available at the backtest origin.'
  };
  el('forecastErrorExplanation').textContent = explained.length
    ? 'Historical evaluation ' + view.evaluation_start + ' to ' + view.evaluation_end + ' · origin ' + (view.training_end || explained[0].origin) + ': '
      + fmtTarget(explained.reduce((sum, point) => sum + point.actual, 0)) + ' recorded versus '
      + fmtTarget(explained.reduce((sum, point) => sum + point.prediction, 0)) + ' predicted over ' + explained.length + ' matching months. '
      + explained.filter(point => point.prediction < point.actual).length + ' below actual; '
      + explained.filter(point => point.prediction > point.actual).length + ' above actual. ' + (methods[key] || '')
    : 'Historical evaluation has no matching observed actual/prediction pairs for this model.';
  el('forecastEvaluationScope').textContent = 'Protocol: ' + protocol + ' · training cutoff ' + (view.training_end || 'Unavailable') + ' · evaluation ' + view.evaluation_start + ' to ' + view.evaluation_end + ' · ' + (m.n ?? 0) + ' scored observations. Missing actuals stay unavailable.';
  el('forecastBandNote').textContent = future.filter(supported).length + '/' + future.length + ' future points have supported published intervals. ' + [...new Set(future.map(p => p.interval_reason).filter(Boolean))].map(reason => String(reason).replace(/_/g, ' ')).join('; ');
  el('forecastCoverage').textContent = 'Measured interval coverage: ' + fmt(result.band_coverage?.percent) + (finite(result.band_coverage?.percent) ? '%' : '') + ' · scored interval observations: ' + (result.band_coverage?.n ?? 0) + ' · exact common evaluation keys: ' + (view.common_scored_months ?? 'Unavailable') + '.';
  el('forecastEvaluationScope').textContent += ' ' + (view.comparison_label || '');
  const historicalSummary = {
    historical_mae_target_units: finite(m.mae) ? m.mae : null,
    historical_rmse_target_units: finite(m.rmse) ? m.rmse : null,
    historical_wape_percent: finite(m.wape) ? m.wape : null,
    historical_mean_signed_error_target_units: finite(m.bias) ? m.bias : null,
    historical_evaluation_start: view.evaluation_start || '',
    historical_evaluation_end: view.evaluation_end || '',
    historical_scored_count: finite(m.n) ? m.n : null,
  };
  forecastValidationExport = all.map(period => {
    const point = next.get(period) || past.get(period);
    const displayedActual = finite(actual.get(period)) ? actual.get(period) : null;
    const prediction = finite(point?.prediction) ? point.prediction : null;
    let errorReason = null;
    if (next.has(period)) errorReason = 'future_prediction_not_scored';
    else if (!past.has(period)) errorReason = 'no_historical_backtest_prediction';
    else if (!finite(displayedActual)) errorReason = 'missing_displayed_actual';
    else if (!finite(point.actual)) errorReason = 'missing_backtest_actual';
    else if (point.actual !== displayedActual) errorReason = 'historical_actual_mismatch';
    else if (!finite(prediction)) errorReason = 'missing_backtest_prediction';
    let signedError = errorReason ? null : prediction - displayedActual;
    if (signedError !== null && !finite(signedError)) { signedError = null; errorReason = 'non_finite_historical_error'; }
    return {
      period, phase: next.has(period) ? (estimates.length ? 'Unpublished baseline estimate' : 'Future prediction') : past.has(period) ? 'Historical backtest' : actual.has(period) ? 'Historical actual' : 'Missing history',
      actual: displayedActual, prediction,
      absolute_error_target_units: signedError === null ? null : Math.abs(signedError),
      signed_error_target_units: signedError, error_unavailable_reason: errorReason,
      lower: point && supported(point) ? point.lower : null, upper: point && supported(point) ? point.upper : null,
      origin: point?.origin || '', lead: point ? lead(point) : null, samples: point?.band_sample_count ?? null,
      interval_level: point?.interval_level ?? point?.interval?.nominal_level ?? null,
      reason: point?.missing_reason || '', interval_reason: point?.interval_reason || '', model: key, protocol,
      estimate_method: estimates.length && next.has(period) ? key : '',
      estimate_evidence_role: estimates.length && next.has(period) ? 'unpublished_baseline_estimate' : '',
      estimate_publication_approved: estimates.length && next.has(period) ? false : null,
      estimate_activation_allowed: estimates.length && next.has(period) ? false : null,
      ...historicalSummary,
    };
  });
  el('forecastReview').textContent += ' Monthly errors use matching historical actuals only; positive signed error means overforecast and negative means underforecast. Future errors are unavailable.';
  el('forecastLeadTable').innerHTML = '<thead><tr><th>Lead</th><th>Target month</th><th>Absolute error (' + targetUnit + ')</th><th>Signed error (' + targetUnit + ')</th><th>Scored observations</th><th>Error unavailable reason</th></tr></thead><tbody>' + forecastValidationExport.filter(r => r.phase === 'Historical backtest').map(r => '<tr><td>' + fmt(r.lead) + '</td><td>' + esc(r.period) + '</td><td>' + fmt(r.absolute_error_target_units) + '</td><td>' + fmt(r.signed_error_target_units) + '</td><td>' + (r.signed_error_target_units === null ? 0 : 1) + '</td><td>' + esc((r.error_unavailable_reason || '').replace(/_/g, ' ')) + '</td></tr>').join('') + '</tbody>';
  el('forecastEvidenceTable').innerHTML = '<thead><tr><th>Month</th><th>Evidence</th><th>Actual (' + targetUnit + ')</th><th>Prediction (' + targetUnit + ')</th><th>Absolute error (' + targetUnit + ')</th><th>Signed error (' + targetUnit + ')</th><th>Lower (' + targetUnit + ')</th><th>Upper (' + targetUnit + ')</th><th>Origin</th><th>Lead</th><th>Unavailable reason</th><th>Error unavailable reason</th></tr></thead><tbody>' + forecastValidationExport.map(r => '<tr><td>' + esc(r.period) + '</td><td>' + r.phase + '</td><td>' + fmt(r.actual) + '</td><td>' + fmt(r.prediction) + '</td><td>' + fmt(r.absolute_error_target_units) + '</td><td>' + fmt(r.signed_error_target_units) + '</td><td>' + fmt(r.lower) + '</td><td>' + fmt(r.upper) + '</td><td>' + esc(r.origin) + '</td><td>' + fmt(r.lead) + '</td><td>' + esc([r.reason,r.interval_reason].filter(Boolean).join('; ')) + '</td><td>' + esc((r.error_unavailable_reason || '').replace(/_/g, ' ')) + '</td></tr>').join('') + '</tbody>';
  el('forecastExport').disabled = !forecastValidationExport.length;
  el('forecastExportReason').textContent = forecastValidationExport.length ? 'Export includes the displayed scope, source identity and historical evidence.' : 'Export disabled: no evidence rows for this scope.';
  el('forecastExportReason').classList.toggle('dashboard-visually-hidden', forecastValidationExport.length > 0);
  el('forecastExport').title = el('forecastExportReason').textContent;
}

function exportForecastValidationCSV() {
  if (!forecastValidationData || !forecastValidationExport.length) return;
  const d = forecastValidationData;
  const h = document.getElementById('forecastHorizon').value;
  const quote = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const safe = v => typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
  const rows = [['period','evidence_type','actual','prediction','lower','upper','origin','lead_months','interval_sample_count','interval_level','missing_reason','interval_reason','model','evaluation_protocol','sector','product','unit','display_horizon_months','source_checksum','run_id','release_id','publication_status','absolute_error_target_units','signed_error_target_units','error_unavailable_reason','historical_mae_target_units','historical_rmse_target_units','historical_wape_percent','historical_mean_signed_error_target_units','historical_evaluation_start','historical_evaluation_end','historical_scored_count','forecast_use','error_context','estimate_method','estimate_evidence_role','estimate_publication_approved','estimate_activation_allowed','dataset_id','fact_delta_version','policy_version'], ...forecastValidationExport.map(r => [r.period,r.phase,r.actual,r.prediction,r.lower,r.upper,r.origin,r.lead,r.samples,r.interval_level,r.reason,r.interval_reason,r.model,r.protocol,d.scope.sector,d.scope.product,d.scope.unit,h,d.source.checksum,d.run_id,d.release_id,d.publication_status,r.absolute_error_target_units,r.signed_error_target_units,r.error_unavailable_reason,r.historical_mae_target_units,r.historical_rmse_target_units,r.historical_wape_percent,r.historical_mean_signed_error_target_units,r.historical_evaluation_start,r.historical_evaluation_end,r.historical_scored_count,document.getElementById('forecastUseSummary').textContent,document.getElementById('forecastErrorContext').textContent,r.estimate_method,r.estimate_evidence_role,r.estimate_publication_approved,r.estimate_activation_allowed,d.source.release?.dataset_id,d.source.release?.fact_delta_version,d.source.release?.policy_version])];
  const url = URL.createObjectURL(new Blob(['\uFEFF' + analyticalScopeCsv(rows,d.source.release).map(row => row.map(v => quote(safe(v))).join(',')).join('\r\n')], {type:'text/csv;charset=utf-8'}));
  const a = document.createElement('a'); a.href = url; a.download = 'medshield-forecast-evidence-' + h + '-months.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}
`;
