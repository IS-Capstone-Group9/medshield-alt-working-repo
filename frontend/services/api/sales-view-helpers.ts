import { SalesSummary, SalesDatasetStatus } from '@/lib/api'

export function formatSalesValue(value: unknown, type: 'text' | 'number' | 'money' | 'percent' = 'text') {
  if (value === null || value === undefined || value === '') return '-'
  if (type === 'number') return Number(value).toLocaleString(undefined, { maximumFractionDigits: 4 })
  if (type === 'money') {
    return Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  if (type === 'percent') return `${(Number(value) * 100).toFixed(2)}%`
  return String(value)
}

export function renderSalesComputation(root: HTMLElement, summary: SalesSummary, mode: 'overview' | 'sum' | 'average' | 'count') {
  const grid = root.querySelector<HTMLElement>('#salesComputationGrid')
  if (!grid) return

  const money = (val: number | null | undefined) => val == null ? 'Unavailable' : '₱' + formatSalesValue(val, 'money')
  const number = (val: number | null | undefined) => val == null ? 'Unavailable' : formatSalesValue(val, 'number')
  const percent = (val: number | null | undefined) => val == null ? 'Unavailable' : formatSalesValue(val, 'percent')
  const revenue = summary.sums.net_cost
  const profit = summary.sums.net_income
  const margin = 'gross_margin_rate' in summary
    ? (summary.gross_margin_rate == null ? null : summary.gross_margin_rate / 100)
    : revenue != null && profit != null && Number.isFinite(revenue) && Number.isFinite(profit) && revenue > 0
      ? profit / revenue
      : null
  const rowCountLabel = summary.counts.rows != null ? `${Number(summary.counts.rows).toLocaleString()} records` : 'Filtered ledger'

  const cards: Array<{ label: string; value: string; note: string; accent?: boolean }> =
    mode === 'sum'
      ? [
          { label: 'Recorded Qty', value: number(summary.sums.quantity), note: 'Mixed source units' },
          { label: 'Net Sales', value: money(summary.sums.net_cost), note: rowCountLabel },
          { label: 'Gross Profit', value: money(summary.sums.net_income), note: 'Before operating costs' },
          { label: 'Acquisition Cost', value: money(summary.sums.total_trade_price), note: 'Total recorded trade price' },
        ]
      : mode === 'average'
        ? [
            { label: 'Avg Selling Price', value: money(summary.averages.unit_cost), note: 'Per recorded line' },
            { label: 'Avg Gross Profit', value: money(summary.averages.net_income), note: 'Per recorded line' },
            { label: 'Gross Margin', value: percent(margin), note: 'Weighted on costed rows', accent: true },
            { label: 'Avg Recorded Qty', value: number(summary.averages.quantity), note: 'Per recorded line' },
          ]
        : mode === 'count'
          ? [
              { label: 'Filtered Rows', value: number(summary.counts.rows), note: 'Matching current filters' },
              { label: 'Accepted Rows', value: number(summary.counts.accepted_rows), note: 'Passed Gold checks', accent: true },
              { label: 'Product Labels', value: number(summary.counts.sku_count), note: 'Distinct source names' },
              { label: 'DR Numbers', value: number(summary.counts.unique_dr_numbers), note: 'Delivery receipts' },
            ]
          : [
              { label: 'Net Sales', value: money(summary.sums.net_cost), note: rowCountLabel },
              { label: 'Gross Profit', value: money(summary.sums.net_income), note: 'Before operating costs' },
              { label: 'Gross Margin', value: percent(margin), note: 'Weighted on costed rows', accent: true },
              { label: 'Top Area', value: summary.top.area || 'Unavailable', note: 'Highest filtered sales' },
            ]

  grid.replaceChildren()
  for (const item of cards) {
    const card = document.createElement('div')
    card.className = 'sales-status-card'
    const title = document.createElement('div')
    title.className = 'sales-status-label'
    title.textContent = item.label
    const amount = document.createElement('div')
    amount.className = item.accent ? 'sales-status-value is-accent' : 'sales-status-value'
    amount.textContent = item.value
    const note = document.createElement('div')
    note.className = 'sales-status-note'
    note.textContent = item.note
    card.append(title, amount, note)
    grid.appendChild(card)
  }

  const reconciliation = root.querySelector<HTMLElement>('#salesFinancialReconciliation')
  if (reconciliation) {
    const check = summary.financial_reconciliation
    reconciliation.textContent = check
      ? `Net sales minus acquisition cost minus recorded gross profit: ${check.delta == null ? 'Unavailable' : money(check.delta)}. ${check.mismatched_rows} of ${check.checked_rows} accepted rows differ by more than ₱0.01. Source values are retained for review.`
      : 'Financial reconciliation is unavailable from this data service.'
  }
  const reconciliationStatus = root.querySelector<HTMLElement>('#salesReconciliationStatus')
  if (reconciliationStatus) {
    const check = summary.financial_reconciliation
    reconciliationStatus.textContent = check
      ? check.mismatched_rows > 0 ? `${check.mismatched_rows.toLocaleString()} rows to reconcile` : 'No reconciliation differences'
      : 'Reconciliation unavailable'
    reconciliationStatus.classList.toggle('has-differences', Boolean(check && check.mismatched_rows > 0))
  }
}

export function renderSalesDatasetStatus(root: HTMLElement, status: SalesDatasetStatus) {
  const summary = status.quality_summary
  const badge = root.querySelector<HTMLElement>('#salesDatasetBadge')
  const note = root.querySelector<HTMLElement>('#salesPipelineNote')
  const source = root.querySelector<HTMLElement>('#salesDatasetSource')
  const yearSelect = root.querySelector<HTMLSelectElement>('#salesDataYear')
  const truth = status.release?.analytical_integrity
  const scopeCopy = root.querySelector<HTMLElement>('#page-sales-data .uploaded-data-copy')
  if (badge) badge.textContent = truth ? 'Databricks Gold · Recorded sales' : `Databricks Gold · ${status.cleaning_status === 'databricks_gold_candidate' ? 'Candidate' : status.cleaning_status}`
  if (scopeCopy) scopeCopy.textContent = truth
    ? 'Read-only recorded sales from Databricks Gold (excludes NDA contracts)'
    : 'Read-only records from Databricks Gold'
  if (source) source.textContent = truth
    ? `Correction: ${truth.id}. ${truth.kept_rows?.toLocaleString() ?? summary.rows_accepted.toLocaleString()} retained recorded sales lines. Source: ${status.source_file}. Quality status: ${status.cleaning_status}.`
    : `Source: ${status.source_file}. Quality status: ${status.cleaning_status}.`
  if (note) {
    note.textContent =
      `${summary.rows_accepted.toLocaleString()} accepted of ${summary.rows_extracted.toLocaleString()} extracted rows` +
      ` | ${summary.rows_with_warnings.toLocaleString()} warnings` +
      ` | ${summary.rows_rejected.toLocaleString()} rejected` +
      ` | ${status.canonical_columns.length} columns matched`
  }
  if (yearSelect) {
    const current = yearSelect.value || 'all'
    yearSelect.replaceChildren(new Option('All Years', 'all'))
    for (const year of Object.keys(summary.years).sort().reverse()) {
      yearSelect.add(new Option(year, year))
    }
    yearSelect.value = Array.from(yearSelect.options).some((option) => option.value === current)
      ? current
      : 'all'
  }
}
