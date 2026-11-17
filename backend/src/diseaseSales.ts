import {executeDatabricksStatement} from './databricks'
import {DESCRIPTIVE_SCHEMA} from './descriptiveCatalog'

/**
 * DOH cases beside sales of the matching therapeutic categories, monthly (vw_disease_sales_monthly_candidate).
 * Observed side by side only (decision 017): disease never drives a forecast. Sales of each month and category are
 * reconciled in the same request to the base eligible view; months without sales records stay null, never zero.
 */
type Row = Record<string, string | null>
const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const cents = (v: number) => Math.round(v * 100)
export const DISEASE_SALES_WINDOW = {correlationFrom: 2021, correlationTo: 2025} as const

export const diseaseSalesSql = {
  rows: `SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, disease_group, CAST(territory_cases AS STRING) AS cases, therapeutic_category,
    CAST(sales_month_recorded AS STRING) AS recorded, CAST(category_net_sales AS STRING) AS net_php FROM ${DESCRIPTIVE_SCHEMA}.vw_disease_sales_monthly_candidate`,
  base: `SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, therapeutic_category, CAST(SUM(net_sales) AS STRING) AS net_php
    FROM ${DESCRIPTIVE_SCHEMA}.vw_itemized_eligible_v0 GROUP BY 1, 2`,
}

export function pearson(xs: number[], ys: number[]) {
  const n = xs.length; if (n < 3) return null
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n
  let sxy = 0, sxx = 0, syy = 0
  for (let i = 0; i < n; i++) { const dx = xs[i] - mx, dy = ys[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy }
  return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null
}

export function buildDiseaseSales(rows: Row[], base: Row[]) {
  const baseNet = new Map(base.map(r => [`${r.period}|${r.therapeutic_category}`, num(r.net_php)]))
  for (const r of rows) if (r.recorded === 'true' && cents(num(r.net_php)) !== cents(baseNet.get(`${r.period}|${r.therapeutic_category}`) ?? 0)) throw new Error('Disease sales do not reconcile')
  for (const r of rows) if (r.recorded !== 'true' && r.net_php !== null) throw new Error('Unrecorded month carries sales')
  const groups = [...new Set(rows.map(r => String(r.disease_group)))].sort()
  return {status: 'disease_sales_candidate', source: {view: `${DESCRIPTIVE_SCHEMA}.vw_disease_sales_monthly_candidate`, regions: 'CALABARZON, MIMAROPA and Bicol (DOH monthly cases)'},
    window: DISEASE_SALES_WINDOW, groups: groups.map(g => {
      const mine = rows.filter(r => r.disease_group === g), categories = [...new Set(mine.map(r => String(r.therapeutic_category)))].sort()
      const months = [...new Set(mine.map(r => String(r.period)))].sort().map(period => {
        const at = mine.filter(r => r.period === period), recorded = at[0].recorded === 'true'
        return {period, cases: num(at[0].cases), sales_php: recorded ? at.reduce((n, r) => n + num(r.net_php), 0) : null}
      })
      const inWindow = months.filter(m => m.sales_php !== null && Number(m.period.slice(0, 4)) >= DISEASE_SALES_WINDOW.correlationFrom && Number(m.period.slice(0, 4)) <= DISEASE_SALES_WINDOW.correlationTo)
      const peak = (key: 'cases' | 'sales_php') => { const by = new Map<number, number[]>(); for (const m of inWindow) { const k = Number(m.period.slice(5)); by.set(k, [...(by.get(k) ?? []), m[key] as number]) }
        return [...by].map(([month, v]) => ({month, mean: v.reduce((a, b) => a + b, 0) / v.length})).sort((a, b) => b.mean - a.mean)[0]?.month ?? null }
      return {disease_group: g, categories, months, correlation: pearson(inWindow.map(m => m.cases), inWindow.map(m => m.sales_php as number)), months_compared: inWindow.length,
        peak_case_month: peak('cases'), peak_sales_month: peak('sales_php')}
    }),
    notes: {reading: 'Shown side by side for context. Earlier registered tests found no supported link between disease cases and sales, so this view never drives a forecast (decision 017).',
      mapping: 'Product groups come from a candidate therapeutic mapping covering the top 200 product families.'},
    interpretation: 'observed_side_by_side_not_causal', forecast_approved: false, procurement_approved: false}
}

export async function readDiseaseSales(execute = executeDatabricksStatement) {
  const [rows, base] = await Promise.all([execute(diseaseSalesSql.rows, {rowLimit: 20000}), execute(diseaseSalesSql.base, {rowLimit: 20000})])
  return buildDiseaseSales(rows.rows, base.rows)
}
