import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import express from 'express'
import type {AddressInfo} from 'node:net'
import ts from 'typescript'
import {
  formatPeso, formatPesoExact, formatPct, formatPts, formatRatio, confidenceLevel, isNarrowPass, validateCard, readInsightCards,
  parseInsightQuery, InsightInputError, INSIGHT_PAGES, SCENARIO_CAVEAT, RECORDING_CAVEAT, PAST_DATA_CAVEAT, UNAVAILABLE_TEXT,
  buildOverviewCard, buildDiagnosticsCard, buildForecastCard, buildMissMatrix, buildPlanningCard, visualIsFinite, sanitizeVisual,
  type InsightReaders, type InsightCard,
} from '../src/insightCards'

// Gold-shaped fixtures. Two years whose totals sum to the reconciled control ₱638,015,351.53.
const NET_2025 = 400_000_000.00, NET_2026 = 238_015_351.53
const months = (y: number, n: number, total: number, large: number, docs: number) => Array.from({length: n}, (_, i) => ({
  period: `${y}-${String(i + 1).padStart(2, '0')}`, base_php: (total - large) / n, large_php: large / n, large_documents: docs / n, total_php: total / n}))
const streams = {months: [...months(2025, 12, NET_2025, 180_000_000, 96), ...months(2026, 9, NET_2026, 120_000_000, 72)]}
const marginDrivers = {source: {dataset_id: 'fixture', fact_version: 7}, years: [
  {year: 2025, months: 12, net_php: NET_2025, gross_margin_php: 0.6 * 0.9 * NET_2025, margin_pct: 60, margin_coverage_pct: 90, coverage: {cohort_shift_flag: false}, change: null},
  {year: 2026, months: 9, net_php: NET_2026, gross_margin_php: 0.58 * 0.88 * NET_2026, margin_pct: 58, margin_coverage_pct: 88, coverage: {cohort_shift_flag: false},
    change: {from_year: 2025, change_pts: -2, by_category: {mix_pts: -1.5, rate_pts: -0.5}}},
]}
const ext = {years: [{year: 2025, order_size: {documents: 2400, mean_php: 166_000}}, {year: 2026, order_size: {documents: 1800, mean_php: 132_000}}]}
const areas = {source: {view: 'fixture'}, years: [{year: 2026, net_php: 1000, provinces: {Quezon: 700, Batangas: 236, Unresolved: 64}}]}
const watchlist = {target_month: '2026-09', families: [{family: 'PARACETAMOL'}, {family: 'AMOXICILLIN'}], evaluation: {first_target: '2024-02', last_target: '2026-09', months: 32, hits: 301, baseline_hits: 229, slots: 320, eligible_sellers: 1182}}
const receipt = {latest_period: '2026-09', quarter: {next: {period: '2026Q4', forecast: 328.5, low: 278, high: 378}, backtest: {wape_pct: 9.9936, scored: 11}}}
const quarterly = {routine: {covered: 8, test_quarters: Array(11).fill({}), next: {quarter: '2026Q4', point_php: 22_350_000, low_php: 15_610_000, high_php: 36_830_000}}}
const surge = {preparedness_window_months: [7, 8, 9, 10], scenarios: [{peak_vs_other_ratio: 0.99}, {peak_vs_other_ratio: 1.02}, {peak_vs_other_ratio: 0.95}], coverage_note: 'Same years on both sides.', evidence_note: 'Sales did not rise in disease seasons.'}
const policy = {lead_days: 14, origin_period: '2026-09', policy_version: 'v2', totals: {families: 120, order_up_to_php: 12_580_000, safety_stock_php: 3_100_000, monthly_demand_php: 6_000_000},
  backtest: {first_origin: '2018-12', last_origin: '2026-07', family_months: 9000, fill_rate: 0.87, cycle_service: 0.81}}
const readers = (over: Partial<InsightReaders> = {}): InsightReaders => ({
  marginDrivers: async () => marginDrivers, salesStreams: async () => streams, descriptiveExtensions: async () => ext, areaClassification: async () => areas,
  medicineWatchlist: async () => watchlist, receiptForecast: async () => receipt, quarterlyRange: async () => quarterly, surgePreparedness: async () => surge,
  prescriptivePolicy: async () => policy, ...over})
const ALL = {year: null, baseYear: null, targetYear: null}
const byId = async (over: Partial<InsightReaders> = {}, f = ALL) => Object.fromEntries((await readInsightCards(INSIGHT_PAGES, f, readers(over))).cards.map(c => [c.page, c])) as Record<string, InsightCard>
const text = (c: InsightCard) => JSON.stringify(c)

test('formatters use real Unicode and refuse non-finite input', () => {
  assert.equal(formatPeso(638_015_351.53), '₱638.0M'); assert.equal(formatPeso(137_316), '₱137.3k'); assert.equal(formatPeso(-17_100_000), '−₱17.1M')
  assert.equal(formatPesoExact(638_015_351.53), '₱638,015,351.53'); assert.equal(formatPct(59.03), '59.0%'); assert.equal(formatPts(-17.1), '−17.1 pts'); assert.equal(formatPts(0.7), '+0.7 pts')
  assert.equal(formatRatio(301, 320), '94% (301 of 320)')
  for (const bad of [null, undefined, NaN, Infinity, '1']) { assert.equal(formatPeso(bad), null); assert.equal(formatPct(bad), null); assert.equal(formatPts(bad), null) }
})

test('confidence dots follow the documented thresholds and narrow passes are detected', () => {
  assert.equal(confidenceLevel('exact').dots, 4); assert.equal(confidenceLevel('forecast-error', 9.99).dots, 3)
  assert.equal(confidenceLevel('forecast-error', 20).dots, 2); assert.equal(confidenceLevel('forecast-error', 49.7).dots, 1)
  assert.equal(confidenceLevel('hit-rate', 94).dots, 3); assert.equal(confidenceLevel('scenario').dots, 2)
  assert.equal(isNarrowPass(0.216, 0.25, true), true); assert.equal(isNarrowPass(0.142, 0.25, true), false)
})

test('overview reconciles to the Gold control and scopes the split, margin base and recorded months (fixes 1, 2, 5, 8)', async () => {
  const c = (await byId()).overview
  assert.equal(c.status, 'ok')
  const d = c.details!.find(x => x.label === 'Net sales')!.value
  assert.equal(d, '₱638,015,351.53')
  assert.match(c.stats![0].label, /21 of 21 recorded months/)
  assert.match(c.answer!, /with margin data/); assert.ok(c.scope!.denominator)
  // The fixture starts in 2025, so the split window starts there; with full history it starts Jan 2020.
  assert.match(c.meaning!, /^Of Jan 2025–Sep 2026 sales \(₱638\.0M\)/)
  assert.match(c.meaning!, /72 large orders in Jan 2026–Sep 2026/)
  const full = buildOverviewCard(marginDrivers, {months: [...months(2019, 12, 1e8, 0, 0), ...streams.months]}, {year: 2026, baseYear: null, targetYear: null})
  assert.match(full.meaning!, /^Of Jan 2026–Sep 2026 sales/)
  assert.ok(c.caveats.some(x => /Margin uses only sales with margin data \(₱569\.5M of ₱638\.0M\)/.test(x)))
})

test('gaps in recorded months are stated, never filled', () => {
  const gappy = {months: streams.months.filter(m => m.period !== '2025-06')}
  const md = structuredClone(marginDrivers); md.years[0].months = 11
  const c = buildOverviewCard(md, gappy, ALL)
  assert.match(c.stats![0].label, /20 of 21 recorded months/); assert.ok(c.caveats.some(x => /1 of 21 months .* no recorded sales/.test(x)))
})

test('diagnostics compares matched months, shows both margin parts and flags partial-itemization years (fixes 3, 7)', async () => {
  const c = (await byId()).diagnostics
  assert.equal(c.status, 'ok'); assert.match(c.scope!.period, /2025 vs 2026, Jan–Sep 2026/)
  assert.ok(c.caveats.includes(RECORDING_CAVEAT))
  assert.match(c.meaning!, /−1\.5 pts came from selling a different product mix and −0\.5 pts from price or cost/)
  assert.equal(c.visual?.kind, 'margin-bridge'); assert.ok(c.stats!.some(s => /Orders · average size/.test(s.label)))
  // Non-consecutive years: no mix/rate split, and a note says why.
  const md = structuredClone(marginDrivers) as any
  md.years.unshift({year: 2019, months: 12, net_php: 1e8, gross_margin_php: 5e7, margin_pct: 70, margin_coverage_pct: 95, coverage: {}, change: null})
  const far = buildDiagnosticsCard(md, {months: [...months(2019, 12, 1e8, 0, 0), ...streams.months]}, ext, {year: null, baseYear: 2019, targetYear: 2026})
  assert.equal(far.visual, undefined); assert.ok(far.caveats.some(x => /back-to-back/.test(x))); assert.deepEqual(validateCard(far), [])
  assert.throws(() => buildDiagnosticsCard(marginDrivers, {months: [...months(2019, 12, 1e8, 0, 0), ...streams.months]}, ext, {year: null, baseYear: 2019, targetYear: 2026}), /Margin years missing/)
})

test('area coverage is stated as a share of recorded sales (fix 4)', async () => {
  const c = (await byId()).areas
  assert.match(c.stats![0].label, /of recorded sales/); assert.match(c.answer!, /93\.6% of recorded sales/)
})

test('null test results are never stated as proof (fix 6)', async () => {
  const c = (await byId()).seasonal
  assert.equal(c.status, 'ok'); assert.match(c.answer!, /showed no reliable rise/); assert.doesNotMatch(text(c), /does not drive|no season|don't stock up/i)
  assert.ok(c.caveats.some(x => /decision 017/.test(x)))
})

test('retrospective results carry the past-data tag and scenarios the purchase-order caveat (fix 10)', async () => {
  const cards = await byId()
  assert.ok(cards.products.caveats.includes(PAST_DATA_CAVEAT)); assert.match(cards.products.answer!, /301 of 320/)
  assert.ok(cards.planning.caveats.includes(SCENARIO_CAVEAT)); assert.ok(cards.planning.caveats.includes(PAST_DATA_CAVEAT))
  assert.match(cards.planning.meaning!, /below the 95% target/)
})

test('forecast shows the range and keeps jargon out of the card body', async () => {
  const c = (await byId()).forecast
  assert.match(c.answer!, /about 329 routine deliveries in Q4 2026 \(likely 278–378\)/); assert.match(c.answer!, /₱15\.6M and ₱36\.8M/)
  assert.equal(c.confidence!.dots, 3)
  for (const s of [c.answer, c.meaning, ...c.stats!.map(x => x.label)]) assert.doesNotMatch(String(s), /WAPE|Brier|STL/)
})

test('all seven cards render and pass the validator on fixtures', async () => {
  const r = await readInsightCards(INSIGHT_PAGES, ALL, readers())
  assert.equal(r.cards.length, 7); for (const c of r.cards) { assert.equal(c.status, 'ok', `${c.id}: ${c.unavailableReason}`); assert.deepEqual(validateCard(c), []) }
  assert.equal(r.procurement_approved, false)
})

test('a failing reader or a null input degrades only its own card, with no substitute numbers', async () => {
  const r = await byId({receiptForecast: async () => { throw new Error('private outage') }})
  assert.equal(r.forecast.status, 'unavailable'); assert.deepEqual(r.forecast.caveats, [UNAVAILABLE_TEXT]); assert.equal(r.forecast.stats, undefined)
  assert.doesNotMatch(text(r.forecast), /private|₱/); assert.equal(r.overview.status, 'ok')
  for (const bad of [null, NaN, Infinity]) {
    const p = structuredClone(policy) as any; p.totals.order_up_to_php = bad
    const c = (await byId({prescriptivePolicy: async () => p})).planning
    assert.equal(c.status, 'unavailable'); assert.equal(c.answer, undefined)
  }
})

test('every card carries a decision line with a rule-based traffic light', async () => {
  const cards = await byId()
  for (const c of Object.values(cards)) { assert.ok(c.decision?.text, c.id); assert.ok(['green', 'amber', 'red'].includes(c.decision!.light)); assert.ok(c.decision!.rule) }
  assert.equal(cards.diagnostics.decision!.light, 'amber')
  assert.match(cards.diagnostics.decision!.text, /product mix/)
  assert.equal(cards.forecast.decision!.light, 'green'); assert.match(cards.forecast.decision!.text, /about 329 routine deliveries in Q4 2026, with room up to 378/)
  assert.equal(cards.planning.decision!.light, 'red')
  assert.equal(cards.products.decision!.light, 'green')
  const drop = structuredClone(marginDrivers) as any; drop.years[1].margin_pct = 50; drop.years[1].change.by_category = {mix_pts: -2, rate_pts: -8}
  const red = (await byId({marginDrivers: async () => drop})).diagnostics
  assert.equal(red.decision!.light, 'red'); assert.match(red.decision!.text, /prices or costs/)
})

test('new visuals: margin bridge, recent quarters with range, readiness month strip', async () => {
  const r2 = structuredClone(receipt) as any; r2.quarter.test = [{period: '2026Q1', actual: 300}, {period: '2026Q2', actual: 320}, {period: '2026Q3', actual: 335}]
  const cards = await byId({receiptForecast: async () => r2})
  const v = cards.forecast.visual as any
  assert.equal(v.kind, 'range-history'); assert.deepEqual(v.points.map((p: any) => p.label), ['Q1 26', 'Q2 26', 'Q3 26']); assert.equal(v.nextLabel, 'Q4 26')
  assert.deepEqual((cards.seasonal.visual as any).months, [7, 8, 9, 10])
  const b = cards.diagnostics.visual as any; assert.equal(b.fromPct + b.mixPts + b.ratePts, b.toPct)
})

test('a chart with a non-finite value is dropped, the card itself still shows', async () => {
  const w = structuredClone(watchlist) as any; w.evaluation.slots = 320; w.evaluation.baseline_hits = 229
  const r = await readInsightCards(['products'], ALL, readers({medicineWatchlist: async () => w}))
  assert.equal(r.cards[0].visual?.kind, 'target-meter')
  assert.equal(visualIsFinite({kind: 'target-meter', valuePct: NaN, targetPct: 95, title: 't'}), false)
  assert.equal(visualIsFinite({kind: 'range-history', title: 't', points: [{label: 'a', value: Infinity}], nextLabel: 'n', low: 1, point: 2, high: 3}), false)
})

test('every card explains its method in plain words, with live evidence where it cites results', async () => {
  const cards = await byId()
  for (const c of Object.values(cards)) for (const k of ['name', 'how', 'why', 'read', 'defend'] as const) assert.ok(c.model?.[k], `${c.id}.${k}`)
  assert.match(cards.products.model!.defend, /301 of 320 picks sold versus 229 of 320/)
  assert.match(cards.forecast.model!.defend, /11 past quarters .* average miss 10\.0%/)
  assert.match(cards.planning.model!.defend, /9000 product-months/)
  assert.match(cards.overview.model!.defend, /₱638,015,351\.53/)
  assert.match(cards.seasonal.model!.why, /decision 017/)
})

test('validator blocks banned phrasing, missing scope and missing caveats', () => {
  const base: InsightCard = {id: 'x', step: '01', layer: 'descriptive', page: 'overview', question: 'q', status: 'ok', answer: 'a', meaning: 'b',
    scope: {period: 'p', population: 'pop', denominator: null}, confidence: {dots: 4, phrase: 'x'}, decision: {text: 'Do x.', light: 'green', rule: 'r'}, model: {name: 'n', how: 'h', why: 'w', read: 'r', defend: 'd'}, evidenceType: 'Observed', retrospective: false, caveats: [], action: {label: 'l', targetPage: 'overview'}}
  assert.deepEqual(validateCard(base), [])
  assert.ok(validateCard({...base, meaning: 'Rain does not drive sales'}).length)
  assert.ok(validateCard({...base, meaning: 'There is no season'}).length)
  assert.ok(validateCard({...base, answer: 'WAPE 9.9%'}).length)
  assert.ok(validateCard({...base, answer: 'Gross margin 59% on sales'}).length)
  assert.ok(validateCard({...base, scope: undefined}).length)
  assert.ok(validateCard({...base, evidenceType: 'Scenario'}).length)
  assert.ok(validateCard({...base, retrospective: true}).length)
  assert.ok(validateCard({...base, decision: undefined}).length)
  assert.ok(validateCard({...base, model: undefined}).length)
  assert.ok(validateCard({...base, model: {name: 'n', how: 'h', why: 'This proves demand', read: 'r', defend: 'd'}}).length)
  assert.ok(validateCard({...base, decision: {text: 'Rain does not drive sales', light: 'green', rule: 'r'}}).length)
})

test('query parsing accepts years from 2017 and rejects unknown or malformed input', () => {
  assert.equal(parseInsightQuery({}).pages.length, 7)
  assert.deepEqual(parseInsightQuery({page: 'forecast', year: '2017'}).filters, {year: 2017, baseYear: null, targetYear: null})
  for (const q of [{page: 'x'}, {year: '2016'}, {year: '20x6'}, {baseYear: '2026', targetYear: '2025'}, {foo: '1'}, {year: ['2025', '2026']}])
    assert.throws(() => parseInsightQuery(q as any), InsightInputError)
})

test('actual route denies unauthenticated access, rejects bad filters and fails closed', async () => {
  const source = ts.createSourceFile('server.ts', readFileSync('src/server.ts', 'utf8'), ts.ScriptTarget.Latest, true)
  const route = source.statements.find(n => ts.isExpressionStatement(n) && ts.isCallExpression(n.expression) && n.expression.expression.getText(source) === 'app.get' && (n.expression.arguments[0] as ts.StringLiteral).text === '/api/insights')!
  assert.ok(route, 'route present')
  const code = ts.transpileModule(route.getText(source), {compilerOptions: {target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None}}).outputText
  const app = express(); let offline = false
  const fail = async () => { if (offline) throw new Error('private'); return null }
  const r = readers()
  const wrap = (k: keyof InsightReaders) => async () => { await fail(); return r[k]() }
  new Function('app', 'requireAuth', 'parseInsightQuery', 'InsightInputError', 'readInsightCards', 'POLICY', 'readMarginDrivers', 'readSalesStreams', 'readDescriptiveExtensions', 'readAreaClassification',
    'readMedicineWatchlist', 'readReceiptForecast', 'readQuarterlyRange', 'readCategoryForecasts', 'readSurgePreparedness', 'readPrescriptivePolicy', 'const cachedRead=(_k,read)=>read();' + code)(
    app, (req: any, res: any, next: any) => req.headers.authorization ? next() : res.sendStatus(401), parseInsightQuery, InsightInputError, readInsightCards, {defaultLeadDays: 14, leadDays: [7, 14, 30]},
    wrap('marginDrivers'), wrap('salesStreams'), wrap('descriptiveExtensions'), wrap('areaClassification'), wrap('medicineWatchlist'), wrap('receiptForecast'), wrap('quarterlyRange'),
    async () => { await fail(); return {source: {latest_month: '2026-09'}, with_peso_forecast: [], irregular_series: []} },
    wrap('surgePreparedness'), async (days: number = 14) => { await fail(); return {...policy, lead_days: days} })
  const server = app.listen(0); await new Promise<void>(res => server.once('listening', res))
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port + '/api/insights'
  try {
    assert.equal((await fetch(url)).status, 401); const headers = {authorization: 'fixture'}
    for (const q of ['?page=nope', '?year=2016', '?baseYear=2026&targetYear=2025', '?other=1']) assert.equal((await fetch(url + q, {headers})).status, 400)
    const ok = await fetch(url + '?page=all', {headers}); assert.equal(ok.status, 200); assert.equal((await ok.json()).cards.length, 7)
    offline = true; const down = await fetch(url, {headers}); assert.equal(down.status, 503)
    const body = JSON.stringify(await down.json()); assert.doesNotMatch(body, /private|₱/)
  } finally { server.closeAllConnections(); await new Promise<void>(res => server.close(() => res())) }
})

const categoryForecastFixture = {
  source: {latest_month: '2026-09'},
  with_peso_forecast: [
    {series: 'Company total', status: 'peso forecast', test_wape_pct: 22, avg_monthly_miss_php: 1_500_000},
    {series: 'All medical', status: 'peso forecast', test_wape_pct: 25, avg_monthly_miss_php: 1_200_000},
    {series: 'All non-medical', status: 'peso forecast', test_wape_pct: 40, avg_monthly_miss_php: 300_000},
    {series: 'Medicines', status: 'peso forecast', test_wape_pct: 32, avg_monthly_miss_php: 735_000},
    {series: 'Vitamins', status: 'peso forecast', test_wape_pct: 24, avg_monthly_miss_php: 210_000},
  ],
  irregular_series: [
    {series: 'Vaccines', status: 'too irregular for a peso forecast', test_wape_pct: 64, avg_monthly_miss_php: 980_000},
    {series: 'Topicals', status: 'too irregular for a peso forecast', test_wape_pct: 88, avg_monthly_miss_php: 95_000},
  ],
}

test('miss-matrix builds from fixture, excludes rollups, and computes median split correctly', () => {
  const m = buildMissMatrix(categoryForecastFixture)!
  assert.ok(m)
  assert.equal(m.kind, 'miss-matrix')
  assert.equal(m.wapeLimit, 50)
  assert.deepEqual(m.points.map(p => p.label).sort(), ['Medicines', 'Topicals', 'Vaccines', 'Vitamins'])
  // Sorted missPhp: 95_000, 210_000, 735_000, 980_000 -> even median = (210_000 + 735_000) / 2 = 472_500
  assert.equal(m.missMedianPhp, 472_500)
  // Odd count check: drop Topicals -> 210_000, 735_000, 980_000 -> median = 735_000
  const odd = buildMissMatrix({...categoryForecastFixture, irregular_series: [categoryForecastFixture.irregular_series[0]]})!
  assert.equal(odd.missMedianPhp, 735_000)
})

test('miss-matrix drops non-finite points and drops the visual when fewer than 3 points remain', () => {
  const dirty = {
    source: {latest_month: '2026-09'},
    with_peso_forecast: [
      {series: 'Medicines', status: 'peso forecast', test_wape_pct: 32, avg_monthly_miss_php: 735_000},
      {series: 'Broken', status: 'peso forecast', test_wape_pct: NaN, avg_monthly_miss_php: 500_000},
      {series: 'Vitamins', status: 'peso forecast', test_wape_pct: 24, avg_monthly_miss_php: 210_000},
    ],
    irregular_series: [
      {series: 'NullMiss', status: 'too irregular for a peso forecast', test_wape_pct: 70, avg_monthly_miss_php: null},
    ],
  }
  assert.equal(buildMissMatrix(dirty), undefined)
  // visualIsFinite and sanitizeVisual drop non-finite points and drop visual if < 3 remain
  const raw = {
    kind: 'miss-matrix' as const, title: 't', wapeLimit: 50, missMedianPhp: 500,
    points: [
      {label: 'A', wapePct: 20, missPhp: 100, forecastable: true},
      {label: 'B', wapePct: 60, missPhp: 900, forecastable: false},
      {label: 'C', wapePct: 40, missPhp: 500, forecastable: true},
      {label: 'Bad', wapePct: Infinity, missPhp: 300, forecastable: false},
    ],
  }
  assert.equal(visualIsFinite(raw), false)
  const cleaned = sanitizeVisual(raw) as any
  assert.equal(cleaned.points.length, 3)
  assert.equal(cleaned.missMedianPhp, 500)
  assert.equal(sanitizeVisual({...raw, points: raw.points.slice(0, 2)}), undefined)
})

test('card 05 adds costliest-category sentence, cash-buffer decision line, and percent-vs-peso defend example with no jargon', async () => {
  const cards = await byId({categoryForecasts: async () => categoryForecastFixture})
  const c = cards.forecast
  assert.equal(c.status, 'ok')
  assert.equal(c.visual?.kind, 'miss-matrix')
  assert.match(c.meaning!, /The costliest category to get wrong is Vaccines, off by about ₱980\.0k a month on average \(Jan 2024–Sep 2026\)\./)
  assert.match(c.decision!.text, /hold a cash buffer for Vaccines instead of a forecast\./)
  assert.match(c.model!.defend, /Percent error alone misleads: Topicals had the highest average miss \(88\.0%/)
  assert.match(c.model!.defend, /Vaccines cost the most in pesos/)
  assert.deepEqual(validateCard(c), [])
  for (const s of [c.decision!.text, c.answer, c.meaning, ...c.stats!.map(x => x.label)]) assert.doesNotMatch(String(s), /\bWAPE\b|\bBrier\b|\bSTL\b|CRISP-DM/)

  // When costliest IS forecastable, no cash-buffer clause is appended
  const forecastableTop = buildForecastCard(receipt, quarterly, {
    ...categoryForecastFixture,
    irregular_series: [{series: 'Topicals', status: 'too irregular for a peso forecast', test_wape_pct: 88, avg_monthly_miss_php: 95_000}],
  })
  assert.doesNotMatch(forecastableTop.decision!.text, /hold a cash buffer/)
  // Category forecast failure drops only the matrix, never the card
  const degraded = await byId({categoryForecasts: async () => { throw new Error('mart offline') }})
  assert.equal(degraded.forecast.status, 'ok')
  assert.notEqual(degraded.forecast.visual?.kind, 'miss-matrix')
})

test('card 07 builds lead-time-compare from 3 fixtures and survives a single failed lead time', async () => {
  const byLead = (d: number) => ({
    ...policy,
    lead_days: d,
    totals: {...policy.totals, order_up_to_php: d === 7 ? 9_400_000 : d === 30 ? 18_200_000 : 12_580_000},
    backtest: {...policy.backtest, fill_rate: d === 7 ? 0.82 : d === 30 ? 0.93 : 0.87, cycle_service: d === 7 ? 0.76 : d === 30 ? 0.90 : 0.81},
  })
  const cards = await byId({prescriptivePolicy: async () => byLead(14), prescriptivePolicyByLead: async d => byLead(d)})
  const c = cards.planning
  assert.equal(c.status, 'ok')
  assert.equal(c.visual?.kind, 'lead-time-compare')
  const vis = c.visual as any
  assert.deepEqual(vis.rows.map((r: any) => r.days), [7, 14, 30])
  assert.equal(vis.defaultDays, 14)
  assert.equal(vis.targetPct, 95)
  assert.match(c.meaning!, /If delivery takes 7–30 days instead of 14, the stock level moves from ₱9\.4M to ₱18\.2M\./)
  assert.equal(c.confidence!.dots, 2)
  assert.ok(c.caveats.includes(SCENARIO_CAVEAT))
  assert.ok(c.caveats.includes(PAST_DATA_CAVEAT))
  assert.deepEqual(validateCard(c), [])

  // One failed lead time (30 days fails) -> 2 rows remain, card stays valid
  const partial = await byId({
    prescriptivePolicy: async () => byLead(14),
    prescriptivePolicyByLead: async d => { if (d === 30) throw new Error('timeout'); return byLead(d) },
  })
  assert.equal(partial.planning.status, 'ok')
  assert.equal(partial.planning.visual?.kind, 'lead-time-compare')
  assert.deepEqual((partial.planning.visual as any).rows.map((r: any) => r.days), [7, 14])
  assert.deepEqual(validateCard(partial.planning), [])

  // Both extra lead times fail -> lead-time-compare dropped (<2 rows), falls back to target-meter, card stays valid
  const fallback = await byId({
    prescriptivePolicy: async () => byLead(14),
    prescriptivePolicyByLead: async () => { throw new Error('timeout') },
  })
  assert.equal(fallback.planning.status, 'ok')
  assert.equal(fallback.planning.visual?.kind, 'target-meter')
  assert.deepEqual(validateCard(fallback.planning), [])
})
