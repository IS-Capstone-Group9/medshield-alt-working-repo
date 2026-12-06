import {executeDatabricksStatement} from './databricks'
import {decimalMicros} from './itemizedPreview'
import {ITEMIZED_PREVIEW_BINDING} from './itemizedPreviewBinding'

/**
 * Contract sales totals by recorded month (decision 075). The client approved showing contracts as amounts and dates only,
 * beside itemized sales on the yearly chart, the monthly trend and Y/Y comparisons. Contracts carry no product, quantity,
 * area or buyer detail, so they never enter forecasts, inventory, products, areas or buyer sectors.
 * The view must reconcile exactly to the pinned Gold receipt (352 rows, ₱118,330,249.95); otherwise fail closed.
 * Stated workbook totals are unverified company statements, shown only as a reference marker.
 */
type Row = Record<string, string | null>
export const CONTRACT_TOTALS = {
  view: 'workspace.medshield_warehouse.vw_contract_totals_monthly_v1',
  stated: 'workspace.medshield_warehouse.ref_workbook_stated_totals_v1',
  decision: '075',
} as const

export const contractTotalsSql = {
  months: `SELECT period, CAST(contract_rows AS STRING) AS contract_rows, CAST(contract_net_sales AS STRING) AS contract_net_sales,
    CAST(rows_dated_dec_31 AS STRING) AS rows_dated_dec_31 FROM ${CONTRACT_TOTALS.view} ORDER BY period`,
  stated: `SELECT CAST(workbook_year AS STRING) AS workbook_year, CAST(stated_net_sales AS STRING) AS stated_net_sales FROM ${CONTRACT_TOTALS.stated} ORDER BY workbook_year`,
}

const PERIOD = /^\d{4}-(0[1-9]|1[0-2])$/
const count = (v: string | null | undefined) => { if (!v || !/^\d+$/.test(v)) throw new Error('Invalid count'); return Number(v) }
const amount = (v: string | null | undefined) => { const n = Number(v); if (v == null || v === '' || !Number.isFinite(n)) throw new Error('Invalid amount'); return n }

export function buildContractTotals(months: Row[], stated: Row[]) {
  const expected = ITEMIZED_PREVIEW_BINDING.expectedGoldReceipt.contracts
  let rows = 0, micros = 0n, decRows = 0
  const seen = new Set<string>()
  const byMonth = months.map(r => {
    const period = String(r.period ?? '')
    if (!PERIOD.test(period) || seen.has(period)) throw new Error('Invalid contract period')
    seen.add(period)
    const n = count(r.contract_rows), dec = count(r.rows_dated_dec_31)
    rows += n; decRows += dec; micros += decimalMicros(r.contract_net_sales ?? '')
    return {period, rows: n, net: amount(r.contract_net_sales), rows_dated_dec_31: dec}
  })
  if (rows !== expected.technically_eligible_records || micros !== decimalMicros(expected.technically_eligible_net_php))
    throw new Error('Contract totals do not reconcile to the pinned Gold receipt')
  const years = new Map<string, {rows: number; net: number}>()
  for (const m of byMonth) { const y = m.period.slice(0, 4), a = years.get(y) ?? {rows: 0, net: 0}; a.rows += m.rows; a.net += m.net; years.set(y, a) }
  const statedYears = stated.map(r => {
    const year = String(r.workbook_year ?? '')
    if (!/^\d{4}$/.test(year)) throw new Error('Invalid stated year')
    return {year, stated_net: amount(r.stated_net_sales)}
  })
  return {
    status: 'contract_totals', decision: CONTRACT_TOTALS.decision,
    source: {view: CONTRACT_TOTALS.view, stated_table: CONTRACT_TOTALS.stated, gold_receipt_rows: expected.technically_eligible_records, gold_receipt_net: expected.technically_eligible_net_php},
    months: byMonth,
    years: [...years.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([year, a]) => ({year, rows: a.rows, net: a.net})),
    stated: statedYears,
    totals: {rows, net: Number(micros) / 1e6, rows_dated_dec_31: decRows},
    evidence: {contracts: 'contract_totals_only', stated: 'workbook_footer_stated_unverified', date_basis: 'recorded_date_may_be_posting_date'},
    notes: {
      scope: 'Contract sales: amount and recorded date only. No product, quantity, area or buyer detail.',
      dates: `${decRows} contract rows are dated 31 December (year-end posting is likely), so monthly placement is as recorded.`,
      stated: 'Company-stated totals come from workbook footers and are unverified; gaps beyond contracts are other withheld rows.',
      exclusions: 'Not used for forecasts, inventory, products, areas or buyer sectors.',
    },
    product_breakdown: 'unavailable', forecast_eligible: false,
  }
}

export async function readContractTotals(execute = executeDatabricksStatement) {
  const [months, stated] = await Promise.all([execute(contractTotalsSql.months, {rowLimit: 500}), execute(contractTotalsSql.stated, {rowLimit: 50})])
  return buildContractTotals(months.rows, stated.rows)
}
