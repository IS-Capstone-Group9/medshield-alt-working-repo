import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease, originalItemizedFactSql} from './originalItemizedSource'
import type {DescriptiveRelease} from './descriptiveSource'

/** D3 split (11 Nov study): a delivery document (month, DR) of at least this net is a large order. */
export const LARGE_DOCUMENT_PHP = 500000

export function salesStreamSql(release: DescriptiveRelease) {
  const fact = originalItemizedFactSql(release, 'itemized')
  // Rows without a DR stay in base so base + large always equals eligible net.
  return `WITH f AS (SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, dr_number, net_sales FROM ${fact} WHERE is_net_sales_eligible),
    d AS (SELECT period, dr_number, SUM(net_sales) AS net FROM f WHERE dr_number IS NOT NULL GROUP BY period, dr_number),
    n AS (SELECT period, SUM(net_sales) AS net FROM f WHERE dr_number IS NULL GROUP BY period),
    t AS (SELECT period, SUM(net_sales) AS net FROM f GROUP BY period)
    SELECT t.period,
      CAST(COALESCE((SELECT SUM(net) FROM d WHERE d.period=t.period AND d.net < ${LARGE_DOCUMENT_PHP}),0) + COALESCE((SELECT SUM(net) FROM n WHERE n.period=t.period),0) AS STRING) AS base_php,
      CAST(COALESCE((SELECT SUM(net) FROM d WHERE d.period=t.period AND d.net >= ${LARGE_DOCUMENT_PHP}),0) AS STRING) AS large_php,
      CAST((SELECT COUNT(*) FROM d WHERE d.period=t.period AND d.net >= ${LARGE_DOCUMENT_PHP}) AS STRING) AS large_documents,
      CAST(t.net AS STRING) AS total_php
    FROM t ORDER BY t.period`
}

const cents = (value: number) => Math.round(value * 100)

/** Rolling mean of the last six recorded months, scored one month ahead (same rule as the offline studies). */
export function mean6Lead1(series: number[]) {
  let error = 0, actual = 0, bias = 0, cases = 0
  for (let o = 5; o < series.length - 1; o++) {
    const forecast = series.slice(o - 5, o + 1).reduce((a, b) => a + b, 0) / 6
    error += Math.abs(forecast - series[o + 1]); actual += Math.abs(series[o + 1]); bias += forecast - series[o + 1]; cases++
  }
  return actual ? {cases, wape_pct: 100 * error / actual, bias_pct: 100 * bias / actual} : null
}

export function buildSalesStreams(release: DescriptiveRelease, rows: Array<Record<string, string | null>>) {
  if (!rows.length) throw new Error('No eligible months')
  const months = rows.map(row => {
    const base = Number(row.base_php), large = Number(row.large_php), total = Number(row.total_php), docs = Number(row.large_documents)
    if (!/^\d{4}-\d{2}$/.test(String(row.period)) || ![base, large, total, docs].every(Number.isFinite)) throw new Error('Invalid stream row')
    if (cents(base + large) !== cents(total)) throw new Error('Base and large do not reconcile to recorded net')
    return {period: String(row.period), base_php: base, large_php: large, large_documents: docs, total_php: total}
  })
  const sum = (key: 'base_php' | 'large_php' | 'total_php') => months.reduce((n, row) => n + row[key], 0)
  const base = months.map(row => row.base_php), recent = base.slice(-6)
  return {
    status: 'sales_stream_split', threshold_php: LARGE_DOCUMENT_PHP, source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version},
    months, totals: {base_php: sum('base_php'), large_php: sum('large_php'), total_php: sum('total_php'),
      large_documents: months.reduce((n, row) => n + row.large_documents, 0)},
    // Recorded months only; months without records are not zero sales and are not filled here.
    base_next_month_reference_php: recent.length === 6 ? recent.reduce((a, b) => a + b, 0) / 6 : null,
    retrospective_lead1: {base: mean6Lead1(base), total: mean6Lead1(months.map(row => row.total_php))},
    interpretation: 'base_is_routine_flow_large_orders_need_dated_pipeline', forecast_approved: false,
  }
}

export async function readSalesStreams(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  return buildSalesStreams(release, (await execute(salesStreamSql(release), {rowLimit: 500})).rows)
}
