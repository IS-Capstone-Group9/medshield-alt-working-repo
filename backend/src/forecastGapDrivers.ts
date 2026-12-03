import { executeDatabricksStatement } from './databricks'
import { benchmarkPrediction, manilaMonth, monthIndex, monthLabel } from './forecastEvidence'
import { originalItemizedFactSql, readOriginalItemizedRelease } from './originalItemizedSource'

/**
 * Post-hoc explanatory decomposition of 6-month-average peso forecast misses
 * (outputs/gap_drivers_20261203/README.md).
 *
 * Splits each tested month's peso miss (actual_total - forecast_total) into three exact parts:
 *   COUNT = (R_t - F(R)) * F(V)
 *   VALUE = R_t * (V_t - F(V)) - (F(P) - F(R) * F(V))
 *   LARGE = L_t - F(L)
 * where R = routine receipts (< PHP 500,000 in the month), P = routine net PHP,
 * V = P / R, L = total_net - P, and F = 6-month average used by Predicted vs. actual.
 *
 * Also computes aggregate routine price/volume/mix totals (no product, customer, or contract names)
 * for the tested window vs. its 6-month baseline. Explanation only; not a forecast or purchase instruction.
 */

export const LARGE_ORDER_THRESHOLD_PHP = 500_000
export const GAP_DRIVERS_EVIDENCE_PATH = 'outputs/gap_drivers_20261203/README.md'

const VALID_SECTORS = ['All', 'Government', 'Private', 'Internal', 'Unknown'] as const
const VALID_WINDOWS = [3, 6, 12] as const
const SECTOR_GOVERNMENT_AREAS = `'GOVERNMENT', 'PAGBILAO'`
const SECTOR_INTERNAL_AREAS = `'ADMIN', 'SUPPLIES', 'SUPPLLIES', 'EQUIPMENT', 'SUPPLIES AND EQUIPMENT', 'PERSONAL', 'LOSSES'`
const SECTOR_PRIVATE_AREAS = `'CAVITE', 'LOWER CAVITE', 'BATANGAS', 'QUEZON', 'LAGUNA', 'MARINDUQUE', 'CAMARINES NORTE', 'CAM NORTE', 'CAMARINES SUR', 'CAM SUR', 'ALBAY', 'LEGASPI', 'LAGASPI', 'BICOL', 'MINDORO', 'HOSPITAL', 'HOPITAL', 'PHARMA', 'LUCENA', 'RAKKK', 'EAST', 'EASTERN', 'EASTERN QUEZON'`
const DIAGNOSTIC_SECTOR_SQL = `CASE
  WHEN UPPER(TRIM(normalized_area)) IN (${SECTOR_GOVERNMENT_AREAS}) THEN 'Government'
  WHEN UPPER(TRIM(normalized_area)) IN (${SECTOR_INTERNAL_AREAS}) THEN 'Internal'
  WHEN proposed_area_type = 'territory' OR UPPER(TRIM(normalized_area)) IN (${SECTOR_PRIVATE_AREAS}) THEN 'Private'
  ELSE 'Unknown' END`

export class ForecastGapDriversInputError extends Error {
  readonly code = 'INVALID_GAP_DRIVERS_SCOPE'
  constructor(message: string) {
    super(message)
    this.name = 'ForecastGapDriversInputError'
  }
}

export type GapDriversScope = {
  sector: string
  product: string
  metric: 'revenue' | 'quantity'
  window: 3 | 6 | 12
}

export type MonthlyGapInputRow = {
  period: string
  total_net: number
  routine_receipts: number
  routine_net: number
}

export type GapMonthDecomposition = {
  month: string
  actual_total: number
  forecast_total: number
  /** actual_total - forecast_total (positive when forecast was too low) */
  gap_total: number
  /** forecast_total - actual_total (panel sign convention: negative = forecast too low, positive = forecast too high) */
  panel_miss: number
  receipts: number
  receipts_fc: number
  routine_net: number
  routine_net_fc: number
  value_per_receipt: number
  value_per_receipt_fc: number
  large_actual: number
  large_fc: number
  COUNT: number
  VALUE: number
  LARGE: number
  jensen_correction: number
}

export type GapSummary = {
  months_count: number
  start_period: string | null
  end_period: string | null
  COUNT: number
  VALUE: number
  LARGE: number
  gap_total: number
  actual_sum: number
  wape_pct: number | null
  share_of_absolute_movement_pct: {
    COUNT: number
    VALUE: number
    LARGE: number
  }
  largest_driver_months: {
    COUNT: number
    VALUE: number
    LARGE: number
  }
}

export type RoutinePvmProductRow = {
  product_key: string
  period_group: 'A' | 'B'
  net_php: number
  qty: number
}

export type RoutinePvmSummary = {
  baseline_start: string
  baseline_end: string
  eval_start: string
  eval_end: string
  routine_monthly_A: number
  routine_monthly_B: number
  change: number
  PRICE: number
  VOLUME_same_products: number
  NEW_products: number
  LOST_products: number
  RESID: number
  upward_shares_pct: {
    NEW_products: number
    VOLUME_same_products: number
    PRICE: number
  }
  prices_rose: boolean
}

export type ForecastGapDriversResponse =
  | {
      available: false
      reason: string
      scope: GapDriversScope
      evidence_path: string
      explanation_only: true
    }
  | {
      available: true
      scope: GapDriversScope
      origin: string
      training_end: string
      evaluation_start: string
      evaluation_end: string
      threshold_php: number
      months: GapMonthDecomposition[]
      summary: GapSummary
      rolling_summary: GapSummary | null
      routine_pvm: RoutinePvmSummary | null
      evidence_path: string
      explanation_only: true
      source_table: string
    }

export function parseGapDriversScope(input: {
  sector?: string
  product?: string
  metric?: string
  window?: string
}): GapDriversScope {
  const rawSector = (input.sector?.trim() || 'All')
  const parts = rawSector.split(',').map(s => s.trim()).filter(Boolean)
  if (!parts.length || parts.some(p => !(VALID_SECTORS as readonly string[]).includes(p))) {
    throw new ForecastGapDriversInputError('Invalid buyer sector scope.')
  }
  const members = ['Government', 'Private', 'Internal', 'Unknown'].filter(s => parts.includes(s))
  const sector = parts.includes('All') || members.length === 4 ? 'All' : members.join(',')

  const product = input.product?.trim() || ''
  const rawMetric = input.metric?.trim() || 'revenue'
  if (rawMetric !== 'revenue' && rawMetric !== 'quantity') {
    throw new ForecastGapDriversInputError('Unsupported target measure; expected revenue or quantity.')
  }

  const rawWindow = input.window?.trim() || '3'
  if (!/^\d+$/.test(rawWindow)) {
    throw new ForecastGapDriversInputError('Window must be 3, 6, or 12.')
  }
  const winNum = Number(rawWindow)
  if (!(VALID_WINDOWS as readonly number[]).includes(winNum)) {
    throw new ForecastGapDriversInputError('Window must be 3, 6, or 12.')
  }

  return {
    sector,
    product,
    metric: rawMetric,
    window: winNum as 3 | 6 | 12,
  }
}

export function decomposeMonthComponents(input: {
  month: string
  R: number
  P: number
  L: number
  fR: number
  fP: number
  fL: number
  /** Defaults to fP / fR (ratio of 6-month means, matching run.py). Passing a separate fV tests the Jensen correction term explicitly. */
  fV?: number
}): GapMonthDecomposition {
  const { month, R, P, L, fR, fP, fL } = input
  if (!(R > 0) || !(fR > 0)) {
    throw new Error(`Routine receipt count must be positive for ${month}`)
  }
  const V = P / R
  const fV = input.fV ?? (fP / fR)
  const jensen = fP - fR * fV
  const count = (R - fR) * fV
  const value = R * (V - fV) - jensen
  const large = L - fL
  const actualTotal = P + L
  const forecastTotal = fP + fL
  const gapTotal = actualTotal - forecastTotal

  if (Math.abs(count + value + large - gapTotal) > 1) {
    throw new Error(`Gap driver segments do not sum to month miss for ${month}`)
  }

  return {
    month,
    actual_total: actualTotal,
    forecast_total: forecastTotal,
    gap_total: gapTotal,
    panel_miss: forecastTotal - actualTotal,
    receipts: R,
    receipts_fc: fR,
    routine_net: P,
    routine_net_fc: fP,
    value_per_receipt: V,
    value_per_receipt_fc: fV,
    large_actual: L,
    large_fc: fL,
    COUNT: count,
    VALUE: value,
    LARGE: large,
    jensen_correction: jensen,
  }
}

export function summarizeGapRows(rows: GapMonthDecomposition[]): GapSummary {
  const sum = (fn: (r: GapMonthDecomposition) => number) => rows.reduce((acc, r) => acc + fn(r), 0)
  const countSum = sum(r => r.COUNT)
  const valueSum = sum(r => r.VALUE)
  const largeSum = sum(r => r.LARGE)
  const gapTotal = sum(r => r.gap_total)
  const actualSum = sum(r => r.actual_total)
  const absCount = sum(r => Math.abs(r.COUNT))
  const absValue = sum(r => Math.abs(r.VALUE))
  const absLarge = sum(r => Math.abs(r.LARGE))
  const absTot = absCount + absValue + absLarge
  const absGap = sum(r => Math.abs(r.gap_total))

  const largest = { COUNT: 0, VALUE: 0, LARGE: 0 }
  for (const r of rows) {
    const aC = Math.abs(r.COUNT)
    const aV = Math.abs(r.VALUE)
    const aL = Math.abs(r.LARGE)
    if (aL >= aV && aL >= aC) largest.LARGE++
    else if (aV >= aC) largest.VALUE++
    else largest.COUNT++
  }

  return {
    months_count: rows.length,
    start_period: rows[0]?.month ?? null,
    end_period: rows.at(-1)?.month ?? null,
    COUNT: countSum,
    VALUE: valueSum,
    LARGE: largeSum,
    gap_total: gapTotal,
    actual_sum: actualSum,
    wape_pct: actualSum > 0 ? (100 * absGap) / actualSum : null,
    share_of_absolute_movement_pct: {
      COUNT: absTot > 0 ? (100 * absCount) / absTot : 0,
      VALUE: absTot > 0 ? (100 * absValue) / absTot : 0,
      LARGE: absTot > 0 ? (100 * absLarge) / absTot : 0,
    },
    largest_driver_months: largest,
  }
}

/**
 * Aggregate routine price-volume-mix summary (outputs/gap_drivers_20261203/run.py section C).
 * Product keys are used only internally for matching A vs B and are never returned.
 */
export function buildRoutinePvmSummary(
  rows: RoutinePvmProductRow[],
  meta: { baseline_start: string; baseline_end: string; eval_start: string; eval_end: string; monthsA: number; monthsB: number },
): RoutinePvmSummary | null {
  if (!rows.length || meta.monthsA <= 0 || meta.monthsB <= 0) return null
  const mapA = new Map<string, [number, number]>()
  const mapB = new Map<string, [number, number]>()
  for (const r of rows) {
    const target = r.period_group === 'A' ? mapA : mapB
    const n = r.period_group === 'A' ? meta.monthsA : meta.monthsB
    const prev = target.get(r.product_key) ?? [0, 0]
    target.set(r.product_key, [prev[0] + r.net_php / n, prev[1] + r.qty / n])
  }
  let price = 0
  let volume = 0
  let newProd = 0
  let lostProd = 0
  let totalA = 0
  let totalB = 0

  for (const [netA] of mapA.values()) totalA += netA
  for (const [netB] of mapB.values()) totalB += netB

  for (const [k, [netB, qtyB]] of mapB.entries()) {
    const a = mapA.get(k)
    if (a && a[1] > 0 && qtyB > 0) {
      const pA = a[0] / a[1]
      const pB = netB / qtyB
      price += qtyB * (pB - pA)
      volume += (qtyB - a[1]) * pA
    } else {
      newProd += netB
    }
  }
  for (const [k, [netA]] of mapA.entries()) {
    if (!mapB.has(k)) lostProd += netA
  }

  const change = totalB - totalA
  const resid = change - price - volume - newProd + lostProd
  const posNew = Math.max(0, newProd)
  const posVol = Math.max(0, volume)
  const posPrice = Math.max(0, price)
  const posSum = posNew + posVol + posPrice

  return {
    baseline_start: meta.baseline_start,
    baseline_end: meta.baseline_end,
    eval_start: meta.eval_start,
    eval_end: meta.eval_end,
    routine_monthly_A: totalA,
    routine_monthly_B: totalB,
    change,
    PRICE: price,
    VOLUME_same_products: volume,
    NEW_products: newProd,
    LOST_products: -lostProd,
    RESID: resid,
    upward_shares_pct: {
      NEW_products: posSum > 0 ? (100 * posNew) / posSum : 0,
      VOLUME_same_products: posSum > 0 ? (100 * posVol) / posSum : 0,
      PRICE: posSum > 0 ? (100 * posPrice) / posSum : 0,
    },
    prices_rose: price > 0,
  }
}

export function buildForecastGapDrivers(
  monthlyRows: MonthlyGapInputRow[],
  scope: GapDriversScope,
  options: {
    sourceTable?: string
    routinePvm?: RoutinePvmSummary | null
    rollingStart?: string
  } = {},
): ForecastGapDriversResponse {
  if (scope.product) {
    return {
      available: false,
      reason: 'The routine vs. large-order split is defined at the delivery-document level and is not available for a single product.',
      scope,
      evidence_path: GAP_DRIVERS_EVIDENCE_PATH,
      explanation_only: true,
    }
  }
  if (scope.metric !== 'revenue') {
    return {
      available: false,
      reason: 'Forecast gap drivers decompose net peso misses and are available only for recorded net sales (₱).',
      scope,
      evidence_path: GAP_DRIVERS_EVIDENCE_PATH,
      explanation_only: true,
    }
  }

  const byIdx = new Map<number, MonthlyGapInputRow>()
  for (const row of monthlyRows) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(row.period)) continue
    byIdx.set(monthIndex(row.period), row)
  }
  if (!byIdx.size) {
    return {
      available: false,
      reason: 'No closed monthly observations are available for the selected buyer scope.',
      scope,
      evidence_path: GAP_DRIVERS_EVIDENCE_PATH,
      explanation_only: true,
    }
  }

  const origin = Math.max(...byIdx.keys())
  const trainingEnd = origin - scope.window
  const baseIndices = Array.from({ length: 6 }, (_, i) => trainingEnd - 5 + i)
  const evalIndices = Array.from({ length: scope.window }, (_, i) => trainingEnd + 1 + i)

  if (baseIndices.some(idx => !byIdx.has(idx)) || evalIndices.some(idx => !byIdx.has(idx))) {
    return {
      available: false,
      reason: 'Insufficient continuous monthly history to decompose the selected window.',
      scope,
      evidence_path: GAP_DRIVERS_EVIDENCE_PATH,
      explanation_only: true,
    }
  }

  const totalSeries = new Map<number, number>([...byIdx.entries()].map(([k, v]) => [k, v.total_net]))
  const meanOf = (indices: number[], fn: (r: MonthlyGapInputRow) => number) =>
    indices.reduce((acc, idx) => acc + fn(byIdx.get(idx)!), 0) / indices.length

  const fR = meanOf(baseIndices, r => r.routine_receipts)
  const fP = meanOf(baseIndices, r => r.routine_net)
  const fL = meanOf(baseIndices, r => r.total_net - r.routine_net)

  if (!(fR > 0)) {
    return {
      available: false,
      reason: 'No routine receipts were recorded in the 6-month baseline for this scope.',
      scope,
      evidence_path: GAP_DRIVERS_EVIDENCE_PATH,
      explanation_only: true,
    }
  }

  const months: GapMonthDecomposition[] = []
  for (const idx of evalIndices) {
    const row = byIdx.get(idx)!
    if (!(row.routine_receipts > 0)) {
      return {
        available: false,
        reason: `No routine receipts were recorded in ${row.period} for this scope.`,
        scope,
        evidence_path: GAP_DRIVERS_EVIDENCE_PATH,
        explanation_only: true,
      }
    }
    const decomposed = decomposeMonthComponents({
      month: row.period,
      R: row.routine_receipts,
      P: row.routine_net,
      L: row.total_net - row.routine_net,
      fR,
      fP,
      fL,
    })
    // Verify exact parity with forecastEvidence.ts benchmarkPrediction(recent_mean_6)
    const expectedPred = benchmarkPrediction(totalSeries, trainingEnd, idx, 'recent_mean_6')
    if (expectedPred === null || Math.abs(decomposed.forecast_total - expectedPred) > 1) {
      throw new Error(`Gap driver forecast total diverged from recent_mean_6 for ${row.period}`)
    }
    months.push(decomposed)
  }

  // Rolling lead-1 view from 2024-01 through origin (33 months when origin = 2026-09)
  const rollingStartIdx = monthIndex(options.rollingStart ?? '2024-01')
  const rollingRows: GapMonthDecomposition[] = []
  for (let idx = rollingStartIdx; idx <= origin; idx++) {
    const row = byIdx.get(idx)
    if (!row || !(row.routine_receipts > 0)) continue
    const rollBase = Array.from({ length: 6 }, (_, i) => idx - 6 + i)
    if (rollBase.some(b => !byIdx.has(b))) continue
    const rfR = meanOf(rollBase, r => r.routine_receipts)
    if (!(rfR > 0)) continue
    const rfP = meanOf(rollBase, r => r.routine_net)
    const rfL = meanOf(rollBase, r => r.total_net - r.routine_net)
    rollingRows.push(decomposeMonthComponents({
      month: row.period,
      R: row.routine_receipts,
      P: row.routine_net,
      L: row.total_net - row.routine_net,
      fR: rfR,
      fP: rfP,
      fL: rfL,
    }))
  }

  return {
    available: true,
    scope,
    origin: monthLabel(origin),
    training_end: monthLabel(trainingEnd),
    evaluation_start: monthLabel(trainingEnd + 1),
    evaluation_end: monthLabel(origin),
    threshold_php: LARGE_ORDER_THRESHOLD_PHP,
    months,
    summary: summarizeGapRows(months),
    rolling_summary: rollingRows.length ? summarizeGapRows(rollingRows) : null,
    routine_pvm: options.routinePvm ?? null,
    evidence_path: GAP_DRIVERS_EVIDENCE_PATH,
    explanation_only: true,
    source_table: options.sourceTable ?? 'databricks_itemized_gold',
  }
}

function sectorFilterSql(sector: string): string {
  if (sector === 'All') return ''
  const members = sector.split(',').map(s => s.trim()).filter(Boolean)
  const quoted = members.map(m => `'${m}'`).join(', ')
  return `AND (${DIAGNOSTIC_SECTOR_SQL}) IN (${quoted})`
}

export async function readForecastGapDrivers(
  input: { sector?: string; product?: string; metric?: string; window?: string },
  execute = executeDatabricksStatement,
): Promise<ForecastGapDriversResponse> {
  const scope = parseGapDriversScope(input)
  if (scope.product || scope.metric !== 'revenue') {
    return buildForecastGapDrivers([], scope)
  }

  const release = await readOriginalItemizedRelease(execute)
  const factSql = originalItemizedFactSql(release, 'itemized')
  const closedMonth = monthLabel(manilaMonth() - 1)
  const sectorWhere = sectorFilterSql(scope.sector)

  const monthlySql = `WITH base AS (
      SELECT month_start, dr_number, net_sales
      FROM ${factSql}
      WHERE is_net_sales_eligible
        AND month_start >= DATE'2020-01-01'
        AND month_start <= DATE'${closedMonth}-01'
        ${sectorWhere}
    ),
    docs AS (
      SELECT month_start, dr_number, SUM(net_sales) AS doc_net
      FROM base
      WHERE dr_number IS NOT NULL
      GROUP BY month_start, dr_number
    ),
    routine_by_month AS (
      SELECT month_start, COUNT(*) AS routine_receipts, SUM(doc_net) AS routine_net
      FROM docs
      WHERE doc_net < ${LARGE_ORDER_THRESHOLD_PHP}
      GROUP BY month_start
    ),
    total_by_month AS (
      SELECT month_start, SUM(net_sales) AS total_net
      FROM base
      GROUP BY month_start
    )
    SELECT DATE_FORMAT(t.month_start, 'yyyy-MM') AS period,
      CAST(t.total_net AS STRING) AS total_net,
      CAST(COALESCE(r.routine_receipts, 0) AS STRING) AS routine_receipts,
      CAST(COALESCE(r.routine_net, 0) AS STRING) AS routine_net
    FROM total_by_month t
    LEFT JOIN routine_by_month r ON r.month_start = t.month_start
    ORDER BY t.month_start`

  const res = await execute(monthlySql, { rowLimit: 500, timeoutMs: 90_000 })
  const monthlyRows: MonthlyGapInputRow[] = res.rows.map(r => {
    const total = Number(r.total_net)
    const receipts = Number(r.routine_receipts)
    const routineNet = Number(r.routine_net)
    if (!r.period || !Number.isFinite(total) || !Number.isFinite(receipts) || !Number.isFinite(routineNet)) {
      throw new Error('Invalid monthly gap driver row from Databricks')
    }
    return {
      period: String(r.period),
      total_net: total,
      routine_receipts: receipts,
      routine_net: routineNet,
    }
  })

  const preliminary = buildForecastGapDrivers(monthlyRows, scope, {
    sourceTable: release.source_table,
  })
  if (!preliminary.available) return preliminary

  // Compute aggregate routine price-volume-mix for the evaluated window vs its 6-month baseline.
  // Product keys are aggregated inside SQL and stripped before returning (zero product/customer names).
  const baseStart = monthLabel(monthIndex(preliminary.training_end) - 5)
  const baseEnd = preliminary.training_end
  const evalStart = preliminary.evaluation_start
  const evalEnd = preliminary.evaluation_end
  let routinePvm: RoutinePvmSummary | null = null
  try {
    const pvmSql = `WITH base AS (
        SELECT month_start, dr_number, normalized_product, net_sales, quantity
        FROM ${factSql}
        WHERE is_net_sales_eligible
          AND month_start >= DATE'${baseStart}-01'
          AND month_start <= DATE'${evalEnd}-01'
          ${sectorWhere}
      ),
      docs AS (
        SELECT month_start, dr_number, SUM(net_sales) AS doc_net
        FROM base
        WHERE dr_number IS NOT NULL
        GROUP BY month_start, dr_number
      ),
      routine_lines AS (
        SELECT b.month_start, b.normalized_product, b.net_sales, b.quantity
        FROM base b
        INNER JOIN docs d
          ON d.month_start = b.month_start AND d.dr_number = b.dr_number
        WHERE d.doc_net < ${LARGE_ORDER_THRESHOLD_PHP}
          AND b.normalized_product IS NOT NULL
      )
      SELECT
        CAST(SHA2(normalized_product, 256) AS STRING) AS product_key,
        CASE WHEN month_start <= DATE'${baseEnd}-01' THEN 'A' ELSE 'B' END AS period_group,
        CAST(SUM(net_sales) AS STRING) AS net_php,
        CAST(SUM(COALESCE(quantity, 0)) AS STRING) AS qty
      FROM routine_lines
      GROUP BY normalized_product, CASE WHEN month_start <= DATE'${baseEnd}-01' THEN 'A' ELSE 'B' END`
    const pvmRes = await execute(pvmSql, { rowLimit: 20_000, timeoutMs: 90_000 })
    const pvmRows: RoutinePvmProductRow[] = pvmRes.rows
      .map(r => ({
        product_key: String(r.product_key ?? ''),
        period_group: (r.period_group === 'A' ? 'A' : 'B') as 'A' | 'B',
        net_php: Number(r.net_php),
        qty: Number(r.qty),
      }))
      .filter(r => r.product_key && Number.isFinite(r.net_php) && Number.isFinite(r.qty))
    routinePvm = buildRoutinePvmSummary(pvmRows, {
      baseline_start: baseStart,
      baseline_end: baseEnd,
      eval_start: evalStart,
      eval_end: evalEnd,
      monthsA: 6,
      monthsB: scope.window,
    })
  } catch {
    routinePvm = null
  }

  return {
    ...preliminary,
    routine_pvm: routinePvm,
  }
}
