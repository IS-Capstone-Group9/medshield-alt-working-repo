import assert from 'node:assert/strict'
import {once} from 'node:events'
import {test, type TestContext} from 'node:test'
import express from 'express'
import {growthScenarioHandler, growthScenarioJsonError, parseGrowthScenario, readGrowthScenario, readGrowthSegmentEvidence} from '../src/growthScenario'

const valid = {growth_pct: 50, segments: ['government', 'hospital'], prepare: 'cash_first', acknowledged: true}
type Readers = NonNullable<Parameters<typeof readGrowthScenario>[1]>
const source = {dataset_id: 'synthetic', fact_version: 0}
const fixture: Readers = {
  receipts: async () => ({
    latest_period: '2026-09', source_view: 'synthetic_receipts',
    quarter: {
      next: {period: '2026Q4', forecast: 400, low: 320, high: 480},
      test: [{period: '2026Q3', forecast: 350, actual: 410, low: 280, high: 420, covered: true}],
    },
  } as Awaited<ReturnType<Readers['receipts']>>),
  quarterly: async () => ({
    latest_period: '2026-09', source,
    routine: {next: {quarter: '2026Q4', point_php: 1_000_000, low_php: 800_000, high_php: 1_200_000}},
  } as Awaited<ReturnType<Readers['quarterly']>>),
  readiness: async () => ({
    latest_period: '2026-09', source, government_range: {for_period: '2026-10', p90_php: 250_000},
  } as Awaited<ReturnType<Readers['readiness']>>),
  segments: async () => ({
    share_start: '2025-10', share_end: '2026-09', recent_start: '2026-07', recent_end: '2026-09',
    comparison_start: '2025-07', comparison_end: '2025-09',
    total_php: 10_000_000, by_segment: {government: 3_000_000, hospital: 2_000_000, private_accounts: 4_000_000},
    recent_php: 3_000_000, comparison_php: 2_000_000,
  }),
}

function scenario(overrides: Record<string, unknown> = {}, readers = fixture) {
  const input = parseGrowthScenario({...valid, ...overrides})
  assert.ok(input)
  return readGrowthScenario(input, readers)
}

async function endpoint(t: TestContext, readers = fixture) {
  const app = express()
  app.use(express.json())
  app.use('/api/planning/growth-scenario', growthScenarioJsonError)
  app.post('/api/planning/growth-scenario', growthScenarioHandler(input => readGrowthScenario(input, readers)))
  const server = app.listen(0, '127.0.0.1')
  t.after(() => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())))
  await once(server, 'listening')
  const address = server.address()
  assert.ok(address && typeof address !== 'string')
  return (body: unknown) => fetch(`http://127.0.0.1:${address.port}/api/planning/growth-scenario`, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body),
  })
}

test('cash-first grows 50% of half of the baseline and holds reserve without stocking', async () => {
  const r = await scenario()
  assert.equal(r.share, .5)
  assert.equal(r.multiplier, 1.25)
  assert.deepEqual(r.scenario, {receipts: {point: 500, low: 400, high: 600},
    routine_php: {point: 1_250_000, low: 1_000_000, high: 1_500_000}, readiness_reserve_php: 312_500})
  assert.deepEqual(r.costs.prepared_no_growth, {extra_stock_php: 0, carrying_php: 0, expiry_php: 0, total_stock_cost_php: 0, reserve_held_php: 62_500})
  assert.deepEqual(r.costs.not_prepared_growth, {shortfall_php: 250_000, shortfall_receipts: 100, reserve_gap_php: 62_500})
  assert.equal(r.context.government_hospital_change_pct, 50)
  assert.equal(r.context.last_quarter_receipts.covered, true)
  assert.equal(r.assumptions.reserve_period, '2026-10')
  assert.equal(r.source_release.dataset_id, 'synthetic')
  assert.equal(r.scenario_only, true)
  assert.equal(r.procurement_execution_approved, false)
})

test('stock cost and unprepared shortfall rise with growth', async () => {
  const low = await scenario({prepare: 'stock', growth_pct: 20})
  const full = await scenario({prepare: 'stock'})
  const max = await scenario({prepare: 'stock', growth_pct: 200})
  const cost = full.costs.prepared_no_growth
  assert.equal(cost.extra_stock_php, 102_425)
  assert.equal(cost.carrying_php, 6_401.5625)
  assert.ok(Math.abs(cost.expiry_php - 7_989.15) < 1e-8)
  assert.ok(Math.abs(cost.total_stock_cost_php - 14_390.7125) < 1e-8)
  for (const field of ['extra_stock_php', 'carrying_php', 'expiry_php', 'total_stock_cost_php'] as const) {
    assert.ok(low.costs.prepared_no_growth[field] < cost[field] && cost[field] < max.costs.prepared_no_growth[field])
  }
  assert.ok(low.costs.not_prepared_growth.shortfall_php < full.costs.not_prepared_growth.shortfall_php)
  assert.ok(full.costs.not_prepared_growth.shortfall_receipts < max.costs.not_prepared_growth.shortfall_receipts)
})

test('staging quantifies downsides at the first stage and the unused preparation gap', async () => {
  const r = await scenario({prepare: 'staged', stage_pct: 20})
  const stage = r.costs.staged!
  assert.equal(stage.multiplier, 1.1)
  assert.ok(Math.abs(stage.scenario.receipts.point - 440) < 1e-8)
  assert.ok(Math.abs(stage.prepared_no_growth.total_stock_cost_php - 5_756.285) < 1e-8)
  assert.ok(stage.prepared_no_growth.total_stock_cost_php < r.costs.prepared_no_growth.total_stock_cost_php)
  assert.ok(Math.abs(stage.not_prepared_growth.shortfall_php - 100_000) < 1e-8)
  assert.ok(Math.abs(stage.remainder.shortfall_php - 150_000) < 1e-8)
  assert.ok(Math.abs(stage.remainder.shortfall_receipts - 60) < 1e-8)
  assert.equal(stage.remainder.reserve_gap_php, 37_500)
})

test('each invalid field returns 400 before source reads', async t => {
  const post = await endpoint(t, {...fixture, receipts: async () => assert.fail('Invalid input started a source read')})
  const invalid = [
    null, [], {}, {...valid, unexpected: true},
    ...['50', 0, -1, 201, null].map(growth_pct => ({...valid, growth_pct})),
    ...[[], 'government', ['unknown'], ['hospital', 'hospital'], [null]].map(segments => ({...valid, segments})),
    ...['credit', null].map(prepare => ({...valid, prepare})),
    ...[undefined, 0, -1, 50, 51, '20', null].map(stage_pct => ({...valid, prepare: 'staged', stage_pct})),
    {...valid, stage_pct: 20}, ...[false, 'true', 1, undefined].map(acknowledged => ({...valid, acknowledged})),
  ]
  for (const body of invalid) {
    const response = await post(body)
    assert.equal(response.status, 400, JSON.stringify(body))
    assert.equal((await response.json()).code, 'INVALID_GROWTH_SCENARIO')
  }
  assert.equal(parseGrowthScenario({...valid, growth_pct: Infinity}), null)
  assert.equal(parseGrowthScenario({...valid, growth_pct: NaN}), null)
  assert.ok(parseGrowthScenario({...valid, growth_pct: 200}))
})

test('the route returns populated values and flags after valid input', async t => {
  const post = await endpoint(t)
  const response = await post(valid)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await response.json(), JSON.parse(JSON.stringify(await scenario())))
})

test('each unavailable source rejects and the handler returns 503 with no values', async t => {
  for (const reader of ['receipts', 'quarterly', 'readiness', 'segments'] as const) {
    const readers = {...fixture, [reader]: async () => {throw new Error('synthetic outage')}}
    await assert.rejects(scenario({}, readers), /synthetic outage/)
    const post = await endpoint(t, readers)
    const response = await post(valid)
    assert.equal(response.status, 503)
    assert.deepEqual(await response.json(), {code: 'GROWTH_SCENARIO_UNAVAILABLE', error: 'Growth scenario unavailable. Retry.'})
  }
})

test('mixed baseline quarters fail closed', async () => {
  const mismatched = {...fixture, quarterly: async () => {
    const response = await fixture.quarterly()
    return {...response, routine: {...response.routine, next: {...response.routine.next, quarter: '2027Q1'}}}
  }}
  await assert.rejects(scenario({}, mismatched), /baseline periods or releases/)
})

test('segment evidence uses eligible net, all buyers in its denominator and separate matched windows', async () => {
  const periods = ['2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02',
    '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10']
  const rows = periods.flatMap((period, index) => [
    {period, buyer_type: 'government', net_php: index >= 12 ? '20' : '10'},
    {period, buyer_type: 'house_accounts', net_php: '10'},
  ])
  type Execute = NonNullable<Parameters<typeof readGrowthSegmentEvidence>[2]>
  const execute = (data: typeof rows): Execute => async (sql) => {
    assert.match(sql, /workspace\.medshield_warehouse\.sales_area_v1/)
    assert.match(sql, /is_net_sales_technically_eligible/)
    assert.match(sql, /DATE'2025-08-01'.*DATE'2026-11-01'/s)
    return {rows: data} as Awaited<ReturnType<Execute>>
  }
  const result = await readGrowthSegmentEvidence('2026Q4', '2026-10', execute(rows))
  assert.equal(result.share_start, '2025-10')
  assert.equal(result.share_end, '2026-09')
  assert.equal(result.by_segment.government, 150)
  assert.equal(result.total_php, 270)
  assert.equal(result.recent_php, 60)
  assert.equal(result.comparison_php, 30)
  await assert.rejects(readGrowthSegmentEvidence('2026Q4', '2026-10', execute(rows.filter(row => row.period !== '2025-11'))), /Incomplete/)
})
