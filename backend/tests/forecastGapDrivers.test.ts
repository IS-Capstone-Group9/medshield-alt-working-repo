import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  buildForecastGapDrivers,
  buildRoutinePvmSummary,
  decomposeMonthComponents,
  ForecastGapDriversInputError,
  parseGapDriversScope,
  readForecastGapDrivers,
  type MonthlyGapInputRow,
} from '../src/forecastGapDrivers'

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..')

test('decomposeMonthComponents: segments sum exactly to miss and Jensen term closes synthetic series', () => {
  // Synthetic 6-month baseline where mean(V_i) != mean(P_i) / mean(R_i), producing a non-zero Jensen term.
  const baseR = [50, 150, 50, 150, 50, 150]
  const baseV = [100_000, 20_000, 100_000, 20_000, 100_000, 20_000]
  const baseP = baseR.map((r, i) => r * baseV[i])
  const baseL = [1_000_000, 0, 2_000_000, 0, 1_500_000, 500_000]

  const mean = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length
  const fR = mean(baseR) // 100
  const fP = mean(baseP) // 4,000,000
  const fVMean = mean(baseV) // 60,000 (whereas fP / fR = 40,000)
  const fL = mean(baseL)

  const res = decomposeMonthComponents({
    month: '2026-07',
    R: 120,
    P: 6_000_000,
    L: 3_000_000,
    fR,
    fP,
    fL,
    fV: fVMean,
  })

  // Jensen term = fP - fR * fVMean = 4,000,000 - 6,000,000 = -2,000,000
  assert.equal(res.jensen_correction, -2_000_000)
  assert.ok(Math.abs(res.COUNT + res.VALUE + res.LARGE - res.gap_total) <= 1)
  assert.equal(res.panel_miss, -res.gap_total)
})

test('parseGapDriversScope rejects invalid scopes with ForecastGapDriversInputError (400)', () => {
  assert.throws(() => parseGapDriversScope({ sector: 'Mars' }), ForecastGapDriversInputError)
  assert.throws(() => parseGapDriversScope({ metric: 'margin' }), ForecastGapDriversInputError)
  assert.throws(() => parseGapDriversScope({ window: '9' }), ForecastGapDriversInputError)
  assert.throws(() => parseGapDriversScope({ window: 'abc' }), ForecastGapDriversInputError)

  const ok = parseGapDriversScope({ sector: 'Private,Government', metric: 'revenue', window: '6' })
  assert.deepEqual(ok, { sector: 'Government,Private', product: '', metric: 'revenue', window: 6 })
})

test('single product or quantity metric returns available:false with explicit reason', () => {
  const singleProd = buildForecastGapDrivers([], parseGapDriversScope({ product: 'AMOXICILLIN', metric: 'revenue', window: '3' }))
  assert.equal(singleProd.available, false)
  if (!singleProd.available) assert.match(singleProd.reason, /single product/i)

  const qtyScope = buildForecastGapDrivers([], parseGapDriversScope({ metric: 'quantity', window: '3' }))
  assert.equal(qtyScope.available, false)
  if (!qtyScope.available) assert.match(qtyScope.reason, /recorded net sales/i)
})

test('readForecastGapDrivers fails explicitly when Databricks fails (no offline fallback)', async () => {
  const failingExecute = async () => {
    throw new Error('DATABRICKS_DOWN_TEST')
  }
  await assert.rejects(
    () => readForecastGapDrivers({ sector: 'All', metric: 'revenue', window: '3' }, failingExecute as any),
    /DATABRICKS_DOWN_TEST/,
  )
})

test('parity against outputs/gap_drivers_20261203/results.json oracle (Jul-Sep 2026 and 33-month rolling)', () => {
  const oraclePath = path.join(REPO_ROOT, 'outputs', 'gap_drivers_20261203', 'results.json')
  const countsPath = path.join(REPO_ROOT, 'outputs', 'count_target_20261123', 'monthly_counts.csv')
  const cellsPath = path.join(REPO_ROOT, 'outputs', 'forecast_second_chance_20261118', 'cells.csv')

  const oracle = JSON.parse(fs.readFileSync(oraclePath, 'utf8'))

  // Reconstruct monthly input rows from the same approved sales CSVs used to generate the test oracle.
  const countsLines = fs.readFileSync(countsPath, 'utf8').trim().split(/\r?\n/)
  const countsHeader = countsLines[0].split(',')
  const pIdx = countsHeader.indexOf('period')
  const rIdx = countsHeader.indexOf('routine_receipts')
  const phpIdx = countsHeader.indexOf('routine_php')

  const routineByMonth = new Map<string, { receipts: number; routineNet: number }>()
  for (let i = 1; i < countsLines.length; i++) {
    const cols = countsLines[i].split(',')
    routineByMonth.set(cols[pIdx], {
      receipts: Number(cols[rIdx]),
      routineNet: Number(cols[phpIdx]),
    })
  }

  function parseCsvLine(line: string): string[] {
    const out: string[] = []
    let cur = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++ }
        else inQuotes = !inQuotes
      } else if (ch === ',' && !inQuotes) {
        out.push(cur); cur = ''
      } else {
        cur += ch
      }
    }
    out.push(cur)
    return out
  }

  const totalByMonth = new Map<string, number>()
  const cellsLines = fs.readFileSync(cellsPath, 'utf8').trim().split(/\r?\n/)
  const cellsHeader = parseCsvLine(cellsLines[0])
  const cPeriod = cellsHeader.indexOf('period')
  const cNet = cellsHeader.indexOf('net_php')
  for (let i = 1; i < cellsLines.length; i++) {
    const cols = parseCsvLine(cellsLines[i])
    const period = cols[cPeriod]
    if (!routineByMonth.has(period)) continue
    totalByMonth.set(period, (totalByMonth.get(period) ?? 0) + Number(cols[cNet]))
  }

  const monthlyRows: MonthlyGapInputRow[] = [...routineByMonth.entries()]
    .filter(([period]) => period >= '2020-01' && period <= '2026-09')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([period, r]) => ({
      period,
      total_net: totalByMonth.get(period) ?? 0,
      routine_receipts: r.receipts,
      routine_net: r.routineNet,
    }))

  const result = buildForecastGapDrivers(monthlyRows, parseGapDriversScope({ sector: 'All', metric: 'revenue', window: '3' }))
  assert.equal(result.available, true)
  if (!result.available) return

  // View A: Jul-Sep 2026 total miss PHP 30.62M, shares 18% / 36% / 47%
  const expectedA = oracle.A_panel_view_jul_sep_2026.summary
  assert.ok(Math.abs(result.summary.gap_total - expectedA.gap_total) < 1)
  assert.equal((result.summary.gap_total / 1e6).toFixed(2), '30.62')
  assert.equal(Math.round(result.summary.share_of_absolute_movement_pct.COUNT), 18)
  assert.equal(Math.round(result.summary.share_of_absolute_movement_pct.VALUE), 36)
  assert.equal(Math.round(result.summary.share_of_absolute_movement_pct.LARGE), 47)

  for (const m of result.months) {
    assert.ok(Math.abs(m.COUNT + m.VALUE + m.LARGE - m.gap_total) <= 1)
  }

  // View B: Rolling 33-month view (2024-01 to 2026-09): 11.9% / 26.2% / 61.9%
  assert.ok(result.rolling_summary)
  assert.equal(result.rolling_summary!.months_count, 33)
  assert.equal(result.rolling_summary!.start_period, '2024-01')
  assert.equal(result.rolling_summary!.end_period, '2026-09')
  assert.equal(result.rolling_summary!.share_of_absolute_movement_pct.COUNT.toFixed(1), '11.9')
  assert.equal(result.rolling_summary!.share_of_absolute_movement_pct.VALUE.toFixed(1), '26.2')
  assert.equal(result.rolling_summary!.share_of_absolute_movement_pct.LARGE.toFixed(1), '61.9')
})

test('buildRoutinePvmSummary computes aggregate shares without exposing product names', () => {
  const pvm = buildRoutinePvmSummary(
    [
      { product_key: 'hash_a', period_group: 'A', net_php: 600_000, qty: 600 }, // monthly A: 100k, qty 100, price 1000
      { product_key: 'hash_a', period_group: 'B', net_php: 540_000, qty: 600 }, // monthly B: 180k, qty 200, price 900 -> vol +100k, price -20k
      { product_key: 'hash_b', period_group: 'B', net_php: 300_000, qty: 100 }, // monthly B: 100k new
    ],
    { baseline_start: '2026-01', baseline_end: '2026-06', eval_start: '2026-07', eval_end: '2026-09', monthsA: 6, monthsB: 3 },
  )
  assert.ok(pvm)
  assert.equal(pvm!.prices_rose, false)
  assert.equal(Math.round(pvm!.PRICE), -20_000)
  assert.equal(Math.round(pvm!.VOLUME_same_products), 100_000)
  assert.equal(Math.round(pvm!.NEW_products), 100_000)
  assert.equal(Math.round(pvm!.upward_shares_pct.NEW_products), 50)
  assert.equal(Math.round(pvm!.upward_shares_pct.VOLUME_same_products), 50)
  assert.equal(pvm!.upward_shares_pct.PRICE, 0)
  assert.ok(!JSON.stringify(pvm).includes('hash_a'))
  assert.ok(!JSON.stringify(pvm).includes('hash_b'))
})
