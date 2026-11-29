export const SALES_DATA_NAV_ITEM = `
  <div class="nav-item" id="salesDataNavItem" data-dashboard-page="sales-data" aria-label="View Sales Data" role="button" tabindex="0">
    <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M4 5h16v14H4z"/><path d="M4 10h16M9 5v14"/>
    </svg>
    <span class="nav-label">View Sales Data</span>
  </div>
`

export const WEATHER_VALIDATION_NAV_ITEM = `
  <div class="nav-item" id="weatherValidationNavItem" data-dashboard-page="weather-validation" aria-label="Weather API Validation" role="button" tabindex="0">
    <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M4 14a8 8 0 0 1 16 0"/><path d="M7 14h10"/><path d="M8 18h8"/><path d="M12 6v3"/>
    </svg>
    <span class="nav-label">Weather API Validation</span>
  </div>
`

export const SEASONAL_OUTLOOK_NAV_ITEM = `
  <div class="nav-item" id="seasonalOutlookNavItem" data-dashboard-page="seasonal-outlook" aria-label="Seasonal &amp; Health" role="button" tabindex="0">
    <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8M8 12h8"/>
    </svg>
    <span class="nav-label">Seasonal &amp; Health</span>
  </div>
`

export const SEASONAL_OUTLOOK_PAGE = `
  <div class="page fade-in" id="page-seasonal-outlook"></div>
`

export const SETTINGS_NAV_ITEM = `
  <div class="nav-item" id="settingsNavItem" data-dashboard-page="settings" aria-label="Settings" role="button" tabindex="0">
    <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
    <span class="nav-label">Settings</span>
  </div>
`

export const SETTINGS_PAGE = `
  <div class="page fade-in" id="page-settings"></div>
`

export const AUDIT_LOGS_NAV_ITEM = `
  <div class="nav-item" id="auditLogsNavItem" data-dashboard-page="audit-logs" aria-label="Audit Logs" role="button" tabindex="0">
    <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12h6M9 16h4M9 8h6"/>
    </svg>
    <span class="nav-label">Audit Logs</span>
  </div>
`

export const AUDIT_LOGS_PAGE = `
  <div class="page fade-in" id="page-audit-logs"></div>
`

export const SALES_DATA_PAGE = `
  <div class="page fade-in" id="page-sales-data">
    <div class="dashboard-task-tabs sales-records-tabs" role="tablist" aria-label="Sales Records views">
      <button type="button" id="salesRecordsTab-transactions" data-sales-records-tab="transactions" role="tab" aria-selected="true" aria-controls="salesRecordsPanel-transactions" tabindex="0">Transactions</button>
      <button type="button" id="salesRecordsTab-quality" data-sales-records-tab="quality" role="tab" aria-selected="false" aria-controls="salesRecordsPanel-quality" tabindex="-1">Quality &amp; Summary</button>
    </div>

    <section id="salesRecordsPanel-transactions" data-sales-records-panel="transactions" role="tabpanel" aria-labelledby="salesRecordsTab-transactions" tabindex="0">
      <section class="sales-summary-section sales-totals-card" aria-labelledby="salesSummaryTitle">
        <div class="sales-section-heading">
          <h3 id="salesSummaryTitle">Matching Totals</h3>
          <div class="sales-comp-controls">
            <div class="sales-comp-pills" role="group" aria-label="Totals view">
              <button type="button" class="sales-comp-pill" data-sales-comp-pill="overview" aria-pressed="true">Key figures</button>
              <button type="button" class="sales-comp-pill" data-sales-comp-pill="sum" aria-pressed="false">Totals</button>
              <button type="button" class="sales-comp-pill" data-sales-comp-pill="average" aria-pressed="false">Averages</button>
              <button type="button" class="sales-comp-pill" data-sales-comp-pill="count" aria-pressed="false">Counts</button>
            </div>
            <div class="uploaded-data-field sales-inline-field sales-comp-select-wrap"><label for="salesDataComputation">Show</label><select id="salesDataComputation"><option value="overview">Key figures</option><option value="sum">Totals</option><option value="average">Averages</option><option value="count">Record counts</option></select></div>
          </div>
        </div>
        <div class="sales-status-grid" id="salesComputationGrid"></div>
      </section>

      <section class="uploaded-data-panel" aria-labelledby="salesDataTitle">
        <div class="uploaded-data-header">
          <div>
            <h2 class="uploaded-data-title" id="salesDataTitle">Sales Transactions</h2>
            <p class="uploaded-data-copy">Read-only records from Databricks Gold</p>
          </div>
          <div class="sales-header-actions">
            <span class="mini-badge" id="salesDatasetBadge">Loading dataset…</span>
            <button class="sales-secondary-button" id="salesDataRefresh" type="button">Refresh</button>
          </div>
        </div>
        <div class="uploaded-data-toolbar sales-filter-toolbar">
          <div class="uploaded-data-field uploaded-data-search"><label for="salesDataSearch" class="sr-only">Search transactions</label><input id="salesDataSearch" type="search" placeholder="Search product, area, or DR #…" /></div>
          <div class="uploaded-data-field"><label for="salesDataYear" class="sr-only">Year</label><select id="salesDataYear" aria-label="Filter by year"><option value="all">All Years</option></select></div>
          <div class="uploaded-data-field"><label for="salesDataQuality" class="sr-only">Quality</label><select id="salesDataQuality" aria-label="Filter by quality"><option value="all">All Rows</option><option value="valid">Valid</option><option value="warning">Warning</option><option value="rejected">Rejected</option></select></div>
          <div class="uploaded-data-field"><label for="salesDataDetail" class="sr-only">Columns</label><select id="salesDataDetail" aria-label="Column view"><option value="compact">Compact</option><option value="full">Full Ledger</option></select></div>
          <button class="sales-reset-link" id="salesDataReset" type="button">Reset</button>
        </div>
        <div id="salesDrilldownContext" class="sales-note" hidden>
          <p id="salesDrilldownScope" aria-live="polite"></p>
          <button type="button" class="sales-secondary-button" id="salesDrilldownBack">Return to investigation</button>
          <button type="button" class="sales-secondary-button" id="salesDrilldownClear">Clear investigation filters</button>
        </div>
        <div class="uploaded-data-table-wrap" id="salesDataTableWrap" tabindex="0" role="region" aria-label="Sales transactions" aria-busy="true"><table class="uploaded-data-table" id="salesDataTable" aria-label="Filtered sales transactions"><tbody><tr><td class="uploaded-data-empty">Loading transactions…</td></tr></tbody></table></div>
        <div class="uploaded-data-footer">
          <div class="sales-footer-count">
            <div class="uploaded-data-field sales-inline-field"><label for="salesDataPageSize">Rows per page</label><select id="salesDataPageSize"><option value="25">25</option><option value="50">50</option><option value="100">100</option></select></div>
            <div class="uploaded-data-status" id="salesDataStatus" role="status">Loading…</div>
          </div>
          <div class="uploaded-data-pagination">
            <button class="uploaded-data-page-button" id="salesDataPrevious" type="button" disabled>Previous</button>
            <span class="uploaded-data-status" id="salesDataPage">Page 0 of 0</span>
            <button class="uploaded-data-page-button" id="salesDataNext" type="button" disabled>Next</button>
          </div>
        </div>
      </section>
    </section>

    <section id="salesRecordsPanel-quality" data-sales-records-panel="quality" role="tabpanel" aria-labelledby="salesRecordsTab-quality" tabindex="0" hidden>
      <section class="sales-quality-panel" aria-labelledby="salesQualityTitle">
        <div class="uploaded-data-header">
          <div>
            <h2 class="uploaded-data-title" id="salesQualityTitle">Source &amp; Data Quality</h2>
            <p class="uploaded-data-copy">Dataset provenance, reconciliation checks, and local CSV preview</p>
          </div>
        </div>
        <details class="sales-evidence-details" id="salesDataEvidence">
          <summary><span>Source and validation</span><span id="salesReconciliationStatus" aria-live="polite">Checks pending</span></summary>
          <div class="sales-evidence-body">
            <p id="salesDatasetSource">Loading source identity…</p>
            <p class="sales-note" id="salesPipelineNote">Ingestion and quality checks run in Databricks.</p>
            <p class="sales-note" id="salesFinancialReconciliation" aria-live="polite"></p>
            <p>Net sales are sales after discounts. Gross profit is the workbook margin amount before operating expenses. Gross margin uses gross profit and net sales from the same margin-eligible records. Mixed packs are not equivalent units or total market demand.</p>
          </div>
        </details>
      </section>
    </section>
  </div>
`

export const DATABRICKS_SOURCE_PAGE = `
  <section class="chart-card" aria-labelledby="sourcePageTitle">
    <h2 class="chart-title" id="sourcePageTitle">Serving sales data</h2>
    <p id="sourcePageStatus" role="status">Source verification pending.</p>
    <dl id="sourcePageReview" class="source-review-status" hidden>
      <div><dt>Latest recorded sales month</dt><dd id="sourceLatestPeriod"></dd></div>
      <div><dt>Technical reconciliation</dt><dd id="sourceTechnicalReview"></dd></div>
      <div><dt>Source-owner completeness</dt><dd id="sourceCompleteness"></dd></div>
      <div><dt>Financial publication</dt><dd id="sourcePublicationReview"></dd></div>
    </dl>
    <button id="sourceRecheck" class="sales-primary-button" type="button" aria-describedby="sourceRecheckHelp">Recheck source</button>
    <p id="sourceRecheckHelp">Reloads this dashboard to check its configured data source. Save any entered scenario inputs first.</p>
    <details><summary>Current source evidence</summary><p id="sourcePageEvidence">Release identity unavailable.</p></details>
    <details><summary>How sales data is reviewed</summary>
    <p>Sales intake runs through Databricks. Authorized users can submit files for review when intake is configured.</p>
    <ol class="source-ingestion-steps">
      <li>The data operator validates files and preserves the source evidence.</li>
      <li>The pipeline prepares candidate records and runs quality checks.</li>
      <li>Reviewers resolve data issues and record the required release decisions.</li>
    </ol>
    <p>Candidate data appears after it reaches the gateway. Pipeline checks do not grant business approval.</p>
    </details>
  </section>`

export const WEATHER_VALIDATION_PAGE = `
  <style>#weatherEffectTable [hidden]{display:none}#page-weather-validation details{margin-top:12px;font-size:12px}#page-weather-validation summary{cursor:pointer;font-weight:600}</style>
  <div class="page fade-in" id="page-weather-validation">
    <section class="uploaded-data-panel" aria-labelledby="weatherEffectTitle">
      <div class="uploaded-data-header">
        <div>
          <h2 class="uploaded-data-title" id="weatherEffectTitle" style="margin:0;">Historical weather records</h2>
          <div class="uploaded-data-copy">PAGASA observations and NASA POWER or Open-Meteo proxy data.</div>
        </div>
        <div class="sales-header-actions"><button class="sales-primary-button" id="weatherRefresh" type="button" disabled>Refresh selected API</button></div>
      </div>
      <div class="uploaded-data-toolbar weather-filter-toolbar">
        <div class="uploaded-data-field"><label for="weatherProvider">Provider / model</label><select id="weatherProvider"><option value="PAGASA">PAGASA official history</option><option value="nasa_power">NASA POWER proxy</option><option value="open_meteo_era5">Open-Meteo ERA5 proxy</option><option value="open_meteo_era5_seamless">Open-Meteo ERA5-Seamless proxy</option><option value="open_meteo_ifs">Open-Meteo ECMWF IFS proxy</option></select></div>
        <div class="uploaded-data-field"><label for="weatherArea">Territory point</label><select id="weatherArea"><option value="all">All Territories</option><option value="Albay">Albay</option><option value="Batangas">Batangas</option><option value="Camarines Norte">Camarines Norte</option><option value="Camarines Sur">Camarines Sur</option><option value="Catanduanes">Catanduanes</option><option value="Cavite">Cavite</option><option value="Laguna">Laguna</option><option value="Marinduque">Marinduque</option><option value="Masbate">Masbate</option><option value="Metro Manila">Metro Manila</option><option value="Occidental Mindoro">Occidental Mindoro</option><option value="Oriental Mindoro">Oriental Mindoro</option><option value="Palawan">Palawan</option><option value="Quezon">Quezon</option><option value="Rizal">Rizal</option><option value="Romblon">Romblon</option><option value="Sorsogon">Sorsogon</option></select></div>
        <div class="uploaded-data-field"><label for="weatherYear">Year</label><select id="weatherYear"><option value="all">All Years</option><option value="2025">2025</option><option value="2024" selected>2024</option><option value="2023">2023</option><option value="2022">2022</option><option value="2021">2021</option><option value="2020">2020</option><option value="2019">2019</option><option value="2018">2018</option><option value="2017">2017</option></select></div>
        <div class="uploaded-data-field"><label for="weatherColumns">Columns</label><select id="weatherColumns"><option value="compact">Compact</option><option value="full">Full evidence</option></select></div>
      </div>
      <div class="sales-note" id="weatherEffectStatus" aria-live="polite">Loading PAGASA observations from Databricks Gold.</div>
      <div class="uploaded-data-footer"><div class="uploaded-data-status" id="weatherEffectCount">Loading...</div></div>
      <div class="uploaded-data-table-wrap" role="region" tabindex="0" aria-label="Weather observations, scroll for all columns"><table class="uploaded-data-table" id="weatherEffectTable"><tbody><tr><td class="uploaded-data-empty">Loading Weather Metrics...</td></tr></tbody></table></div>
      <details><summary>Coverage and interpretation</summary><p id="weatherEffectEvidence"></p><p>Compact shows available weather measurements. Full evidence includes empty measurements, derived indicators and sales matches. Missing values remain unavailable; historical agreement does not establish forecast accuracy.</p></details>
    </section>
  </div>
`
