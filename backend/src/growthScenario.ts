import type {ErrorRequestHandler, Request, Response} from 'express'
import {executeDatabricksStatement} from './databricks'
import {readQuarterlyRange} from './quarterlyRange'
import {readReceiptForecast} from './receiptForecast'
import {readReadiness} from './readiness'
import {cachedRead} from './readCache'
import {SEGMENT_RECEIPTS} from './segmentReceiptForecast'
import {SINGLE_POLICY_EXPIRY} from './prescriptivePolicy'
import {DEFAULT_COMPANY_COST_SHARE} from './prescriptiveUnitReference'

const SEGMENTS = ['government', 'hospital', 'private_accounts'] as const
type Segment = typeof SEGMENTS[number]
type Preparation = 'cash_first' | 'stock' | 'staged'
type Input = {
  growth_pct: number
  segments: Segment[]
  acknowledged: true
} & ({prepare: 'staged'; stage_pct: number} | {prepare: Exclude<Preparation, 'staged'>; stage_pct?: never})

export function parseGrowthScenario(body: unknown): Input | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const {growth_pct, segments, prepare, stage_pct, acknowledged} = body as Record<string, unknown>
  if (Object.keys(body).some(key => !['growth_pct', 'segments', 'prepare', 'stage_pct', 'acknowledged'].includes(key)) ||
    typeof growth_pct !== 'number' || !(growth_pct > 0 && growth_pct <= 200) ||
    !Array.isArray(segments) || !segments.length || segments.some(s => !SEGMENTS.includes(s)) ||
    new Set(segments).size !== segments.length || acknowledged !== true) return null
  const common = {growth_pct, segments: [...segments], acknowledged: true as const}
  if (prepare === 'staged' && typeof stage_pct === 'number' && stage_pct > 0 && stage_pct < growth_pct) {
    return {...common, prepare, stage_pct}
  }
  if ((prepare === 'cash_first' || prepare === 'stock') && !Object.hasOwn(body, 'stage_pct')) return {...common, prepare}
  return null
}

const ASSUMPTIONS = {
  cost_share: DEFAULT_COMPANY_COST_SHARE,
  cost_share_basis: 'Recorded company-average acquisition-cost share',
  holding_rate: 0.25,
  months_held: 3,
  shelf_life_months: SINGLE_POLICY_EXPIRY.shelfLifeMonths,
  expiry_rate: SINGLE_POLICY_EXPIRY.rate,
  expiry_basis: 'Simulated SINGLE stock policy replay',
  expiry_evidence: SINGLE_POLICY_EXPIRY.evidence,
  expiry_rules_sha256: SINGLE_POLICY_EXPIRY.rulesSha256,
  assumption_reference: 'docs/ASSUMPTIONS_REGISTER.md (decision 019)',
  reserve_basis: 'Next-month Government large-order P90 at sales value, used as a cash or credit exposure proxy',
  coverage_pct: 80,
} as const

type Range = {point: number; low: number; high: number}
type Baseline = {receipts: Range; routine_php: Range; readiness_reserve_php: number}
const mapRange = ({point, low, high}: Range, multiplier: number): Range =>
  ({point: point * multiplier, low: low * multiplier, high: high * multiplier})

const scale = (baseline: Baseline, multiplier: number): Baseline => ({
  receipts: mapRange(baseline.receipts, multiplier),
  routine_php: mapRange(baseline.routine_php, multiplier),
  readiness_reserve_php: baseline.readiness_reserve_php * multiplier,
})

function shortfall(full: Baseline, prepared: Baseline) {
  return {
    shortfall_php: full.routine_php.point - prepared.routine_php.point,
    shortfall_receipts: full.receipts.point - prepared.receipts.point,
    reserve_gap_php: full.readiness_reserve_php - prepared.readiness_reserve_php,
  }
}

function downside(increment: ReturnType<typeof shortfall>, prepare: Preparation) {
  const extra_stock_php = prepare === 'cash_first' ? 0 : increment.shortfall_php * ASSUMPTIONS.cost_share
  const carrying_php = extra_stock_php * ASSUMPTIONS.holding_rate * ASSUMPTIONS.months_held / 12
  const expiry_php = extra_stock_php * ASSUMPTIONS.expiry_rate
  return {
    extra_stock_php, carrying_php, expiry_php, total_stock_cost_php: carrying_php + expiry_php,
    reserve_held_php: prepare === 'cash_first' ? increment.reserve_gap_php : 0,
  }
}

type SegmentEvidence = {
  share_start: string; share_end: string
  recent_start: string; recent_end: string; comparison_start: string; comparison_end: string
  total_php: number; by_segment: Record<Segment, number>; recent_php: number; comparison_php: number
}
type Readers = {
  receipts: () => ReturnType<typeof readReceiptForecast>
  quarterly: () => ReturnType<typeof readQuarterlyRange>
  readiness: () => ReturnType<typeof readReadiness>
  segments: (period: string, latestMonth: string) => Promise<SegmentEvidence>
}

function monthOffset(period: string, offset: number) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw new Error('Invalid source month')
  const year = Number(period.slice(0, 4)), month = Number(period.slice(5))
  return new Date(Date.UTC(year, month - 1 + offset, 1)).toISOString().slice(0, 7)
}

function quarterStart(quarter: string) {
  if (!/^\d{4}Q[1-4]$/.test(quarter)) throw new Error('Invalid source quarter')
  return monthOffset(`${quarter.slice(0, 4)}-01`, 3 * (Number(quarter.slice(5)) - 1))
}

const VIEW = SEGMENT_RECEIPTS.view

export async function readGrowthSegmentEvidence(quarter: string, latest: string, execute = executeDatabricksStatement): Promise<SegmentEvidence> {
  const end = quarterStart(quarter)
  const start = monthOffset(end, -12), recent = monthOffset(latest, -2), comparison = monthOffset(recent, -12)
  const lower = start < comparison ? start : comparison
  const upper = end > monthOffset(latest, 1) ? end : monthOffset(latest, 1)
  const result = await execute(`SELECT DATE_FORMAT(month_start, 'yyyy-MM') AS period, buyer_type,
    CAST(SUM(net_sales) AS STRING) AS net_php
    FROM ${VIEW}
    WHERE is_net_sales_technically_eligible AND month_start >= DATE'${lower}-01' AND month_start < DATE'${upper}-01'
    GROUP BY 1, 2`, {rowLimit: 500, timeoutMs: 90_000})
  const by_segment: Record<Segment, number> = {government: 0, hospital: 0, private_accounts: 0}
  const observed = new Set<string>()
  const comparison_end = monthOffset(latest, -12)
  let total_php = 0, recent_php = 0, comparison_php = 0
  for (const row of result.rows) {
    const period = String(row.period), buyer = row.buyer_type as Segment
    const amount = Number(row.net_php)
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period) || !row.net_php?.trim() || !Number.isFinite(amount)) {
      throw new Error('Invalid segment evidence')
    }
    observed.add(period)
    if (period >= start && period < end) {
      total_php += amount
      if (SEGMENTS.includes(buyer)) by_segment[buyer] += amount
    }
    if (buyer === 'government' || buyer === 'hospital') {
      if (period >= recent && period <= latest) recent_php += amount
      if (period >= comparison && period <= comparison_end) comparison_php += amount
    }
  }
  for (const [from, months] of [[start, 12], [recent, 3], [comparison, 3]] as const) {
    if (Array.from({length: months}, (_, i) => monthOffset(from, i)).some(period => !observed.has(period))) {
      throw new Error('Incomplete growth scenario comparison window')
    }
  }
  return {share_start: start, share_end: monthOffset(end, -1), recent_start: recent, recent_end: latest,
    comparison_start: comparison, comparison_end, total_php, by_segment, recent_php, comparison_php}
}

const readers: Readers = {
  receipts: () => cachedRead('receipt-forecast', () => readReceiptForecast()),
  quarterly: () => cachedRead('quarterly-range', () => readQuarterlyRange()),
  readiness: () => cachedRead('readiness', () => readReadiness()),
  segments: (quarter, latest) => cachedRead(`growth-segment-evidence:${quarter}:${latest}`,
    () => readGrowthSegmentEvidence(quarter, latest)),
}

export async function readGrowthScenario(input: Input, sources: Readers = readers) {
  const [receipt, quarterly, readiness] = await Promise.all([sources.receipts(), sources.quarterly(), sources.readiness()])
  const {period: quarter, forecast, low, high} = receipt.quarter.next
  const routine = quarterly.routine.next
  const lastMonth = receipt.latest_period
  const previousQuarterEnd = monthOffset(quarterStart(quarter), -1)
  const lastQuarter = receipt.quarter.test.at(-1)
  const lastQuarterEnd = lastQuarter && monthOffset(quarterStart(lastQuarter.period), 2)
  if (routine.quarter !== quarter || quarterly.latest_period !== lastMonth || readiness.latest_period !== lastMonth ||
    readiness.government_range.for_period !== monthOffset(lastMonth, 1) || !lastQuarter || lastQuarterEnd !== previousQuarterEnd ||
    quarterly.source.dataset_id !== readiness.source.dataset_id || quarterly.source.fact_version !== readiness.source.fact_version) {
    throw new Error('Growth scenario baseline periods or releases do not match')
  }
  const baseline: Baseline = {
    receipts: {point: forecast, low, high},
    routine_php: {point: routine.point_php, low: routine.low_php, high: routine.high_php},
    readiness_reserve_php: readiness.government_range.p90_php,
  }
  const validAmount = (value: number) => Number.isFinite(value) && value >= 0
  for (const range of [baseline.receipts, baseline.routine_php]) {
    if (![range.point, range.low, range.high].every(validAmount) || range.low > range.high) throw new Error('Invalid baseline range')
  }
  if (!validAmount(baseline.readiness_reserve_php) || ![lastQuarter.actual, lastQuarter.low, lastQuarter.high].every(validAmount) ||
    lastQuarter.low > lastQuarter.high) throw new Error('Invalid readiness or receipts history')

  const evidence = await sources.segments(quarter, lastMonth)
  const selected = input.segments.reduce((sum, segment) => sum + evidence.by_segment[segment], 0)
  const share = selected / evidence.total_php
  if (!Number.isFinite(evidence.total_php) || !(evidence.total_php > 0) || !validAmount(share) || share > 1 ||
    !Number.isFinite(evidence.recent_php) || !Number.isFinite(evidence.comparison_php) || !(evidence.comparison_php > 0)) {
    throw new Error('Invalid eligible net-sales comparison')
  }

  const multiplier = 1 + input.growth_pct / 100 * share
  const scenario = scale(baseline, multiplier)
  const fullIncrement = shortfall(scenario, baseline)
  const staged = input.prepare === 'staged' ? (() => {
    const multiplier = 1 + input.stage_pct / 100 * share
    const stage = scale(baseline, multiplier)
    const stageIncrement = shortfall(stage, baseline)
    return {stage_pct: input.stage_pct, multiplier, scenario: stage,
      prepared_no_growth: downside(stageIncrement, 'stock'),
      not_prepared_growth: stageIncrement, remainder: shortfall(scenario, stage)}
  })() : null
  return {
    status: 'growth_scenario' as const, input, quarter, baseline, scenario, multiplier, share,
    costs: {prepared_no_growth: downside(fullIncrement, input.prepare), not_prepared_growth: fullIncrement, staged},
    context: {
      government_hospital_change_pct: 100 * (evidence.recent_php / evidence.comparison_php - 1),
      recent_start: evidence.recent_start, recent_end: evidence.recent_end,
      comparison_start: evidence.comparison_start, comparison_end: evidence.comparison_end,
      last_quarter_receipts: {...lastQuarter},
    },
    assumptions: {...ASSUMPTIONS, reserve_period: readiness.government_range.for_period,
      share_start: evidence.share_start, share_end: evidence.share_end},
    source_release: {...quarterly.source, segment_view: VIEW, receipts_view: receipt.source_view,
      receipt_rules_sha256: receipt.rules_sha256, quarterly_rules_sha256: quarterly.rules_sha256},
    scenario_only: true as const, procurement_execution_approved: false as const,
  }
}

const INVALID_INPUT = {code: 'INVALID_GROWTH_SCENARIO', error: 'Check the growth, segments, preparation and acknowledgement.'}

export const growthScenarioJsonError: ErrorRequestHandler = (error, req, res, next) => {
  if (req.method === 'POST' && req.path === '/' && error?.type === 'entity.parse.failed') {
    res.setHeader('Cache-Control', 'no-store')
    res.status(400).json(INVALID_INPUT)
    return
  }
  next(error)
}

export function growthScenarioHandler(read = readGrowthScenario) {
  return async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store')
    const input = parseGrowthScenario(req.body)
    if (!input || Object.keys(req.query).length) {
      return res.status(400).json(INVALID_INPUT)
    }
    try {
      return res.json(await read(input))
    } catch {
      return res.status(503).json({code: 'GROWTH_SCENARIO_UNAVAILABLE', error: 'Growth scenario unavailable. Retry.'})
    }
  }
}
