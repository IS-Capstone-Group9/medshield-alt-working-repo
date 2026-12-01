export const SALES_SECTORS_MARKUP = String.raw`
<style>
[data-sector-analysis] {margin-bottom:20px}
[data-sector-analysis] p {line-height:1.55;color:var(--text-secondary)}
[data-sector-analysis] .area-section-eyebrow {font-size:10px;font-weight:800;letter-spacing:.11em;text-transform:uppercase;color:#B45309;margin-bottom:5px}
[data-sector-analysis] .area-priority-header {display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
[data-sector-analysis] .area-priority-intro {max-width:760px;margin-top:7px;font-size:12px}
[data-sector-analysis] .area-filter-grid {display:grid;grid-template-columns:repeat(4,minmax(140px,1fr));gap:12px;margin:18px 0;padding:14px;border:1px solid var(--border);border-radius:9px;background:var(--bg-elevated,#f8fafc)}
[data-sector-analysis] label {font-size:10px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--text-muted)}
[data-sector-analysis] select {display:block;width:100%;margin-top:5px;padding:8px 10px;border:1px solid var(--border);border-radius:7px;background:var(--bg-card,#fff);color:var(--text-primary);font:600 12px var(--font-body)}
[data-sector-analysis] select:focus-visible {outline:2px solid rgba(245,158,11,.35);outline-offset:1px;border-color:#D97706}
[data-sector-analysis] select:disabled {cursor:not-allowed;opacity:.58}
[data-sector-analysis] .area-evidence-strip {display:grid;grid-template-columns:minmax(220px,1.6fr) repeat(3,minmax(140px,1fr));gap:0;overflow:hidden;margin:0 0 14px;border:1px solid #D9E4EC;border-radius:12px;background:#fff;box-shadow:0 4px 14px rgba(30,58,95,.04)}
[data-sector-analysis] .area-evidence-item {min-width:0;padding:12px 14px;background:#fff;border-left:1px solid #E6EDF2}
[data-sector-analysis] .area-evidence-item:first-child {border-left:0;background:#F4F8FB}
[data-sector-analysis] .area-evidence-item span {display:block;font-size:9px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--text-muted)}
[data-sector-analysis] .area-evidence-item strong {display:block;margin-top:5px;font-size:12px;line-height:1.4;color:#1E3A5F}
[data-sector-analysis] .area-coverage-panel {margin:0 0 18px;padding:16px 18px;border:1px solid var(--border);border-radius:10px;background:var(--bg-card,#fff)}
[data-sector-analysis] .area-coverage-panel h3 {margin:0;font-size:14px;color:var(--text-primary)}
[data-sector-analysis] .area-coverage-panel p {margin:8px 0 0;font-size:12px;overflow-wrap:anywhere}
[data-sector-analysis] .area-coverage-grid {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:14px}
[data-sector-analysis] .area-coverage-metric {min-width:0}
[data-sector-analysis] .area-coverage-metric span {display:block;font-size:11px;color:var(--text-secondary)}
[data-sector-analysis] .area-coverage-metric strong {display:block;margin-top:5px;font-size:21px;line-height:1.25;color:#1E3A5F;overflow-wrap:anywhere}
[data-sector-analysis] .area-coverage-metric.unmapped strong {color:#A15C05}
[data-sector-analysis] .area-coverage-bar {display:flex;height:10px;margin-top:14px;overflow:hidden;border-radius:4px;background:#EEF2F6}
[data-sector-analysis] .area-coverage-bar span:first-child {background:#1E3A5F}
[data-sector-analysis] .area-coverage-bar span:last-child {background:#D9AA68}
[data-sector-analysis] .area-coverage-bar[hidden] {display:none}
[data-sector-analysis] .area-coverage-panel .area-coverage-method {font-size:11px;color:var(--text-muted)}
[data-sector-analysis] .area-kpi-grid {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:14px 0 0}
[data-sector-analysis] .area-kpi {position:relative;min-width:0;padding:14px;overflow:hidden;border:1px solid #D9E4EC;border-radius:8px;background:#fff}
[data-sector-analysis] .area-kpi::before {content:"";position:absolute;inset:0 auto 0 0;width:4px;background:#2F669A}
[data-sector-analysis] .area-kpi:nth-child(3)::before,[data-sector-analysis] .area-kpi:nth-child(4)::before {background:#D97706}
[data-sector-analysis] .area-kpi-label {font-size:9px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#60758A}
[data-sector-analysis] .area-kpi-value {margin-top:9px;font-size:22px;line-height:1.2;font-weight:850;color:#1E3A5F;letter-spacing:-.025em;overflow-wrap:anywhere}
[data-sector-analysis] .area-kpi-note {margin-top:7px;font-size:10px;line-height:1.45;color:#64788A}

/* Regional Aggregations & Granularity Section */
[data-sector-analysis] .area-region-rollup-card {margin-bottom:18px;padding:17px 18px 18px;border:1px solid #D9E4EC;border-radius:12px;background:#F7FAFC;box-shadow:0 5px 18px rgba(30,58,95,.05)}
[data-sector-analysis] .area-region-rollup-header {display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #E2EAF0}
[data-sector-analysis] .area-region-rollup-title {font-size:13px;font-weight:800;color:#1E3A5F;display:flex;align-items:center;gap:7px}
[data-sector-analysis] .area-region-rollup-grid {display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
[data-sector-analysis] .area-region-box {min-width:0;padding:12px;border:1px solid #D9E4EC;border-radius:8px;background:#fff;color:var(--text-primary);font:inherit;text-align:left;transition:border-color .15s ease,background .15s ease;cursor:pointer}
[data-sector-analysis] .area-region-box:hover {border-color:#7392AD;box-shadow:0 5px 14px rgba(30,58,95,.08)}
[data-sector-analysis] .area-region-box:focus-visible {outline:2px solid #D97706;outline-offset:2px}
[data-sector-analysis] .area-region-box.active:not(.total) {border-color:#D97706;background:#FFFCF4;box-shadow:inset 4px 0 0 #D97706,0 4px 12px rgba(30,58,95,.05)}
[data-sector-analysis] .area-region-name {font-size:11px;font-weight:800;color:#1E3A5F;display:flex;align-items:center;justify-content:space-between;gap:8px;text-transform:uppercase;letter-spacing:.025em}
[data-sector-analysis] .area-region-rev {font-size:18px;font-weight:850;color:#1E3A5F;margin-top:8px;letter-spacing:-.02em}
[data-sector-analysis] .area-region-sub {font-size:10px;line-height:1.35;color:#64788A;margin-top:6px;display:flex;justify-content:space-between;gap:10px}
[data-sector-analysis] .area-region-sub span:last-child {text-align:right}
[data-sector-analysis] .area-region-box.total {grid-column:1/-1;border-color:#1E3A5F;background:#1E3A5F}
[data-sector-analysis] .area-region-box.total:hover {border-color:#D97706;box-shadow:0 8px 22px rgba(23,50,79,.2)}
[data-sector-analysis] .area-region-box.total.active {box-shadow:inset 4px 0 0 #F4A340,0 8px 22px rgba(23,50,79,.2)}
[data-sector-analysis] .area-region-box.total .area-region-name,[data-sector-analysis] .area-region-box.total .area-region-name strong,[data-sector-analysis] .area-region-box.total .area-region-rev {color:#fff!important}
[data-sector-analysis] .area-region-box.total .area-region-sub {color:#D9E6F0}
[data-sector-analysis] .area-region-box.total .status-pill {border-color:rgba(255,255,255,.2);background:rgba(255,255,255,.12);color:#fff}

[data-sector-analysis] .area-chart-grid {display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;margin:0 0 18px}
[data-sector-analysis] .area-chart-panel {min-width:0;padding:15px;border:1px solid var(--border);border-radius:9px;background:#fff}
[data-sector-analysis] .area-chart-panel h3 {margin:0;font-size:13px;color:var(--text-primary)}
[data-sector-analysis] .area-chart-panel p {margin:4px 0 10px;font-size:10px}
[data-sector-analysis] .area-chart-panel .area-chart-takeaway {font-size:12px;font-weight:700;color:var(--text-primary);line-height:1.5}
[data-sector-analysis] .area-chart-values {margin:10px 0 0;padding:0;list-style:none;font-size:11px;line-height:1.6;color:var(--text-secondary)}
[data-sector-analysis] .area-chart-values li {padding:5px 0;border-top:1px solid var(--border);overflow-wrap:anywhere}
[data-sector-analysis] .area-score-explanation {margin:12px 0 6px;font-size:12px;font-weight:700;color:var(--text-primary)}
[data-sector-analysis] .area-score-leader {margin:0 0 12px;font-size:11px}
[data-sector-analysis] .area-chart-wrap {height:310px}
[data-sector-analysis] .area-table-wrap {overflow:auto;border:1px solid var(--border);border-radius:9px}
[data-sector-analysis] #sectorProfileTable {margin:0;min-width:620px;width:100%}
[data-sector-analysis] #sectorProfileTable th {position:sticky;top:0;z-index:1;background:var(--bg-elevated,#f8fafc);white-space:nowrap}
[data-sector-analysis] #sectorProfileTable td {vertical-align:middle}
[data-sector-analysis] #sectorProfileTable tfoot td {font-weight:700;background:var(--bg-elevated,#F8FAFC);border-top:2px solid var(--border)}
[data-sector-analysis] .area-rank {font-weight:800;color:#1E3A5F}
[data-sector-analysis] .area-score {font-weight:800;color:#D97706}
[data-sector-analysis] .area-row-evidence {min-width:160px;max-width:340px;font-size:11px}
[data-sector-analysis] .area-row-evidence summary {cursor:pointer;font-weight:700;white-space:nowrap}
[data-sector-analysis] .area-row-evidence summary:focus-visible {outline:2px solid #D97706;outline-offset:2px}
[data-sector-analysis] .area-row-evidence dl {margin:10px 0;display:grid;gap:7px}
[data-sector-analysis] .area-row-evidence dt {font-weight:700}
[data-sector-analysis] .area-row-evidence dd {margin:0;color:var(--text-secondary);overflow-wrap:anywhere}
[data-sector-analysis] .area-region-pill {display:inline-flex;padding:2px 7px;border-radius:999px;font-size:9px;font-weight:700;white-space:nowrap}
[data-sector-analysis] .area-region-pill.calabarzon {background:#EEF4FF;color:#1E3A5F;border:1px solid rgba(30,58,95,0.2)}
[data-sector-analysis] .area-region-pill.mimaropa {background:#ECFDF5;color:#0D7045;border:1px solid rgba(13,112,69,0.2)}
[data-sector-analysis] .area-region-pill.bicol {background:#FFFBEB;color:#D97706;border:1px solid rgba(217,119,6,0.2)}
[data-sector-analysis] .area-region-pill.national {background:#F3E8FF;color:#6D28D9;border:1px solid rgba(109,40,217,0.2)}
[data-sector-analysis] .area-region-pill.unknown {background:#F1F5F9;color:#64748B;border:1px solid #CBD5E1}

[data-sector-analysis] .area-confidence {display:inline-flex;padding:2px 7px;border-radius:999px;font-size:9px;font-weight:800;white-space:nowrap}
[data-sector-analysis] .area-confidence.observed {background:#ECFDF5;color:#0D7045}
[data-sector-analysis] .area-confidence.mixed {background:#FFFBEB;color:#A15C05}
[data-sector-analysis] .area-confidence.estimated {background:#EFF6FF;color:#1E3A5F}
[data-sector-analysis] .area-empty {padding:28px 16px;text-align:center;color:var(--text-muted)}
[data-sector-analysis] .area-method {margin-top:14px;padding:11px 13px;border:1px solid var(--border);border-radius:8px;background:#F8FAFC;font-size:11px}
[data-sector-analysis] .area-method summary {cursor:pointer;font-weight:800;color:var(--text-primary)}
[data-sector-analysis] .area-method p {margin:8px 0 0;font-size:11px}


@media(max-width:1150px){[data-sector-analysis] .area-filter-grid{grid-template-columns:repeat(2,minmax(0,1fr))}[data-sector-analysis] .area-evidence-strip{grid-template-columns:repeat(2,minmax(0,1fr))}[data-sector-analysis] .area-kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}[data-sector-analysis] .area-chart-grid{grid-template-columns:1fr}}
@media(max-width:680px){[data-sector-analysis] .area-filter-grid,[data-sector-analysis] .area-evidence-strip,[data-sector-analysis] .area-kpi-grid{grid-template-columns:1fr}[data-sector-analysis] .area-chart-wrap{height:280px}[data-sector-analysis] .area-coverage-grid{grid-template-columns:1fr;gap:12px}[data-sector-analysis] .area-coverage-panel{padding:14px}}
</style>
<section class="chart-card" data-sector-analysis aria-labelledby="areaPriorityTitle">
 <div class="area-priority-header">
  <div>
   <div class="area-section-eyebrow">01 · Geographic commercial prioritization</div>
   <div class="chart-title" id="areaPriorityTitle">Where should commercial attention focus?</div>
   <p class="area-priority-intro">Compare regional sales and buyer ownership for the selected period. Review individual areas in the ranking table.</p>
  </div>
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="status-pill status-draft">Candidate · review required</span><button type="button" class="btn btn-secondary" id="areaRankingExport" onclick="exportAreaRankingCSV()" disabled>Export area ranking CSV</button></div>
 </div>
 <div class="area-filter-grid" role="group" aria-label="Area prioritization filters">
  <label>Region<select id="sectorRegion" onchange="renderSalesSectors()"><option value="All">All regional groups</option><option value="CALABARZON">CALABARZON (Region IV-A)</option><option value="MIMAROPA">MIMAROPA (Region IV-B)</option><option value="Bicol">Bicol (Region V)</option><option value="Other National">Other National</option></select></label>
   <label>Buyer type<select id="sectorCluster" onchange="renderSalesSectors()"><option value="All">All buyer types</option><option>Government</option><option>Private</option><option>Internal</option><option>Unknown</option></select></label>
  <label>Product scope<select id="sectorProduct" onchange="renderSalesSectors()"></select></label>
  <label>Evidence<select id="sectorEvidence" onchange="renderSalesSectors()"><option value="all">Actual + gap estimates</option><option value="actual">Actual only</option></select></label>
 </div>
 <p id="sectorStatus" role="status" aria-live="polite">Loading area evidence…</p>
 <p id="sectorScope">Unavailable</p>
 <section class="area-coverage-panel" id="areaCoveragePanel" aria-labelledby="areaCoverageTitle">
  <h3 id="areaCoverageTitle">Selected sales and area mapping</h3>
  <div class="area-kpi-grid" aria-label="Area sales summaries">
   <div class="area-kpi"><div class="area-kpi-label">Sales linked to an area</div><div class="area-kpi-value" id="areaCoverageMappedRevenue">Unavailable</div><div class="area-kpi-note">Known net sales in the geographic rankings</div></div>
   <div class="area-kpi"><div class="area-kpi-label">Sales-to-area coverage</div><div class="area-kpi-value" id="areaRevenueCoverage">Unavailable</div><div class="area-kpi-note">Linked sales ÷ all selected net sales</div></div>
   <div class="area-kpi"><div class="area-kpi-label">Highest-sales region</div><div class="area-kpi-value" id="areaLeadingArea">—</div><div class="area-kpi-note" id="areaLeadingShare">No ranked regional group</div></div>
  </div>
  <p id="areaCoverageTakeaway" role="status">Sales-to-area coverage is unavailable.</p>
  <div class="area-coverage-bar" id="areaRevenueCoverageBar" aria-hidden="true" hidden><span></span><span></span></div>
  <p id="areaCoverageNextReview"><strong>Next review:</strong> Check client-to-geography mapping before comparing area priorities.</p>
  <details class="area-method"><summary>Mapping coverage evidence</summary>
   <div class="area-evidence-strip" aria-label="Area data quality summary">
    <div class="area-evidence-item"><span>Actual source rows mapped</span><strong id="areaMappingCoverage">Unavailable</strong></div>
    <div class="area-evidence-item"><span>Mapped actual net sales</span><strong id="areaActualRevenue">Unavailable</strong></div>
    <div class="area-evidence-item"><span>Mapped estimated net sales</span><strong id="areaEstimatedRevenue">Unavailable</strong></div>
    <div class="area-evidence-item"><span>Unmapped net sales · excluded from ranks</span><strong id="areaUnmappedRevenue">Unavailable</strong></div>
   </div>
   <p><span id="areaRankedCount">—</span> regional groups; linked net sales <span id="areaMappedRevenue">—</span>. <span id="areaMappedRevenueNote"></span> Top-three share: <span id="areaTopThreeShare">—</span>.</p>
   <p id="areaCoverageMethod" class="area-coverage-method">Revenue coverage and source-row mapping coverage measure different things. Buyer ownership is a separate proposed classification. Candidate data and mapping require review; included records do not prove complete source reporting.</p>
  </details>
 </section>

 <!-- Regional Granularity & Rollup Summary -->
 <section class="area-region-rollup-card" id="areaRegionalSummarySection" aria-labelledby="areaRegionalSummaryTitle">
  <div class="area-region-rollup-header">
   <div class="area-region-rollup-title" id="areaRegionalSummaryTitle">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
    Regional Group Rollup
   </div>
   <span style="font-size:11px;color:var(--text-secondary)" id="areaRegionRollupNote">Areas aggregated to three capstone regions plus Other National</span>
  </div>
  <div class="area-region-rollup-grid" id="areaRegionRollupGrid">
   <!-- Populated dynamically via JS -->
  </div>
 </section>

 <div class="area-chart-grid">
  <section class="area-chart-panel" aria-labelledby="areaRankChartTitle"><h3 id="areaRankChartTitle">Which regions contribute the most sales?</h3><p>Mapped areas only · Unassigned sales excluded</p><p id="areaRankChartTakeaway" class="area-chart-takeaway">Regional sales unavailable.</p><div class="area-chart-wrap"><canvas id="sectorRevenueChart" role="img" aria-label="Regional net sales split between actual and gap-estimated evidence" aria-describedby="areaRankChartNote areaRegionalValues"></canvas></div><p id="areaRegionalChartEmpty" class="area-empty" role="status" hidden></p><ul id="areaRegionalValues" class="area-chart-values"></ul><p id="areaRankChartTotal"></p></section>
  <section class="area-chart-panel" aria-labelledby="areaBuyerTitle"><h3 id="areaBuyerTitle">Which buyer types contribute the most sales?</h3><p>All selected sales · Includes unassigned areas</p><p id="areaBuyerTakeaway" class="area-chart-takeaway">Buyer sales unavailable.</p><div class="area-chart-wrap"><canvas id="sectorBuyerChart" role="img" aria-label="Buyer type net sales split between actual and gap-estimated evidence" aria-describedby="areaBuyerNote areaBuyerValues"></canvas></div><p id="areaBuyerEmpty" class="area-empty" role="status" hidden></p><ul id="areaBuyerValues" class="area-chart-values"></ul><p id="areaBuyerTotal"></p></section>
  <section class="area-chart-panel" style="grid-column:1/-1" aria-labelledby="areaParetoTitle"><h3 id="areaParetoTitle">Regional revenue concentration</h3><p id="areaParetoNote">Cumulative share of mapped regional net sales.</p><div class="area-chart-wrap"><canvas id="sectorParetoChart" role="img" aria-label="Regional-group revenue Pareto chart" aria-describedby="areaParetoNote"></canvas></div></section>
 </div>
 <p id="areaScoreExplanation" class="area-score-explanation">Historical sales score (0–100): 60% sales size + 40% periods with records.</p>
 <p id="areaCommercialLeader" class="area-score-leader">Historical sales score unavailable.</p>
 <div class="area-table-wrap"><table class="product-table" id="sectorProfileTable"><caption class="sr-only">Selected-period geographic historical sales score</caption></table></div>
 <details class="area-method" id="areaRankingMethod"><summary>How the score and evidence are calculated</summary><p id="areaBuyerNote">All selected sales, including unassigned areas.</p><p id="areaRankChartNote">Sales linked to an area, highest net sales first.</p><p><strong>Historical sales score:</strong> <span id="areaScoreMethod">60% sales-value scale + 40% active-period coverage</span>. Sales size is net sales scaled to the largest area; periods with records is recorded periods divided by selected periods. The score describes historical commercial presence; it is not an inventory allocation instruction. Charts sort by net sales, while the table sorts by this score.</p><p><strong>Actual:</strong> included source transactions. <strong>Gap estimate:</strong> a missing selected calendar period filled from available same-calendar history using recency weights. Financial amounts can include historical allocations whose product attribution is estimated. These are distinct from gap estimates and do not establish actual SKU quantities. Buyer groups are proposed classifications; geographic mapping status remains visible.</p><p><strong>Chart scope:</strong> regional charts exclude unmapped geography; buyer types include all selected rows. Unknown ownership does not imply unknown geography. Signed net sales retain zero and negative values. Concentration percentages are unavailable when any regional net total is negative or the total is nonpositive.</p><p id="sectorSource">Source evidence unavailable.</p></details>

 <details class="area-method" id="areaMappingDetails"><summary>Mapping details</summary>
  <p>Delivery areas use the reviewed warehouse mapping. Unassigned sales stay visible in coverage. Buyer type is reported separately.</p>
 </details>
</section>`

export const SALES_SECTORS_SCRIPT = String.raw`
let salesSectorsData = null;
let salesSectorsError = null;
let areaPrioritySalesWeight = 60;
let areaPriorityCoverageWeight = 40;
const CANONICAL_TERRITORY_REGION = {
 'cavite': 'CALABARZON',
 'batangas': 'CALABARZON',
 'laguna': 'CALABARZON',
 'quezon': 'CALABARZON',
 'marinduque': 'MIMAROPA',
 'oriental mindoro': 'MIMAROPA',
 'occidental mindoro': 'MIMAROPA',
 'mindoro': 'MIMAROPA',
 'camarines norte': 'Bicol',
 'camarines sur': 'Bicol',
 'albay': 'Bicol',
 'national hub (doh central)': 'Other National',
 'medshield hq': 'Other National'
};

function resolveRowRegion(row) {
 // Geography comes from the governed warehouse mapping, never buyer ownership.
 return row && row.region ? row.region : 'Unknown';
}

function selectRollupRegion(regionName) {
 const el = document.getElementById('sectorRegion');
 if (el) {
  el.value = (el.value === regionName ? 'All' : regionName);
  renderSalesSectors();
 }
}

let areaRankingSnapshot = null;
function exportAreaRankingCSV() {
 const snapshot = areaRankingSnapshot;
 if (!snapshot || !snapshot.rows.length) return;
 const text = value => /^[=+\-@\t\r]/.test(String(value || '')) ? "'" + value : value;
 const quote = value => '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
 const headers = ['rank','area','region','net_sales_php','actual_net_sales_php','gap_estimate_net_sales_php','active_periods','selected_periods','sales_size_score','coverage_score','historical_sales_score','sales_weight_pct','coverage_weight_pct','period_scope','axis_period_start','axis_period_end','selected_start_date','selected_end_date','grain','buyer_filter','region_filter','product_filter','product_label','category_filter','evidence_filter','mapped_net_sales_php','excluded_unmapped_net_sales_php','ranking_scope','mapping_status','source_file','source_checksum','fact_delta_version','dataset_id','policy_version','area_mapping_sha256','product_master_sha256','publication_status'];
 const values = snapshot.rows.map((row, index) => [index + 1,text(row.area),text(row.region),row.revenue,row.actual,row.estimated,row.activePeriods,snapshot.selectedPeriods,row.salesScore,row.coverageScore,row.score,snapshot.salesWeight,snapshot.coverageWeight,text(snapshot.periodScope),text(snapshot.periodStart),text(snapshot.periodEnd),text(snapshot.selectedStartDate),text(snapshot.selectedEndDate),snapshot.grain,text(snapshot.buyer),text(snapshot.region),text(snapshot.product),text(snapshot.productLabel),snapshot.category,snapshot.evidence,snapshot.mappedRevenue,snapshot.unmappedRevenue,'Mapped geography only; unmapped sales excluded','Proposed geography and buyer classification; review required',text(snapshot.source.file),snapshot.source.checksum,snapshot.release.fact_delta_version,snapshot.release.dataset_id,snapshot.release.policy_version,snapshot.release.area_mapping_sha256,snapshot.release.product_master_sha256,snapshot.release.publication_status]);
 const csv = analyticalScopeCsv([headers,...values], snapshot.release).map(row => row.map(quote).join(',')).join('\r\n');
 const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], {type:'text/csv;charset=utf-8'}));
 const link = document.createElement('a');link.href=url;link.download='medshield-area-historical-ranking.csv';link.click();
 setTimeout(() => URL.revokeObjectURL(url),1000);
}

function setAreaPriorityWeights(salesWeight, coverageWeight) {
 const sales = Math.max(0, Math.min(100, Math.round(Number(salesWeight) || 0)));
 const requestedCoverage = Math.max(0, Math.min(100, Math.round(Number(coverageWeight) || 0)));
 areaPrioritySalesWeight = sales;
 areaPriorityCoverageWeight = sales + requestedCoverage === 100 ? requestedCoverage : 100 - sales;
 renderSalesSectors();
}
function setSalesSectorsData(data, error) {
 salesSectorsData = data && Array.isArray(data.rows) && data.source ? {...data,rows:data.rows.filter(r=>historicalPeriod(r.period))} : null;
 salesSectorsError = salesSectorsData ? null : error || null;
 renderSalesSectors(error);
 if(typeof renderProductPrioritizationTimeline==='function')renderProductPrioritizationTimeline();
 if(descriptiveUsesDailyGrain() && typeof buildCharts==='function')buildCharts();
}

function renderSalesSectors(error) {
 error = error || salesSectorsError;
 const el = id => document.getElementById(id);
 if (!el('sectorStatus')) return;
 areaRankingSnapshot = null;
 if (el('areaRankingExport')) el('areaRankingExport').disabled = true;
 const esc = value => String(value||'').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
 const fmtCurrency = value => Number(value||0).toLocaleString('en-PH',{style:'currency',currency:'PHP',maximumFractionDigits:0});
 const fmtCompact = value => new Intl.NumberFormat('en-PH',{style:'currency',currency:'PHP',notation:'compact',maximumFractionDigits:1}).format(Number(value||0));
 const fmtPct = value => Number(value||0).toLocaleString('en-PH',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';

 ['sectorRevenueChart','sectorParetoChart','sectorBuyerChart'].forEach(id => { const canvas=el(id),chart=canvas&&Chart.getChart(canvas);if(chart)chart.destroy(); });
 const chartEmpty=(canvasId,messageId,message)=>{
  const wrap=el(canvasId)?.closest('.area-chart-wrap'),note=el(messageId);
  if(wrap)wrap.hidden=Boolean(message);
  if(note){note.hidden=!message;note.textContent=message||'';}
 };
 chartEmpty('sectorRevenueChart','areaRegionalChartEmpty','Loading regional sales…');
 chartEmpty('sectorBuyerChart','areaBuyerEmpty','Loading buyer ownership…');
 const paretoWrap=el('sectorParetoChart')?.closest('.area-chart-wrap');
 if(paretoWrap)paretoWrap.hidden=true;
 descriptiveOptionalChart('sectorParetoChart', 'Inspect regional concentration detail');
 ['areaBuyerValues','areaRegionalValues'].forEach(id=>{if(el(id))el(id).innerHTML='';});
 if(el('areaRankChartNote'))el('areaRankChartNote').textContent='Sales linked to an area, highest net sales first.';
 if(el('areaRankChartTotal'))el('areaRankChartTotal').textContent='';
 if(el('areaBuyerTotal'))el('areaBuyerTotal').textContent='';
 if(el('areaBuyerNote'))el('areaBuyerNote').textContent='All selected sales, including unassigned areas.';
 if(el('areaRankChartTakeaway'))el('areaRankChartTakeaway').textContent='Regional sales unavailable.';
 if(el('areaBuyerTakeaway'))el('areaBuyerTakeaway').textContent='Buyer sales unavailable.';
 if(el('areaCommercialLeader'))el('areaCommercialLeader').textContent='Historical sales score unavailable.';
 if(el('areaParetoNote'))el('areaParetoNote').textContent='Regional concentration unavailable.';
 ['sectorScope','areaMappingCoverage','areaActualRevenue','areaEstimatedRevenue','areaRankedCount','areaMappedRevenue','areaLeadingArea','areaLeadingShare','areaTopThreeShare','areaCoverageMappedRevenue','areaUnmappedRevenue','areaRevenueCoverage'].forEach(id=>{if(el(id))el(id).textContent='Unavailable';});
 if(el('areaRevenueCoverageBar'))el('areaRevenueCoverageBar').hidden=true;
 if(el('areaCoverageTakeaway'))el('areaCoverageTakeaway').textContent='Sales-to-area coverage is unavailable.';
 if(el('areaCoverageNextReview')){el('areaCoverageNextReview').hidden=false;el('areaCoverageNextReview').textContent='Restore the area source before comparing geographic priorities.';}
 if(el('areaCoverageMethod'))el('areaCoverageMethod').textContent='Buyer ownership is a separate proposed classification. Candidate data and mapping require review; included records do not prove complete source reporting.';
 if(el('sectorProfileTable'))el('sectorProfileTable').innerHTML='';
 if(el('areaRegionRollupGrid'))el('areaRegionRollupGrid').innerHTML='';
 ['sectorRegion','sectorCluster','sectorProduct','sectorEvidence'].forEach(id=>{if(el(id))el(id).disabled=!salesSectorsData;});
 if(!salesSectorsData) { el('sectorStatus').textContent=error||'Area prioritization is unavailable; no demonstration values were substituted.';chartEmpty('sectorRevenueChart','areaRegionalChartEmpty',error||'Regional sales unavailable.');chartEmpty('sectorBuyerChart','areaBuyerEmpty',error||'Buyer ownership unavailable.');if(el('sectorSource'))el('sectorSource').textContent='Source evidence unavailable.';return; }

 let categorySelect=el('sectorCategory');
 if(!categorySelect){const label=document.createElement('label');label.textContent='Product category ';categorySelect=document.createElement('select');categorySelect.id='sectorCategory';['All','Medical','Non-Medical','Unclassified'].forEach(value=>categorySelect.add(new Option(value,value)));categorySelect.onchange=()=>renderSalesSectors();label.append(categorySelect);el('sectorProduct').closest('label').parentElement.append(label);}
 const category=categorySelect.value;
 const categoryRows=salesSectorsData.rows.filter(row=>category==='All'||(row.category||'Unclassified')===category);
 const productSelect=el('sectorProduct'),priorProduct=productSelect.value;
 const productLabels=new Map(categoryRows.map(row=>[row.canonical_group_id||row.product,row.canonical_title||row.product]));
 const products=[...productLabels.keys()].filter(Boolean).sort();
 productSelect.innerHTML='<option value="">All products</option>'+products.map(product=>'<option value="'+esc(product)+'">'+esc(productLabels.get(product))+'</option>').join('');
 productSelect.value=products.includes(priorProduct)?priorProduct:'';

 const region=el('sectorRegion')?el('sectorRegion').value||'All':'All';
 const product=productSelect.value,cluster=el('sectorCluster').value||'All',evidence=el('sectorEvidence').value||'all';
 const detailed=getDescriptiveDetailedRows();

 const productRows=detailed.filter(row=>(category==='All'||(row.category||'Unclassified')===category)&&(!product||(row.canonical_group_id||row.product)===product));
 const clusterRows=productRows.filter(row=>cluster==='All'||row.sector===cluster);
 const regionRows=clusterRows.filter(row=>{
  if(region==='All')return true;
  return resolveRowRegion(row)===region;
 });
 const scopeRows=regionRows.filter(row=>evidence==='all'||row.evidence!=='estimate');

 const regionalGroupNames=['CALABARZON','MIMAROPA','Bicol','Other National'];
 const isMapped=row=>{const area=String(row.territory||'').trim().toLowerCase();return area&&area!=='unassigned geography'&&area!=='unknown'&&area!=='unmapped'&&regionalGroupNames.includes(resolveRowRegion(row));};
 const periodKey=row=>descriptiveUsesYearlyGrain()?String(row.period||row.date||'').slice(0,4):(descriptiveUsesDailyGrain()?String(row.date||row.period||''):String(row.period||''));
 const weightedCount=rows=>rows.reduce((total,row)=>total+(Number(row.row_count)||0),0);
 const revenueTotal=rows=>rows.reduce((total,row)=>total+(Number(row.revenue)||0),0);
 const mappedRows=scopeRows.filter(isMapped),unmappedRows=scopeRows.filter(row=>!isMapped(row));
 const buyerNames=['Government','Private','Internal','Unknown'];
 const buyerGroups=new Map(buyerNames.map(name=>[name,{name,revenue:0,actual:0,estimated:0,records:0}]));
 scopeRows.forEach(row=>{
  const buyer=buyerGroups.get(buyerNames.includes(row.sector)?row.sector:'Unknown');
  const amount=Number(row.revenue)||0;
  buyer.revenue+=amount;buyer[row.evidence==='estimate'?'estimated':'actual']+=amount;buyer.records++;
 });
 const buyerRanked=[...buyerGroups.values()].filter(row=>row.records>0).sort((left,right)=>right.revenue-left.revenue||left.name.localeCompare(right.name));

 /* Area Grouping & Ranking */
 const groups=new Map();
 mappedRows.forEach(row=>{
  const area=String(row.territory).trim();
  const current=groups.get(area)||{area,region:resolveRowRegion(row),revenue:0,actual:0,estimated:0,rowCount:0,periods:new Set(),clusters:{Government:0,Private:0,Internal:0,Unknown:0}};
  const revenue=Number(row.revenue)||0,estimated=row.evidence==='estimate';
  current.revenue+=revenue;current[estimated?'estimated':'actual']+=revenue;current.rowCount+=Number(row.row_count)||0;
  if(periodKey(row))current.periods.add(periodKey(row));
  const ownership=['Government','Private','Internal','Unknown'].includes(row.sector)?row.sector:'Unknown';
  current.clusters[ownership]+=revenue;groups.set(area,current);
 });

 const areaTotals=[...groups.values()].sort((left,right)=>right.revenue-left.revenue||left.area.localeCompare(right.area));
 const maximumRevenue=areaTotals.reduce((maximum,row)=>Math.max(maximum,row.revenue),0);
 const availablePeriods=Math.max(1,descriptiveAxisPeriods().length||new Set(scopeRows.map(periodKey).filter(Boolean)).size);
 areaTotals.forEach(row=>{row.salesScore=maximumRevenue?Math.max(0,row.revenue)/maximumRevenue*100:0;row.coverageScore=Math.min(100,row.periods.size/availablePeriods*100);row.score=row.salesScore*areaPrioritySalesWeight/100+row.coverageScore*areaPriorityCoverageWeight/100;});
 const ranked=[...areaTotals].sort((left,right)=>right.score-left.score||right.revenue-left.revenue||left.area.localeCompare(right.area));

 const mappedRevenue=areaTotals.reduce((total,row)=>total+row.revenue,0),actualRevenue=scopeRows.filter(row=>row.evidence!=='estimate').reduce((total,row)=>total+(Number(row.revenue)||0),0),estimatedRevenue=scopeRows.filter(row=>row.evidence==='estimate').reduce((total,row)=>total+(Number(row.revenue)||0),0);
 const actualSourceRows=scopeRows.filter(row=>row.evidence!=='estimate');
 const validRowCounts=actualSourceRows.every(row=>row.row_count!=null&&row.row_count!==''&&Number.isFinite(Number(row.row_count))&&Number(row.row_count)>=0);
 const allWeight=weightedCount(actualSourceRows),mappedWeight=weightedCount(actualSourceRows.filter(isMapped)),mappingCoverage=validRowCounts&&allWeight>0?mappedWeight/allWeight*100:null,unmappedRevenue=revenueTotal(unmappedRows);
 const hasKnownRevenue=row=>row.revenue!=null&&row.revenue!==''&&Number.isFinite(Number(row.revenue));
 const missingRevenueRows=scopeRows.filter(row=>!hasKnownRevenue(row)).length;
 const selectedRevenue=mappedRevenue+unmappedRevenue;
 const revenueCoverageAvailable=scopeRows.length>0&&missingRevenueRows===0&&selectedRevenue>0&&mappedRevenue>=0&&unmappedRevenue>=0;
 const revenueCoverage=revenueCoverageAvailable?mappedRevenue/selectedRevenue*100:null;
 const topThree=ranked.slice(0,3).reduce((total,row)=>total+row.revenue,0),leading=ranked[0];
 const axisPeriods=descriptiveAxisPeriods();
 const selectedDateScope=typeof getDiagnosticScope==='function'?getDiagnosticScope():null;
 areaRankingSnapshot = ranked.length ? {
  rows:ranked.map(row=>({area:row.area,region:row.region,revenue:row.revenue,actual:row.actual,estimated:row.estimated,activePeriods:row.periods.size,salesScore:row.salesScore,coverageScore:row.coverageScore,score:row.score})),
  selectedPeriods:availablePeriods,salesWeight:areaPrioritySalesWeight,coverageWeight:areaPriorityCoverageWeight,
  periodScope:descriptivePeriodLabel(),periodStart:axisPeriods[0]||'',periodEnd:axisPeriods[axisPeriods.length-1]||'',grain:descriptiveUsesYearlyGrain()?'year':descriptiveUsesDailyGrain()?'day':'month',
  selectedStartDate:selectedDateScope?.start_date||'',selectedEndDate:selectedDateScope?.end_date||'',
  buyer:cluster,region,product,productLabel:productLabels.get(product)||'All products',category,evidence,mappedRevenue,unmappedRevenue,
  source:{file:salesSectorsData.source.file,checksum:salesSectorsData.source.checksum},release:{...(salesSectorsData.source.release||{})}
 } : null;
 if(el('areaRankingExport'))el('areaRankingExport').disabled=!areaRankingSnapshot;

 /* Regional Granularity & Rollup Aggregation Computation */
 const regionalRollups = regionalGroupNames.map(regName => {
  const regAreas = areaTotals.filter(p => p.region === regName);
  const regRev = regAreas.reduce((sum, p) => sum + p.revenue, 0);
  const regActual = regAreas.reduce((sum, p) => sum + p.actual, 0);
  const regEstimated = regAreas.reduce((sum, p) => sum + p.estimated, 0);
  const regLead = regAreas.length > 0 ? regAreas[0] : null;
  const regPeriods = new Set();
  regAreas.forEach(area => area.periods.forEach(period => regPeriods.add(period)));
  return { name: regName, revenue: regRev, actual: regActual, estimated: regEstimated, count: regAreas.length, share: 0, leading: regLead, periods: regPeriods };
 });
 const regionalGroups=regionalRollups.filter(row=>row.count>0);
 const maximumRegionRevenue=regionalGroups.reduce((maximum,row)=>Math.max(maximum,row.revenue),0);
 regionalGroups.forEach(row=>{row.salesScore=maximumRegionRevenue?Math.max(0,row.revenue)/maximumRegionRevenue*100:0;row.coverageScore=Math.min(100,row.periods.size/availablePeriods*100);row.score=row.salesScore*areaPrioritySalesWeight/100+row.coverageScore*areaPriorityCoverageWeight/100;});
 const regionalRanked=[...regionalGroups].sort((left,right)=>right.score-left.score||right.revenue-left.revenue||left.name.localeCompare(right.name));
 const regionalRevenue=regionalGroups.reduce((total,row)=>total+row.revenue,0);
 const regionalSharesAvailable=regionalRevenue>0 && regionalGroups.every(row=>row.revenue>=0);
 const areaSharesAvailable=mappedRevenue>0 && areaTotals.every(row=>row.revenue>=0);
 const revenueRanked=[...regionalGroups].sort((left,right)=>right.revenue-left.revenue||left.name.localeCompare(right.name));
 const regionalActual=regionalGroups.reduce((total,row)=>total+row.actual,0);
 const regionalEstimated=regionalGroups.reduce((total,row)=>total+row.estimated,0);
 regionalRollups.forEach(row=>{row.share=regionalSharesAvailable?row.revenue/regionalRevenue*100:null;});
 const leadingRegion=revenueRanked[0];
 const topThreeRegions=revenueRanked.slice(0,3).reduce((total,row)=>total+row.revenue,0);

 if (el('areaRegionRollupGrid')) {
  el('areaRegionRollupGrid').innerHTML = regionalRollups.map(regItem => {
   const isSel = region === regItem.name;
   return '<button type="button" class="area-region-box ' + (isSel ? 'active' : '') + '" data-rollup-region="'+esc(regItem.name)+'" aria-pressed="'+isSel+'" title="Filter by ' + esc(regItem.name) + '">' +
    '<span class="area-region-name"><span>' + esc(regItem.name) + '</span><span class="status-pill status-draft" style="font-size:9px">' + regItem.count + ' ' + (regItem.count===1?'area':'areas') + '</span></span>' +
    '<span class="area-region-rev" style="display:block">' + (regItem.count ? fmtCompact(regItem.revenue) : 'No mapped records') + '</span>' +
    '<span class="area-region-sub"><span>' + (!regItem.count || regItem.share==null?'Share unavailable':fmtPct(regItem.share)+' of linked sales') + '</span><span>' + (regItem.leading ? ('Highest sales: ' + esc(regItem.leading.area)) : 'No area in selection') + '</span></span>' +
   '</button>';
  }).join('') +
  '<button type="button" class="area-region-box total ' + (region === 'All' ? 'active' : '') + '" data-rollup-region="All" aria-label="All regions" aria-pressed="'+(region==='All')+'">' +
   '<span class="area-region-name"><strong>All regions</strong><span class="status-pill status-draft" style="font-size:9px">'+regionalGroups.length+' groups</span></span>' +
   '<span class="area-region-rev" style="display:block">' + fmtCompact(regionalRevenue) + '</span>' +
   '<span class="area-region-sub"><span>Includes zero and negative area totals</span><span>' + (leadingRegion ? ('Highest sales: ' + esc(leadingRegion.name)) : '—') + '</span></span>' +
  '</button>';
  el('areaRegionRollupGrid').querySelectorAll('[data-rollup-region]').forEach(button=>button.addEventListener('click',()=>selectRollupRegion(button.dataset.rollupRegion)));
 }

 el('sectorScope').textContent=descriptivePeriodLabel()+' · '+(region==='All'?'All regional groups':region)+' · '+(cluster==='All'?'All buyer types':cluster)+' · '+(productLabels.get(product)||'All products')+' · '+category+' categories (services included in revenue)'+' · '+(evidence==='actual'?'Actual only':'Actual + estimates');
 el('areaMappingCoverage').textContent=mappingCoverage==null?'Unavailable':fmtPct(mappingCoverage)+' mapped';
 if(el('areaCoverageMappedRevenue'))el('areaCoverageMappedRevenue').textContent=scopeRows.length&&(!mappedRows.length||mappedRows.some(hasKnownRevenue))?fmtCompact(mappedRevenue):'Unavailable';
 if(el('areaUnmappedRevenue'))el('areaUnmappedRevenue').textContent=scopeRows.length&&(!unmappedRows.length||unmappedRows.some(hasKnownRevenue))?fmtCompact(unmappedRevenue):'Unavailable';
 if(el('areaRevenueCoverage'))el('areaRevenueCoverage').textContent=revenueCoverage==null?'Unavailable':fmtPct(revenueCoverage);
 if(el('areaCoverageTakeaway'))el('areaCoverageTakeaway').textContent=revenueCoverageAvailable
  ? 'Areas are linked to '+fmtPct(revenueCoverage)+' of selected net sales; '+fmtCurrency(unmappedRevenue)+' is without an assigned area.'
  : !scopeRows.length?'No selected sales records are available for geographic comparison.'
  : missingRevenueRows?'Sales-to-area coverage is unavailable: '+missingRevenueRows+' selected net sales '+(missingRevenueRows===1?'value is':'values are')+' missing. Amounts sum known values only.'
  : selectedRevenue<=0?'Sales-to-area coverage is unavailable because selected net sales are zero or negative. Signed amounts remain visible.'
  : 'Sales-to-area coverage is unavailable because a linked or unassigned net total is negative. Signed amounts remain visible.';
 if(el('areaRevenueCoverageBar')){
  const bar=el('areaRevenueCoverageBar');bar.hidden=!revenueCoverageAvailable;
  bar.children[0].style.width=(revenueCoverage||0)+'%';bar.children[1].style.width=(revenueCoverageAvailable?100-revenueCoverage:0)+'%';
 }
 if(el('areaCoverageNextReview')){
  el('areaCoverageNextReview').hidden=region==='All'&&!unmappedRows.length;
  el('areaCoverageNextReview').textContent=region!=='All'
   ? 'Region filter excludes other regions and unassigned areas. Clear Region to assess mapping across all selected sales.'
   : 'Check client-to-geography mapping for unassigned sales before comparing area priorities.';
 }
 if(el('areaCoverageMethod'))el('areaCoverageMethod').textContent='Net sales coverage uses mapped ÷ all selected net sales ('+(evidence==='actual'?'actual only':'actual + gap estimates')+'). Source-row coverage uses actual records only'+(mappingCoverage==null?'; valid positive source-row counts are unavailable.':': '+mappedWeight.toLocaleString('en-PH')+' of '+allWeight.toLocaleString('en-PH')+' source rows mapped.')+' Buyer ownership is a separate proposed classification. Candidate data and mapping require review; included records do not prove complete source reporting.';
 el('areaActualRevenue').textContent=fmtCompact(regionalActual);
 el('areaEstimatedRevenue').textContent=fmtCompact(regionalEstimated);
 el('areaRankedCount').textContent=String(regionalRanked.length);
 el('areaMappedRevenue').textContent=fmtCompact(regionalRevenue);
 el('areaMappedRevenueNote').textContent='Zero and negative areas retained. Unmapped net sales excluded: '+fmtCurrency(unmappedRevenue);
 el('areaLeadingArea').textContent=leadingRegion?leadingRegion.name:'No region';
 el('areaLeadingShare').textContent=leadingRegion ? (regionalSharesAvailable?fmtPct(leadingRegion.revenue/regionalRevenue*100)+' of linked sales':'Sales share unavailable; highest known net sales') : 'No ranked regional group';
 el('areaTopThreeShare').textContent=regionalSharesAvailable?fmtPct(topThreeRegions/regionalRevenue*100):'Unavailable';
 if(el('areaScoreMethod'))el('areaScoreMethod').textContent=areaPrioritySalesWeight+'% sales-value scale + '+areaPriorityCoverageWeight+'% active-period coverage';
 if(el('areaScoreExplanation'))el('areaScoreExplanation').textContent='Historical sales score (0–100): '+areaPrioritySalesWeight+'% sales size + '+areaPriorityCoverageWeight+'% periods with records.';
 if(el('areaCommercialLeader'))el('areaCommercialLeader').textContent=leading?'Highest historical sales score: '+leading.area+' ('+leading.score.toFixed(1)+'/100). Charts above rank by net sales.':'No area has a historical sales score for this selection.';
 el('sectorStatus').textContent=regionalRanked.length
  ? regionalRanked.length+' '+(regionalRanked.length===1?'region':'regions')+' · '+ranked.length+' '+(ranked.length===1?'area':'areas')+' linked to sales.'
  : 'No revenue is available for mapped regional groups in this selection.';

 const evidenceBars=(canvasId,rows,label)=>{
  const canvas=el(canvasId);
  if(!canvas)return;
  const wrap=canvas.closest('.area-chart-wrap');
  if (wrap) wrap.dataset.chartSize = rows.length <= 3 ? 'small' : 'medium';
  const wrapLabel=text=>{
   const words=String(text).split(/\s+/),lines=[];let line='';
   words.forEach(word=>{if(line&&line.length+word.length+1>15){lines.push(line);line=word;}else line+=(line?' ':'')+word;});
   if(line)lines.push(line);return lines;
  };
  new Chart(canvas,{
   type:'bar',
   data:{labels:rows.map(label),datasets:[
    {label:'Actual net sales',data:rows.map(row=>row.actual),backgroundColor:'#1E3A5F',borderColor:'#1E3A5F',borderWidth:1,maxBarThickness:28},
    {label:'Gap estimate',data:rows.map(row=>row.estimated),backgroundColor:'#AFC1CF',borderColor:'#8198AA',borderWidth:1,maxBarThickness:28}
   ]},
   options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,animation:false,interaction:{mode:'index',intersect:false},layout:{padding:{top:6,right:8}},
    onClick:(event,elements)=>{
     const selected=elements[0],row=selected&&rows[selected.index];
     if(!row||selected.datasetIndex!==0)return;
     openDiagnosticDrilldown({product_id:product||undefined,category,sector:canvasId==='sectorBuyerChart'?row.name:cluster,region:canvasId==='sectorRevenueChart'?row.name:region==='All'?undefined:region,label:row.name});
    },
    scales:{x:{stacked:true,beginAtZero:true,ticks:{maxTicksLimit:4,callback:value=>fmtCompact(value)}},
     y:{stacked:true,grid:{display:false},ticks:{autoSkip:false,callback:function(value){return wrapLabel(this.getLabelForValue(value));}}}},
    plugins:{legend:{display:true,labels:{boxWidth:10,boxHeight:10,usePointStyle:true,padding:12}},
     tooltip:{callbacks:{label:context=>context.dataset.label+': '+fmtCurrency(context.raw),footer:items=>items.length?'Net sales: '+fmtCurrency(rows[items[0].dataIndex].revenue):''}}}
   }
  });
 };

 const evidenceLabel=evidence==='actual'?'actual only':'actual + gap estimates';
 const buyerSharesAvailable=selectedRevenue>0&&buyerRanked.every(row=>row.revenue>=0);
 const shareReason=(total,rows)=>total<=0?'The chart total is zero or negative.':rows.some(row=>row.revenue<0)?'A grouped net total is negative.':'';
 if(el('areaRankChartTotal'))el('areaRankChartTotal').textContent='Known sales: '+fmtCurrency(regionalRevenue);
 if(el('areaBuyerTotal'))el('areaBuyerTotal').textContent='Known sales: '+fmtCurrency(selectedRevenue);
 const missingNote=missingRevenueRows?' Amounts and shares use known net sales values; '+missingRevenueRows+' selected '+(missingRevenueRows===1?'value is':'values are')+' missing.':'';
 const chartTakeaway=(row,total,sharesAvailable,label)=>row
  ? label(row)+' has the highest net sales: '+fmtCurrency(row.revenue)+(sharesAvailable?' ('+fmtPct(row.revenue/total*100)+' of this chart total).':'. Percentages unavailable.')
  : 'No selected sales records are available.';
 const chartValues=(rows,total,sharesAvailable,label)=>rows.map(row=>'<li><strong>'+esc(label(row))+'</strong>: net sales '+fmtCurrency(row.revenue)+(sharesAvailable?', '+fmtPct(row.revenue/total*100)+' of this chart total':'')+' · actual '+fmtCurrency(row.actual)+' · gap estimate '+fmtCurrency(row.estimated)+'.</li>').join('');
 const buyerLabel=row=>row.name==='Unknown'?'Unknown buyer type':row.name;
 chartEmpty('sectorBuyerChart','areaBuyerEmpty',buyerRanked.length?'':'No buyer type records for this selection.');
 if(el('areaBuyerNote'))el('areaBuyerNote').textContent='Chart total: '+fmtCurrency(selectedRevenue)+' in all selected net sales ('+evidenceLabel+'), including '+fmtCurrency(unmappedRevenue)+' without an assigned area. Unknown means unclassified buyer type.'+(buyerSharesAvailable?'':' Percentages unavailable: '+shareReason(selectedRevenue,buyerRanked))+missingNote;
 if(el('areaBuyerTakeaway'))el('areaBuyerTakeaway').textContent=chartTakeaway(buyerRanked[0],selectedRevenue,buyerSharesAvailable,buyerLabel);
 if(buyerRanked.length){
  evidenceBars('sectorBuyerChart',buyerRanked,buyerLabel);
  if(el('areaBuyerValues'))el('areaBuyerValues').innerHTML=chartValues(buyerRanked,selectedRevenue,buyerSharesAvailable,buyerLabel);
 }

 chartEmpty('sectorRevenueChart','areaRegionalChartEmpty',regionalRanked.length?'':'No mapped regional sales for this selection.');
 if(el('areaRankChartNote'))el('areaRankChartNote').textContent='Chart total: '+fmtCurrency(regionalRevenue)+' in sales linked to an area ('+evidenceLabel+'). Unassigned sales excluded: '+fmtCurrency(unmappedRevenue)+'.'+(regionalSharesAvailable?'':' Percentages unavailable: '+shareReason(regionalRevenue,regionalGroups))+missingNote;
 if(el('areaRankChartTakeaway'))el('areaRankChartTakeaway').textContent=chartTakeaway(leadingRegion,regionalRevenue,regionalSharesAvailable,row=>row.name);
 if(el('areaRegionalValues'))el('areaRegionalValues').innerHTML=chartValues(revenueRanked,regionalRevenue,regionalSharesAvailable,row=>row.name);

 if(regionalRanked.length){
  if(paretoWrap){paretoWrap.hidden=false;paretoWrap.style.height='260px';}
  evidenceBars('sectorRevenueChart',revenueRanked,row=>row.name);
  let cumulative=0;const paretoRows=[...regionalGroups].sort((left,right)=>right.revenue-left.revenue||left.name.localeCompare(right.name));
  const cumulativeShare=paretoRows.map(row=>{cumulative+=row.revenue;return regionalSharesAvailable?cumulative/regionalRevenue*100:null;});
  el('areaParetoNote').textContent=regionalSharesAvailable?'Cumulative share of selected mapped regional net sales.':'Concentration unavailable: negative regional net totals or a nonpositive total.';
  new Chart(el('sectorParetoChart'),{data:{labels:paretoRows.map(row=>row.name),datasets:[{type:'bar',label:'Regional-group net sales',data:paretoRows.map(row=>row.revenue),backgroundColor:'#D6E1E9',borderColor:'#7890A2',borderWidth:1,yAxisID:'revenue'},{type:'line',label:'Cumulative share',data:cumulativeShare,borderColor:'#D97706',backgroundColor:'#D97706',pointRadius:3,pointHoverRadius:5,tension:.18,yAxisID:'share'},{type:'line',label:'80% reference',data:paretoRows.map(()=>regionalSharesAvailable?80:null),borderColor:'#9CA3AF',borderDash:[5,5],borderWidth:1,pointRadius:0,yAxisID:'share'}]},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},scales:{x:{grid:{display:false},ticks:{autoSkip:false,maxRotation:25,minRotation:0}},revenue:{type:'linear',position:'left',beginAtZero:true,ticks:{callback:value=>fmtCompact(value)}},share:{type:'linear',position:'right',min:0,max:100,grid:{drawOnChartArea:false},ticks:{callback:value=>value+'%'}}},plugins:{legend:{display:true},tooltip:{callbacks:{label:context=>context.dataset.yAxisID==='share'?context.dataset.label+': '+fmtPct(context.raw):context.dataset.label+': '+fmtCurrency(context.raw)}}}}});
 }

 const rowsHtml=ranked.map((row,index)=>{
  const estimatedShare=row.revenue?Math.max(0,row.estimated)/row.revenue*100:0;
  const confidence=estimatedShare<=.01?['Observed','observed']:estimatedShare>=99.99?['Estimated','estimated']:['Mixed','mixed'];
  const ownershipTotal=['Government','Private','Internal','Unknown'].reduce((total,key)=>total+Math.max(0,row.clusters[key]),0);
  const ownership=['Government','Private','Internal','Unknown'].filter(key=>row.clusters[key]>0).map(key=>key+' '+fmtPct(ownershipTotal?row.clusters[key]/ownershipTotal*100:0)).join(' · ')||'Unavailable';
  const regClass = row.region ? row.region.toLowerCase().replace(/[^a-z0-9]/g, '') : 'unknown';

  return '<tr>' +
   '<td class="area-rank">#'+(index+1)+'</td>' +
   '<td><strong>'+esc(row.area)+'</strong><br><span class="area-region-pill '+regClass+'">'+esc(row.region)+'</span></td>' +
   '<td>'+fmtCurrency(row.revenue)+'</td>' +
   '<td class="area-score">'+row.score.toFixed(1)+'</td>' +
   '<td><details class="area-row-evidence"><summary>Sales evidence</summary><dl>' +
    '<div><dt>Actual sales</dt><dd>'+fmtCurrency(row.actual)+'</dd></div>' +
    '<div><dt>Gap estimate</dt><dd>'+fmtCurrency(row.estimated)+'</dd></div>' +
    '<div><dt>Share of linked sales</dt><dd>'+(areaSharesAvailable?fmtPct(row.revenue/mappedRevenue*100):'Unavailable')+'</dd></div>' +
    '<div><dt>Periods with records</dt><dd>'+row.periods.size+' / '+availablePeriods+'</dd></div>' +
    '<div><dt>Buyer type mix</dt><dd>'+esc(ownership)+'</dd></div>' +
    '<div><dt>Evidence</dt><dd><span class="area-confidence '+confidence[1]+'">'+confidence[0]+'</span></dd></div>' +
   '</dl></details></td></tr>';
 }).join('');

 const totalActual = areaTotals.reduce((sum, r) => sum + r.actual, 0);
 const totalEstimated = areaTotals.reduce((sum, r) => sum + r.estimated, 0);
 const totalFooterHtml = ranked.length > 0 ? (
  '<tfoot><tr>' +
   '<td colspan="2" style="text-align:left"><strong>Total Rollup (' + (region === 'All' ? 'All Regional Groups' : esc(region)) + ')</strong></td>' +
   '<td><strong>'+fmtCurrency(mappedRevenue)+'</strong></td><td class="area-score">Not additive</td>' +
   '<td><details class="area-row-evidence"><summary>Total evidence</summary><dl>' +
    '<div><dt>Actual sales</dt><dd>'+fmtCurrency(totalActual)+'</dd></div>' +
    '<div><dt>Gap estimate</dt><dd>'+fmtCurrency(totalEstimated)+'</dd></div>' +
    '<div><dt>Share of linked sales</dt><dd>'+(areaSharesAvailable?'100.0%':'Unavailable')+'</dd></div>' +
    '<div><dt>Periods with records</dt><dd>'+new Set(areaTotals.flatMap(row=>[...row.periods])).size+' / '+availablePeriods+'</dd></div>' +
    '<div><dt>Buyer type mix · signed net sales</dt><dd>'+buyerNames.map(name=>esc(name)+': '+fmtCurrency(areaTotals.reduce((total,row)=>total+row.clusters[name],0))).join(' · ')+'</dd></div>' +
    '<div><dt>Scope</dt><dd>'+regionalGroups.length+' regional groups · '+areaTotals.length+' areas. Unassigned net sales excluded: '+fmtCurrency(unmappedRevenue)+'.</dd></div>' +
   '</dl></details></td>' +
  '</tr></tfoot>'
 ) : '';

 el('sectorProfileTable').innerHTML='<caption class="sr-only">Area historical sales score for '+esc(descriptivePeriodLabel())+'</caption><thead><tr><th scope="col">Rank</th><th scope="col">Geographic area</th><th scope="col">Net sales (₱)</th><th scope="col">Historical sales score</th><th scope="col">Details</th></tr></thead><tbody>'+(rowsHtml||'<tr><td class="area-empty" colspan="5">No ranked geography is available for this selection.</td></tr>')+'</tbody>'+totalFooterHtml;
 el('sectorProfileTable').querySelectorAll('tbody tr').forEach((tr,index)=>{
  const row=ranked[index];if(!row)return;
  const inspect=document.createElement('button');inspect.type='button';inspect.className='btn btn-secondary';inspect.textContent='Inspect recorded '+row.area;
  inspect.onclick=()=>openDiagnosticDrilldown({territory:row.area,region:row.region,sector:cluster,product_id:product||undefined,category,label:row.area});
  tr.querySelector('.area-row-evidence').append(inspect);
 });
 el('sectorSource').textContent='Source: '+salesSectorsData.source.file+' · SHA-256: '+(salesSectorsData.source.checksum||'unavailable')+' · service exclusions: '+JSON.stringify(salesSectorsData.source.excluded||{})+'. Classification evidence in the selected scope: '+([...new Set(scopeRows.map(row=>row.basis))].filter(Boolean).join('; ')||'Unavailable')+'.';
 if(typeof renderProductPrioritizationTimeline==='function')renderProductPrioritizationTimeline();
}
`
