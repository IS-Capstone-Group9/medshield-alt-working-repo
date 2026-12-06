import { descriptivePortfolio } from './descriptive-products'
import { productAbcDistribution, productChartCurrency, productChartLabel } from './product-chart-view'
import { PRODUCT_COMMERCIAL_SCRIPT } from './product-commercial-runtime'

// Controls use listeners inside the dashboard execution closure.
export const PRODUCT_PRIORITIZATION_SCRIPT = PRODUCT_COMMERCIAL_SCRIPT + `const descriptivePortfolio = ${descriptivePortfolio.toString()};
const productAbcDistribution = ${productAbcDistribution.toString()};
const productChartLabel = ${productChartLabel.toString()};
const productChartCurrency = ${productChartCurrency.toString()};` + String.raw`
let productCohortPercent = 'all';
let productChartCount = 6;
let productCategory = 'All';
const productCategories = ['All', 'Medical', 'Non-Medical', 'Unclassified'];
let productBusinessCategory = 'All';
let productBusinessCategoryList = [];
let productExportRows = [];
let productTableSearch = '';
let productTablePage = 1;
let productTableScope = '';
let productTableSource = null;
let productTableHasSource = false;
let productTableBasisAvailable = false;
const productSalesGroupNames = { A: 'A · Largest contributors', B: 'B · Next contributors', C: 'C · Remaining contributors', Unclassified: 'Unclassified · Not grouped' };
const productSalesGroupColors = { A: '#0F2A44', B: '#0F8A84', C: '#7A8794', Unclassified: '#CBD5E1' };
const productSharePeso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });

function createProductCategorySelect(id) {
  const select = document.createElement('select'); select.id = id; select.className = 'topbar-select';
  productCategories.forEach(value => select.add(new Option(value === 'All' ? 'All categories' : value, value, false, value === productCategory)));
  select.onchange = () => { productCategory = select.value; renderProductPrioritizationTimeline(); };
  return select;
}

// Business Taxonomy v2 categories (the Sales by product category tiles), listed from the loaded rows
// in descending net sales. The Medical scope filter above stays a separate, coarser control.
function productBusinessCategoryOptions(rows) {
  const totals = new Map();
  rows.forEach(row => { const key = row.business_category || 'Not in catalog'; totals.set(key, (totals.get(key) || 0) + (Number(row.revenue) || 0)); });
  return [...totals].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(entry => entry[0]);
}

function fillProductBusinessCategorySelect(select) {
  const values = productBusinessCategory === 'All' || productBusinessCategoryList.includes(productBusinessCategory)
    ? productBusinessCategoryList : [...productBusinessCategoryList, productBusinessCategory];
  const signature = values.join('|');
  if (select.dataset.options !== signature) {
    select.replaceChildren(new Option('All product categories', 'All'), ...values.map(value => new Option(value, value)));
    select.dataset.options = signature;
  }
  select.value = productBusinessCategory;
}

function createProductBusinessCategorySelect(id) {
  const select = document.createElement('select'); select.id = id; select.className = 'topbar-select';
  fillProductBusinessCategorySelect(select);
  select.onchange = () => setProductBusinessCategory(select.value);
  return select;
}

// Called from the category tiles with resetScope so a tile never lands on an empty medical-scope intersection.
function setProductBusinessCategory(value, resetScope) {
  productBusinessCategory = typeof value === 'string' && value ? value : 'All';
  if (resetScope) productCategory = 'All';
  productTablePage = 1;
  renderProductPrioritizationTimeline();
}

function installProductClarityStyles() {
  if (document.getElementById('productClarityStyles')) return;
  const style = document.createElement('style'); style.id = 'productClarityStyles';
  style.textContent = '#page-products .product-table-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:12px 0}#page-products .product-table-controls input{min-width:0;max-width:100%;width:240px}#page-products #productTable{width:100%;min-width:0;table-layout:fixed}#page-products #productTable th,#page-products #productTable td{white-space:normal;overflow-wrap:anywhere;vertical-align:top}#page-products #productTable th:nth-child(1){width:7%}#page-products #productTable th:nth-child(2){width:25%}#page-products #productTable th:nth-child(3){width:17%}#page-products #productTable th:nth-child(4){width:15%}#page-products #productTable th:nth-child(5){width:18%}#page-products #productTable th:nth-child(6){width:18%}#page-products .product-catalog-evidence dl{display:block;margin:10px 0}#page-products .product-catalog-evidence dt{font-weight:600;margin-top:8px}#page-products .product-catalog-evidence dd{margin:2px 0;overflow-wrap:anywhere}#page-products .product-exact-values{margin:10px 0;padding-left:18px;font-size:12px;line-height:1.6;overflow-wrap:anywhere}#page-products #productConcentrationDetails{margin:16px 0;padding:14px;border:1px solid var(--border);border-radius:8px;background:var(--bg-surface)}#page-products #productConcentrationDetails>summary{cursor:pointer;font-weight:600}#page-products #productConcentrationDetails>.chart-card{margin-top:14px;min-width:0}@media(max-width:560px){#page-products #productTable th,#page-products #productTable td{font-size:10px;padding:7px 4px}#page-products .product-table-controls input{width:100%}#page-products #productTable .btn{font-size:10px;padding:6px 4px;white-space:normal}#page-products .product-analytical-layout{grid-template-columns:minmax(0,1fr)}#page-products .product-abc-stack{min-width:0}}';
  style.textContent += '#page-products #productTable .product-catalog-evidence{min-width:0;max-width:100%;text-align:left}#page-products #productTable td:nth-child(2),#page-products #productTable td:nth-child(5){text-align:left}@media(max-width:560px){#page-products #productTable thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}#page-products #productTable tbody{display:block}#page-products #productTable tbody tr{display:grid;grid-template-columns:minmax(0,1fr);margin-bottom:12px;border:1px solid var(--border);border-radius:6px}#page-products #productTable tbody td{display:grid;grid-template-columns:100px minmax(0,1fr);text-align:left;gap:8px;padding:8px;min-width:0}#page-products #productTable tbody td::before{content:attr(data-label);font-weight:600;color:var(--text-muted)}#page-products #productTable tbody td[colspan]{display:block}#page-products #productTable .product-catalog-evidence{width:100%}#page-products #productTable .product-catalog-evidence dl{max-height:none}}';
  document.head.append(style);
}

const productDirectValues = { id: 'productDirectValues', afterDatasetsDraw(chart) {
  const shareChart = chart.canvas.id === 'productAbcShareChart';
  const ctx = chart.ctx; ctx.save(); ctx.font = '12px ' + Chart.defaults.font.family; ctx.textBaseline = 'middle';
  chart.data.datasets.forEach((dataset, datasetIndex) => {
    if (!chart.isDatasetVisible(datasetIndex)) return;
    chart.getDatasetMeta(datasetIndex).data.forEach((bar, index) => {
      const value = dataset.data[index]; if (value == null || !Number.isFinite(Number(value)) || Number(value) === 0) return;
      if (shareChart) {
        const text = Number(value).toFixed(1) + '%';
        if (Math.abs(bar.x - bar.base) < ctx.measureText(text).width + 10) return;
        ctx.textAlign = 'center';
        ctx.fillStyle = datasetIndex === 3 ? '#1E293B' : '#FFFFFF';
        ctx.fillText(text, (bar.x + bar.base) / 2, bar.y);
      } else if (Number(value) > 0) {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#12384e';
        ctx.fillText(productChartCurrency(value), bar.x + 6, bar.y);
      }
    });
  }); ctx.restore();
} };

function renderProductPerformanceTable() {
  const table = document.getElementById('productTable'); if (!table) return;
  const query = productTableSearch.trim().toLocaleLowerCase();
  const workspace = document.getElementById('page-products')?.dataset.productWorkspace === 'true';
  const pageSize = workspace ? 5 : 10;
  const filtered = productExportRows.filter(row => !query || [row.name, ...row.aliases].some(value => String(value).toLocaleLowerCase().includes(query)));
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize)); productTablePage = Math.min(pages, Math.max(1, productTablePage));
  const start = (productTablePage - 1) * pageSize, displayed = filtered.slice(start, start + pageSize);
  const loading = !productTableHasSource && /^Loading/i.test(salesSectorsError || '');
  const status = document.getElementById('productTableStatus');
  if (status) status.textContent = filtered.length ? 'Showing ' + (start + 1) + '–' + (start + displayed.length) + ' of ' + filtered.length + (query ? ' matching names' : ' selected names') + '. Export includes all ' + productExportRows.length + ' selected names.' : loading ? 'Loading product sales…' : !productTableHasSource ? 'Product sales unavailable. No substitute figures shown.' : query ? 'No product names match this search. Export still includes the complete selected cohort.' : 'No observed product sales for the selected scope.';
  const previous = document.getElementById('productTablePrevious'), next = document.getElementById('productTableNext');
  if (previous) previous.disabled = productTablePage <= 1;
  if (next) next.disabled = productTablePage >= pages;
  table.replaceChildren();
  const caption = table.createCaption(); caption.className = 'sr-only'; caption.textContent = 'Selected product names ranked by positive sales. Search and paging affect only this table.';
  const head = table.createTHead().insertRow();
  const headings = workspace ? ['Rank','Product name','Net sales (₱)','Sales share (%)','Sales group','Details'] : ['Rank','Product name from sales records','Net sales (₱)','Share of positive amounts (%)','Sales group (ABC)','Details'];
  const numericColumns = [0, 2, 3];
  headings.forEach((text, index) => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = text;
    th.classList.toggle('num', numericColumns.includes(index));
    head.append(th);
  });
  table.setAttribute('aria-busy', String(loading));
  if (loading) {
    appendTableSkeletonRows(table, headings.length);
    return;
  }
  const body = table.createTBody();
  const money = value => Number(value).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const release = salesSectorsData?.source?.release || {};
  for (const row of displayed) {
    const tr = body.insertRow();
    [row.rank, row.name, money(row.revenue), productTableBasisAvailable && row.share != null ? row.share.toFixed(2) : 'Unavailable', productSalesGroupNames[row.abc] || productSalesGroupNames.Unclassified].forEach((value, index) => {
      const cell = tr.insertCell();
      cell.textContent = String(value);
      cell.dataset.label = headings[index];
      cell.classList.toggle('num', numericColumns.includes(index));
    });
    const cell = tr.insertCell(), details = document.createElement('details'), summary = document.createElement('summary');
    details.className = 'product-catalog-evidence'; summary.textContent = 'View evidence'; summary.setAttribute('aria-label', 'View evidence for ' + row.name); details.append(summary);
    cell.dataset.label = 'Details';
    const evidence = document.createElement('dl');
    evidence.tabIndex = 0;
    evidence.style.setProperty('outline-offset', '3px');
    for (const [name, value] of [
      ['Positive amounts', productTableBasisAvailable ? formatCurrency(row.positiveSales) : 'Unavailable: contribution basis does not reconcile'],
      ['Sales group', productSalesGroupNames[row.abc] || productSalesGroupNames.Unclassified],
      ['Negative adjustments', productTableBasisAvailable ? formatCurrency(row.returnsValue) : 'Unavailable: contribution basis does not reconcile'],
      ['Cumulative positive share', productTableBasisAvailable && row.cumulativeShare != null ? row.cumulativeShare.toFixed(2) + '%' : 'Unavailable'],
      ['Months with source records', row.observedMonths], ['Medical scope', row.metadata.category || 'Unclassified'], ['Product category', row.metadata.business_category || 'Not in catalog'],
      ['Product provenance', row.productEvidence], ['Reporting ID', row.id], ['Identity status', row.metadata.identity_status || 'needs_review'],
      ['Item kind', row.metadata.item_kind || 'unknown'], ['Catalog packaging', [row.metadata.packaging_unit,row.metadata.pack_count,row.metadata.contained_unit].filter(Boolean).join(' / ') || 'Unknown'],
      ['Quantity basis', row.quantity == null ? 'Unavailable' : 'Recorded quantity. Use scoped delivered-unit evidence for verified conversions.'],
      ['Dataset ID', release.dataset_id || 'Unavailable'], ['Fact version', release.fact_delta_version ?? 'Unavailable'], ['Transformation policy', release.policy_version || 'Unavailable'],
    ]) { const term = document.createElement('dt'); term.textContent = name; const description = document.createElement('dd'); description.textContent = String(value); evidence.append(term, description); }
    details.append(evidence);
    const limit = document.createElement('p'); limit.textContent = 'Negative adjustments are financial records, not verified physical returns. Months with records do not prove complete reporting or approved medicine demand.'; details.append(limit);
    const aliasesTitle = document.createElement('p'); aliasesTitle.textContent = row.aliases.length + ' original alias' + (row.aliases.length === 1 ? '' : 'es'); details.append(aliasesTitle);
    row.aliases.forEach(alias => { const value = document.createElement('p'); value.textContent = alias; details.append(value); });
    if (row.lineage.length) { const lineage = document.createElement('p'); lineage.textContent = 'Source-record lineage: ' + row.lineage.join('; '); details.append(lineage); }
    const inspect = document.createElement('button'); inspect.type = 'button'; inspect.className = 'btn btn-secondary'; inspect.textContent = 'Inspect records'; inspect.setAttribute('aria-label', 'Inspect records for ' + row.name); inspect.onclick = () => openDiagnosticDrilldown({ product_id: row.id, category: productCategory, label: row.name }); details.append(inspect);
    if (workspace) {
      const panel = document.createElement('section');
      panel.id = 'product-evidence-' + row.rank;
      panel.className = 'product-evidence-panel';
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', 'Evidence for ' + row.name);
      const title = document.createElement('h3'); title.textContent = 'Evidence for ' + row.name;
      panel.append(title);
      const technical = document.createElement('details'); technical.className = 'product-evidence-technical';
      const technicalTitle = document.createElement('summary'); technicalTitle.textContent = 'Technical details'; technical.append(technicalTitle);
      inspect.remove();
      // Keep the disclosure control in the compact product row; give its content all six columns.
      while (summary.nextSibling) technical.append(summary.nextSibling);
      for (const term of [...evidence.querySelectorAll('dt')]) {
        const description = term.nextElementSibling;
        const field = document.createElement('div');
        evidence.insertBefore(field, term); field.append(term, description);
      }
      const sales = document.createElement('dl'); sales.className = 'product-evidence-summary';
      for (const [name, value] of [
        ['Sales before adjustments', productTableBasisAvailable ? formatCurrency(row.positiveSales) : 'Unavailable'],
        ['Adjustments', productTableBasisAvailable ? formatCurrency(row.returnsValue) : 'Unavailable'],
        ['Months with recorded sales', row.observedMonths],
        ['Medical scope', row.metadata.category || 'Unclassified'], ['Product category', row.metadata.business_category || 'Not in catalog'],
      ]) {
        const field = document.createElement('div'), term = document.createElement('dt'), description = document.createElement('dd');
        term.textContent = name; description.textContent = String(value); field.append(term, description); sales.append(field);
      }
      panel.append(sales);
      const note = message => { const p = document.createElement('p'); p.className = 'product-evidence-note'; p.textContent = message; panel.append(p); };
      if (!row.metadata.identity_status || row.metadata.identity_status === 'needs_review') note('Product identity needs review.');
      if (row.quantity == null || !row.metadata.packaging_unit || !row.metadata.contained_unit) note('Pack quantities are unavailable; these figures show sales value.');
      if (!productTableBasisAvailable) note('Sales before adjustments and adjustments could not be reconciled.');
      note('Recorded months may be incomplete. Adjustments are financial entries; physical returns are unverified.');
      const otherNames = row.aliases.filter(alias => String(alias).trim().toLocaleLowerCase() !== String(row.name).trim().toLocaleLowerCase());
      if (otherNames.length) {
        const aliases = document.createElement('details'); aliases.className = 'product-evidence-aliases';
        const aliasesSummary = document.createElement('summary'); aliasesSummary.textContent = 'Other recorded names (' + otherNames.length + ')'; aliases.append(aliasesSummary);
        otherNames.forEach(alias => { const name = document.createElement('p'); name.textContent = alias; aliases.append(name); });
        panel.append(aliases);
      }
      panel.append(inspect, technical);
      const evidenceRow = document.createElement('tr'); evidenceRow.className = 'product-evidence-row';
      const evidenceCell = evidenceRow.insertCell(); evidenceCell.colSpan = headings.length; evidenceCell.append(panel);
      summary.setAttribute('aria-controls', panel.id); summary.setAttribute('aria-expanded', 'false');
      details.addEventListener('toggle', () => {
        if (!details.isConnected) return;
        summary.setAttribute('aria-expanded', String(details.open));
        if (details.open) tr.after(evidenceRow);
        else evidenceRow.remove();
      });
    }
    cell.append(details);
  }
  if (!displayed.length) { const cell = body.insertRow().insertCell(); cell.colSpan = 6; cell.textContent = status?.textContent || 'No observed product sales for the selected scope.'; }
}

function configureProductYearControls(pageName) {
  const filterBar = document.getElementById('filterBar');
  if (filterBar && pageName === 'products') filterBar.style.display = 'flex';
  const yearWrap = document.getElementById('singleYearWrap');
  if (yearWrap) yearWrap.style.display = 'none';
  const rangeWrap = document.getElementById('customDateRangeWrap');
  if (rangeWrap) rangeWrap.style.display = descriptivePeriod === 'custom' ? 'flex' : 'none';
  const compareWrap = document.getElementById('descriptiveComparisonWrap');
  const supportsComparison = pageName === 'overview' || pageName === 'revenue';
  if (compareWrap) compareWrap.style.display = supportsComparison ? 'inline-flex' : 'none';
  if (!supportsComparison) {
    comparisonMode = 'single';
    const select = document.getElementById('descriptiveComparisonSelect');
    if (select) select.value = 'single';
  }
}

function renderProductPrioritizationTimeline() {
  const page = document.getElementById('page-products');
  if (!page || !page.classList.contains('active')) return;
  installProductClarityStyles();
  page.querySelectorAll('[data-aggregate-scope]').forEach(node => node.remove());
  // The reference markup contains illustrative recommendation rows, not warehouse evidence.
  page.querySelectorAll('table').forEach(table => {
    // Panels installed by the runtime read the gateway; only the reference markup's sample tables are removed.
    if (table.closest('[data-abc-research], [data-runtime-panel]')) return;
    if (table.id !== 'productTable' && table.id !== 'productCommercialReviewTable') {
      const card = table.closest('.chart-card');
      if (card?.previousElementSibling?.classList.contains('section-title')) card.previousElementSibling.remove();
      (card || table).remove();
    }
  });
  const hasSource = Boolean(salesSectorsData && Array.isArray(salesSectorsData.rows));
  const loading = !hasSource && /^Loading/i.test(salesSectorsError || '');
  const source = hasSource ? salesSectorsData.rows : [];
  // Preserve the source grain. A monthly aggregate cannot satisfy a partial-month filter.
  let unboundedRows = 0;
  const rows = source.filter(row => {
    const period = String(row.period || String(row.date || '').slice(0, 7));
    if (descriptiveIsFuturePeriod(period) || !descriptivePeriodIncludes(row.date || period)) return false;
    if (descriptivePeriod === 'custom' && !row.date) {
      const monthEnd = new Date(Date.UTC(Number(period.slice(0, 4)), Number(period.slice(5, 7)), 0)).toISOString().slice(0, 10);
      if (period + '-01' < customDateStart || monthEnd > customDateEnd) { unboundedRows++; return false; }
    }
    return true;
  });
  productBusinessCategoryList = productBusinessCategoryOptions(rows);
  const result = descriptivePortfolio(rows, 'positive_sales_candidate', productCategory, productBusinessCategory);
  const selectionLabel = [productCategory === 'All' ? 'All scopes' : productCategory, productBusinessCategory === 'All' ? 'All product categories' : productBusinessCategory].join(' · ');
  const workspace = page.dataset.productWorkspace === 'true';
  page.dataset.productNameCount = hasSource ? String(result.products.length) : '';
  const rate = ['5', '10', '20'].includes(String(productCohortPercent)) ? Number(productCohortPercent) : 100;
  const count = Math.ceil(result.products.length * rate / 100);
  const cohort = result.products.slice(0, count);
  productExportRows = cohort;
  const tableScope = descriptivePeriodLabel() + '|' + productCategory + '|' + productBusinessCategory + '|' + productCohortPercent;
  if (productTableScope !== tableScope || productTableSource !== salesSectorsData) productTablePage = 1;
  productTableScope = tableScope; productTableSource = salesSectorsData;
  productTableHasSource = hasSource; productTableBasisAvailable = result.abcAvailable;
  // The chart previews the six leading names; the table and export keep the full selected cohort.
  const top = cohort.slice(0, productChartCount);
  const thresholdLabel = result.products.find(row => row.cumulativeShare != null && row.cumulativeShare >= 80);
  const returnLabels = result.products.filter(row => row.returnsValue < 0).length;
  let scope = document.getElementById('productPriorityScope');
  if (!scope) {
    scope = document.createElement('section'); scope.id = 'productPriorityScope';
    scope.style.cssText = 'margin-bottom:12px;font-size:13px;line-height:1.5';
    const guide = page.querySelector(':scope > [data-analytics-reading]');
    if (guide) guide.after(scope);
    else page.prepend(scope);
  }
  scope.replaceChildren();
  const finding = document.createElement('p'); finding.id = 'productFinding'; finding.className = 'analytical-finding';
  finding.textContent = loading ? 'Loading product sales…'
    : !hasSource ? 'Product sales unavailable. No substitute figures shown.'
    : !result.products.length ? 'No observed product sales in the selected period and category.'
      : result.missingContributionRows ? 'The product ranking is unavailable because sales and adjustments could not be reconciled.'
        : top[0]?.positiveSales > 0 ? top[0].name + ' leads with ' + (workspace ? productChartCurrency(top[0].positiveSales) : formatCurrency(top[0].positiveSales)) + ' in sales before adjustments.'
          : 'No positive sales in this selection.';
  const reviewPrompt = document.createElement('p'); reviewPrompt.id = 'productReviewPrompt'; reviewPrompt.className = 'analytical-review-prompt';
  reviewPrompt.textContent = loading ? 'Waiting for product sales from the warehouse…'
    : !hasSource ? 'Retry loading product sales when the warehouse connection is ready.'
    : !result.products.length ? 'Select a period with observed source records to review the portfolio.'
    : 'Before using this ranking for stock, check ' + (result.unresolvedCount ? result.unresolvedCount + ' product names not yet matched to a verified item' : 'that product names match real items')
      + (returnLabels ? ' and ' + returnLabels + ' products with returns or adjustments' : '') + '.';
  const note = document.createElement('p');
  const summaryNote = document.createElement('p');
  summaryNote.hidden = !hasSource;
  summaryNote.textContent = !hasSource ? '' : descriptivePeriodLabel() + ' · ' + selectionLabel + ' · Recorded net sales: ' + formatCurrency(result.revenue) + ' across ' + result.products.length + ' names.';
  note.textContent = loading ? 'Loading product sales… No observed sales total can be reported until loading completes.'
    : !hasSource ? 'Product sales unavailable. No observed sales total can be reported without live warehouse records.' : descriptivePeriodLabel() + ' · Candidate source labels; medicine identities and pack conversions require review. '
    + selectionLabel + '; services remain in financial totals. Unresolved identity: ' + result.unresolvedCount + ' groups, ' + formatCurrency(result.unresolvedRevenue) + '. ' + 'Recorded net sales: ' + formatCurrency(result.revenue) + ' across ' + result.products.length + ' names. '
    + result.estimatedRows + ' gap-estimated rows excluded. '
    + (salesSectorsData?.source?.release?.original_itemized ? '' : 'Historical contract/product allocations may still be present in this candidate source. ')
    + (unboundedRows ? unboundedRows + ' monthly rows cannot be assigned to the exact requested dates and are excluded; select whole months. ' : '')
    + (result.unavailableRows ? result.unavailableRows + ' rows have unavailable revenue. ' : '')
    + 'ABC policy candidate — CEO approval pending. Positive eligible sales basis: ' + formatCurrency(result.contributionTotal) + '. Negative adjustments remain in net sales; they do not establish physical stock returns. '
    + (result.abcAvailable ? 'Candidate ABC: A includes the label reaching 80% of positive sales; B includes subsequent labels through the one reaching 95%; C is the remainder. Full selected population before cohort filtering.'
      : 'ABC unavailable: a reconciled positive-sales contribution basis is required.');
  const label = document.createElement('label'); label.htmlFor = 'productCohortSelect'; label.textContent = 'Products to include ';
  const select = document.createElement('select'); select.id = 'productCohortSelect'; select.className = 'topbar-select';
  for (const [value, text] of [['5','Top 5% of labels'],['10','Top 10% of labels'],['20','Top 20% of labels'],['all','All labels']]) {
    const label = workspace ? value === 'all' ? 'All product names' : 'Top ' + value + '% of product names' : text;
    select.add(new Option(label, value, false, String(productCohortPercent) === value));
  }
  select.onchange = () => setProductCohort(select.value);
  const exportButton = document.getElementById('productPriorityExport') || document.createElement('button'); exportButton.id = 'productPriorityExport'; exportButton.type = 'button'; exportButton.className = 'btn btn-secondary';
  exportButton.textContent = 'Export selected rows'; exportButton.onclick = exportProductPriorityCSV;
  exportButton.disabled = !hasSource || !productExportRows.length;
  const displayNote = document.createElement('p'); displayNote.id = 'productDisplayScope'; displayNote.hidden = !hasSource; displayNote.textContent = 'Ranking: top ' + top.length + ' of ' + cohort.length + ' selected names. Sales groups: all ' + result.products.length + ' names in this period and category. Pareto and export include the complete selected cohort. Search and 20-row paging affect only the table.';
  const readCue = document.createElement('p'); readCue.id = 'productSalesReadCue'; readCue.textContent = 'Positive amounts plus signed negative adjustments give net sales. Negative adjustments are financial records, not verified physical returns.';
  const categoryLabel = document.createElement('label'); categoryLabel.htmlFor = 'productCategorySelect'; categoryLabel.textContent = 'Medical scope ';
  const categorySelect = createProductCategorySelect('productCategorySelect');
  const businessLabel = document.createElement('label'); businessLabel.htmlFor = 'productBusinessCategorySelect'; businessLabel.textContent = 'Product category ';
  const businessSelect = createProductBusinessCategorySelect('productBusinessCategorySelect');
  const controls = document.createElement('div');
  controls.className = 'product-ranking-controls';
  categoryLabel.append(categorySelect);
  businessLabel.append(businessSelect);
  label.append(select);
  controls.append(businessLabel, categoryLabel, label);
  const exportHost = workspace && document.getElementById('productNativeExports');
  (exportHost || controls).append(exportButton);
  if (exportHost) exportButton.tabIndex = -1;
  const evidenceDetails = document.createElement('details');
  const evidenceSummary = document.createElement('summary'); evidenceSummary.textContent = 'Evidence, ABC method and display limits';
  evidenceDetails.append(evidenceSummary, note);
  evidenceDetails.append(readCue, displayNote, reviewPrompt);
  const limits = document.createElement('p'); limits.id = 'productPublicationLimits';
  limits.textContent = 'Product-region recommendations are not published. Product identity, clinical classification, disease effects, inventory and procurement require separate validated evidence.';
  evidenceDetails.append(limits);
  controls.append(evidenceDetails);
  // When the page has a product filter group in the shared filter panel, the product controls live there.
  const productFilterSlot = document.getElementById('productFilterControls');
  if (productFilterSlot) productFilterSlot.replaceChildren(businessLabel, categoryLabel, label);
  scope.append(summaryNote, finding, controls);
  // Lead with the ranking. The class distribution is supporting evidence.
  let analyticalLayout = document.getElementById('productAnalyticalLayout');
  if (!analyticalLayout) {
    analyticalLayout = document.createElement('section'); analyticalLayout.id = 'productAnalyticalLayout';
    analyticalLayout.className = 'product-analytical-layout'; analyticalLayout.setAttribute('aria-label', 'Product ranking and ABC concentration');
    scope.after(analyticalLayout);
  }
  const rankingCard = document.getElementById('productBarChart')?.closest('.chart-card');
  if (workspace && rankingCard && !document.getElementById('productChartCountSelect')) {
    const label = document.createElement('label'); label.id = 'productChartCountLabel'; label.textContent = 'Show';
    const select = document.createElement('select'); select.id = 'productChartCountSelect'; select.setAttribute('aria-label', 'Number of leading products');
    [6,3].forEach(count => select.add(new Option('Top ' + count, String(count), false, count === productChartCount)));
    select.addEventListener('change', () => { productChartCount = Number(select.value); renderProductPrioritizationTimeline(); });
    label.append(select); rankingCard.querySelector('.chart-header')?.append(label);
  }
  const abcCard = document.getElementById('abcChart')?.closest('.chart-card');
  const previousGrid = rankingCard?.closest('.chart-grid-2');
  if (rankingCard && rankingCard.parentElement !== analyticalLayout) analyticalLayout.append(rankingCard);
  if (rankingCard && scope.parentElement !== rankingCard) rankingCard.querySelector('.chart-header')?.after(scope);
  let concentration = document.getElementById('productConcentrationDetails');
  if (!concentration) {
    concentration = document.createElement('details'); concentration.id = 'productConcentrationDetails';
    const summary = document.createElement('summary'); summary.textContent = 'Product sales concentration';
    const comparison = document.createElement('details'); comparison.id = 'productConcentrationComparison'; comparison.className = 'chart-method';
    const comparisonTitle = document.createElement('summary'); comparisonTitle.textContent = 'Compare sales and product counts';
    comparison.append(comparisonTitle);
    comparison.addEventListener('toggle', () => {
      if (comparison.open && concentration.open) requestAnimationFrame(() => ['productAbcShareChart', 'abcChart', 'paretoCurveChart'].forEach(id => Chart.getChart(id)?.resize()));
    });
    concentration.append(summary, comparison);
    concentration.addEventListener('toggle', () => {
      if (!concentration.open) return;
      requestAnimationFrame(() => {
        Chart.getChart('productAbcDonutChart')?.resize();
        if (comparison.open) ['productAbcShareChart', 'abcChart', 'paretoCurveChart'].forEach(id => Chart.getChart(id)?.resize());
      });
    });
    analyticalLayout.after(concentration);
  }
  const comparison = document.getElementById('productConcentrationComparison');
  if (abcCard && abcCard.parentElement !== comparison) comparison.append(abcCard);
  const paretoCard = document.getElementById('paretoCurveChart')?.closest('.chart-card');
  if (paretoCard && paretoCard.parentElement !== comparison) comparison.append(paretoCard);
  const bubbleCard = document.getElementById('productBubbleChart')?.closest('.chart-card');
  const bubbleGrid = bubbleCard?.parentElement;
  if (bubbleCard && bubbleGrid !== concentration) concentration.append(bubbleCard);
  if (bubbleGrid?.classList.contains('chart-grid-2') && !bubbleGrid.children.length) bubbleGrid.remove();
  if (previousGrid && !previousGrid.children.length) previousGrid.remove();
  const setTitle = (id, heading, sub, fullNote) => {
    const card = document.getElementById(id)?.closest('.chart-card');
    const title = card?.querySelector('.chart-title');
    if (title) title.textContent = heading;
    card?.querySelectorAll('.chart-subtitle').forEach(subtitle => { subtitle.textContent = sub; });
    const badge = card?.querySelector('.chart-badge'); if (badge) badge.textContent = 'Candidate';
    if (card) {
      let details = card.querySelector('[data-product-chart-notes]');
      if (!fullNote) { details?.remove(); return; }
      if (!details) { details = document.createElement('details'); details.dataset.productChartNotes = ''; card.append(details); }
      const summary = document.createElement('summary'); summary.textContent = 'Chart notes';
      const body = document.createElement('p'); body.textContent = fullNote;
      details.replaceChildren(summary, body);
    }
  };
  const options = { responsive: true, maintainAspectRatio: false, animation: false, plugins: { legend: { labels: { usePointStyle: true, boxWidth: 8, padding: 12 } } } };
  const chart = (id, config, hasValues = result.products.length > 0) => {
    const canvas = document.getElementById(id); if (!canvas) return;
    canvas.style.minHeight = '0';
    canvas.style.maxWidth = '100%';
    canvas.setAttribute('role', 'img');
    const chartNames = { abcChart: 'Candidate ABC source-label counts for the selected period and category', paretoCurveChart: 'Cumulative positive-sales share across the selected product cohort', productBubbleChart: 'Net sales and months with source records for top product labels' };
    if (chartNames[id]) canvas.setAttribute('aria-label', chartNames[id]);
    const old = Chart.getChart(canvas); if (old) old.destroy();
    const wrap = canvas.closest('.chart-wrap');
    if (wrap) {
      wrap.classList.toggle('skeleton', loading);
      wrap.hidden = !loading && !hasValues;
    }
    if (!hasValues) return;
    new Chart(canvas, config);
    if (wrap) wrap.dataset.state = 'ready';
  };
  const barCanvas = document.getElementById('productBarChart');
  const barWrap = barCanvas?.closest('.chart-wrap');
  barWrap?.classList.add('product-ranking-plot');
  const rankingAvailable = top.length > 0 && !result.missingContributionRows;
  let rankingList = document.getElementById('productRankingList');
  if (!rankingList && barWrap) {
    rankingList = document.createElement('ol'); rankingList.id = 'productRankingList';
    rankingList.className = 'product-ranking-list';
    rankingList.setAttribute('aria-label', 'Top products ranked by positive sales');
    barWrap.after(rankingList);
  }
  if (rankingList) {
    rankingList.hidden = !rankingAvailable;
    rankingList.replaceChildren(...(rankingAvailable ? top.map(row => {
      const item = document.createElement('li');
      const name = document.createElement('strong'); name.textContent = row.name;
      const amounts = document.createElement('small');
      const netSales = 'Net sales ' + productChartCurrency(row.revenue);
      amounts.textContent = row.returnsValue === 0 ? netSales : 'Positive ' + productChartCurrency(row.positiveSales)
        + ' · Adjustments ' + productChartCurrency(row.returnsValue) + ' · ' + netSales;
      item.append(name, amounts);
      return item;
    }) : []));
  }
  const compact = (barWrap?.clientWidth || page.clientWidth) < 560;
  const tooltipWidth = compact ? 34 : 64;
  const barLow = Math.min(0, ...top.map(row => row.returnsValue));
  const barHigh = Math.max(0, ...top.map(row => row.positiveSales));
  const hasNegativeAdjustments = !result.missingContributionRows && top.some(row => row.returnsValue < 0);
  if (barCanvas) barCanvas.setAttribute('aria-label', 'Top ' + top.length + ' product names: ' + (workspace ? 'sales before adjustments' : 'positive amounts') + (hasNegativeAdjustments ? (workspace ? ' and adjustments' : ' and negative adjustments') : '') + '. Exact values follow the chart.');
  // Horizontal bar chart — product names as readable left-side row labels
  chart('productBarChart', {
    type: 'bar',
    data: {
      labels: top.map(row => row.name),
      datasets: [
        { label: workspace ? 'Sales before adjustments (₱)' : 'Positive amounts (₱)', data: top.map(row => result.missingContributionRows ? null : row.positiveSales), backgroundColor: top.map((row, index) => index === 0 ? '#0F2A44' : '#5B7FA6'), borderRadius: 3, maxBarThickness: 25 },
        ...(hasNegativeAdjustments ? [{ label: workspace ? 'Adjustments (₱)' : 'Negative adjustments (₱)', data: top.map(row => row.returnsValue), backgroundColor: '#C0392B', borderRadius: 3, maxBarThickness: 25 }] : [])
      ]
    },
    plugins: [productDirectValues],
    options: {
      ...options,
      indexAxis: 'y',
      layout: { padding: { right: 64 } },
      onClick: (event, elements) => {
        const row = top[elements[0]?.index];
        if (row && !result.missingContributionRows) openDiagnosticDrilldown({ product_id: row.id, category: productCategory, label: row.name });
      },
      plugins: { ...options.plugins, tooltip: { callbacks: {
        title: contexts => productChartLabel(contexts[0]?.label || '', tooltipWidth, Number.MAX_SAFE_INTEGER),
        label: context => context.dataset.label + ': ' + formatCurrency(Number(context.raw))
      } } },
      scales: {
        x: { beginAtZero: true, stacked: true, min: context => hasNegativeAdjustments && context.chart.isDatasetVisible(1) ? barLow * 1.08 : 0, max: barHigh > 0 ? barHigh * 1.08 : barLow < 0 ? 0 : 1, ticks: { callback: productChartCurrency, maxTicksLimit: compact ? 4 : 6 }, grid: { display: true }, title: { display: true, text: 'Sales value (₱)' } },
        y: { stacked: true, ticks: { autoSkip: false, callback: function(value) { return productChartLabel(this.getLabelForValue(value), this.chart.width < 560 ? 20 : 34); } }, grid: { display: false } }
      }
    }
  }, rankingAvailable);
  const adjustmentNames = top.filter(row => row.returnsValue < 0).length;
  const rankingStatus = loading ? 'Loading product sales…'
    : !hasSource ? 'Product ranking unavailable.'
    : result.missingContributionRows ? 'Positive sales and adjustments could not be reconciled.'
    : !top.length ? 'No product sales in this selection.'
    : 'Top ' + top.length + (workspace ? ' products' : ' names') + ' · ' + (adjustmentNames ? adjustmentNames + (adjustmentNames === 1 ? ' has' : ' have') + ' negative adjustments' : 'No negative adjustments among these names');
  setTitle('productBarChart', 'Top products by sales', rankingStatus, 'Up to 6 names from the selected group. Positive amounts plus signed adjustments give net sales. Source identities require review.');
  let salesValues = document.getElementById('productSalesValues');
  if (!salesValues) {
    const details = document.createElement('details'); details.id = 'productExactAmounts'; details.className = 'chart-method';
    const summary = document.createElement('summary'); summary.textContent = 'Exact amounts and negative adjustments'; details.append(summary);
    salesValues = document.createElement('ul'); salesValues.id = 'productSalesValues'; salesValues.className = 'product-exact-values'; details.append(salesValues); rankingCard?.append(details);
  }
  salesValues.replaceChildren();
  top.forEach(row => { const item = document.createElement('li'); item.textContent = row.name + ': ' + (result.missingContributionRows ? 'positive amounts and adjustments unavailable' : 'positive ' + formatCurrency(row.positiveSales) + ', negative adjustments ' + formatCurrency(row.returnsValue)) + ', net sales ' + formatCurrency(row.revenue) + '.'; salesValues.append(item); });
  if (workspace) {
    salesValues.parentElement.querySelectorAll('[data-product-evidence]').forEach(element => element.remove());
    for (const element of [note, readCue, displayNote, reviewPrompt, limits]) { element.dataset.productEvidence = ''; salesValues.parentElement.append(element); }
  }
  barCanvas?.setAttribute('aria-describedby', 'productSalesReadCue productSalesValues');
  const classes = result.abcAvailable ? ['A','B','C','Unclassified'] : ['Unclassified'];
  chart('abcChart', { type: 'bar', data: { labels: classes.map(code => productSalesGroupNames[code]), datasets: [{ label: 'Product names', data: classes.map(code => result.products.filter(row => row.abc === code).length), backgroundColor: ['#1E3A5F','#D97706','#64748B','#CBD5E1'] }] }, options: { ...options, scales: { x: { ticks: { callback: function(value) { return classes[value]; } } }, y: { beginAtZero: true, ticks: { precision: 0 } } } } });
  const classShares = classes.map(code => code + ': ' + (result.contributionTotal > 0 ? (result.products.filter(row => row.abc === code).reduce((sum,row) => sum + row.positiveSales, 0) / result.contributionTotal * 100).toFixed(1) + '%' : 'unavailable')).join('; ');
  setTitle('abcChart', 'Candidate ABC — label counts', 'Full selected population · source-label counts.', result.abcAvailable ? 'Positive-sales shares: ' + classShares + '. The label reaching each cutoff stays in its starting class; the largest positive seller is always A. Publication approval pending.' : 'Classification held until the revenue basis is suitable; all labels shown as Unclassified.');
  const distribution = productAbcDistribution(result);
  const positiveGroups = distribution.groups.filter(group => group.positiveSales > 0);
  const showDonut = positiveGroups.length > 1;
  let shareCard = document.getElementById('productAbcShareCard');
  if (!shareCard) {
    shareCard = document.createElement('section'); shareCard.id = 'productAbcShareCard'; shareCard.className = 'chart-card';
    shareCard.setAttribute('aria-labelledby', 'productAbcShareTitle');
    shareCard.innerHTML = '<h3 id="productAbcShareTitle" class="chart-title">How sales are spread</h3>'
      + '<p id="productAbcShareScope" class="chart-subtitle"></p><p id="productAbcShareStatus" class="chart-subtitle" role="status"></p>'
      + '<div id="productAbcDonutVisual" class="product-share-visual" hidden>'
      + '<div class="product-share-donut"><canvas id="productAbcDonutChart" aria-label="Share of positive sales by ABC group" aria-describedby="productAbcShareScope productSalesGroupKey"></canvas>'
      + '<div class="product-share-total"><strong id="productAbcShareTotal"></strong><span>Positive sales</span></div></div>'
      + '<ul id="productSalesGroupKey" role="list"></ul></div>'
      + '<details id="productAbcShareValues" class="chart-method"></details>';
    const comparisonPlot = document.createElement('div');
    comparisonPlot.className = 'chart-wrap';
    comparisonPlot.dataset.chartSize = 'small';
    comparisonPlot.innerHTML = '<canvas id="productAbcShareChart" aria-label="ABC positive-sales share compared with product-name share" aria-describedby="productAbcShareScope productAbcShareValues"></canvas>';
    comparison.querySelector('summary').after(comparisonPlot);
  }
  // The workspace shows the full-population sales/name comparison; other consumers keep the donut.
  if (shareCard.parentElement !== analyticalLayout) analyticalLayout.append(shareCard);
  const shareCategory = productCategory === 'All' ? 'All categories' : productCategory + ' category';
  document.getElementById('productAbcShareScope').textContent = descriptivePeriodLabel() + ' · ' + shareCategory + ' · Candidate ABC';
  const shareStatus = document.getElementById('productAbcShareStatus');
  shareStatus.textContent = loading ? 'Loading product sales…'
    : !hasSource ? 'Positive-sales share unavailable.'
    : !distribution.salesAvailable ? distribution.reason.replace('source labels', 'product names').replace('returns', 'negative adjustments')
    : showDonut ? 'Positive sales before adjustments · All matching products'
    : positiveGroups.length === 1 ? 'All positive sales in group ' + positiveGroups[0].code + ' · ' + productSharePeso.format(distribution.positiveTotal)
    : 'No positive sales in this selection.';
  const showGroups = workspace ? distribution.salesAvailable && distribution.population > 0 : showDonut;
  document.getElementById('productAbcDonutVisual').hidden = !showGroups;
  document.getElementById('productAbcShareTotal').textContent = showDonut ? productChartCurrency(distribution.positiveTotal) : '';
  const sharePercent = value => value > 0 && value < 0.05 ? '<0.1%' : value.toFixed(1) + '%';
  const shareKey = document.getElementById('productSalesGroupKey');
  shareKey.replaceChildren(...(showGroups ? positiveGroups.map(group => {
    const item = document.createElement('li');
    item.dataset.group = group.code;
    const swatch = document.createElement('span');
    swatch.className = 'product-share-swatch';
    swatch.style.backgroundColor = productSalesGroupColors[group.code];
    swatch.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'product-share-label';
    label.textContent = productSalesGroupNames[group.code];
    const counts = document.createElement('small'); counts.className = 'product-share-meta'; counts.style.display = 'block';
    counts.textContent = productChartCurrency(group.positiveSales) + ' · ' + group.labels.toLocaleString('en-PH') + ' names' + (workspace ? ' · ' + sharePercent(group.labelShare) + ' of names' : ''); label.append(counts);
    const value = document.createElement('strong');
    value.textContent = sharePercent(group.salesShare);
    item.append(swatch, label, value);
    return item;
  }) : []));
  if (workspace) {
    let spreadFinding = document.getElementById('productSpreadFinding');
    let shareBasis = document.getElementById('productShareBasis');
    if (!spreadFinding) { spreadFinding = document.createElement('p'); spreadFinding.id = 'productSpreadFinding'; spreadFinding.setAttribute('aria-live', 'polite'); shareStatus.after(spreadFinding); }
    if (!shareBasis) { shareBasis = document.createElement('p'); shareBasis.id = 'productShareBasis'; shareCard.querySelector('#productAbcShareValues').before(shareBasis); }
    const a = distribution.groups.find(group => group.code === 'A');
    spreadFinding.replaceChildren();
    spreadFinding.hidden = !distribution.salesAvailable;
    if (distribution.salesAvailable && a?.labels) {
      const count = document.createElement('strong'), contribution = document.createElement('span');
      count.textContent = a.labels.toLocaleString('en-PH') + (a.labels === 1 ? ' product name' : ' product names');
      contribution.textContent = (a.labels === 1 ? 'contributes ' : 'contribute ') + sharePercent(a.salesShare) + ' of sales before adjustments.';
      spreadFinding.append(count, document.createTextNode(' '), contribution);
    }
    if (distribution.salesAvailable) shareStatus.textContent = 'Sales groups · ' + distribution.population.toLocaleString('en-PH') + ' recorded names · Candidate';
    shareBasis.textContent = distribution.salesAvailable ? productChartCurrency(distribution.positiveTotal) + ' · Sales before adjustments' + (distribution.groups[3].labels ? ' · ' + distribution.groups[3].labels + ' names not grouped' : '') : '';
    const comparisonPlot = document.getElementById('productAbcShareChart')?.parentElement;
    if (comparisonPlot && comparisonPlot.parentElement !== shareCard) { comparisonPlot.classList.add('pp-share-chart'); spreadFinding.after(comparisonPlot); }
  }
  chart('productAbcDonutChart', {
    type: 'doughnut',
    data: {
      labels: positiveGroups.map(group => productSalesGroupNames[group.code]),
      datasets: [{
        data: positiveGroups.map(group => group.positiveSales),
        backgroundColor: positiveGroups.map(group => productSalesGroupColors[group.code]),
        borderColor: getComputedStyle(shareCard).getPropertyValue('--bg-surface').trim() || '#fff',
        borderWidth: 2,
      }]
    },
    options: { ...options, cutout: '68%', plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: context => productSharePeso.format(context.raw) + ' · ' + sharePercent(positiveGroups[context.dataIndex].salesShare) } },
    } },
  }, showDonut && !workspace);
  const shareValues = document.getElementById('productAbcShareValues');
  const shareSummary = document.createElement('summary'); shareSummary.textContent = 'Exact shares and method';
  shareValues.replaceChildren(shareSummary);
  shareValues.hidden = !hasSource || !distribution.population;
  comparison.hidden = shareValues.hidden;
  if (distribution.salesAvailable) {
    const total = document.createElement('p');
    total.textContent = 'Total positive sales · ' + productSharePeso.format(distribution.positiveTotal);
    shareValues.append(total);
  }
  distribution.groups.forEach(group => {
    const line = document.createElement('p');
    line.textContent = productSalesGroupNames[group.code] + ' · ' + group.labels + ' names (' + (group.labelShare == null ? 'share unavailable' : sharePercent(group.labelShare) + ' of names') + ') · ' + (group.salesShare == null ? 'Positive-sales share unavailable' : productSharePeso.format(group.positiveSales) + ' · ' + sharePercent(group.salesShare) + ' of positive sales');
    shareValues.append(line);
  });
  const shareBasis = document.createElement('p');
  shareBasis.textContent = 'Sales shares divide each ABC class’s positive amounts by all selected positive amounts. Name shares divide its count by every selected name, including zero-sales and adjustment-only Unclassified names. Category and period apply before these denominators; Top 5/10/20% does not change them. Negative adjustments remain separate from positive amounts. An unavailable sales basis is left blank. A starts below 80% cumulative contribution; B starts from 80% to below 95%; C starts from 95%. A name crossing a cutoff stays in its starting class.';
  shareValues.append(shareBasis);
  chart('productAbcShareChart', {
    type: 'bar',
    data: {
      labels: workspace ? ['Sales value', 'Product names'] : ['Positive amounts', 'Product names'],
      datasets: distribution.groups.map(group => ({
        label: productSalesGroupNames[group.code], data: [group.salesShare, group.labelShare], backgroundColor: productSalesGroupColors[group.code], maxBarThickness: 42
      }))
    },
    plugins: [productDirectValues],
    options: {
      ...options, indexAxis: 'y',
      plugins: { ...options.plugins, legend: { display: !workspace }, tooltip: { callbacks: { label: context => {
        const group = distribution.groups[context.datasetIndex];
        return group.code + ': ' + Number(context.raw).toFixed(1) + '%' + (context.dataIndex === 0 ? ' · ' + formatCurrency(group.positiveSales) : ' · ' + group.labels + ' labels');
      } } } },
      scales: {
        x: { stacked: true, min: 0, max: 100, ticks: { callback: value => value + '%', stepSize: 25 }, title: { display: true, text: workspace ? 'Share of the total (%)' : 'Share of each full-population total (%)' } },
        y: { stacked: true, grid: { display: false } }
      }
    }
  });
  chart('productBubbleChart', { type: 'scatter', data: { datasets: [{ label: 'Net sales and observed coverage', data: top.map(row => ({ x: row.revenue, y: row.observedMonths, name: row.name })), backgroundColor: '#1E3A5F' }] }, options: { ...options, plugins: { ...options.plugins, tooltip: { callbacks: { title: contexts => productChartLabel(contexts[0]?.raw.name || '', tooltipWidth, Number.MAX_SAFE_INTEGER), label: context => formatCurrency(context.raw.x) + ' net sales · ' + context.raw.y + ' observed months' } } }, scales: { x: { title: { display: true, text: 'Observed net sales (₱)' }, ticks: { callback: productChartCurrency, maxTicksLimit: compact ? 4 : 5 } }, y: { beginAtZero: true, ticks: { precision: 0 }, title: { display: true, text: 'Months with source records' } } } } });
  setTitle('productBubbleChart', 'Sales value and months with records', 'Top ' + top.length + ' labels · net sales versus months with records.', 'Months with source records describe sales activity, not reporting completeness or clinical priority. Up to 10 positive-sales-ranked labels in the selected cohort; hover for full names.');
  descriptiveOptionalChart('productBubbleChart', 'Inspect recurring versus occasional sellers');
  chart('paretoCurveChart', {
    type: 'line',
    data: {
      labels: cohort.map(row => row.rank),
      datasets: [
        { label: 'Cumulative positive sales (%)', data: cohort.map(row => row.cumulativeShare), borderColor: '#D97706', borderWidth: 2.5, pointRadius: 0, spanGaps: false },
        { label: '80% positive-sales reference', data: cohort.map(() => 80), borderColor: '#1E3A5F', borderDash: [6, 4], borderWidth: 1.5, pointRadius: 0 },
        { label: '95% positive-sales reference', data: cohort.map(() => 95), borderColor: '#64748B', borderDash: [4, 4], borderWidth: 1.5, pointRadius: 0 }
      ]
    },
    options: {
      ...options,
      plugins: { ...options.plugins, tooltip: { callbacks: {
        title: contexts => 'Positive-sales rank ' + contexts[0]?.label,
        beforeBody: contexts => productChartLabel(cohort[contexts[0]?.dataIndex]?.name || '', tooltipWidth, Number.MAX_SAFE_INTEGER),
        label: context => context.dataset.label + ': ' + (context.raw == null ? 'Unavailable' : Number(context.raw).toFixed(1) + '%')
      } } },
      scales: {
        x: { title: { display: true, text: 'Positive sales rank' }, ticks: { maxTicksLimit: 10, autoSkip: true } },
        y: { min: 0, max: 100, title: { display: true, text: 'Cumulative share of full population (%)' }, ticks: { callback: value => value + '%' } }
      }
    }
  });
  setTitle('paretoCurveChart', 'Cumulative positive-sales share', result.abcAvailable ? (thresholdLabel ? thresholdLabel.rank + (thresholdLabel.rank === 1 ? ' label reaches' : ' labels reach') + ' 80% of positive sales.' : 'Full-population positive-sales denominator.') : 'Unavailable while ABC revenue basis is unresolved.', 'The complete selected cohort is plotted against the full-population denominator; a smaller cohort may stop below 80%. The label reaching each threshold stays in its starting ABC class. Hover for the full source label at each rank.');
  const table = document.getElementById('productTable');
  if (table) {
    if (!table.parentElement.hasAttribute('data-product-scroll')) {
      const wrap = document.createElement('div'); wrap.dataset.productScroll = '';
      wrap.style.cssText = 'max-height:560px;overflow:auto';
      wrap.setAttribute('tabindex', '0'); wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'Scrollable product sales table');
      table.parentElement.insertBefore(wrap, table); wrap.append(table);
    }
    const card = table.closest('.chart-card');
    if (card && !document.getElementById('productTableSearch')) {
      const controls = document.createElement('div'); controls.className = 'product-table-controls';
      const categoryLabel = document.createElement('label'); categoryLabel.htmlFor = 'productTableCategorySelect'; categoryLabel.textContent = 'Medical scope';
      const categorySelect = createProductCategorySelect('productTableCategorySelect');
      categorySelect.setAttribute('aria-describedby', 'productTableCategoryHelp');
      const businessLabel = document.createElement('label'); businessLabel.htmlFor = 'productTableBusinessCategorySelect'; businessLabel.textContent = 'Product category';
      const businessSelect = createProductBusinessCategorySelect('productTableBusinessCategorySelect');
      businessSelect.setAttribute('aria-describedby', 'productTableCategoryHelp');
      const label = document.createElement('label'); label.htmlFor = 'productTableSearch'; label.textContent = 'Search product names';
      const search = document.createElement('input'); search.id = 'productTableSearch'; search.type = 'search'; search.className = 'topbar-select'; search.placeholder = 'Name or original source label'; search.value = productTableSearch;
      search.addEventListener('input', () => { productTableSearch = search.value; productTablePage = 1; renderProductPerformanceTable(); });
      const previous = document.createElement('button'); previous.id = 'productTablePrevious'; previous.type = 'button'; previous.className = 'btn btn-secondary'; previous.textContent = 'Previous'; previous.setAttribute('aria-label', 'Previous product page'); previous.addEventListener('click', () => { productTablePage--; renderProductPerformanceTable(); });
      const next = document.createElement('button'); next.id = 'productTableNext'; next.type = 'button'; next.className = 'btn btn-secondary'; next.textContent = 'Next'; next.setAttribute('aria-label', 'Next product page'); next.addEventListener('click', () => { productTablePage++; renderProductPerformanceTable(); });
      const status = document.createElement('p'); status.id = 'productTableStatus'; status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
      const categoryHelp = document.createElement('p'); categoryHelp.id = 'productTableCategoryHelp'; categoryHelp.className = 'pp-note'; categoryHelp.textContent = 'Product category uses the same categories as Sales by product category; Medical scope is the broader medical / non-medical split. Both filter the sales summary, records and their export. Search narrows this table.';
      controls.append(label, search, businessLabel, businessSelect, categoryLabel, categorySelect, previous, next); table.parentElement.before(controls, categoryHelp, status);
    }
    const tableCategory = document.getElementById('productTableCategorySelect');
    if (tableCategory) tableCategory.value = productCategory;
    const tableBusiness = document.getElementById('productTableBusinessCategorySelect');
    if (tableBusiness) fillProductBusinessCategorySelect(tableBusiness);
    card?.querySelectorAll('.chart-subtitle').forEach(sub => { sub.textContent = 'Search this table; export includes the full selected cohort.'; });
    renderProductPerformanceTable();
  }
  const insight = page.querySelector('.dss-insight-card');
  if (insight) insight.remove();
  const tableCard = table?.closest('.chart-card');
  let lookup = document.getElementById('productLookupDetails');
  if (tableCard && !lookup) {
    lookup = document.createElement('details'); lookup.id = 'productLookupDetails'; lookup.className = 'dashboard-supporting-evidence';
    const summary = document.createElement('summary'); summary.textContent = 'Search products and exact sales';
    lookup.append(summary, tableCard);
  }
  // The workspace owns the connected records panel; moving it out and back drops keyboard focus.
  if (lookup && (!workspace || !page.contains(lookup)) && analyticalLayout.nextElementSibling !== lookup) analyticalLayout.after(lookup);
  const businessRows = productBusinessCategory === 'All' ? rows : rows.filter(row => (row.business_category || 'Not in catalog') === productBusinessCategory);
  renderProductCommercialReview(lookup || analyticalLayout, businessRows, source, productCategory,
    typeof getDiagnosticScope === 'function' ? getDiagnosticScope() : null,
    salesSectorsData?.source?.release || {}, hasSource);
  const commercial = document.getElementById('productCommercialDetails');
  if (commercial && commercial.nextElementSibling !== concentration) commercial.after(concentration);
}

function setProductCohort(value) {
  productCohortPercent = ['5','10','20','all'].includes(String(value)) ? String(value) : 'all';
  renderProductPrioritizationTimeline();
}

function exportProductPriorityCSV() {
  if (!salesSectorsData || !Array.isArray(salesSectorsData.rows) || productTableSource !== salesSectorsData || !productExportRows.length) return;
  const escape = value => {
    let text = String(value == null ? '' : value);
    if (typeof value === 'string' && /^[\s]*[=+@\-]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  };
  const release = salesSectorsData?.source?.release || {};
  const rows = [['Rank','Source product label','Net sales PHP','Positive sales PHP','Returns PHP','Contribution share percent','Cumulative share percent','Candidate ABC','Observed months','Reporting scope','Evidence','Product provenance','Policy status','Dataset ID','Fact Delta version','Transformation policy','Reporting ID','Category','Product category','Identity status','Item kind','Packaging unit','Pack count','Contained unit','Original aliases','Mapping hash','Brand','Manufacturer','Model','Strength','Concentration','Dosage form','Container size','Bundle specifications','Transaction lineage','Resolution policy','Transaction evidence hash','Catalog helper hash'],
    ...productExportRows.map(row => [row.rank,row.name,row.revenue,row.positiveSales,row.returnsValue,row.share,row.cumulativeShare,row.abc,row.observedMonths,descriptivePeriodLabel(),'Databricks candidate source labels',row.productEvidence,'positive_sales_crossing_inclusive_v2_candidate',release.dataset_id || 'Unavailable',release.fact_delta_version ?? 'Unavailable',release.policy_version || 'Unavailable',row.id,row.metadata.category || 'Unclassified',row.metadata.business_category || 'Not in catalog',row.metadata.identity_status || 'needs_review',row.metadata.item_kind || 'unknown',row.metadata.packaging_unit || 'Unknown',row.metadata.pack_count || '',row.metadata.contained_unit || '',row.aliases.join('; '),release.product_master_sha256 || 'Unavailable',row.metadata.brand||'',row.metadata.manufacturer||'',row.metadata.model||'',row.metadata.strength||'',row.metadata.concentration||'',row.metadata.dosage_form||'',row.metadata.container_size||'',row.metadata.bundle_specification||'',row.lineage.join('; '),row.metadata.resolution_policy||'legacy_unresolved',release.transaction_evidence_sha256||'',release.catalog_helper_sha256||''])];
  const url = URL.createObjectURL(new Blob([analyticalScopeCsv(rows, release).map(row => row.map(escape).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = 'medshield-observed-product-sales.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Preserve the product renderer when the legacy table builder runs after navigation.
setTimeout(() => {
  const table = document.getElementById('productTable'); if (!table) return;
  new MutationObserver(() => {
    if (document.getElementById('page-products')?.classList.contains('active') && table.querySelector('th')?.textContent !== 'Rank') {
      setTimeout(renderProductPrioritizationTimeline, 0);
    }
  }).observe(table, { childList: true, subtree: true });
}, 0);
`;
