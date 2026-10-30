import { MAPPED_CLIENT_CATALOG } from './client-reference-data'
export { MAPPED_CLIENT_CATALOG }

export const SALES_SECTORS_MARKUP = String.raw`
<style>
[data-sector-analysis] {margin-bottom:20px}
[data-sector-analysis] p {line-height:1.55;color:var(--text-secondary)}
[data-sector-analysis] .area-section-eyebrow {font-size:10px;font-weight:800;letter-spacing:.11em;text-transform:uppercase;color:#D97706;margin-bottom:5px}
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

[data-sector-analysis] .area-client-panel {margin-top:20px;padding:18px 20px;border:1px solid var(--border);border-radius:10px;background:#FFFFFF;box-shadow:0 1px 3px rgba(26,43,60,0.05)}
[data-sector-analysis] .area-client-header {display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:14px}
[data-sector-analysis] .area-client-controls {display:grid;grid-template-columns:minmax(220px,2fr) repeat(2,minmax(160px,1fr));gap:10px;margin-bottom:14px;padding:12px 14px;background:var(--bg-elevated,#F8FAFC);border:1px solid var(--border);border-radius:8px}
[data-sector-analysis] .area-client-search {display:block;width:100%;margin-top:4px;padding:7px 10px;border:1px solid var(--border);border-radius:6px;background:#fff;font:500 12px var(--font-body);color:var(--text-primary)}
[data-sector-analysis] .area-client-search:focus-visible {outline:2px solid rgba(30,58,95,.25);border-color:#1E3A5F}
[data-sector-analysis] .client-code-tag {font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;font-weight:700;color:#1E3A5F;background:rgba(30,58,95,0.06);padding:2px 6px;border-radius:4px;border:1px solid rgba(30,58,95,0.12);white-space:nowrap}
[data-sector-analysis] .client-anchor-tag {font-weight:700;color:#0D7045}

@media(max-width:1150px){[data-sector-analysis] .area-filter-grid{grid-template-columns:repeat(2,minmax(0,1fr))}[data-sector-analysis] .area-evidence-strip{grid-template-columns:repeat(2,minmax(0,1fr))}[data-sector-analysis] .area-kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}[data-sector-analysis] .area-chart-grid{grid-template-columns:1fr}[data-sector-analysis] .area-client-controls{grid-template-columns:1fr}}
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
 <section class="area-client-panel" id="clientReferenceSection" aria-labelledby="clientRefTitle">
  <div class="area-client-header">
   <div>
    <div class="area-section-eyebrow" style="color:#1E3A5F">02 · Mapped Client &amp; Account Reference List</div>
    <div class="chart-title" id="clientRefTitle">Proposed client and area reference</div>
    <p style="font-size:11.5px;color:var(--text-secondary);margin-top:3px">Bundled draft reference from <code>docs/MAPPED_CLIENT_REFERENCE.md</code>. Account labels, proposed areas and LGU references require review; they are not source-recorded ownership, approved geographic joins or validated model inputs. This directory is separate from the Databricks sales ranking above.</p>
   </div>
   <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
    <span class="status-pill status-draft" id="clientRefCountBadge">782 Reference Entries</span>
    <button class="btn btn-secondary" style="font-size:11px;padding:5px 12px" onclick="exportClientReferenceCSV()" title="Download mapped client reference directory as CSV">
     <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
     Export CSV
    </button>
   </div>
  </div>

  <div class="area-client-controls" role="group" aria-label="Client reference filters">
   <div>
    <label>Search accounts &amp; anchors</label>
    <input type="text" class="area-client-search" id="clientRefSearch" placeholder="Search code (CLI-0001), name, LGU, or keyword..." oninput="filterClientReferenceDirectory()">
   </div>
   <div>
    <label>Area</label>
    <select id="clientRefProvince" onchange="filterClientReferenceDirectory()">
     <option value="">All areas</option>
     <option value="National">National Hub (DOH Central)</option>
     <option value="HQ">MedShield HQ</option>
     <option value="Batangas">Batangas</option>
     <option value="Cavite">Cavite (incl. Lower Cavite)</option>
     <option value="Laguna">Laguna</option>
     <option value="Quezon">Quezon</option>
     <option value="Marinduque">Marinduque</option>
     <option value="Oriental Mindoro">Oriental Mindoro</option>
     <option value="Occidental Mindoro">Occidental Mindoro</option>
     <option value="Camarines Norte">Camarines Norte</option>
     <option value="Camarines Sur">Camarines Sur</option>
     <option value="Albay">Albay</option>
    </select>
   </div>
   <div>
    <label>Client Type / Channel</label>
    <select id="clientRefType" onchange="filterClientReferenceDirectory()">
     <option value="">All Client Types</option>
     <option value="National Govt">National Government (Bidding)</option>
     <option value="LGU">LGU / Health Office (PHO/MHO/CHO)</option>
     <option value="Govt Hospital">Government / District Hospital</option>
     <option value="Private Hospital">Private Hospital</option>
     <option value="Pharmacy">Retail Pharmacy</option>
     <option value="Internal Admin">Internal Admin / Supplies</option>
     <option value="Individual/A/R">Commercial Trade / A/R Account</option>
    </select>
   </div>
  </div>

  <div class="area-table-wrap" style="max-height:460px;overflow-y:auto">
   <table class="product-table" id="clientReferenceTable" style="min-width:1020px">
    <caption class="sr-only">Canonical mapped client list and geographic model anchor catalog</caption>
    <thead>
     <tr>
      <th scope="col" style="width:110px">Client Code</th>
      <th scope="col">Raw Client / Facility Name</th>
      <th scope="col" style="width:140px">Client Type</th>
      <th scope="col" style="width:110px">Region</th>
      <th scope="col" style="width:140px">Area / Scope</th>
      <th scope="col" style="width:160px">Proposed LGU reference</th>
      <th scope="col">Context / UI Subtag</th>
     </tr>
    </thead>
    <tbody id="clientReferenceTableBody"></tbody>
   </table>
  </div>

  <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px;font-size:11px;color:var(--text-secondary);flex-wrap:wrap;gap:8px">
   <span id="clientRefShowingCount">Showing accounts</span>
   <div style="display:flex;gap:6px;align-items:center" id="clientRefPagination">
    <button class="btn btn-secondary" style="padding:4px 10px;font-size:11px" id="clientRefPrevBtn" onclick="changeClientRefPage(-1)">&larr; Prev</button>
    <span id="clientRefPageLabel" style="font-weight:700;color:var(--text-primary)">Page 1</span>
    <button class="btn btn-secondary" style="padding:4px 10px;font-size:11px" id="clientRefNextBtn" onclick="changeClientRefPage(1)">Next &rarr;</button>
   </div>
  </div>
 </section>
 </details>
</section>`

export const SALES_SECTORS_SCRIPT = String.raw`
let salesSectorsData = null;
let salesSectorsError = null;
let areaPrioritySalesWeight = 60;
let areaPriorityCoverageWeight = 40;
const MAPPED_CLIENT_CATALOG = [
  {
    "c": "CLI-0001",
    "n": "A/R - Admin",
    "t": "Internal Admin",
    "r": "National",
    "p": "HQ",
    "a": "MedShield HQ",
    "s": "MedShield Internal Administration"
  },
  {
    "c": "CLI-0002",
    "n": "A/R - Government",
    "t": "National Govt",
    "r": "National",
    "p": "National",
    "a": "DOH Central",
    "s": "DOH Central Office"
  },
  {
    "c": "CLI-0003",
    "n": "DOH-CHD CALABARZON",
    "t": "Regional Hub",
    "r": "CALABARZON",
    "p": "Regional",
    "a": "Quezon City",
    "s": "DOH-CHD CALABARZON"
  },
  {
    "c": "CLI-0004",
    "n": "Batangas Provincial Health Office",
    "t": "PHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Batangas City",
    "s": "Batangas Provincial Health Office"
  },
  {
    "c": "CLI-0005",
    "n": "Agoncillo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Agoncillo",
    "s": "Agoncillo Municipal Health Office"
  },
  {
    "c": "CLI-0006",
    "n": "Agoncillo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Agoncillo",
    "s": "Agoncillo Rural Health Unit"
  },
  {
    "c": "CLI-0007",
    "n": "Alitagtag Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Alitagtag",
    "s": "Alitagtag Municipal Health Office"
  },
  {
    "c": "CLI-0008",
    "n": "Alitagtag Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Alitagtag",
    "s": "Alitagtag Rural Health Unit"
  },
  {
    "c": "CLI-0009",
    "n": "Balayan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Balayan",
    "s": "Balayan Municipal Health Office"
  },
  {
    "c": "CLI-0010",
    "n": "Balayan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Balayan",
    "s": "Balayan Rural Health Unit"
  },
  {
    "c": "CLI-0011",
    "n": "Balete Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Balete",
    "s": "Balete Municipal Health Office"
  },
  {
    "c": "CLI-0012",
    "n": "Balete Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Balete",
    "s": "Balete Rural Health Unit"
  },
  {
    "c": "CLI-0013",
    "n": "Batangas City City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Batangas City",
    "s": "Batangas City City Health Office"
  },
  {
    "c": "CLI-0014",
    "n": "Bauan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Bauan",
    "s": "Bauan Municipal Health Office"
  },
  {
    "c": "CLI-0015",
    "n": "Bauan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Bauan",
    "s": "Bauan Rural Health Unit"
  },
  {
    "c": "CLI-0016",
    "n": "Calaca City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Calaca",
    "s": "Calaca City Health Office"
  },
  {
    "c": "CLI-0017",
    "n": "Calatagan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Calatagan",
    "s": "Calatagan Municipal Health Office"
  },
  {
    "c": "CLI-0018",
    "n": "Calatagan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Calatagan",
    "s": "Calatagan Rural Health Unit"
  },
  {
    "c": "CLI-0019",
    "n": "Cuenca Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Cuenca",
    "s": "Cuenca Municipal Health Office"
  },
  {
    "c": "CLI-0020",
    "n": "Cuenca Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Cuenca",
    "s": "Cuenca Rural Health Unit"
  },
  {
    "c": "CLI-0021",
    "n": "Ibaan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Ibaan",
    "s": "Ibaan Municipal Health Office"
  },
  {
    "c": "CLI-0022",
    "n": "Ibaan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Ibaan",
    "s": "Ibaan Rural Health Unit"
  },
  {
    "c": "CLI-0023",
    "n": "Laurel Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Laurel",
    "s": "Laurel Municipal Health Office"
  },
  {
    "c": "CLI-0024",
    "n": "Laurel Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Laurel",
    "s": "Laurel Rural Health Unit"
  },
  {
    "c": "CLI-0025",
    "n": "Lemery Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Lemery",
    "s": "Lemery Municipal Health Office"
  },
  {
    "c": "CLI-0026",
    "n": "Lemery Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Lemery",
    "s": "Lemery Rural Health Unit"
  },
  {
    "c": "CLI-0027",
    "n": "Lian Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Lian",
    "s": "Lian Municipal Health Office"
  },
  {
    "c": "CLI-0028",
    "n": "Lian Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Lian",
    "s": "Lian Rural Health Unit"
  },
  {
    "c": "CLI-0029",
    "n": "Lipa City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Lipa",
    "s": "Lipa City Health Office"
  },
  {
    "c": "CLI-0030",
    "n": "Lobo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Lobo",
    "s": "Lobo Municipal Health Office"
  },
  {
    "c": "CLI-0031",
    "n": "Lobo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Lobo",
    "s": "Lobo Rural Health Unit"
  },
  {
    "c": "CLI-0032",
    "n": "Mabini Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Mabini",
    "s": "Mabini Municipal Health Office"
  },
  {
    "c": "CLI-0033",
    "n": "Mabini Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Mabini",
    "s": "Mabini Rural Health Unit"
  },
  {
    "c": "CLI-0034",
    "n": "Malvar Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Malvar",
    "s": "Malvar Municipal Health Office"
  },
  {
    "c": "CLI-0035",
    "n": "Malvar Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Malvar",
    "s": "Malvar Rural Health Unit"
  },
  {
    "c": "CLI-0036",
    "n": "Mataasnakahoy Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Mataasnakahoy",
    "s": "Mataasnakahoy Municipal Health Office"
  },
  {
    "c": "CLI-0037",
    "n": "Mataasnakahoy Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Mataasnakahoy",
    "s": "Mataasnakahoy Rural Health Unit"
  },
  {
    "c": "CLI-0038",
    "n": "Nasugbu Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Nasugbu",
    "s": "Nasugbu Municipal Health Office"
  },
  {
    "c": "CLI-0039",
    "n": "Nasugbu Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Nasugbu",
    "s": "Nasugbu Rural Health Unit"
  },
  {
    "c": "CLI-0040",
    "n": "Padre Garcia Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Padre Garcia",
    "s": "Padre Garcia Municipal Health Office"
  },
  {
    "c": "CLI-0041",
    "n": "Padre Garcia Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Padre Garcia",
    "s": "Padre Garcia Rural Health Unit"
  },
  {
    "c": "CLI-0042",
    "n": "Rosario Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Rosario",
    "s": "Rosario Municipal Health Office"
  },
  {
    "c": "CLI-0043",
    "n": "Rosario Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Rosario",
    "s": "Rosario Rural Health Unit"
  },
  {
    "c": "CLI-0044",
    "n": "San Jose Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Jose",
    "s": "San Jose Municipal Health Office"
  },
  {
    "c": "CLI-0045",
    "n": "San Jose Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Jose",
    "s": "San Jose Rural Health Unit"
  },
  {
    "c": "CLI-0046",
    "n": "San Juan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Juan",
    "s": "San Juan Municipal Health Office"
  },
  {
    "c": "CLI-0047",
    "n": "San Juan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Juan",
    "s": "San Juan Rural Health Unit"
  },
  {
    "c": "CLI-0048",
    "n": "San Luis Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Luis",
    "s": "San Luis Municipal Health Office"
  },
  {
    "c": "CLI-0049",
    "n": "San Luis Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Luis",
    "s": "San Luis Rural Health Unit"
  },
  {
    "c": "CLI-0050",
    "n": "San Nicolas Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Nicolas",
    "s": "San Nicolas Municipal Health Office"
  },
  {
    "c": "CLI-0051",
    "n": "San Nicolas Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Nicolas",
    "s": "San Nicolas Rural Health Unit"
  },
  {
    "c": "CLI-0052",
    "n": "San Pascual Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Pascual",
    "s": "San Pascual Municipal Health Office"
  },
  {
    "c": "CLI-0053",
    "n": "San Pascual Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Pascual",
    "s": "San Pascual Rural Health Unit"
  },
  {
    "c": "CLI-0054",
    "n": "Santa Teresita Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Santa Teresita",
    "s": "Santa Teresita Municipal Health Office"
  },
  {
    "c": "CLI-0055",
    "n": "Santa Teresita Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Santa Teresita",
    "s": "Santa Teresita Rural Health Unit"
  },
  {
    "c": "CLI-0056",
    "n": "Santo Tomas City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Santo Tomas",
    "s": "Santo Tomas City Health Office"
  },
  {
    "c": "CLI-0057",
    "n": "Taal Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Taal",
    "s": "Taal Municipal Health Office"
  },
  {
    "c": "CLI-0058",
    "n": "Taal Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Taal",
    "s": "Taal Rural Health Unit"
  },
  {
    "c": "CLI-0059",
    "n": "Talisay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Talisay",
    "s": "Talisay Municipal Health Office"
  },
  {
    "c": "CLI-0060",
    "n": "Talisay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Talisay",
    "s": "Talisay Rural Health Unit"
  },
  {
    "c": "CLI-0061",
    "n": "Tanauan City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Tanauan",
    "s": "Tanauan City Health Office"
  },
  {
    "c": "CLI-0062",
    "n": "Taysan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Taysan",
    "s": "Taysan Municipal Health Office"
  },
  {
    "c": "CLI-0063",
    "n": "Taysan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Taysan",
    "s": "Taysan Rural Health Unit"
  },
  {
    "c": "CLI-0064",
    "n": "Tingloy Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Tingloy",
    "s": "Tingloy Municipal Health Office"
  },
  {
    "c": "CLI-0065",
    "n": "Tingloy Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Tingloy",
    "s": "Tingloy Rural Health Unit"
  },
  {
    "c": "CLI-0066",
    "n": "Tuy Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Tuy",
    "s": "Tuy Municipal Health Office"
  },
  {
    "c": "CLI-0067",
    "n": "Tuy Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Tuy",
    "s": "Tuy Rural Health Unit"
  },
  {
    "c": "CLI-0068",
    "n": "A/R - Batangas - Gerardo Delos Reyes",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Batangas City",
    "s": "Gerardo Delos Reyes"
  },
  {
    "c": "CLI-0069",
    "n": "A/R - Batangas - Norma Cabiliza",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Batangas City",
    "s": "Norma Cabiliza"
  },
  {
    "c": "CLI-0070",
    "n": "A/R - Batangas - Ann Denise Codizal Pharmacy",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Balayan",
    "s": "Ann Denise Codizal Pharmacy"
  },
  {
    "c": "CLI-0071",
    "n": "A/R - Batangas - Botika Estela",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Balayan",
    "s": "Botika Estela"
  },
  {
    "c": "CLI-0072",
    "n": "A/R - Batangas - DLR Pharmacy",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Calatagan",
    "s": "DLR Pharmacy"
  },
  {
    "c": "CLI-0073",
    "n": "A/R - Batangas - Maggie and Jojo/ JNJ Pharmacy",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Batangas City",
    "s": "Maggie and Jojo/ JNJ Pharmacy"
  },
  {
    "c": "CLI-0074",
    "n": "A/R - Batangas - Shooting Star Trading",
    "t": "Retail",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "Batangas City",
    "s": "Shooting Star Trading"
  },
  {
    "c": "CLI-0075",
    "n": "A/R - Batangas - Divine Care Hospital",
    "t": "Private Hospital",
    "r": "CALABARZON",
    "p": "Batangas",
    "a": "San Juan",
    "s": "Divine Care Hospital"
  },
  {
    "c": "CLI-0076",
    "n": "Cavite Provincial Health Office",
    "t": "PHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Trece Martires",
    "s": "Cavite Provincial Health Office"
  },
  {
    "c": "CLI-0077",
    "n": "Alfonso Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Alfonso",
    "s": "Alfonso Municipal Health Office"
  },
  {
    "c": "CLI-0078",
    "n": "Alfonso Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Alfonso",
    "s": "Alfonso Rural Health Unit"
  },
  {
    "c": "CLI-0079",
    "n": "Amadeo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Amadeo",
    "s": "Amadeo Municipal Health Office"
  },
  {
    "c": "CLI-0080",
    "n": "Amadeo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Amadeo",
    "s": "Amadeo Rural Health Unit"
  },
  {
    "c": "CLI-0081",
    "n": "Bacoor City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Bacoor",
    "s": "Bacoor City Health Office"
  },
  {
    "c": "CLI-0082",
    "n": "Carmona City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Carmona",
    "s": "Carmona City Health Office"
  },
  {
    "c": "CLI-0083",
    "n": "Cavite City City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Cavite City",
    "s": "Cavite City City Health Office"
  },
  {
    "c": "CLI-0084",
    "n": "Dasmari\u00f1as City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Dasmari\u00f1as",
    "s": "Dasmari\u00f1as City Health Office"
  },
  {
    "c": "CLI-0085",
    "n": "General Emilio Aguinaldo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "General Emilio Aguinaldo",
    "s": "General Emilio Aguinaldo Municipal Health Office"
  },
  {
    "c": "CLI-0086",
    "n": "General Emilio Aguinaldo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "General Emilio Aguinaldo",
    "s": "General Emilio Aguinaldo Rural Health Unit"
  },
  {
    "c": "CLI-0087",
    "n": "General Mariano Alvarez Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "General Mariano Alvarez",
    "s": "General Mariano Alvarez Municipal Health Office"
  },
  {
    "c": "CLI-0088",
    "n": "General Mariano Alvarez Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "General Mariano Alvarez",
    "s": "General Mariano Alvarez Rural Health Unit"
  },
  {
    "c": "CLI-0089",
    "n": "General Trias City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "General Trias",
    "s": "General Trias City Health Office"
  },
  {
    "c": "CLI-0090",
    "n": "Imus City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Imus",
    "s": "Imus City Health Office"
  },
  {
    "c": "CLI-0091",
    "n": "Indang Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Indang",
    "s": "Indang Municipal Health Office"
  },
  {
    "c": "CLI-0092",
    "n": "Indang Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Indang",
    "s": "Indang Rural Health Unit"
  },
  {
    "c": "CLI-0093",
    "n": "Kawit Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Kawit",
    "s": "Kawit Municipal Health Office"
  },
  {
    "c": "CLI-0094",
    "n": "Kawit Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Kawit",
    "s": "Kawit Rural Health Unit"
  },
  {
    "c": "CLI-0095",
    "n": "Magallanes Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Magallanes",
    "s": "Magallanes Municipal Health Office"
  },
  {
    "c": "CLI-0096",
    "n": "Magallanes Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Magallanes",
    "s": "Magallanes Rural Health Unit"
  },
  {
    "c": "CLI-0097",
    "n": "Maragondon Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Maragondon",
    "s": "Maragondon Municipal Health Office"
  },
  {
    "c": "CLI-0098",
    "n": "Maragondon Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Maragondon",
    "s": "Maragondon Rural Health Unit"
  },
  {
    "c": "CLI-0099",
    "n": "Mendez Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Mendez",
    "s": "Mendez Municipal Health Office"
  },
  {
    "c": "CLI-0100",
    "n": "Mendez Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Mendez",
    "s": "Mendez Rural Health Unit"
  },
  {
    "c": "CLI-0101",
    "n": "Naic Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Naic",
    "s": "Naic Municipal Health Office"
  },
  {
    "c": "CLI-0102",
    "n": "Naic Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Naic",
    "s": "Naic Rural Health Unit"
  },
  {
    "c": "CLI-0103",
    "n": "Noveleta Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Noveleta",
    "s": "Noveleta Municipal Health Office"
  },
  {
    "c": "CLI-0104",
    "n": "Noveleta Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Noveleta",
    "s": "Noveleta Rural Health Unit"
  },
  {
    "c": "CLI-0105",
    "n": "Rosario Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Rosario",
    "s": "Rosario Municipal Health Office"
  },
  {
    "c": "CLI-0106",
    "n": "Rosario Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Rosario",
    "s": "Rosario Rural Health Unit"
  },
  {
    "c": "CLI-0107",
    "n": "Silang Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Silang",
    "s": "Silang Municipal Health Office"
  },
  {
    "c": "CLI-0108",
    "n": "Silang Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Silang",
    "s": "Silang Rural Health Unit"
  },
  {
    "c": "CLI-0109",
    "n": "Tagaytay City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Tagaytay",
    "s": "Tagaytay City Health Office"
  },
  {
    "c": "CLI-0110",
    "n": "Tanza Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Tanza",
    "s": "Tanza Municipal Health Office"
  },
  {
    "c": "CLI-0111",
    "n": "Tanza Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Tanza",
    "s": "Tanza Rural Health Unit"
  },
  {
    "c": "CLI-0112",
    "n": "Ternate Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Ternate",
    "s": "Ternate Municipal Health Office"
  },
  {
    "c": "CLI-0113",
    "n": "Ternate Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Ternate",
    "s": "Ternate Rural Health Unit"
  },
  {
    "c": "CLI-0114",
    "n": "Trece Martires City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Cavite",
    "a": "Trece Martires",
    "s": "Trece Martires City Health Office"
  },
  {
    "c": "CLI-0115",
    "n": "Laguna Provincial Health Office",
    "t": "PHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Santa Cruz",
    "s": "Laguna Provincial Health Office"
  },
  {
    "c": "CLI-0116",
    "n": "Alaminos Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Alaminos",
    "s": "Alaminos Municipal Health Office"
  },
  {
    "c": "CLI-0117",
    "n": "Alaminos Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Alaminos",
    "s": "Alaminos Rural Health Unit"
  },
  {
    "c": "CLI-0118",
    "n": "Bay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Bay",
    "s": "Bay Municipal Health Office"
  },
  {
    "c": "CLI-0119",
    "n": "Bay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Bay",
    "s": "Bay Rural Health Unit"
  },
  {
    "c": "CLI-0120",
    "n": "Bi\u00f1an City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Bi\u00f1an",
    "s": "Bi\u00f1an City Health Office"
  },
  {
    "c": "CLI-0121",
    "n": "Cabuyao City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Cabuyao",
    "s": "Cabuyao City Health Office"
  },
  {
    "c": "CLI-0122",
    "n": "Calamba City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Calamba",
    "s": "Calamba City Health Office"
  },
  {
    "c": "CLI-0123",
    "n": "Calauan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Calauan",
    "s": "Calauan Municipal Health Office"
  },
  {
    "c": "CLI-0124",
    "n": "Calauan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Calauan",
    "s": "Calauan Rural Health Unit"
  },
  {
    "c": "CLI-0125",
    "n": "Cavinti Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Cavinti",
    "s": "Cavinti Municipal Health Office"
  },
  {
    "c": "CLI-0126",
    "n": "Cavinti Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Cavinti",
    "s": "Cavinti Rural Health Unit"
  },
  {
    "c": "CLI-0127",
    "n": "Famy Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Famy",
    "s": "Famy Municipal Health Office"
  },
  {
    "c": "CLI-0128",
    "n": "Famy Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Famy",
    "s": "Famy Rural Health Unit"
  },
  {
    "c": "CLI-0129",
    "n": "Kalayaan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Kalayaan",
    "s": "Kalayaan Municipal Health Office"
  },
  {
    "c": "CLI-0130",
    "n": "Kalayaan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Kalayaan",
    "s": "Kalayaan Rural Health Unit"
  },
  {
    "c": "CLI-0131",
    "n": "Liliw Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Liliw",
    "s": "Liliw Municipal Health Office"
  },
  {
    "c": "CLI-0132",
    "n": "Liliw Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Liliw",
    "s": "Liliw Rural Health Unit"
  },
  {
    "c": "CLI-0133",
    "n": "Los Ba\u00f1os Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Los Ba\u00f1os",
    "s": "Los Ba\u00f1os Municipal Health Office"
  },
  {
    "c": "CLI-0134",
    "n": "Los Ba\u00f1os Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Los Ba\u00f1os",
    "s": "Los Ba\u00f1os Rural Health Unit"
  },
  {
    "c": "CLI-0135",
    "n": "Luisiana Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Luisiana",
    "s": "Luisiana Municipal Health Office"
  },
  {
    "c": "CLI-0136",
    "n": "Luisiana Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Luisiana",
    "s": "Luisiana Rural Health Unit"
  },
  {
    "c": "CLI-0137",
    "n": "Lumban Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Lumban",
    "s": "Lumban Municipal Health Office"
  },
  {
    "c": "CLI-0138",
    "n": "Lumban Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Lumban",
    "s": "Lumban Rural Health Unit"
  },
  {
    "c": "CLI-0139",
    "n": "Mabitac Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Mabitac",
    "s": "Mabitac Municipal Health Office"
  },
  {
    "c": "CLI-0140",
    "n": "Mabitac Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Mabitac",
    "s": "Mabitac Rural Health Unit"
  },
  {
    "c": "CLI-0141",
    "n": "Magdalena Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Magdalena",
    "s": "Magdalena Municipal Health Office"
  },
  {
    "c": "CLI-0142",
    "n": "Magdalena Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Magdalena",
    "s": "Magdalena Rural Health Unit"
  },
  {
    "c": "CLI-0143",
    "n": "Majayjay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Majayjay",
    "s": "Majayjay Municipal Health Office"
  },
  {
    "c": "CLI-0144",
    "n": "Majayjay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Majayjay",
    "s": "Majayjay Rural Health Unit"
  },
  {
    "c": "CLI-0145",
    "n": "Nagcarlan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Nagcarlan",
    "s": "Nagcarlan Municipal Health Office"
  },
  {
    "c": "CLI-0146",
    "n": "Nagcarlan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Nagcarlan",
    "s": "Nagcarlan Rural Health Unit"
  },
  {
    "c": "CLI-0147",
    "n": "Paete Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Paete",
    "s": "Paete Municipal Health Office"
  },
  {
    "c": "CLI-0148",
    "n": "Paete Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Paete",
    "s": "Paete Rural Health Unit"
  },
  {
    "c": "CLI-0149",
    "n": "Pagsanjan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Pagsanjan",
    "s": "Pagsanjan Municipal Health Office"
  },
  {
    "c": "CLI-0150",
    "n": "Pagsanjan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Pagsanjan",
    "s": "Pagsanjan Rural Health Unit"
  },
  {
    "c": "CLI-0151",
    "n": "Pakil Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Pakil",
    "s": "Pakil Municipal Health Office"
  },
  {
    "c": "CLI-0152",
    "n": "Pakil Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Pakil",
    "s": "Pakil Rural Health Unit"
  },
  {
    "c": "CLI-0153",
    "n": "Pangil Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Pangil",
    "s": "Pangil Municipal Health Office"
  },
  {
    "c": "CLI-0154",
    "n": "Pangil Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Pangil",
    "s": "Pangil Rural Health Unit"
  },
  {
    "c": "CLI-0155",
    "n": "Pila Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Pila",
    "s": "Pila Municipal Health Office"
  },
  {
    "c": "CLI-0156",
    "n": "Pila Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Pila",
    "s": "Pila Rural Health Unit"
  },
  {
    "c": "CLI-0157",
    "n": "Rizal Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Rizal",
    "s": "Rizal Municipal Health Office"
  },
  {
    "c": "CLI-0158",
    "n": "Rizal Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Rizal",
    "s": "Rizal Rural Health Unit"
  },
  {
    "c": "CLI-0159",
    "n": "San Pablo City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "San Pablo",
    "s": "San Pablo City Health Office"
  },
  {
    "c": "CLI-0160",
    "n": "San Pedro City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "San Pedro",
    "s": "San Pedro City Health Office"
  },
  {
    "c": "CLI-0161",
    "n": "Santa Cruz Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Santa Cruz",
    "s": "Santa Cruz Municipal Health Office"
  },
  {
    "c": "CLI-0162",
    "n": "Santa Cruz Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Santa Cruz",
    "s": "Santa Cruz Rural Health Unit"
  },
  {
    "c": "CLI-0163",
    "n": "Santa Maria Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Santa Maria",
    "s": "Santa Maria Municipal Health Office"
  },
  {
    "c": "CLI-0164",
    "n": "Santa Maria Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Santa Maria",
    "s": "Santa Maria Rural Health Unit"
  },
  {
    "c": "CLI-0165",
    "n": "Santa Rosa City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Santa Rosa",
    "s": "Santa Rosa City Health Office"
  },
  {
    "c": "CLI-0166",
    "n": "Siniloan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Siniloan",
    "s": "Siniloan Municipal Health Office"
  },
  {
    "c": "CLI-0167",
    "n": "Siniloan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Siniloan",
    "s": "Siniloan Rural Health Unit"
  },
  {
    "c": "CLI-0168",
    "n": "Victoria Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Victoria",
    "s": "Victoria Municipal Health Office"
  },
  {
    "c": "CLI-0169",
    "n": "Victoria Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Laguna",
    "a": "Victoria",
    "s": "Victoria Rural Health Unit"
  },
  {
    "c": "CLI-0170",
    "n": "Quezon Provincial Health Office",
    "t": "PHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Quezon Provincial Health Office"
  },
  {
    "c": "CLI-0171",
    "n": "Agdangan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Agdangan",
    "s": "Agdangan Municipal Health Office"
  },
  {
    "c": "CLI-0172",
    "n": "Agdangan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Agdangan",
    "s": "Agdangan Rural Health Unit"
  },
  {
    "c": "CLI-0173",
    "n": "Alabat Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Alabat",
    "s": "Alabat Municipal Health Office"
  },
  {
    "c": "CLI-0174",
    "n": "Alabat Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Alabat",
    "s": "Alabat Rural Health Unit"
  },
  {
    "c": "CLI-0175",
    "n": "Atimonan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Atimonan",
    "s": "Atimonan Municipal Health Office"
  },
  {
    "c": "CLI-0176",
    "n": "Atimonan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Atimonan",
    "s": "Atimonan Rural Health Unit"
  },
  {
    "c": "CLI-0177",
    "n": "Buenavista Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Buenavista",
    "s": "Buenavista Municipal Health Office"
  },
  {
    "c": "CLI-0178",
    "n": "Buenavista Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Buenavista",
    "s": "Buenavista Rural Health Unit"
  },
  {
    "c": "CLI-0179",
    "n": "Burdeos Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Burdeos",
    "s": "Burdeos Municipal Health Office"
  },
  {
    "c": "CLI-0180",
    "n": "Burdeos Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Burdeos",
    "s": "Burdeos Rural Health Unit"
  },
  {
    "c": "CLI-0181",
    "n": "Calauag Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Calauag",
    "s": "Calauag Municipal Health Office"
  },
  {
    "c": "CLI-0182",
    "n": "Calauag Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Calauag",
    "s": "Calauag Rural Health Unit"
  },
  {
    "c": "CLI-0183",
    "n": "Candelaria Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Candelaria",
    "s": "Candelaria Municipal Health Office"
  },
  {
    "c": "CLI-0184",
    "n": "Candelaria Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Candelaria",
    "s": "Candelaria Rural Health Unit"
  },
  {
    "c": "CLI-0185",
    "n": "Catanauan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Catanauan",
    "s": "Catanauan Municipal Health Office"
  },
  {
    "c": "CLI-0186",
    "n": "Catanauan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Catanauan",
    "s": "Catanauan Rural Health Unit"
  },
  {
    "c": "CLI-0187",
    "n": "Dolores Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Dolores",
    "s": "Dolores Municipal Health Office"
  },
  {
    "c": "CLI-0188",
    "n": "Dolores Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Dolores",
    "s": "Dolores Rural Health Unit"
  },
  {
    "c": "CLI-0189",
    "n": "General Luna Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "General Luna",
    "s": "General Luna Municipal Health Office"
  },
  {
    "c": "CLI-0190",
    "n": "General Luna Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "General Luna",
    "s": "General Luna Rural Health Unit"
  },
  {
    "c": "CLI-0191",
    "n": "General Nakar Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "General Nakar",
    "s": "General Nakar Municipal Health Office"
  },
  {
    "c": "CLI-0192",
    "n": "General Nakar Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "General Nakar",
    "s": "General Nakar Rural Health Unit"
  },
  {
    "c": "CLI-0193",
    "n": "Guinayangan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Guinayangan",
    "s": "Guinayangan Municipal Health Office"
  },
  {
    "c": "CLI-0194",
    "n": "Guinayangan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Guinayangan",
    "s": "Guinayangan Rural Health Unit"
  },
  {
    "c": "CLI-0195",
    "n": "Gumaca Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Gumaca",
    "s": "Gumaca Municipal Health Office"
  },
  {
    "c": "CLI-0196",
    "n": "Gumaca Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Gumaca",
    "s": "Gumaca Rural Health Unit"
  },
  {
    "c": "CLI-0197",
    "n": "Infanta Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Infanta",
    "s": "Infanta Municipal Health Office"
  },
  {
    "c": "CLI-0198",
    "n": "Infanta Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Infanta",
    "s": "Infanta Rural Health Unit"
  },
  {
    "c": "CLI-0199",
    "n": "Jomalig Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Jomalig",
    "s": "Jomalig Municipal Health Office"
  },
  {
    "c": "CLI-0200",
    "n": "Jomalig Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Jomalig",
    "s": "Jomalig Rural Health Unit"
  },
  {
    "c": "CLI-0201",
    "n": "Lopez Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lopez",
    "s": "Lopez Municipal Health Office"
  },
  {
    "c": "CLI-0202",
    "n": "Lopez Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lopez",
    "s": "Lopez Rural Health Unit"
  },
  {
    "c": "CLI-0203",
    "n": "Lucban Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucban",
    "s": "Lucban Municipal Health Office"
  },
  {
    "c": "CLI-0204",
    "n": "Lucban Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucban",
    "s": "Lucban Rural Health Unit"
  },
  {
    "c": "CLI-0205",
    "n": "Lucena City City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Lucena City City Health Office"
  },
  {
    "c": "CLI-0206",
    "n": "Macalelon Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Macalelon",
    "s": "Macalelon Municipal Health Office"
  },
  {
    "c": "CLI-0207",
    "n": "Macalelon Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Macalelon",
    "s": "Macalelon Rural Health Unit"
  },
  {
    "c": "CLI-0208",
    "n": "Mauban Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Mauban",
    "s": "Mauban Municipal Health Office"
  },
  {
    "c": "CLI-0209",
    "n": "Mauban Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Mauban",
    "s": "Mauban Rural Health Unit"
  },
  {
    "c": "CLI-0210",
    "n": "Mulanay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Mulanay",
    "s": "Mulanay Municipal Health Office"
  },
  {
    "c": "CLI-0211",
    "n": "Mulanay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Mulanay",
    "s": "Mulanay Rural Health Unit"
  },
  {
    "c": "CLI-0212",
    "n": "Padre Burgos Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Padre Burgos",
    "s": "Padre Burgos Municipal Health Office"
  },
  {
    "c": "CLI-0213",
    "n": "Padre Burgos Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Padre Burgos",
    "s": "Padre Burgos Rural Health Unit"
  },
  {
    "c": "CLI-0214",
    "n": "Pagbilao Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Pagbilao",
    "s": "Pagbilao Municipal Health Office"
  },
  {
    "c": "CLI-0215",
    "n": "Pagbilao Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Pagbilao",
    "s": "Pagbilao Rural Health Unit"
  },
  {
    "c": "CLI-0216",
    "n": "Panukulan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Panukulan",
    "s": "Panukulan Municipal Health Office"
  },
  {
    "c": "CLI-0217",
    "n": "Panukulan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Panukulan",
    "s": "Panukulan Rural Health Unit"
  },
  {
    "c": "CLI-0218",
    "n": "Patnanungan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Patnanungan",
    "s": "Patnanungan Municipal Health Office"
  },
  {
    "c": "CLI-0219",
    "n": "Patnanungan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Patnanungan",
    "s": "Patnanungan Rural Health Unit"
  },
  {
    "c": "CLI-0220",
    "n": "Perez Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Perez",
    "s": "Perez Municipal Health Office"
  },
  {
    "c": "CLI-0221",
    "n": "Perez Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Perez",
    "s": "Perez Rural Health Unit"
  },
  {
    "c": "CLI-0222",
    "n": "Pitogo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Pitogo",
    "s": "Pitogo Municipal Health Office"
  },
  {
    "c": "CLI-0223",
    "n": "Pitogo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Pitogo",
    "s": "Pitogo Rural Health Unit"
  },
  {
    "c": "CLI-0224",
    "n": "Plaridel Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Plaridel",
    "s": "Plaridel Municipal Health Office"
  },
  {
    "c": "CLI-0225",
    "n": "Plaridel Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Plaridel",
    "s": "Plaridel Rural Health Unit"
  },
  {
    "c": "CLI-0226",
    "n": "Polillo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Polillo",
    "s": "Polillo Municipal Health Office"
  },
  {
    "c": "CLI-0227",
    "n": "Polillo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Polillo",
    "s": "Polillo Rural Health Unit"
  },
  {
    "c": "CLI-0228",
    "n": "Quezon Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Quezon",
    "s": "Quezon Municipal Health Office"
  },
  {
    "c": "CLI-0229",
    "n": "Quezon Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Quezon",
    "s": "Quezon Rural Health Unit"
  },
  {
    "c": "CLI-0230",
    "n": "Real Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Real",
    "s": "Real Municipal Health Office"
  },
  {
    "c": "CLI-0231",
    "n": "Real Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Real",
    "s": "Real Rural Health Unit"
  },
  {
    "c": "CLI-0232",
    "n": "Sampaloc Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sampaloc",
    "s": "Sampaloc Municipal Health Office"
  },
  {
    "c": "CLI-0233",
    "n": "Sampaloc Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sampaloc",
    "s": "Sampaloc Rural Health Unit"
  },
  {
    "c": "CLI-0234",
    "n": "San Andres Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "San Andres",
    "s": "San Andres Municipal Health Office"
  },
  {
    "c": "CLI-0235",
    "n": "San Andres Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "San Andres",
    "s": "San Andres Rural Health Unit"
  },
  {
    "c": "CLI-0236",
    "n": "San Antonio Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "San Antonio",
    "s": "San Antonio Municipal Health Office"
  },
  {
    "c": "CLI-0237",
    "n": "San Antonio Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "San Antonio",
    "s": "San Antonio Rural Health Unit"
  },
  {
    "c": "CLI-0238",
    "n": "San Francisco Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "San Francisco",
    "s": "San Francisco Municipal Health Office"
  },
  {
    "c": "CLI-0239",
    "n": "San Francisco Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "San Francisco",
    "s": "San Francisco Rural Health Unit"
  },
  {
    "c": "CLI-0240",
    "n": "San Narciso Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "San Narciso",
    "s": "San Narciso Municipal Health Office"
  },
  {
    "c": "CLI-0241",
    "n": "San Narciso Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "San Narciso",
    "s": "San Narciso Rural Health Unit"
  },
  {
    "c": "CLI-0242",
    "n": "Sariaya Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sariaya",
    "s": "Sariaya Municipal Health Office"
  },
  {
    "c": "CLI-0243",
    "n": "Sariaya Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sariaya",
    "s": "Sariaya Rural Health Unit"
  },
  {
    "c": "CLI-0244",
    "n": "Tagkawayan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Tagkawayan",
    "s": "Tagkawayan Municipal Health Office"
  },
  {
    "c": "CLI-0245",
    "n": "Tagkawayan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Tagkawayan",
    "s": "Tagkawayan Rural Health Unit"
  },
  {
    "c": "CLI-0246",
    "n": "Tayabas City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Tayabas",
    "s": "Tayabas City Health Office"
  },
  {
    "c": "CLI-0247",
    "n": "Tiaong Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Tiaong",
    "s": "Tiaong Municipal Health Office"
  },
  {
    "c": "CLI-0248",
    "n": "Tiaong Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Tiaong",
    "s": "Tiaong Rural Health Unit"
  },
  {
    "c": "CLI-0249",
    "n": "Unisan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Unisan",
    "s": "Unisan Municipal Health Office"
  },
  {
    "c": "CLI-0250",
    "n": "Unisan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Unisan",
    "s": "Unisan Rural Health Unit"
  },
  {
    "c": "CLI-0251",
    "n": "A/R - Quezon - Augustina Cabangon",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Augustina Cabangon"
  },
  {
    "c": "CLI-0252",
    "n": "A/R - Quezon - Aurea Cadacio",
    "t": "BHS / Midwife",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sariaya",
    "s": "Aurea Cadacio"
  },
  {
    "c": "CLI-0253",
    "n": "A/R - Quezon - Bridgette Inocencio",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Bridgette Inocencio"
  },
  {
    "c": "CLI-0254",
    "n": "A/R - Quezon - Cherry Espinosa",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Cherry Espinosa"
  },
  {
    "c": "CLI-0255",
    "n": "A/R - Quezon - Corazon Arroyo",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Corazon Arroyo"
  },
  {
    "c": "CLI-0256",
    "n": "A/R - Quezon - Danilo Olitoquit",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Danilo Olitoquit"
  },
  {
    "c": "CLI-0257",
    "n": "A/R - Quezon - Emeline Olaivar",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Emeline Olaivar"
  },
  {
    "c": "CLI-0258",
    "n": "A/R - Quezon - Emma Zoleta",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Emma Zoleta"
  },
  {
    "c": "CLI-0259",
    "n": "A/R - Quezon - Ester Vergara",
    "t": "Clinic",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Candelaria",
    "s": "Ester Vergara"
  },
  {
    "c": "CLI-0260",
    "n": "A/R - Quezon - Glenda Lao",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Glenda Lao"
  },
  {
    "c": "CLI-0261",
    "n": "A/R - Quezon - Gloria Liwanag",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Gloria Liwanag"
  },
  {
    "c": "CLI-0262",
    "n": "A/R - Quezon - Graciela Derada Deleon",
    "t": "Clinic",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Tayabas",
    "s": "Graciela Derada Deleon"
  },
  {
    "c": "CLI-0263",
    "n": "A/R - Quezon - Honorata Pa\u00f1ebe",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Honorata Pa\u00f1ebe"
  },
  {
    "c": "CLI-0264",
    "n": "A/R - Quezon - Isabel Oliveros",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Isabel Oliveros"
  },
  {
    "c": "CLI-0265",
    "n": "A/R - Quezon - Janice Mercado",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Janice Mercado"
  },
  {
    "c": "CLI-0266",
    "n": "A/R - Quezon - Javierto Reynoso",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Javierto Reynoso"
  },
  {
    "c": "CLI-0267",
    "n": "A/R - Quezon - Jesus Comia",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Jesus Comia"
  },
  {
    "c": "CLI-0268",
    "n": "A/R - Quezon - Jing Marasigan",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Jing Marasigan"
  },
  {
    "c": "CLI-0269",
    "n": "A/R - Quezon - Juanita Tan",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Juanita Tan"
  },
  {
    "c": "CLI-0270",
    "n": "A/R - Quezon - Lanie Atienza",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Lanie Atienza"
  },
  {
    "c": "CLI-0271",
    "n": "A/R - Quezon - Lelette Gamboa",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Lelette Gamboa"
  },
  {
    "c": "CLI-0272",
    "n": "A/R - Quezon - Liza Defeo",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Liza Defeo"
  },
  {
    "c": "CLI-0273",
    "n": "A/R - Quezon - Liza Maranan",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Liza Maranan"
  },
  {
    "c": "CLI-0274",
    "n": "A/R - Quezon - Lovella Alava",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Lovella Alava"
  },
  {
    "c": "CLI-0275",
    "n": "A/R - Quezon - Ma Victoria Ayag",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Ma Victoria Ayag"
  },
  {
    "c": "CLI-0276",
    "n": "A/R - Quezon - Mary Aileen Morales",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Mary Aileen Morales"
  },
  {
    "c": "CLI-0277",
    "n": "A/R - Quezon - Melissa Abbariao",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Melissa Abbariao"
  },
  {
    "c": "CLI-0278",
    "n": "A/R - Quezon - Mercy Reyes",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Mercy Reyes"
  },
  {
    "c": "CLI-0279",
    "n": "A/R - Quezon - Noemi Francisco",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Noemi Francisco"
  },
  {
    "c": "CLI-0280",
    "n": "A/R - Quezon - Petronillo Faller",
    "t": "Clinic",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucban",
    "s": "Petronillo Faller"
  },
  {
    "c": "CLI-0281",
    "n": "A/R - Quezon - Ramon Nieva",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Ramon Nieva"
  },
  {
    "c": "CLI-0282",
    "n": "A/R - Quezon - Reggie Revilla",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Reggie Revilla"
  },
  {
    "c": "CLI-0283",
    "n": "A/R - Quezon - Rodel Redor",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Rodel Redor"
  },
  {
    "c": "CLI-0284",
    "n": "A/R - Quezon - Rodolfo Ra\u00f1ola",
    "t": "Clinic",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucban",
    "s": "Rodolfo Ra\u00f1ola"
  },
  {
    "c": "CLI-0285",
    "n": "A/R - Quezon - Roly Dela Pe\u00f1a",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Roly Dela Pe\u00f1a"
  },
  {
    "c": "CLI-0286",
    "n": "A/R - Quezon - Rosalina Bautista",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Rosalina Bautista"
  },
  {
    "c": "CLI-0287",
    "n": "A/R - Quezon - Rufinita Soquilla",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Rufinita Soquilla"
  },
  {
    "c": "CLI-0288",
    "n": "A/R - Quezon - Severina Escondo",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Severina Escondo"
  },
  {
    "c": "CLI-0289",
    "n": "A/R - Quezon - Teresa Tan",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Teresa Tan"
  },
  {
    "c": "CLI-0290",
    "n": "A/R - Quezon - BLB Botika",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "BLB Botika"
  },
  {
    "c": "CLI-0291",
    "n": "A/R - Quezon - Bon Pharmacy",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Bon Pharmacy"
  },
  {
    "c": "CLI-0292",
    "n": "A/R - Quezon - Century Drug",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Atimonan",
    "s": "Century Drug"
  },
  {
    "c": "CLI-0293",
    "n": "A/R - Quezon - DCP Pharmacy",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Agdangan",
    "s": "DCP Pharmacy"
  },
  {
    "c": "CLI-0294",
    "n": "A/R - Quezon - Eastern Drug",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Gumaca",
    "s": "Eastern Drug"
  },
  {
    "c": "CLI-0295",
    "n": "A/R - Quezon - Gumaca District Cooperative",
    "t": "Cooperative",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Gumaca",
    "s": "Gumaca District Cooperative"
  },
  {
    "c": "CLI-0296",
    "n": "A/R - Quezon - KKK Pharmacy",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Padre Burgos",
    "s": "KKK Pharmacy"
  },
  {
    "c": "CLI-0297",
    "n": "A/R - Quezon - Megawide",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Megawide"
  },
  {
    "c": "CLI-0298",
    "n": "A/R - Quezon - Pagkatipunan Drugstore",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Pagkatipunan Drugstore"
  },
  {
    "c": "CLI-0299",
    "n": "A/R - Quezon - Perez Drug",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Perez Drug"
  },
  {
    "c": "CLI-0300",
    "n": "A/R - Quezon - RSV Pharmacy",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Candelaria",
    "s": "RSV Pharmacy"
  },
  {
    "c": "CLI-0301",
    "n": "A/R - Quezon - Vickys Pharmacy",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Vickys Pharmacy"
  },
  {
    "c": "CLI-0302",
    "n": "A/R - Quezon - Winjoy Pharmacy",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lopez",
    "s": "Winjoy Pharmacy"
  },
  {
    "c": "CLI-0303",
    "n": "A/R - Quezon - Ma. Cecile Aure",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Ma. Cecile Aure"
  },
  {
    "c": "CLI-0304",
    "n": "A/R - Quezon - Cherrylyn Barola",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Cherrylyn Barola"
  },
  {
    "c": "CLI-0305",
    "n": "A/R - Quezon - Mt Carmel General Hospital",
    "t": "Private Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Mt Carmel General Hospital"
  },
  {
    "c": "CLI-0306",
    "n": "A/R - Quezon - RAKKK Prophet",
    "t": "Private Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Gumaca",
    "s": "RAKKK Prophet"
  },
  {
    "c": "CLI-0307",
    "n": "A/R - Quezon - Herminia Laguador",
    "t": "Clinic",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucban",
    "s": "Herminia Laguador"
  },
  {
    "c": "CLI-0308",
    "n": "A/R - Quezon - Madel Fetisa",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Madel Fetisa"
  },
  {
    "c": "CLI-0309",
    "n": "A/R - Quezon - Constancia Catarroja",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sariaya",
    "s": "Constancia Catarroja"
  },
  {
    "c": "CLI-0310",
    "n": "A/R - Quezon - BEMONC RHU Sariaya",
    "t": "RHU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sariaya",
    "s": "BEMONC RHU Sariaya"
  },
  {
    "c": "CLI-0311",
    "n": "A/R - Quezon - Urbano Oliveros",
    "t": "Clinic",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Urbano Oliveros"
  },
  {
    "c": "CLI-0312",
    "n": "A/R - Quezon - Brgy Canda Health Center",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Brgy Canda Health Center"
  },
  {
    "c": "CLI-0313",
    "n": "A/R - Quezon - Bricor Pharmacy",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Bricor Pharmacy"
  },
  {
    "c": "CLI-0314",
    "n": "A/R - Quezon - Severina Nadres",
    "t": "Clinic",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Tayabas",
    "s": "Severina Nadres"
  },
  {
    "c": "CLI-0315",
    "n": "A/R - Quezon - AMCA Drug",
    "t": "Pharmacy",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Catanauan",
    "s": "AMCA Drug"
  },
  {
    "c": "CLI-0316",
    "n": "A/R - Quezon - Dr Jessabeth Mercado",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Dr Jessabeth Mercado"
  },
  {
    "c": "CLI-0317",
    "n": "A/R - Quezon - Dr. Florcerel Malay",
    "t": "Private Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sariaya",
    "s": "Dr. Florcerel Malay"
  },
  {
    "c": "CLI-0318",
    "n": "A/R - Quezon - Dr. Teresa Tagarao",
    "t": "Private Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lopez",
    "s": "Dr. Teresa Tagarao"
  },
  {
    "c": "CLI-0319",
    "n": "A/R - Quezon - Dr. Victorino Ara\u00f1a",
    "t": "RHU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucban",
    "s": "Dr. Victorino Ara\u00f1a"
  },
  {
    "c": "CLI-0320",
    "n": "A/R - Quezon - NSDR Birthing Home",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "NSDR Birthing Home"
  },
  {
    "c": "CLI-0321",
    "n": "A/R - Quezon - Dr. Gilbert Lafuente",
    "t": "Clinic",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Padre Burgos",
    "s": "Dr. Gilbert Lafuente"
  },
  {
    "c": "CLI-0322",
    "n": "A/R - Quezon - Sampaloc Lying Inn",
    "t": "Lying Inn",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sampaloc",
    "s": "Sampaloc Lying Inn"
  },
  {
    "c": "CLI-0323",
    "n": "A/R - Quezon - Unihealth Quezon (Medicine)",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Unihealth Quezon (Medicine)"
  },
  {
    "c": "CLI-0324",
    "n": "A/R - Quezon - Tumbaga Birthing Home",
    "t": "Birthing Home",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sariaya",
    "s": "Tumbaga Birthing Home"
  },
  {
    "c": "CLI-0325",
    "n": "A/R - Quezon - Brgy Health Station Sampaloc 1",
    "t": "BHS",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sampaloc",
    "s": "Brgy Health Station Sampaloc 1"
  },
  {
    "c": "CLI-0326",
    "n": "A/R - Quezon - Raquel Samodio",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Raquel Samodio"
  },
  {
    "c": "CLI-0327",
    "n": "A/R - Quezon - Asuncion Ra\u00f1eses",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Asuncion Ra\u00f1eses"
  },
  {
    "c": "CLI-0328",
    "n": "A/R - Quezon - Lopez St Jude General Hospital",
    "t": "Private Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lopez",
    "s": "Lopez St Jude General Hospital"
  },
  {
    "c": "CLI-0329",
    "n": "A/R - Quezon - Dra. Cherry Bacungan",
    "t": "Private Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Dra. Cherry Bacungan"
  },
  {
    "c": "CLI-0330",
    "n": "A/R - Quezon - Dr. Maribel Nosce",
    "t": "Clinic",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Dr. Maribel Nosce"
  },
  {
    "c": "CLI-0331",
    "n": "A/R - Quezon - Zoleta Birthing Home",
    "t": "Birthing Home",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "San Antonio",
    "s": "Zoleta Birthing Home"
  },
  {
    "c": "CLI-0332",
    "n": "A/R - Quezon - Hiyasmin Birthing Home",
    "t": "Birthing Home",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Tayabas",
    "s": "Hiyasmin Birthing Home"
  },
  {
    "c": "CLI-0333",
    "n": "A/R - Quezon - Nativity of Jesus Birthing Clinic",
    "t": "Birthing Home",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sariaya",
    "s": "Nativity of Jesus Birthing Clinic"
  },
  {
    "c": "CLI-0334",
    "n": "A/R - Quezon - Gulang Gulang National High School",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Gulang Gulang National High School"
  },
  {
    "c": "CLI-0335",
    "n": "A/R - Hospital - Lucena MMG Hospital",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Lucena MMG Hospital"
  },
  {
    "c": "CLI-0336",
    "n": "A/R - Hospital - Peter Paul Medical Center of Candelaria",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Candelaria",
    "s": "Peter Paul Medical Center of Candelaria"
  },
  {
    "c": "CLI-0337",
    "n": "A/R - Hospital - Quezon Medical Center",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Quezon Medical Center"
  },
  {
    "c": "CLI-0338",
    "n": "A/R - Hospital - Unihealth Quezon (Hospital Medicines)",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Unihealth Quezon (Hospital Medicines)"
  },
  {
    "c": "CLI-0339",
    "n": "A/R - Hospital - Lucena United Doctors Hospital",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Lucena United Doctors Hospital"
  },
  {
    "c": "CLI-0340",
    "n": "A/R - D3 - LGU - Pagbilao",
    "t": "LGU",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Pagbilao",
    "s": "Pagbilao"
  },
  {
    "c": "CLI-0341",
    "n": "A/R - D3 - District - Bondoc Peninsula District Hospital, Catanauan",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Catanauan",
    "s": "Bondoc Peninsula District Hospital, Catanauan"
  },
  {
    "c": "CLI-0342",
    "n": "A/R - D3 - District - Candelaria Municipal Hospital, Candelaria",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Candelaria",
    "s": "Candelaria Municipal Hospital, Candelaria"
  },
  {
    "c": "CLI-0343",
    "n": "A/R - D3 - District - Guinyangan Medicare Community Hospital, Guinyangan",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Guinayangan",
    "s": "Guinyangan Medicare Community Hospital, Guinyangan"
  },
  {
    "c": "CLI-0344",
    "n": "A/R - D3 - District - Gumaca District Hospital, Gumaca",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Gumaca",
    "s": "Gumaca District Hospital, Gumaca"
  },
  {
    "c": "CLI-0345",
    "n": "A/R - D3 - District - Claro M. Recto District Hospital, Infanta",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Infanta",
    "s": "Claro M. Recto District Hospital, Infanta"
  },
  {
    "c": "CLI-0346",
    "n": "A/R - D3 - District - Do\u00f1a Marta Memorial Hospital, Atimonan",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Atimonan",
    "s": "Do\u00f1a Marta Memorial Hospital, Atimonan"
  },
  {
    "c": "CLI-0347",
    "n": "A/R - D3 - District - Mauban District Hospital, Mauban",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Mauban",
    "s": "Mauban District Hospital, Mauban"
  },
  {
    "c": "CLI-0348",
    "n": "A/R - D3 - District - Magsaysay Memorial District Hospital, Lopez",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lopez",
    "s": "Magsaysay Memorial District Hospital, Lopez"
  },
  {
    "c": "CLI-0349",
    "n": "A/R - D3 - District - Maria Eleazar District Hospital, Tagkawayan",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Tagkawayan",
    "s": "Maria Eleazar District Hospital, Tagkawayan"
  },
  {
    "c": "CLI-0350",
    "n": "A/R - D3 - District - Polilio Medicare Hospital, Polilio",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Polillo",
    "s": "Polilio Medicare Hospital, Polilio"
  },
  {
    "c": "CLI-0351",
    "n": "A/R - D3 - District - Sampaloc Medicare Community Hospital, Sampaloc",
    "t": "Lying Inn",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Sampaloc",
    "s": "Sampaloc Medicare Community Hospital, Sampaloc"
  },
  {
    "c": "CLI-0352",
    "n": "A/R - D3 - District - San Francisco Municipal Hospital, San Francisco",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "San Francisco",
    "s": "San Francisco Municipal Hospital, San Francisco"
  },
  {
    "c": "CLI-0353",
    "n": "A/R - D3 - District - Unisan Medicare Community Hospital, Unisan",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Unisan",
    "s": "Unisan Medicare Community Hospital, Unisan"
  },
  {
    "c": "CLI-0354",
    "n": "A/R - D3 - District - IPHO",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "IPHO"
  },
  {
    "c": "CLI-0355",
    "n": "A/R - D3 - District - Alabat Island District Hospital",
    "t": "Govt Hospital",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Alabat",
    "s": "Alabat Island District Hospital"
  },
  {
    "c": "CLI-0356",
    "n": "A/R - D3 - District - Provincial Tourism Office",
    "t": "Individual/A/R",
    "r": "CALABARZON",
    "p": "Quezon",
    "a": "Lucena City",
    "s": "Provincial Tourism Office"
  },
  {
    "c": "CLI-0357",
    "n": "Rizal Provincial Health Office",
    "t": "PHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Antipolo",
    "s": "Rizal Provincial Health Office"
  },
  {
    "c": "CLI-0358",
    "n": "Angono Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Angono",
    "s": "Angono Municipal Health Office"
  },
  {
    "c": "CLI-0359",
    "n": "Angono Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Angono",
    "s": "Angono Rural Health Unit"
  },
  {
    "c": "CLI-0360",
    "n": "Antipolo City Health Office",
    "t": "CHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Antipolo",
    "s": "Antipolo City Health Office"
  },
  {
    "c": "CLI-0361",
    "n": "Baras Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Baras",
    "s": "Baras Municipal Health Office"
  },
  {
    "c": "CLI-0362",
    "n": "Baras Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Baras",
    "s": "Baras Rural Health Unit"
  },
  {
    "c": "CLI-0363",
    "n": "Binangonan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Binangonan",
    "s": "Binangonan Municipal Health Office"
  },
  {
    "c": "CLI-0364",
    "n": "Binangonan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Binangonan",
    "s": "Binangonan Rural Health Unit"
  },
  {
    "c": "CLI-0365",
    "n": "Cainta Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Cainta",
    "s": "Cainta Municipal Health Office"
  },
  {
    "c": "CLI-0366",
    "n": "Cainta Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Cainta",
    "s": "Cainta Rural Health Unit"
  },
  {
    "c": "CLI-0367",
    "n": "Cardona Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Cardona",
    "s": "Cardona Municipal Health Office"
  },
  {
    "c": "CLI-0368",
    "n": "Cardona Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Cardona",
    "s": "Cardona Rural Health Unit"
  },
  {
    "c": "CLI-0369",
    "n": "Jalajala Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Jalajala",
    "s": "Jalajala Municipal Health Office"
  },
  {
    "c": "CLI-0370",
    "n": "Jalajala Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Jalajala",
    "s": "Jalajala Rural Health Unit"
  },
  {
    "c": "CLI-0371",
    "n": "Morong Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Morong",
    "s": "Morong Municipal Health Office"
  },
  {
    "c": "CLI-0372",
    "n": "Morong Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Morong",
    "s": "Morong Rural Health Unit"
  },
  {
    "c": "CLI-0373",
    "n": "Pililla Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Pililla",
    "s": "Pililla Municipal Health Office"
  },
  {
    "c": "CLI-0374",
    "n": "Pililla Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Pililla",
    "s": "Pililla Rural Health Unit"
  },
  {
    "c": "CLI-0375",
    "n": "Rodriguez Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Rodriguez",
    "s": "Rodriguez Municipal Health Office"
  },
  {
    "c": "CLI-0376",
    "n": "Rodriguez Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Rodriguez",
    "s": "Rodriguez Rural Health Unit"
  },
  {
    "c": "CLI-0377",
    "n": "San Mateo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "San Mateo",
    "s": "San Mateo Municipal Health Office"
  },
  {
    "c": "CLI-0378",
    "n": "San Mateo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "San Mateo",
    "s": "San Mateo Rural Health Unit"
  },
  {
    "c": "CLI-0379",
    "n": "Tanay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Tanay",
    "s": "Tanay Municipal Health Office"
  },
  {
    "c": "CLI-0380",
    "n": "Tanay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Tanay",
    "s": "Tanay Rural Health Unit"
  },
  {
    "c": "CLI-0381",
    "n": "Taytay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Taytay",
    "s": "Taytay Municipal Health Office"
  },
  {
    "c": "CLI-0382",
    "n": "Taytay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Taytay",
    "s": "Taytay Rural Health Unit"
  },
  {
    "c": "CLI-0383",
    "n": "Teresa Municipal Health Office",
    "t": "MHO/LGU",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Teresa",
    "s": "Teresa Municipal Health Office"
  },
  {
    "c": "CLI-0384",
    "n": "Teresa Rural Health Unit",
    "t": "RHU/MHO",
    "r": "CALABARZON",
    "p": "Rizal",
    "a": "Teresa",
    "s": "Teresa Rural Health Unit"
  },
  {
    "c": "CLI-0385",
    "n": "DOH-CHD MIMAROPA",
    "t": "Regional Hub",
    "r": "MIMAROPA",
    "p": "Regional",
    "a": "Quezon City",
    "s": "DOH-CHD MIMAROPA"
  },
  {
    "c": "CLI-0386",
    "n": "Marinduque Provincial Health Office",
    "t": "PHO",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac",
    "s": "Marinduque Provincial Health Office"
  },
  {
    "c": "CLI-0387",
    "n": "Boac Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac",
    "s": "Boac Municipal Health Office"
  },
  {
    "c": "CLI-0388",
    "n": "Boac Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac",
    "s": "Boac Rural Health Unit"
  },
  {
    "c": "CLI-0389",
    "n": "Buenavista Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Buenavista",
    "s": "Buenavista Municipal Health Office"
  },
  {
    "c": "CLI-0390",
    "n": "Buenavista Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Buenavista",
    "s": "Buenavista Rural Health Unit"
  },
  {
    "c": "CLI-0391",
    "n": "Gasan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Gasan",
    "s": "Gasan Municipal Health Office"
  },
  {
    "c": "CLI-0392",
    "n": "Gasan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Gasan",
    "s": "Gasan Rural Health Unit"
  },
  {
    "c": "CLI-0393",
    "n": "Mogpog Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Mogpog",
    "s": "Mogpog Municipal Health Office"
  },
  {
    "c": "CLI-0394",
    "n": "Mogpog Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Mogpog",
    "s": "Mogpog Rural Health Unit"
  },
  {
    "c": "CLI-0395",
    "n": "Santa Cruz Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Santa Cruz",
    "s": "Santa Cruz Municipal Health Office"
  },
  {
    "c": "CLI-0396",
    "n": "Santa Cruz Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Santa Cruz",
    "s": "Santa Cruz Rural Health Unit"
  },
  {
    "c": "CLI-0397",
    "n": "Torrijos Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Torrijos",
    "s": "Torrijos Municipal Health Office"
  },
  {
    "c": "CLI-0398",
    "n": "Torrijos Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Torrijos",
    "s": "Torrijos Rural Health Unit"
  },
  {
    "c": "CLI-0399",
    "n": "A/R - Marinduque - Arlene Nebreja",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Arlene Nebreja"
  },
  {
    "c": "CLI-0400",
    "n": "A/R - Marinduque - Arlie Vertucio",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Arlie Vertucio"
  },
  {
    "c": "CLI-0401",
    "n": "A/R - Marinduque - Catherine Sadiwa",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Catherine Sadiwa"
  },
  {
    "c": "CLI-0402",
    "n": "A/R - Marinduque - Florito Aliasas",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Florito Aliasas"
  },
  {
    "c": "CLI-0403",
    "n": "A/R - Marinduque - Imelda Parado",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Imelda Parado"
  },
  {
    "c": "CLI-0404",
    "n": "A/R - Marinduque - Julia Masangkay",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Julia Masangkay"
  },
  {
    "c": "CLI-0405",
    "n": "A/R - Marinduque - Lani Dela Santa",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Lani Dela Santa"
  },
  {
    "c": "CLI-0406",
    "n": "A/R - Marinduque - Lorena Quing",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Lorena Quing"
  },
  {
    "c": "CLI-0407",
    "n": "A/R - Marinduque - Manuel Narciso",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Manuel Narciso"
  },
  {
    "c": "CLI-0408",
    "n": "A/R - Marinduque - Margarita Montellano",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Margarita Montellano"
  },
  {
    "c": "CLI-0409",
    "n": "A/R - Marinduque - Rey Richard Sore",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Rey Richard Sore"
  },
  {
    "c": "CLI-0410",
    "n": "A/R - Marinduque - Teodolfo Rejano",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Teodolfo Rejano"
  },
  {
    "c": "CLI-0411",
    "n": "A/R - Marinduque - JRM - RMV Pharmacy",
    "t": "Pharmacy",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "RMV Pharmacy"
  },
  {
    "c": "CLI-0412",
    "n": "A/R - Marinduque - MPH Cooperative",
    "t": "Cooperative",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "MPH Cooperative"
  },
  {
    "c": "CLI-0413",
    "n": "A/R - Marinduque - St. Rose of Lima",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "St. Rose of Lima"
  },
  {
    "c": "CLI-0414",
    "n": "A/R - Marinduque - WH Pharmacy",
    "t": "Pharmacy",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "WH Pharmacy"
  },
  {
    "c": "CLI-0415",
    "n": "A/R - Marinduque - Torrijos Municipal Hall",
    "t": "Govt",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Torrijos",
    "s": "Torrijos Municipal Hall"
  },
  {
    "c": "CLI-0416",
    "n": "A/R - Marinduque - Provincial Government of Marinduque",
    "t": "Govt",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac",
    "s": "Provincial Government of Marinduque"
  },
  {
    "c": "CLI-0417",
    "n": "A/R - Marinduque - Dr. Esmeralda Calayag",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Dr. Esmeralda Calayag"
  },
  {
    "c": "CLI-0418",
    "n": "A/R - Marinduque - Dr. Alfred Salda\u00f1a",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Dr. Alfred Salda\u00f1a"
  },
  {
    "c": "CLI-0419",
    "n": "A/R - Marinduque - Dr. Alex Cruz",
    "t": "Individual/A/R",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "Dr. Alex Cruz"
  },
  {
    "c": "CLI-0420",
    "n": "A/R - Marinduque - L.Pergis Pharmacy",
    "t": "Pharmacy",
    "r": "MIMAROPA",
    "p": "Marinduque",
    "a": "Boac *(Defaulted to PHO)*",
    "s": "L.Pergis Pharmacy"
  },
  {
    "c": "CLI-0421",
    "n": "Occidental Mindoro Provincial Health Office",
    "t": "PHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Mamburao",
    "s": "Occidental Mindoro Provincial Health Office"
  },
  {
    "c": "CLI-0422",
    "n": "Abra de Ilog Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Abra de Ilog",
    "s": "Abra de Ilog Municipal Health Office"
  },
  {
    "c": "CLI-0423",
    "n": "Abra de Ilog Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Abra de Ilog",
    "s": "Abra de Ilog Rural Health Unit"
  },
  {
    "c": "CLI-0424",
    "n": "Calintaan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Calintaan",
    "s": "Calintaan Municipal Health Office"
  },
  {
    "c": "CLI-0425",
    "n": "Calintaan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Calintaan",
    "s": "Calintaan Rural Health Unit"
  },
  {
    "c": "CLI-0426",
    "n": "Looc Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Looc",
    "s": "Looc Municipal Health Office"
  },
  {
    "c": "CLI-0427",
    "n": "Looc Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Looc",
    "s": "Looc Rural Health Unit"
  },
  {
    "c": "CLI-0428",
    "n": "Lubang Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Lubang",
    "s": "Lubang Municipal Health Office"
  },
  {
    "c": "CLI-0429",
    "n": "Lubang Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Lubang",
    "s": "Lubang Rural Health Unit"
  },
  {
    "c": "CLI-0430",
    "n": "Magsaysay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Magsaysay",
    "s": "Magsaysay Municipal Health Office"
  },
  {
    "c": "CLI-0431",
    "n": "Magsaysay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Magsaysay",
    "s": "Magsaysay Rural Health Unit"
  },
  {
    "c": "CLI-0432",
    "n": "Mamburao Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Mamburao",
    "s": "Mamburao Municipal Health Office"
  },
  {
    "c": "CLI-0433",
    "n": "Mamburao Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Mamburao",
    "s": "Mamburao Rural Health Unit"
  },
  {
    "c": "CLI-0434",
    "n": "Paluan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Paluan",
    "s": "Paluan Municipal Health Office"
  },
  {
    "c": "CLI-0435",
    "n": "Paluan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Paluan",
    "s": "Paluan Rural Health Unit"
  },
  {
    "c": "CLI-0436",
    "n": "Rizal Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Rizal",
    "s": "Rizal Municipal Health Office"
  },
  {
    "c": "CLI-0437",
    "n": "Rizal Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Rizal",
    "s": "Rizal Rural Health Unit"
  },
  {
    "c": "CLI-0438",
    "n": "Sablayan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Sablayan",
    "s": "Sablayan Municipal Health Office"
  },
  {
    "c": "CLI-0439",
    "n": "Sablayan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Sablayan",
    "s": "Sablayan Rural Health Unit"
  },
  {
    "c": "CLI-0440",
    "n": "San Jose Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "San Jose",
    "s": "San Jose Municipal Health Office"
  },
  {
    "c": "CLI-0441",
    "n": "San Jose Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "San Jose",
    "s": "San Jose Rural Health Unit"
  },
  {
    "c": "CLI-0442",
    "n": "Santa Cruz Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Santa Cruz",
    "s": "Santa Cruz Municipal Health Office"
  },
  {
    "c": "CLI-0443",
    "n": "Santa Cruz Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Occidental Mindoro",
    "a": "Santa Cruz",
    "s": "Santa Cruz Rural Health Unit"
  },
  {
    "c": "CLI-0444",
    "n": "Oriental Mindoro Provincial Health Office",
    "t": "PHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Calapan",
    "s": "Oriental Mindoro Provincial Health Office"
  },
  {
    "c": "CLI-0445",
    "n": "Baco Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Baco",
    "s": "Baco Municipal Health Office"
  },
  {
    "c": "CLI-0446",
    "n": "Baco Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Baco",
    "s": "Baco Rural Health Unit"
  },
  {
    "c": "CLI-0447",
    "n": "Bansud Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Bansud",
    "s": "Bansud Municipal Health Office"
  },
  {
    "c": "CLI-0448",
    "n": "Bansud Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Bansud",
    "s": "Bansud Rural Health Unit"
  },
  {
    "c": "CLI-0449",
    "n": "Bongabong Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Bongabong",
    "s": "Bongabong Municipal Health Office"
  },
  {
    "c": "CLI-0450",
    "n": "Bongabong Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Bongabong",
    "s": "Bongabong Rural Health Unit"
  },
  {
    "c": "CLI-0451",
    "n": "Bulalacao Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Bulalacao",
    "s": "Bulalacao Municipal Health Office"
  },
  {
    "c": "CLI-0452",
    "n": "Bulalacao Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Bulalacao",
    "s": "Bulalacao Rural Health Unit"
  },
  {
    "c": "CLI-0453",
    "n": "Calapan City Health Office",
    "t": "CHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Calapan",
    "s": "Calapan City Health Office"
  },
  {
    "c": "CLI-0454",
    "n": "Gloria Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Gloria",
    "s": "Gloria Municipal Health Office"
  },
  {
    "c": "CLI-0455",
    "n": "Gloria Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Gloria",
    "s": "Gloria Rural Health Unit"
  },
  {
    "c": "CLI-0456",
    "n": "Mansalay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Mansalay",
    "s": "Mansalay Municipal Health Office"
  },
  {
    "c": "CLI-0457",
    "n": "Mansalay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Mansalay",
    "s": "Mansalay Rural Health Unit"
  },
  {
    "c": "CLI-0458",
    "n": "Naujan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Naujan",
    "s": "Naujan Municipal Health Office"
  },
  {
    "c": "CLI-0459",
    "n": "Naujan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Naujan",
    "s": "Naujan Rural Health Unit"
  },
  {
    "c": "CLI-0460",
    "n": "Pinamalayan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Pinamalayan",
    "s": "Pinamalayan Municipal Health Office"
  },
  {
    "c": "CLI-0461",
    "n": "Pinamalayan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Pinamalayan",
    "s": "Pinamalayan Rural Health Unit"
  },
  {
    "c": "CLI-0462",
    "n": "Pola Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Pola",
    "s": "Pola Municipal Health Office"
  },
  {
    "c": "CLI-0463",
    "n": "Pola Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Pola",
    "s": "Pola Rural Health Unit"
  },
  {
    "c": "CLI-0464",
    "n": "Puerto Galera Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Puerto Galera",
    "s": "Puerto Galera Municipal Health Office"
  },
  {
    "c": "CLI-0465",
    "n": "Puerto Galera Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Puerto Galera",
    "s": "Puerto Galera Rural Health Unit"
  },
  {
    "c": "CLI-0466",
    "n": "Roxas Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Roxas",
    "s": "Roxas Municipal Health Office"
  },
  {
    "c": "CLI-0467",
    "n": "Roxas Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Roxas",
    "s": "Roxas Rural Health Unit"
  },
  {
    "c": "CLI-0468",
    "n": "San Teodoro Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "San Teodoro",
    "s": "San Teodoro Municipal Health Office"
  },
  {
    "c": "CLI-0469",
    "n": "San Teodoro Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "San Teodoro",
    "s": "San Teodoro Rural Health Unit"
  },
  {
    "c": "CLI-0470",
    "n": "Socorro Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Socorro",
    "s": "Socorro Municipal Health Office"
  },
  {
    "c": "CLI-0471",
    "n": "Socorro Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Socorro",
    "s": "Socorro Rural Health Unit"
  },
  {
    "c": "CLI-0472",
    "n": "Victoria Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Victoria",
    "s": "Victoria Municipal Health Office"
  },
  {
    "c": "CLI-0473",
    "n": "Victoria Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Oriental Mindoro",
    "a": "Victoria",
    "s": "Victoria Rural Health Unit"
  },
  {
    "c": "CLI-0474",
    "n": "Palawan Provincial Health Office",
    "t": "PHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Puerto Princesa",
    "s": "Palawan Provincial Health Office"
  },
  {
    "c": "CLI-0475",
    "n": "Aborlan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Aborlan",
    "s": "Aborlan Municipal Health Office"
  },
  {
    "c": "CLI-0476",
    "n": "Aborlan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Aborlan",
    "s": "Aborlan Rural Health Unit"
  },
  {
    "c": "CLI-0477",
    "n": "Agutaya Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Agutaya",
    "s": "Agutaya Municipal Health Office"
  },
  {
    "c": "CLI-0478",
    "n": "Agutaya Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Agutaya",
    "s": "Agutaya Rural Health Unit"
  },
  {
    "c": "CLI-0479",
    "n": "Araceli Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Araceli",
    "s": "Araceli Municipal Health Office"
  },
  {
    "c": "CLI-0480",
    "n": "Araceli Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Araceli",
    "s": "Araceli Rural Health Unit"
  },
  {
    "c": "CLI-0481",
    "n": "Balabac Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Balabac",
    "s": "Balabac Municipal Health Office"
  },
  {
    "c": "CLI-0482",
    "n": "Balabac Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Balabac",
    "s": "Balabac Rural Health Unit"
  },
  {
    "c": "CLI-0483",
    "n": "Bataraza Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Bataraza",
    "s": "Bataraza Municipal Health Office"
  },
  {
    "c": "CLI-0484",
    "n": "Bataraza Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Bataraza",
    "s": "Bataraza Rural Health Unit"
  },
  {
    "c": "CLI-0485",
    "n": "Brooke's Point Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Brooke's Point",
    "s": "Brooke's Point Municipal Health Office"
  },
  {
    "c": "CLI-0486",
    "n": "Brooke's Point Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Brooke's Point",
    "s": "Brooke's Point Rural Health Unit"
  },
  {
    "c": "CLI-0487",
    "n": "Busuanga Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Busuanga",
    "s": "Busuanga Municipal Health Office"
  },
  {
    "c": "CLI-0488",
    "n": "Busuanga Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Busuanga",
    "s": "Busuanga Rural Health Unit"
  },
  {
    "c": "CLI-0489",
    "n": "Cagayancillo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Cagayancillo",
    "s": "Cagayancillo Municipal Health Office"
  },
  {
    "c": "CLI-0490",
    "n": "Cagayancillo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Cagayancillo",
    "s": "Cagayancillo Rural Health Unit"
  },
  {
    "c": "CLI-0491",
    "n": "Coron Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Coron",
    "s": "Coron Municipal Health Office"
  },
  {
    "c": "CLI-0492",
    "n": "Coron Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Coron",
    "s": "Coron Rural Health Unit"
  },
  {
    "c": "CLI-0493",
    "n": "Culion Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Culion",
    "s": "Culion Municipal Health Office"
  },
  {
    "c": "CLI-0494",
    "n": "Culion Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Culion",
    "s": "Culion Rural Health Unit"
  },
  {
    "c": "CLI-0495",
    "n": "Cuyo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Cuyo",
    "s": "Cuyo Municipal Health Office"
  },
  {
    "c": "CLI-0496",
    "n": "Cuyo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Cuyo",
    "s": "Cuyo Rural Health Unit"
  },
  {
    "c": "CLI-0497",
    "n": "Dumaran Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Dumaran",
    "s": "Dumaran Municipal Health Office"
  },
  {
    "c": "CLI-0498",
    "n": "Dumaran Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Dumaran",
    "s": "Dumaran Rural Health Unit"
  },
  {
    "c": "CLI-0499",
    "n": "El Nido Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "El Nido",
    "s": "El Nido Municipal Health Office"
  },
  {
    "c": "CLI-0500",
    "n": "El Nido Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "El Nido",
    "s": "El Nido Rural Health Unit"
  },
  {
    "c": "CLI-0501",
    "n": "Kalayaan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Kalayaan",
    "s": "Kalayaan Municipal Health Office"
  },
  {
    "c": "CLI-0502",
    "n": "Kalayaan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Kalayaan",
    "s": "Kalayaan Rural Health Unit"
  },
  {
    "c": "CLI-0503",
    "n": "Linapacan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Linapacan",
    "s": "Linapacan Municipal Health Office"
  },
  {
    "c": "CLI-0504",
    "n": "Linapacan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Linapacan",
    "s": "Linapacan Rural Health Unit"
  },
  {
    "c": "CLI-0505",
    "n": "Magsaysay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Magsaysay",
    "s": "Magsaysay Municipal Health Office"
  },
  {
    "c": "CLI-0506",
    "n": "Magsaysay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Magsaysay",
    "s": "Magsaysay Rural Health Unit"
  },
  {
    "c": "CLI-0507",
    "n": "Narra Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Narra",
    "s": "Narra Municipal Health Office"
  },
  {
    "c": "CLI-0508",
    "n": "Narra Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Narra",
    "s": "Narra Rural Health Unit"
  },
  {
    "c": "CLI-0509",
    "n": "Puerto Princesa City Health Office",
    "t": "CHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Puerto Princesa",
    "s": "Puerto Princesa City Health Office"
  },
  {
    "c": "CLI-0510",
    "n": "Quezon Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Quezon",
    "s": "Quezon Municipal Health Office"
  },
  {
    "c": "CLI-0511",
    "n": "Quezon Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Quezon",
    "s": "Quezon Rural Health Unit"
  },
  {
    "c": "CLI-0512",
    "n": "Rizal Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Rizal",
    "s": "Rizal Municipal Health Office"
  },
  {
    "c": "CLI-0513",
    "n": "Rizal Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Rizal",
    "s": "Rizal Rural Health Unit"
  },
  {
    "c": "CLI-0514",
    "n": "Roxas Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Roxas",
    "s": "Roxas Municipal Health Office"
  },
  {
    "c": "CLI-0515",
    "n": "Roxas Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Roxas",
    "s": "Roxas Rural Health Unit"
  },
  {
    "c": "CLI-0516",
    "n": "San Vicente Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "San Vicente",
    "s": "San Vicente Municipal Health Office"
  },
  {
    "c": "CLI-0517",
    "n": "San Vicente Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "San Vicente",
    "s": "San Vicente Rural Health Unit"
  },
  {
    "c": "CLI-0518",
    "n": "Sofronio Espa\u00f1ola Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Sofronio Espa\u00f1ola",
    "s": "Sofronio Espa\u00f1ola Municipal Health Office"
  },
  {
    "c": "CLI-0519",
    "n": "Sofronio Espa\u00f1ola Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Sofronio Espa\u00f1ola",
    "s": "Sofronio Espa\u00f1ola Rural Health Unit"
  },
  {
    "c": "CLI-0520",
    "n": "Taytay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Taytay",
    "s": "Taytay Municipal Health Office"
  },
  {
    "c": "CLI-0521",
    "n": "Taytay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Palawan",
    "a": "Taytay",
    "s": "Taytay Rural Health Unit"
  },
  {
    "c": "CLI-0522",
    "n": "Romblon Provincial Health Office",
    "t": "PHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Romblon",
    "s": "Romblon Provincial Health Office"
  },
  {
    "c": "CLI-0523",
    "n": "Alcantara Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Alcantara",
    "s": "Alcantara Municipal Health Office"
  },
  {
    "c": "CLI-0524",
    "n": "Alcantara Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Alcantara",
    "s": "Alcantara Rural Health Unit"
  },
  {
    "c": "CLI-0525",
    "n": "Banton Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Banton",
    "s": "Banton Municipal Health Office"
  },
  {
    "c": "CLI-0526",
    "n": "Banton Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Banton",
    "s": "Banton Rural Health Unit"
  },
  {
    "c": "CLI-0527",
    "n": "Cajidiocan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Cajidiocan",
    "s": "Cajidiocan Municipal Health Office"
  },
  {
    "c": "CLI-0528",
    "n": "Cajidiocan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Cajidiocan",
    "s": "Cajidiocan Rural Health Unit"
  },
  {
    "c": "CLI-0529",
    "n": "Calatrava Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Calatrava",
    "s": "Calatrava Municipal Health Office"
  },
  {
    "c": "CLI-0530",
    "n": "Calatrava Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Calatrava",
    "s": "Calatrava Rural Health Unit"
  },
  {
    "c": "CLI-0531",
    "n": "Concepcion Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Concepcion",
    "s": "Concepcion Municipal Health Office"
  },
  {
    "c": "CLI-0532",
    "n": "Concepcion Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Concepcion",
    "s": "Concepcion Rural Health Unit"
  },
  {
    "c": "CLI-0533",
    "n": "Corcuera Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Corcuera",
    "s": "Corcuera Municipal Health Office"
  },
  {
    "c": "CLI-0534",
    "n": "Corcuera Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Corcuera",
    "s": "Corcuera Rural Health Unit"
  },
  {
    "c": "CLI-0535",
    "n": "Ferrol Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Ferrol",
    "s": "Ferrol Municipal Health Office"
  },
  {
    "c": "CLI-0536",
    "n": "Ferrol Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Ferrol",
    "s": "Ferrol Rural Health Unit"
  },
  {
    "c": "CLI-0537",
    "n": "Looc Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Looc",
    "s": "Looc Municipal Health Office"
  },
  {
    "c": "CLI-0538",
    "n": "Looc Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Looc",
    "s": "Looc Rural Health Unit"
  },
  {
    "c": "CLI-0539",
    "n": "Magdiwang Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Magdiwang",
    "s": "Magdiwang Municipal Health Office"
  },
  {
    "c": "CLI-0540",
    "n": "Magdiwang Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Magdiwang",
    "s": "Magdiwang Rural Health Unit"
  },
  {
    "c": "CLI-0541",
    "n": "Odiongan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Odiongan",
    "s": "Odiongan Municipal Health Office"
  },
  {
    "c": "CLI-0542",
    "n": "Odiongan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Odiongan",
    "s": "Odiongan Rural Health Unit"
  },
  {
    "c": "CLI-0543",
    "n": "Romblon Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Romblon",
    "s": "Romblon Municipal Health Office"
  },
  {
    "c": "CLI-0544",
    "n": "Romblon Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Romblon",
    "s": "Romblon Rural Health Unit"
  },
  {
    "c": "CLI-0545",
    "n": "San Agustin Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "San Agustin",
    "s": "San Agustin Municipal Health Office"
  },
  {
    "c": "CLI-0546",
    "n": "San Agustin Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "San Agustin",
    "s": "San Agustin Rural Health Unit"
  },
  {
    "c": "CLI-0547",
    "n": "San Andres Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "San Andres",
    "s": "San Andres Municipal Health Office"
  },
  {
    "c": "CLI-0548",
    "n": "San Andres Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "San Andres",
    "s": "San Andres Rural Health Unit"
  },
  {
    "c": "CLI-0549",
    "n": "San Fernando Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "San Fernando",
    "s": "San Fernando Municipal Health Office"
  },
  {
    "c": "CLI-0550",
    "n": "San Fernando Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "San Fernando",
    "s": "San Fernando Rural Health Unit"
  },
  {
    "c": "CLI-0551",
    "n": "San Jose Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "San Jose",
    "s": "San Jose Municipal Health Office"
  },
  {
    "c": "CLI-0552",
    "n": "San Jose Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "San Jose",
    "s": "San Jose Rural Health Unit"
  },
  {
    "c": "CLI-0553",
    "n": "Santa Fe Municipal Health Office",
    "t": "MHO/LGU",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Santa Fe",
    "s": "Santa Fe Municipal Health Office"
  },
  {
    "c": "CLI-0554",
    "n": "Santa Fe Rural Health Unit",
    "t": "RHU/MHO",
    "r": "MIMAROPA",
    "p": "Romblon",
    "a": "Santa Fe",
    "s": "Santa Fe Rural Health Unit"
  },
  {
    "c": "CLI-0555",
    "n": "DOH-CHD BICOL",
    "t": "Regional Hub",
    "r": "BICOL",
    "p": "Regional",
    "a": "Legazpi City",
    "s": "DOH-CHD BICOL"
  },
  {
    "c": "CLI-0556",
    "n": "Albay Provincial Health Office",
    "t": "PHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Legazpi City",
    "s": "Albay Provincial Health Office"
  },
  {
    "c": "CLI-0557",
    "n": "Bacacay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Bacacay",
    "s": "Bacacay Municipal Health Office"
  },
  {
    "c": "CLI-0558",
    "n": "Bacacay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Bacacay",
    "s": "Bacacay Rural Health Unit"
  },
  {
    "c": "CLI-0559",
    "n": "Camalig Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Camalig",
    "s": "Camalig Municipal Health Office"
  },
  {
    "c": "CLI-0560",
    "n": "Camalig Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Camalig",
    "s": "Camalig Rural Health Unit"
  },
  {
    "c": "CLI-0561",
    "n": "Daraga Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Daraga",
    "s": "Daraga Municipal Health Office"
  },
  {
    "c": "CLI-0562",
    "n": "Daraga Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Daraga",
    "s": "Daraga Rural Health Unit"
  },
  {
    "c": "CLI-0563",
    "n": "Guinobatan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Guinobatan",
    "s": "Guinobatan Municipal Health Office"
  },
  {
    "c": "CLI-0564",
    "n": "Guinobatan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Guinobatan",
    "s": "Guinobatan Rural Health Unit"
  },
  {
    "c": "CLI-0565",
    "n": "Jovellar Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Jovellar",
    "s": "Jovellar Municipal Health Office"
  },
  {
    "c": "CLI-0566",
    "n": "Jovellar Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Jovellar",
    "s": "Jovellar Rural Health Unit"
  },
  {
    "c": "CLI-0567",
    "n": "Legazpi City City Health Office",
    "t": "CHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Legazpi City",
    "s": "Legazpi City City Health Office"
  },
  {
    "c": "CLI-0568",
    "n": "Libon Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Libon",
    "s": "Libon Municipal Health Office"
  },
  {
    "c": "CLI-0569",
    "n": "Libon Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Libon",
    "s": "Libon Rural Health Unit"
  },
  {
    "c": "CLI-0570",
    "n": "Ligao City Health Office",
    "t": "CHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Ligao",
    "s": "Ligao City Health Office"
  },
  {
    "c": "CLI-0571",
    "n": "Malilipot Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Malilipot",
    "s": "Malilipot Municipal Health Office"
  },
  {
    "c": "CLI-0572",
    "n": "Malilipot Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Malilipot",
    "s": "Malilipot Rural Health Unit"
  },
  {
    "c": "CLI-0573",
    "n": "Malinao Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Malinao",
    "s": "Malinao Municipal Health Office"
  },
  {
    "c": "CLI-0574",
    "n": "Malinao Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Malinao",
    "s": "Malinao Rural Health Unit"
  },
  {
    "c": "CLI-0575",
    "n": "Manito Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Manito",
    "s": "Manito Municipal Health Office"
  },
  {
    "c": "CLI-0576",
    "n": "Manito Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Manito",
    "s": "Manito Rural Health Unit"
  },
  {
    "c": "CLI-0577",
    "n": "Oas Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Oas",
    "s": "Oas Municipal Health Office"
  },
  {
    "c": "CLI-0578",
    "n": "Oas Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Oas",
    "s": "Oas Rural Health Unit"
  },
  {
    "c": "CLI-0579",
    "n": "Pio Duran Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Pio Duran",
    "s": "Pio Duran Municipal Health Office"
  },
  {
    "c": "CLI-0580",
    "n": "Pio Duran Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Pio Duran",
    "s": "Pio Duran Rural Health Unit"
  },
  {
    "c": "CLI-0581",
    "n": "Polangui Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Polangui",
    "s": "Polangui Municipal Health Office"
  },
  {
    "c": "CLI-0582",
    "n": "Polangui Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Polangui",
    "s": "Polangui Rural Health Unit"
  },
  {
    "c": "CLI-0583",
    "n": "Rapu-Rapu Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Rapu-Rapu",
    "s": "Rapu-Rapu Municipal Health Office"
  },
  {
    "c": "CLI-0584",
    "n": "Rapu-Rapu Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Rapu-Rapu",
    "s": "Rapu-Rapu Rural Health Unit"
  },
  {
    "c": "CLI-0585",
    "n": "Santo Domingo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Santo Domingo",
    "s": "Santo Domingo Municipal Health Office"
  },
  {
    "c": "CLI-0586",
    "n": "Santo Domingo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Santo Domingo",
    "s": "Santo Domingo Rural Health Unit"
  },
  {
    "c": "CLI-0587",
    "n": "Tabaco City Health Office",
    "t": "CHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Tabaco",
    "s": "Tabaco City Health Office"
  },
  {
    "c": "CLI-0588",
    "n": "Tiwi Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Albay",
    "a": "Tiwi",
    "s": "Tiwi Municipal Health Office"
  },
  {
    "c": "CLI-0589",
    "n": "Tiwi Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Albay",
    "a": "Tiwi",
    "s": "Tiwi Rural Health Unit"
  },
  {
    "c": "CLI-0590",
    "n": "Camarines Norte Provincial Health Office",
    "t": "PHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Daet",
    "s": "Camarines Norte Provincial Health Office"
  },
  {
    "c": "CLI-0591",
    "n": "Basud Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Basud",
    "s": "Basud Municipal Health Office"
  },
  {
    "c": "CLI-0592",
    "n": "Basud Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Basud",
    "s": "Basud Rural Health Unit"
  },
  {
    "c": "CLI-0593",
    "n": "Capalonga Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Capalonga",
    "s": "Capalonga Municipal Health Office"
  },
  {
    "c": "CLI-0594",
    "n": "Capalonga Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Capalonga",
    "s": "Capalonga Rural Health Unit"
  },
  {
    "c": "CLI-0595",
    "n": "Daet Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Daet",
    "s": "Daet Municipal Health Office"
  },
  {
    "c": "CLI-0596",
    "n": "Daet Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Daet",
    "s": "Daet Rural Health Unit"
  },
  {
    "c": "CLI-0597",
    "n": "Jose Panganiban Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Jose Panganiban",
    "s": "Jose Panganiban Municipal Health Office"
  },
  {
    "c": "CLI-0598",
    "n": "Jose Panganiban Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Jose Panganiban",
    "s": "Jose Panganiban Rural Health Unit"
  },
  {
    "c": "CLI-0599",
    "n": "Labo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Labo",
    "s": "Labo Municipal Health Office"
  },
  {
    "c": "CLI-0600",
    "n": "Labo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Labo",
    "s": "Labo Rural Health Unit"
  },
  {
    "c": "CLI-0601",
    "n": "Mercedes Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Mercedes",
    "s": "Mercedes Municipal Health Office"
  },
  {
    "c": "CLI-0602",
    "n": "Mercedes Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Mercedes",
    "s": "Mercedes Rural Health Unit"
  },
  {
    "c": "CLI-0603",
    "n": "Paracale Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Paracale",
    "s": "Paracale Municipal Health Office"
  },
  {
    "c": "CLI-0604",
    "n": "Paracale Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Paracale",
    "s": "Paracale Rural Health Unit"
  },
  {
    "c": "CLI-0605",
    "n": "San Lorenzo Ruiz Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "San Lorenzo Ruiz",
    "s": "San Lorenzo Ruiz Municipal Health Office"
  },
  {
    "c": "CLI-0606",
    "n": "San Lorenzo Ruiz Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "San Lorenzo Ruiz",
    "s": "San Lorenzo Ruiz Rural Health Unit"
  },
  {
    "c": "CLI-0607",
    "n": "San Vicente Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "San Vicente",
    "s": "San Vicente Municipal Health Office"
  },
  {
    "c": "CLI-0608",
    "n": "San Vicente Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "San Vicente",
    "s": "San Vicente Rural Health Unit"
  },
  {
    "c": "CLI-0609",
    "n": "Santa Elena Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Santa Elena",
    "s": "Santa Elena Municipal Health Office"
  },
  {
    "c": "CLI-0610",
    "n": "Santa Elena Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Santa Elena",
    "s": "Santa Elena Rural Health Unit"
  },
  {
    "c": "CLI-0611",
    "n": "Talisay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Talisay",
    "s": "Talisay Municipal Health Office"
  },
  {
    "c": "CLI-0612",
    "n": "Talisay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Talisay",
    "s": "Talisay Rural Health Unit"
  },
  {
    "c": "CLI-0613",
    "n": "Vinzons Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Vinzons",
    "s": "Vinzons Municipal Health Office"
  },
  {
    "c": "CLI-0614",
    "n": "Vinzons Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Norte",
    "a": "Vinzons",
    "s": "Vinzons Rural Health Unit"
  },
  {
    "c": "CLI-0615",
    "n": "Camarines Sur Provincial Health Office",
    "t": "PHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Pili",
    "s": "Camarines Sur Provincial Health Office"
  },
  {
    "c": "CLI-0616",
    "n": "Baao Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Baao",
    "s": "Baao Municipal Health Office"
  },
  {
    "c": "CLI-0617",
    "n": "Baao Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Baao",
    "s": "Baao Rural Health Unit"
  },
  {
    "c": "CLI-0618",
    "n": "Balatan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Balatan",
    "s": "Balatan Municipal Health Office"
  },
  {
    "c": "CLI-0619",
    "n": "Balatan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Balatan",
    "s": "Balatan Rural Health Unit"
  },
  {
    "c": "CLI-0620",
    "n": "Bato Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Bato",
    "s": "Bato Municipal Health Office"
  },
  {
    "c": "CLI-0621",
    "n": "Bato Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Bato",
    "s": "Bato Rural Health Unit"
  },
  {
    "c": "CLI-0622",
    "n": "Bombon Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Bombon",
    "s": "Bombon Municipal Health Office"
  },
  {
    "c": "CLI-0623",
    "n": "Bombon Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Bombon",
    "s": "Bombon Rural Health Unit"
  },
  {
    "c": "CLI-0624",
    "n": "Buhi Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Buhi",
    "s": "Buhi Municipal Health Office"
  },
  {
    "c": "CLI-0625",
    "n": "Buhi Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Buhi",
    "s": "Buhi Rural Health Unit"
  },
  {
    "c": "CLI-0626",
    "n": "Bula Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Bula",
    "s": "Bula Municipal Health Office"
  },
  {
    "c": "CLI-0627",
    "n": "Bula Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Bula",
    "s": "Bula Rural Health Unit"
  },
  {
    "c": "CLI-0628",
    "n": "Cabusao Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Cabusao",
    "s": "Cabusao Municipal Health Office"
  },
  {
    "c": "CLI-0629",
    "n": "Cabusao Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Cabusao",
    "s": "Cabusao Rural Health Unit"
  },
  {
    "c": "CLI-0630",
    "n": "Calabanga Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Calabanga",
    "s": "Calabanga Municipal Health Office"
  },
  {
    "c": "CLI-0631",
    "n": "Calabanga Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Calabanga",
    "s": "Calabanga Rural Health Unit"
  },
  {
    "c": "CLI-0632",
    "n": "Camaligan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Camaligan",
    "s": "Camaligan Municipal Health Office"
  },
  {
    "c": "CLI-0633",
    "n": "Camaligan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Camaligan",
    "s": "Camaligan Rural Health Unit"
  },
  {
    "c": "CLI-0634",
    "n": "Canaman Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Canaman",
    "s": "Canaman Municipal Health Office"
  },
  {
    "c": "CLI-0635",
    "n": "Canaman Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Canaman",
    "s": "Canaman Rural Health Unit"
  },
  {
    "c": "CLI-0636",
    "n": "Caramoan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Caramoan",
    "s": "Caramoan Municipal Health Office"
  },
  {
    "c": "CLI-0637",
    "n": "Caramoan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Caramoan",
    "s": "Caramoan Rural Health Unit"
  },
  {
    "c": "CLI-0638",
    "n": "Del Gallego Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Del Gallego",
    "s": "Del Gallego Municipal Health Office"
  },
  {
    "c": "CLI-0639",
    "n": "Del Gallego Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Del Gallego",
    "s": "Del Gallego Rural Health Unit"
  },
  {
    "c": "CLI-0640",
    "n": "Gainza Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Gainza",
    "s": "Gainza Municipal Health Office"
  },
  {
    "c": "CLI-0641",
    "n": "Gainza Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Gainza",
    "s": "Gainza Rural Health Unit"
  },
  {
    "c": "CLI-0642",
    "n": "Garchitorena Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Garchitorena",
    "s": "Garchitorena Municipal Health Office"
  },
  {
    "c": "CLI-0643",
    "n": "Garchitorena Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Garchitorena",
    "s": "Garchitorena Rural Health Unit"
  },
  {
    "c": "CLI-0644",
    "n": "Goa Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Goa",
    "s": "Goa Municipal Health Office"
  },
  {
    "c": "CLI-0645",
    "n": "Goa Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Goa",
    "s": "Goa Rural Health Unit"
  },
  {
    "c": "CLI-0646",
    "n": "Iriga City Health Office",
    "t": "CHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Iriga",
    "s": "Iriga City Health Office"
  },
  {
    "c": "CLI-0647",
    "n": "Lagonoy Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Lagonoy",
    "s": "Lagonoy Municipal Health Office"
  },
  {
    "c": "CLI-0648",
    "n": "Lagonoy Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Lagonoy",
    "s": "Lagonoy Rural Health Unit"
  },
  {
    "c": "CLI-0649",
    "n": "Libmanan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Libmanan",
    "s": "Libmanan Municipal Health Office"
  },
  {
    "c": "CLI-0650",
    "n": "Libmanan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Libmanan",
    "s": "Libmanan Rural Health Unit"
  },
  {
    "c": "CLI-0651",
    "n": "Lupi Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Lupi",
    "s": "Lupi Municipal Health Office"
  },
  {
    "c": "CLI-0652",
    "n": "Lupi Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Lupi",
    "s": "Lupi Rural Health Unit"
  },
  {
    "c": "CLI-0653",
    "n": "Magarao Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Magarao",
    "s": "Magarao Municipal Health Office"
  },
  {
    "c": "CLI-0654",
    "n": "Magarao Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Magarao",
    "s": "Magarao Rural Health Unit"
  },
  {
    "c": "CLI-0655",
    "n": "Milaor Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Milaor",
    "s": "Milaor Municipal Health Office"
  },
  {
    "c": "CLI-0656",
    "n": "Milaor Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Milaor",
    "s": "Milaor Rural Health Unit"
  },
  {
    "c": "CLI-0657",
    "n": "Minalabac Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Minalabac",
    "s": "Minalabac Municipal Health Office"
  },
  {
    "c": "CLI-0658",
    "n": "Minalabac Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Minalabac",
    "s": "Minalabac Rural Health Unit"
  },
  {
    "c": "CLI-0659",
    "n": "Nabua Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Nabua",
    "s": "Nabua Municipal Health Office"
  },
  {
    "c": "CLI-0660",
    "n": "Nabua Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Nabua",
    "s": "Nabua Rural Health Unit"
  },
  {
    "c": "CLI-0661",
    "n": "Naga City City Health Office",
    "t": "CHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Naga City",
    "s": "Naga City City Health Office"
  },
  {
    "c": "CLI-0662",
    "n": "Ocampo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Ocampo",
    "s": "Ocampo Municipal Health Office"
  },
  {
    "c": "CLI-0663",
    "n": "Ocampo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Ocampo",
    "s": "Ocampo Rural Health Unit"
  },
  {
    "c": "CLI-0664",
    "n": "Pamplona Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Pamplona",
    "s": "Pamplona Municipal Health Office"
  },
  {
    "c": "CLI-0665",
    "n": "Pamplona Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Pamplona",
    "s": "Pamplona Rural Health Unit"
  },
  {
    "c": "CLI-0666",
    "n": "Pasacao Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Pasacao",
    "s": "Pasacao Municipal Health Office"
  },
  {
    "c": "CLI-0667",
    "n": "Pasacao Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Pasacao",
    "s": "Pasacao Rural Health Unit"
  },
  {
    "c": "CLI-0668",
    "n": "Pili Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Pili",
    "s": "Pili Municipal Health Office"
  },
  {
    "c": "CLI-0669",
    "n": "Pili Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Pili",
    "s": "Pili Rural Health Unit"
  },
  {
    "c": "CLI-0670",
    "n": "Presentacion Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Presentacion",
    "s": "Presentacion Municipal Health Office"
  },
  {
    "c": "CLI-0671",
    "n": "Presentacion Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Presentacion",
    "s": "Presentacion Rural Health Unit"
  },
  {
    "c": "CLI-0672",
    "n": "Ragay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Ragay",
    "s": "Ragay Municipal Health Office"
  },
  {
    "c": "CLI-0673",
    "n": "Ragay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Ragay",
    "s": "Ragay Rural Health Unit"
  },
  {
    "c": "CLI-0674",
    "n": "Sag\u00f1ay Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Sag\u00f1ay",
    "s": "Sag\u00f1ay Municipal Health Office"
  },
  {
    "c": "CLI-0675",
    "n": "Sag\u00f1ay Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Sag\u00f1ay",
    "s": "Sag\u00f1ay Rural Health Unit"
  },
  {
    "c": "CLI-0676",
    "n": "San Fernando Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "San Fernando",
    "s": "San Fernando Municipal Health Office"
  },
  {
    "c": "CLI-0677",
    "n": "San Fernando Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "San Fernando",
    "s": "San Fernando Rural Health Unit"
  },
  {
    "c": "CLI-0678",
    "n": "San Jose Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "San Jose",
    "s": "San Jose Municipal Health Office"
  },
  {
    "c": "CLI-0679",
    "n": "San Jose Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "San Jose",
    "s": "San Jose Rural Health Unit"
  },
  {
    "c": "CLI-0680",
    "n": "Sipocot Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Sipocot",
    "s": "Sipocot Municipal Health Office"
  },
  {
    "c": "CLI-0681",
    "n": "Sipocot Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Sipocot",
    "s": "Sipocot Rural Health Unit"
  },
  {
    "c": "CLI-0682",
    "n": "Siruma Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Siruma",
    "s": "Siruma Municipal Health Office"
  },
  {
    "c": "CLI-0683",
    "n": "Siruma Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Siruma",
    "s": "Siruma Rural Health Unit"
  },
  {
    "c": "CLI-0684",
    "n": "Tigaon Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Tigaon",
    "s": "Tigaon Municipal Health Office"
  },
  {
    "c": "CLI-0685",
    "n": "Tigaon Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Tigaon",
    "s": "Tigaon Rural Health Unit"
  },
  {
    "c": "CLI-0686",
    "n": "Tinambac Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Tinambac",
    "s": "Tinambac Municipal Health Office"
  },
  {
    "c": "CLI-0687",
    "n": "Tinambac Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Camarines Sur",
    "a": "Tinambac",
    "s": "Tinambac Rural Health Unit"
  },
  {
    "c": "CLI-0688",
    "n": "Catanduanes Provincial Health Office",
    "t": "PHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Virac",
    "s": "Catanduanes Provincial Health Office"
  },
  {
    "c": "CLI-0689",
    "n": "Bagamanoc Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Bagamanoc",
    "s": "Bagamanoc Municipal Health Office"
  },
  {
    "c": "CLI-0690",
    "n": "Bagamanoc Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Bagamanoc",
    "s": "Bagamanoc Rural Health Unit"
  },
  {
    "c": "CLI-0691",
    "n": "Baras Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Baras",
    "s": "Baras Municipal Health Office"
  },
  {
    "c": "CLI-0692",
    "n": "Baras Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Baras",
    "s": "Baras Rural Health Unit"
  },
  {
    "c": "CLI-0693",
    "n": "Bato Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Bato",
    "s": "Bato Municipal Health Office"
  },
  {
    "c": "CLI-0694",
    "n": "Bato Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Bato",
    "s": "Bato Rural Health Unit"
  },
  {
    "c": "CLI-0695",
    "n": "Caramoran Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Caramoran",
    "s": "Caramoran Municipal Health Office"
  },
  {
    "c": "CLI-0696",
    "n": "Caramoran Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Caramoran",
    "s": "Caramoran Rural Health Unit"
  },
  {
    "c": "CLI-0697",
    "n": "Gigmoto Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Gigmoto",
    "s": "Gigmoto Municipal Health Office"
  },
  {
    "c": "CLI-0698",
    "n": "Gigmoto Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Gigmoto",
    "s": "Gigmoto Rural Health Unit"
  },
  {
    "c": "CLI-0699",
    "n": "Pandan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Pandan",
    "s": "Pandan Municipal Health Office"
  },
  {
    "c": "CLI-0700",
    "n": "Pandan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Pandan",
    "s": "Pandan Rural Health Unit"
  },
  {
    "c": "CLI-0701",
    "n": "Panganiban Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Panganiban",
    "s": "Panganiban Municipal Health Office"
  },
  {
    "c": "CLI-0702",
    "n": "Panganiban Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Panganiban",
    "s": "Panganiban Rural Health Unit"
  },
  {
    "c": "CLI-0703",
    "n": "San Andres Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "San Andres",
    "s": "San Andres Municipal Health Office"
  },
  {
    "c": "CLI-0704",
    "n": "San Andres Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "San Andres",
    "s": "San Andres Rural Health Unit"
  },
  {
    "c": "CLI-0705",
    "n": "San Miguel Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "San Miguel",
    "s": "San Miguel Municipal Health Office"
  },
  {
    "c": "CLI-0706",
    "n": "San Miguel Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "San Miguel",
    "s": "San Miguel Rural Health Unit"
  },
  {
    "c": "CLI-0707",
    "n": "Viga Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Viga",
    "s": "Viga Municipal Health Office"
  },
  {
    "c": "CLI-0708",
    "n": "Viga Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Viga",
    "s": "Viga Rural Health Unit"
  },
  {
    "c": "CLI-0709",
    "n": "Virac Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Virac",
    "s": "Virac Municipal Health Office"
  },
  {
    "c": "CLI-0710",
    "n": "Virac Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Catanduanes",
    "a": "Virac",
    "s": "Virac Rural Health Unit"
  },
  {
    "c": "CLI-0711",
    "n": "Masbate Provincial Health Office",
    "t": "PHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Masbate City",
    "s": "Masbate Provincial Health Office"
  },
  {
    "c": "CLI-0712",
    "n": "Aroroy Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Aroroy",
    "s": "Aroroy Municipal Health Office"
  },
  {
    "c": "CLI-0713",
    "n": "Aroroy Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Aroroy",
    "s": "Aroroy Rural Health Unit"
  },
  {
    "c": "CLI-0714",
    "n": "Baleno Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Baleno",
    "s": "Baleno Municipal Health Office"
  },
  {
    "c": "CLI-0715",
    "n": "Baleno Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Baleno",
    "s": "Baleno Rural Health Unit"
  },
  {
    "c": "CLI-0716",
    "n": "Balud Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Balud",
    "s": "Balud Municipal Health Office"
  },
  {
    "c": "CLI-0717",
    "n": "Balud Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Balud",
    "s": "Balud Rural Health Unit"
  },
  {
    "c": "CLI-0718",
    "n": "Batuan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Batuan",
    "s": "Batuan Municipal Health Office"
  },
  {
    "c": "CLI-0719",
    "n": "Batuan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Batuan",
    "s": "Batuan Rural Health Unit"
  },
  {
    "c": "CLI-0720",
    "n": "Cataingan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Cataingan",
    "s": "Cataingan Municipal Health Office"
  },
  {
    "c": "CLI-0721",
    "n": "Cataingan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Cataingan",
    "s": "Cataingan Rural Health Unit"
  },
  {
    "c": "CLI-0722",
    "n": "Cawayan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Cawayan",
    "s": "Cawayan Municipal Health Office"
  },
  {
    "c": "CLI-0723",
    "n": "Cawayan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Cawayan",
    "s": "Cawayan Rural Health Unit"
  },
  {
    "c": "CLI-0724",
    "n": "Claveria Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Claveria",
    "s": "Claveria Municipal Health Office"
  },
  {
    "c": "CLI-0725",
    "n": "Claveria Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Claveria",
    "s": "Claveria Rural Health Unit"
  },
  {
    "c": "CLI-0726",
    "n": "Dimasalang Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Dimasalang",
    "s": "Dimasalang Municipal Health Office"
  },
  {
    "c": "CLI-0727",
    "n": "Dimasalang Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Dimasalang",
    "s": "Dimasalang Rural Health Unit"
  },
  {
    "c": "CLI-0728",
    "n": "Esperanza Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Esperanza",
    "s": "Esperanza Municipal Health Office"
  },
  {
    "c": "CLI-0729",
    "n": "Esperanza Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Esperanza",
    "s": "Esperanza Rural Health Unit"
  },
  {
    "c": "CLI-0730",
    "n": "Mandaon Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Mandaon",
    "s": "Mandaon Municipal Health Office"
  },
  {
    "c": "CLI-0731",
    "n": "Mandaon Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Mandaon",
    "s": "Mandaon Rural Health Unit"
  },
  {
    "c": "CLI-0732",
    "n": "Masbate City City Health Office",
    "t": "CHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Masbate City",
    "s": "Masbate City City Health Office"
  },
  {
    "c": "CLI-0733",
    "n": "Milagros Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Milagros",
    "s": "Milagros Municipal Health Office"
  },
  {
    "c": "CLI-0734",
    "n": "Milagros Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Milagros",
    "s": "Milagros Rural Health Unit"
  },
  {
    "c": "CLI-0735",
    "n": "Mobo Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Mobo",
    "s": "Mobo Municipal Health Office"
  },
  {
    "c": "CLI-0736",
    "n": "Mobo Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Mobo",
    "s": "Mobo Rural Health Unit"
  },
  {
    "c": "CLI-0737",
    "n": "Monreal Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Monreal",
    "s": "Monreal Municipal Health Office"
  },
  {
    "c": "CLI-0738",
    "n": "Monreal Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Monreal",
    "s": "Monreal Rural Health Unit"
  },
  {
    "c": "CLI-0739",
    "n": "Palanas Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Palanas",
    "s": "Palanas Municipal Health Office"
  },
  {
    "c": "CLI-0740",
    "n": "Palanas Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Palanas",
    "s": "Palanas Rural Health Unit"
  },
  {
    "c": "CLI-0741",
    "n": "Pio V. Corpuz Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Pio V. Corpuz",
    "s": "Pio V. Corpuz Municipal Health Office"
  },
  {
    "c": "CLI-0742",
    "n": "Pio V. Corpuz Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Pio V. Corpuz",
    "s": "Pio V. Corpuz Rural Health Unit"
  },
  {
    "c": "CLI-0743",
    "n": "Placer Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Placer",
    "s": "Placer Municipal Health Office"
  },
  {
    "c": "CLI-0744",
    "n": "Placer Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Placer",
    "s": "Placer Rural Health Unit"
  },
  {
    "c": "CLI-0745",
    "n": "San Fernando Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "San Fernando",
    "s": "San Fernando Municipal Health Office"
  },
  {
    "c": "CLI-0746",
    "n": "San Fernando Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "San Fernando",
    "s": "San Fernando Rural Health Unit"
  },
  {
    "c": "CLI-0747",
    "n": "San Jacinto Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "San Jacinto",
    "s": "San Jacinto Municipal Health Office"
  },
  {
    "c": "CLI-0748",
    "n": "San Jacinto Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "San Jacinto",
    "s": "San Jacinto Rural Health Unit"
  },
  {
    "c": "CLI-0749",
    "n": "San Pascual Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "San Pascual",
    "s": "San Pascual Municipal Health Office"
  },
  {
    "c": "CLI-0750",
    "n": "San Pascual Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "San Pascual",
    "s": "San Pascual Rural Health Unit"
  },
  {
    "c": "CLI-0751",
    "n": "Uson Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Uson",
    "s": "Uson Municipal Health Office"
  },
  {
    "c": "CLI-0752",
    "n": "Uson Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Masbate",
    "a": "Uson",
    "s": "Uson Rural Health Unit"
  },
  {
    "c": "CLI-0753",
    "n": "Sorsogon Provincial Health Office",
    "t": "PHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Sorsogon City",
    "s": "Sorsogon Provincial Health Office"
  },
  {
    "c": "CLI-0754",
    "n": "Barcelona Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Barcelona",
    "s": "Barcelona Municipal Health Office"
  },
  {
    "c": "CLI-0755",
    "n": "Barcelona Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Barcelona",
    "s": "Barcelona Rural Health Unit"
  },
  {
    "c": "CLI-0756",
    "n": "Bulan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Bulan",
    "s": "Bulan Municipal Health Office"
  },
  {
    "c": "CLI-0757",
    "n": "Bulan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Bulan",
    "s": "Bulan Rural Health Unit"
  },
  {
    "c": "CLI-0758",
    "n": "Bulusan Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Bulusan",
    "s": "Bulusan Municipal Health Office"
  },
  {
    "c": "CLI-0759",
    "n": "Bulusan Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Bulusan",
    "s": "Bulusan Rural Health Unit"
  },
  {
    "c": "CLI-0760",
    "n": "Casiguran Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Casiguran",
    "s": "Casiguran Municipal Health Office"
  },
  {
    "c": "CLI-0761",
    "n": "Casiguran Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Casiguran",
    "s": "Casiguran Rural Health Unit"
  },
  {
    "c": "CLI-0762",
    "n": "Castilla Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Castilla",
    "s": "Castilla Municipal Health Office"
  },
  {
    "c": "CLI-0763",
    "n": "Castilla Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Castilla",
    "s": "Castilla Rural Health Unit"
  },
  {
    "c": "CLI-0764",
    "n": "Donsol Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Donsol",
    "s": "Donsol Municipal Health Office"
  },
  {
    "c": "CLI-0765",
    "n": "Donsol Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Donsol",
    "s": "Donsol Rural Health Unit"
  },
  {
    "c": "CLI-0766",
    "n": "Gubat Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Gubat",
    "s": "Gubat Municipal Health Office"
  },
  {
    "c": "CLI-0767",
    "n": "Gubat Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Gubat",
    "s": "Gubat Rural Health Unit"
  },
  {
    "c": "CLI-0768",
    "n": "Irosin Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Irosin",
    "s": "Irosin Municipal Health Office"
  },
  {
    "c": "CLI-0769",
    "n": "Irosin Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Irosin",
    "s": "Irosin Rural Health Unit"
  },
  {
    "c": "CLI-0770",
    "n": "Juban Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Juban",
    "s": "Juban Municipal Health Office"
  },
  {
    "c": "CLI-0771",
    "n": "Juban Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Juban",
    "s": "Juban Rural Health Unit"
  },
  {
    "c": "CLI-0772",
    "n": "Magallanes Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Magallanes",
    "s": "Magallanes Municipal Health Office"
  },
  {
    "c": "CLI-0773",
    "n": "Magallanes Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Magallanes",
    "s": "Magallanes Rural Health Unit"
  },
  {
    "c": "CLI-0774",
    "n": "Matnog Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Matnog",
    "s": "Matnog Municipal Health Office"
  },
  {
    "c": "CLI-0775",
    "n": "Matnog Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Matnog",
    "s": "Matnog Rural Health Unit"
  },
  {
    "c": "CLI-0776",
    "n": "Pilar Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Pilar",
    "s": "Pilar Municipal Health Office"
  },
  {
    "c": "CLI-0777",
    "n": "Pilar Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Pilar",
    "s": "Pilar Rural Health Unit"
  },
  {
    "c": "CLI-0778",
    "n": "Prieto Diaz Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Prieto Diaz",
    "s": "Prieto Diaz Municipal Health Office"
  },
  {
    "c": "CLI-0779",
    "n": "Prieto Diaz Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Prieto Diaz",
    "s": "Prieto Diaz Rural Health Unit"
  },
  {
    "c": "CLI-0780",
    "n": "Santa Magdalena Municipal Health Office",
    "t": "MHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Santa Magdalena",
    "s": "Santa Magdalena Municipal Health Office"
  },
  {
    "c": "CLI-0781",
    "n": "Santa Magdalena Rural Health Unit",
    "t": "RHU/MHO",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Santa Magdalena",
    "s": "Santa Magdalena Rural Health Unit"
  },
  {
    "c": "CLI-0782",
    "n": "Sorsogon City City Health Office",
    "t": "CHO/LGU",
    "r": "BICOL",
    "p": "Sorsogon",
    "a": "Sorsogon City",
    "s": "Sorsogon City City Health Office"
  }
];
let clientRefFilteredList = Array.isArray(MAPPED_CLIENT_CATALOG) ? [...MAPPED_CLIENT_CATALOG] : [];
let clientRefCurrentPage = 1;
const CLIENT_REF_PAGE_SIZE = 25;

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

function filterClientReferenceDirectory() {
 const el = id => document.getElementById(id);
 if (!el('clientReferenceTableBody')) return;
 const search = (el('clientRefSearch') ? el('clientRefSearch').value : '').toLowerCase().trim();
 const prov = el('clientRefProvince') ? el('clientRefProvince').value : '';
 const type = el('clientRefType') ? el('clientRefType').value : '';
 const catalog = Array.isArray(MAPPED_CLIENT_CATALOG) ? MAPPED_CLIENT_CATALOG : [];

 clientRefFilteredList = catalog.filter(item => {
  if (prov) {
   if (prov === 'National' && item.r !== 'National' && item.p !== 'National') return false;
   else if (prov === 'HQ' && item.p !== 'HQ' && item.a !== 'MedShield HQ') return false;
   else if (prov === 'Cavite' && !item.p.toLowerCase().includes('cavite')) return false;
   else if (prov !== 'National' && prov !== 'HQ' && prov !== 'Cavite' && item.p !== prov) return false;
  }
  if (type && !item.t.toLowerCase().includes(type.toLowerCase())) return false;
  if (search) {
   const match = item.c.toLowerCase().includes(search) ||
                 item.n.toLowerCase().includes(search) ||
                 item.t.toLowerCase().includes(search) ||
                 item.p.toLowerCase().includes(search) ||
                 item.a.toLowerCase().includes(search) ||
                 item.s.toLowerCase().includes(search);
   if (!match) return false;
  }
  return true;
 });
 clientRefCurrentPage = 1;
 renderClientReferenceTable();
}

function changeClientRefPage(delta) {
 const totalPages = Math.max(1, Math.ceil(clientRefFilteredList.length / CLIENT_REF_PAGE_SIZE));
 clientRefCurrentPage = Math.max(1, Math.min(totalPages, clientRefCurrentPage + delta));
 renderClientReferenceTable();
}

function renderClientReferenceTable() {
 const el = id => document.getElementById(id);
 const tbody = el('clientReferenceTableBody');
 if (!tbody) return;
 const esc = value => String(value||'').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
 const total = clientRefFilteredList.length;
 const totalPages = Math.max(1, Math.ceil(total / CLIENT_REF_PAGE_SIZE));
 const start = (clientRefCurrentPage - 1) * CLIENT_REF_PAGE_SIZE;
 const end = Math.min(total, start + CLIENT_REF_PAGE_SIZE);
 const pageItems = clientRefFilteredList.slice(start, end);

 if (el('clientRefCountBadge')) el('clientRefCountBadge').textContent = total + ' Reference Entries';
 if (el('clientRefShowingCount')) el('clientRefShowingCount').textContent = total > 0 ? ('Showing ' + (start + 1) + '–' + end + ' of ' + total + ' accounts') : 'No accounts matching filter';
 if (el('clientRefPageLabel')) el('clientRefPageLabel').textContent = 'Page ' + clientRefCurrentPage + ' of ' + totalPages;
 if (el('clientRefPrevBtn')) el('clientRefPrevBtn').disabled = clientRefCurrentPage <= 1;
 if (el('clientRefNextBtn')) el('clientRefNextBtn').disabled = clientRefCurrentPage >= totalPages;

 if (pageItems.length === 0) {
  tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--text-muted)">No client reference records found matching your filter criteria.</td></tr>';
  return;
 }

 tbody.innerHTML = pageItems.map(item => {
  let typeBadgeClass = 'status-draft';
  if (item.t.includes('Govt') || item.t.includes('National')) typeBadgeClass = 'status-ready';
  else if (item.t.includes('Hospital') || item.t.includes('Pharmacy')) typeBadgeClass = 'status-draft';
  else if (item.t.includes('Admin') || item.t.includes('Internal')) typeBadgeClass = 'status-blocked';

  return '<tr>' +
   '<td><span class="client-code-tag">' + esc(item.c) + '</span></td>' +
   '<td><strong>' + esc(item.n) + '</strong></td>' +
   '<td><span class="status-pill ' + typeBadgeClass + '" style="font-size:9px">' + esc(item.t) + '</span></td>' +
   '<td>' + esc(item.r) + '</td>' +
   '<td>' + esc(item.p) + '</td>' +
   '<td><strong class="client-anchor-tag">' + esc(item.a) + '</strong></td>' +
   '<td style="color:var(--text-secondary);font-size:11px">' + esc(item.s) + '</td>' +
  '</tr>';
 }).join('');
}

function exportClientReferenceCSV() {
 const catalog = Array.isArray(clientRefFilteredList) ? clientRefFilteredList : [];
 const safe = value => /^[=+\-@\t\r]/.test(String(value || '')) ? "'" + value : value;
 const quote = value => '"' + String(safe(value == null ? '' : value)).replace(/"/g, '""') + '"';
 const headers = ['Client Code', 'Raw Client Name', 'Client Type', 'Region', 'Proposed Area', 'Proposed LGU Reference', 'Context Subtag', 'reference_status', 'reference_source', 'evidence_basis'];
 const rows = catalog.map(item => [item.c,item.n,item.t,item.r,item.p,item.a,item.s,
  'Draft reference; review required','docs/MAPPED_CLIENT_REFERENCE.md',
  'Bundled proposed reference; not source-recorded ownership or an approved geographic/model join']);
 const csvContent = [headers,...rows].map(row=>row.map(quote).join(',')).join('\r\n');
 const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
 const url = URL.createObjectURL(blob);
 const link = document.createElement('a');
 link.setAttribute('href', url);
 link.setAttribute('download', 'medshield_mapped_client_reference.csv');
 document.body.appendChild(link);
 link.click();
 document.body.removeChild(link);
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
 if(!salesSectorsData) { el('sectorStatus').textContent=error||'Area prioritization is unavailable; no demonstration values were substituted.';chartEmpty('sectorRevenueChart','areaRegionalChartEmpty',error||'Regional sales unavailable.');chartEmpty('sectorBuyerChart','areaBuyerEmpty',error||'Buyer ownership unavailable.');if(el('sectorSource'))el('sectorSource').textContent='Source evidence unavailable.';renderClientReferenceTable();return; }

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
  if(wrap)wrap.style.setProperty('height',Math.max(200,Math.min(270,120+rows.length*36))+'px','important');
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
    scales:{x:{stacked:true,beginAtZero:true,grid:{color:'#E5EBF0'},ticks:{maxTicksLimit:4,font:{size:10},callback:value=>fmtCompact(value)}},
     y:{stacked:true,grid:{display:false},ticks:{autoSkip:false,font:{size:11},callback:function(value){return wrapLabel(this.getLabelForValue(value));}}}},
    plugins:{legend:{display:true,position:'bottom',labels:{boxWidth:10,boxHeight:10,usePointStyle:true,font:{size:10},padding:12}},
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
  new Chart(el('sectorParetoChart'),{data:{labels:paretoRows.map(row=>row.name),datasets:[{type:'bar',label:'Regional-group net sales',data:paretoRows.map(row=>row.revenue),backgroundColor:'#D6E1E9',borderColor:'#7890A2',borderWidth:1,yAxisID:'revenue'},{type:'line',label:'Cumulative share',data:cumulativeShare,borderColor:'#D97706',backgroundColor:'#D97706',pointRadius:3,pointHoverRadius:5,tension:.18,yAxisID:'share'},{type:'line',label:'80% reference',data:paretoRows.map(()=>regionalSharesAvailable?80:null),borderColor:'#9CA3AF',borderDash:[5,5],borderWidth:1,pointRadius:0,yAxisID:'share'}]},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},scales:{x:{grid:{display:false},ticks:{autoSkip:false,maxRotation:25,minRotation:0}},revenue:{type:'linear',position:'left',beginAtZero:true,ticks:{callback:value=>fmtCompact(value)}},share:{type:'linear',position:'right',min:0,max:100,grid:{drawOnChartArea:false},ticks:{callback:value=>value+'%'}}},plugins:{legend:{display:true,position:'bottom'},tooltip:{callbacks:{label:context=>context.dataset.yAxisID==='share'?context.dataset.label+': '+fmtPct(context.raw):context.dataset.label+': '+fmtCurrency(context.raw)}}}}});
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
 renderClientReferenceTable();
 if(typeof renderProductPrioritizationTimeline==='function')renderProductPrioritizationTimeline();
}
`
