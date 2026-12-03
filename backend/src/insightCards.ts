/**
 * Plain-language business answer cards (docs/INSIGHT_CARDS.md). Each card answers one business question for one
 * dashboard page using values read live from the existing Gold-backed readers (no new SQL, no stored figures).
 * Fail-closed: if a reader fails or any required number is missing or non-finite, that card is returned as
 * `unavailable` with no substitute numbers. Wording follows the validation rules in docs/INSIGHT_CARDS.md:
 * every number carries its period and population, percentages carry their denominator, null test results are
 * never stated as proof, and scenarios are never purchase orders.
 */

export type Layer = 'descriptive' | 'diagnostic' | 'predictive' | 'prescriptive'
export type EvidenceType = 'Observed' | 'Derived' | 'Forecast' | 'Scenario'
export type InsightPage = 'overview' | 'diagnostics' | 'areas' | 'products' | 'forecast' | 'seasonal' | 'planning'
export const INSIGHT_PAGES: readonly InsightPage[] = ['overview', 'diagnostics', 'areas', 'products', 'forecast', 'seasonal', 'planning']

export type MissMatrixPoint = {label: string; wapePct: number; missPhp: number; forecastable: boolean}
export type LeadTimeRow = {days: number; stockPhp: number; coveredPct: number; fullyCoveredPct: number}

export type Visual =
  | {kind: 'stacked-split'; leftPct: number; rightPct: number; leftLabel: string; rightLabel: string; title: string}
  | {kind: 'driver-pills'; parts: Array<{label: string; value: string}>; title: string}
  | {kind: 'range-track'; low: string; point: string; high: string; title: string}
  | {kind: 'target-meter'; valuePct: number; targetPct: number; title: string}
  | {kind: 'margin-bridge'; title: string; fromLabel: string; fromPct: number; mixPts: number; ratePts: number; toLabel: string; toPct: number}
  | {kind: 'range-history'; title: string; points: Array<{label: string; value: number}>; nextLabel: string; low: number; point: number; high: number}
  | {kind: 'month-strip'; title: string; months: number[]}
  | {kind: 'miss-matrix'; title: string; points: MissMatrixPoint[]; wapeLimit: number; missMedianPhp: number}
  | {kind: 'lead-time-compare'; title: string; rows: LeadTimeRow[]; defaultDays: number; targetPct: number}

/** Traffic light from a fixed, documented rule (docs/INSIGHT_CARDS.md); never a judgement call. */
export type Light = 'green' | 'amber' | 'red'
export type Decision = {text: string; light: Light; rule: string}

/**
 * Plain-language explanation of the method behind a card, so the number can be defended:
 * what the method is, how it works, why it was chosen over alternatives, how to read the result, and the evidence for it.
 */
export type ModelExplanation = {name: string; how: string; why: string; read: string; defend: string}

export type InsightCard = {
  id: string; step: string; layer: Layer; page: InsightPage; question: string
  status: 'ok' | 'unavailable'; unavailableReason?: string
  stats?: Array<{value: string; label: string}>
  decision?: Decision
  model?: ModelExplanation
  visual?: Visual
  answer?: string; meaning?: string
  scope?: {period: string; population: string; denominator: string | null}
  confidence?: {dots: 1 | 2 | 3 | 4; phrase: string}
  evidenceType: EvidenceType; retrospective: boolean
  caveats: string[]
  dataThrough?: string
  action: {label: string; targetPage: string}
  details?: Array<{label: string; value: string}>
}

export type InsightFilters = {year: number | null; baseYear: number | null; targetYear: number | null}

/** Readers the cards compose. Injected so tests can supply Gold-shaped rows. */
export type InsightReaders = {
  marginDrivers: () => Promise<any>
  salesStreams: () => Promise<any>
  descriptiveExtensions: () => Promise<any>
  areaClassification: () => Promise<any>
  medicineWatchlist: () => Promise<any>
  receiptForecast: () => Promise<any>
  quarterlyRange: () => Promise<any>
  categoryForecasts?: () => Promise<any>
  surgePreparedness: () => Promise<any>
  prescriptivePolicy: () => Promise<any>
  prescriptivePolicyByLead?: (leadDays: number) => Promise<any>
}

export const LEAD_TIME_COMPARE_DAYS: readonly number[] = [7, 14, 30]
const CATEGORY_ROLLUPS = new Set(['Company total', 'All medical', 'All non-medical'])
const WAPE_GATE_PCT = 50

/** Itemized sales are understated in these years (decision 029); comparisons touching them carry a caveat. */
export const PARTIAL_ITEMIZATION_YEARS: readonly number[] = [2024, 2025]
export const COVERAGE_SHIFT_PTS = 5
export const SCENARIO_CAVEAT = 'Planning scenario, not a purchase order.'
export const RECORDING_CAVEAT = 'Partly reflects more complete recording, not only real growth.'
export const PAST_DATA_CAVEAT = 'Tested on past data; not yet checked on new months.'
export const UNAVAILABLE_TEXT = 'Live data unavailable — no substitute figures shown.'

/** Phrases the validation review rejected (null results stated as proof, or advice the evidence does not support). */
export const BANNED_PHRASES: readonly RegExp[] = [
  /does(?: not|n't) drive/i, /\bno season\b/i, /don'?t stock up/i, /\bproves?\b/i, /\bguarantee/i,
  /a small number of/i, /company net income/i, /\bWAPE\b/, /\bBrier\b/, /\bSTL\b/, /CRISP-DM/,
]

// ---------- formatters ----------
const fin = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const MINUS = '−'
export function formatPeso(value: unknown): string | null {
  if (!fin(value)) return null
  const a = Math.abs(value), sign = value < 0 ? MINUS : ''
  if (a >= 1e9) return `${sign}₱${(a / 1e9).toFixed(2)}B`
  if (a >= 1e6) return `${sign}₱${(a / 1e6).toFixed(1)}M`
  if (a >= 1e3) return `${sign}₱${(a / 1e3).toFixed(1)}k`
  return `${sign}₱${a.toFixed(0)}`
}
export function formatPesoExact(value: unknown): string | null {
  if (!fin(value)) return null
  const s = Math.abs(value).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})
  return `${value < 0 ? MINUS : ''}₱${s}`
}
export function formatPct(value: unknown, digits = 1): string | null { return fin(value) ? `${value < 0 ? MINUS : ''}${Math.abs(value).toFixed(digits)}%` : null }
export function formatRatio(part: unknown, whole: unknown): string | null {
  return fin(part) && fin(whole) && whole > 0 ? `${Math.round(100 * part / whole)}% (${part} of ${whole})` : null
}
export function formatPts(value: unknown): string | null {
  if (!fin(value)) return null
  return `${value > 0 ? '+' : value < 0 ? MINUS : ''}${Math.abs(value).toFixed(1)} pts`
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function formatPeriod(p: unknown): string | null {
  const m = /^(\d{4})-(\d{2})$/.exec(String(p ?? ''))
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : null
}
const monthIndex = (p: string) => Number(p.slice(0, 4)) * 12 + Number(p.slice(5, 7)) - 1

/**
 * Confidence dots. Thresholds are documented in docs/INSIGHT_CARDS.md:
 * exact accounting → 4; forecast with average miss ≤ 12% → 3; ≤ 25% → 2; otherwise 1;
 * past-data hit rate ≥ 90% → 3, ≥ 70% → 2; scenarios cap at 2. A result within 15% of its pass threshold is "narrow".
 */
export function confidenceLevel(kind: 'exact' | 'forecast-error' | 'hit-rate' | 'scenario' | 'preparedness', value?: number): {dots: 1 | 2 | 3 | 4; phrase: string} {
  if (kind === 'exact') return {dots: 4, phrase: 'Exact count from recorded sales'}
  if (kind === 'preparedness') return {dots: 3, phrase: 'Recorded calendar; for readiness only'}
  if (kind === 'scenario') return {dots: 2, phrase: 'Scenario tested on past data'}
  if (kind === 'forecast-error') {
    if (!fin(value)) return {dots: 1, phrase: 'Accuracy unknown'}
    if (value <= 12) return {dots: 3, phrase: `Usually within about ${Math.round(value)}%`}
    if (value <= 25) return {dots: 2, phrase: `Often off by about ${Math.round(value)}%`}
    return {dots: 1, phrase: `Often off by about ${Math.round(value)}% — use the range`}
  }
  if (!fin(value)) return {dots: 1, phrase: 'Hit rate unknown'}
  if (value >= 90) return {dots: 3, phrase: `Right ${Math.round(value)}% of the time on past data`}
  if (value >= 70) return {dots: 2, phrase: `Right ${Math.round(value)}% of the time on past data`}
  return {dots: 1, phrase: `Right only ${Math.round(value)}% of the time on past data`}
}
export const isNarrowPass = (value: number, threshold: number, lowerIsBetter: boolean) =>
  lowerIsBetter ? value <= threshold && value > threshold * 0.85 : value >= threshold && value < threshold * 1.15

// ---------- fail-closed helpers ----------
class Missing extends Error {}
/** Returns the number or throws so the card degrades to unavailable. */
function need(v: unknown, what: string): number { if (!fin(v)) throw new Missing(`${what} missing`); return v }
function txt(v: string | null, what: string): string { if (v === null) throw new Missing(`${what} missing`); return v }

type Spec = Pick<InsightCard, 'id' | 'step' | 'layer' | 'page' | 'question' | 'evidenceType' | 'retrospective' | 'action'>
const SPECS: Record<InsightPage, Spec> = {
  overview: {id: 'overview-performance', step: '01', layer: 'descriptive', page: 'overview', question: 'How is the business doing overall?', evidenceType: 'Observed', retrospective: false, action: {label: 'Executive Summary', targetPage: 'overview'}},
  diagnostics: {id: 'diagnostics-drivers', step: '02', layer: 'diagnostic', page: 'diagnostics', question: 'Why did sales and margin change?', evidenceType: 'Derived', retrospective: false, action: {label: 'Sales Analysis', targetPage: 'diagnostics'}},
  areas: {id: 'areas-coverage', step: '03', layer: 'descriptive', page: 'areas', question: 'Where are sales coming from?', evidenceType: 'Observed', retrospective: false, action: {label: 'Sales by Area', targetPage: 'areas'}},
  products: {id: 'products-watchlist', step: '04', layer: 'predictive', page: 'products', question: 'Which products should we watch for the target month?', evidenceType: 'Forecast', retrospective: true, action: {label: 'Product Sales', targetPage: 'products'}},
  forecast: {id: 'forecast-outlook', step: '05', layer: 'predictive', page: 'forecast', question: 'What workload and sales should we expect for the target quarter?', evidenceType: 'Forecast', retrospective: false, action: {label: 'Sales Forecasts', targetPage: 'forecast'}},
  seasonal: {id: 'seasonal-readiness', step: '06', layer: 'descriptive', page: 'seasonal', question: 'Is there a seasonal or health surge to prepare for?', evidenceType: 'Observed', retrospective: false, action: {label: 'Seasonal & Health', targetPage: 'seasonal'}},
  planning: {id: 'planning-stock', step: '07', layer: 'prescriptive', page: 'planning', question: 'What stock level should we plan for?', evidenceType: 'Scenario', retrospective: true, action: {label: 'Inventory Planning', targetPage: 'planning'}},
}

export function unavailableCard(page: InsightPage, reason: string): InsightCard {
  return {...SPECS[page], status: 'unavailable', unavailableReason: reason, caveats: [UNAVAILABLE_TEXT]}
}

// ---------- card builders (pure; take reader outputs) ----------
type YearRow = {year: number; months: number; net_php: number; margin_pct: number | null; margin_coverage_pct: number | null; gross_margin_php: number;
  coverage?: {cohort_shift_flag?: boolean}; change: null | {from_year: number; change_pts: number; by_category: {mix_pts: number; rate_pts: number}}}

export function buildOverviewCard(md: any, streams: any, f: InsightFilters): InsightCard {
  const all: YearRow[] = md.years ?? []
  const years = f.year === null ? all : all.filter(y => y.year === f.year)
  if (!years.length) throw new Missing('No recorded sales in the selected year')
  const first = years[0].year, last = years.at(-1)!.year
  const net = years.reduce((n, y) => n + need(y.net_php, 'net sales'), 0)
  const observed = years.reduce((n, y) => n + need(y.months, 'recorded months'), 0)
  const monthsInStreams: string[] = (streams.months ?? []).map((m: any) => String(m.period)).filter((p: string) => years.some(y => p.startsWith(String(y.year))))
  if (!monthsInStreams.length) throw new Missing('Recorded months missing')
  const firstP = monthsInStreams[0], lastP = monthsInStreams.at(-1)!
  const span = monthIndex(lastP) - monthIndex(firstP) + 1
  const gmNet = years.reduce((n, y) => n + need(y.net_php, 'net') * need(y.margin_coverage_pct, 'margin coverage') / 100, 0)
  const gm = years.reduce((n, y) => n + need(y.gross_margin_php, 'gross margin'), 0)
  const margin = gmNet > 0 ? 100 * gm / gmNet : NaN
  need(margin, 'margin')
  // Routine vs large split: its own window (2020 onward or the selected year), never under the full total unlabeled.
  const splitFrom = f.year === null ? '2020-01' : `${f.year}-01`
  const split = (streams.months ?? []).filter((m: any) => String(m.period) >= splitFrom && (f.year === null || String(m.period).startsWith(String(f.year))))
  if (!split.length) throw new Missing('Sales split months missing')
  const base = split.reduce((n: number, m: any) => n + need(m.base_php, 'routine'), 0), large = split.reduce((n: number, m: any) => n + need(m.large_php, 'large'), 0)
  const splitTotal = base + large
  const splitWindow = `${txt(formatPeriod(split[0].period), 'period')}–${txt(formatPeriod(split.at(-1).period), 'period')}`
  const latestYear = String(lastP).slice(0, 4)
  const latestYearMonths = (streams.months ?? []).filter((m: any) => String(m.period).startsWith(latestYear))
  const largeCount = latestYearMonths.reduce((n: number, m: any) => n + need(m.large_documents, 'large orders'), 0)
  const latestWindow = `${txt(formatPeriod(latestYearMonths[0]?.period), 'period')}–${txt(formatPeriod(latestYearMonths.at(-1)?.period), 'period')}`
  const period = `${txt(formatPeriod(firstP), 'period')}–${txt(formatPeriod(lastP), 'period')}`
  const netS = txt(formatPeso(net), 'net'), gmNetS = txt(formatPeso(gmNet), 'margin base')
  const caveats = [`Margin uses only sales with margin data (${gmNetS} of ${netS}).`]
  if (observed < span) caveats.push(`${span - observed} of ${span} months in this period have no recorded sales; they are not counted as zero.`)
  // Light: amber when the latest year's margin fell more than 2 points against the year before.
  const ly = all.find(y => y.year === last), py = all.find(y => y.year === last - 1)
  const marginDrop = ly && py && fin(ly.margin_pct) && fin(py.margin_pct) ? ly.margin_pct - py.margin_pct : null
  const routineShare = Math.round(100 * base / splitTotal)
  const decision: Decision = {
    light: marginDrop !== null && marginDrop < -2 ? 'amber' : 'green',
    rule: 'Amber when the latest year’s gross margin fell more than 2 points versus the year before; otherwise green.',
    text: `Keep routine stock for the ${routineShare}% routine flow, and prepare cash and supplier credit for large orders (${largeCount} so far in ${latestYear}).`}
  const model: ModelExplanation = {name: 'Exact accounting — no prediction',
    how: 'We add up every recorded sales line in the warehouse for the period. Nothing is estimated or filled in.',
    why: 'Before any forecast can be trusted, the totals must match the books. This card is the factual base the other cards build on.',
    read: 'Treat these figures as fact for the months recorded. Months with no records are gaps, not zero sales.',
    defend: `The total is the exact sum of recorded Gold sales lines (${txt(formatPesoExact(net), 'net')}), checked against the warehouse control in automated tests. Routine plus large orders always equals total sales to the centavo.`}
  return {...SPECS.overview, status: 'ok', model, decision,
    stats: [{value: netS, label: `Net sales · ${observed} of ${span} recorded months`}, {value: txt(formatPct(margin), 'margin'), label: `Gross margin · on ${gmNetS} with margin data`}],
    visual: {kind: 'stacked-split', leftPct: 100 * base / splitTotal, rightPct: 100 * large / splitTotal, leftLabel: 'Routine orders', rightLabel: 'Large orders (₱500k+)', title: `${splitWindow} sales mix (${txt(formatPeso(splitTotal), 'split total')})`},
    answer: `${netS} net sales across ${observed} recorded months (${period}); gross margin ${txt(formatPct(margin), 'margin')} on ${gmNetS} of sales with margin data.`,
    meaning: `Of ${splitWindow} sales (${txt(formatPeso(splitTotal), 'split')}), ${Math.round(100 * base / splitTotal)}% came from routine orders (${txt(formatPeso(base), 'base')}) and ${Math.round(100 * large / splitTotal)}% from large orders of ₱500k or more (${largeCount} large orders in ${latestWindow}). Plan routine stock and large-order readiness separately.`,
    scope: {period, population: 'Itemized net sales (contracts excluded)', denominator: `Margin: ${gmNetS} with margin data`},
    confidence: confidenceLevel('exact'), caveats, dataThrough: period,
    details: [{label: 'Method', value: 'Exact sum of recorded Gold sales lines'}, {label: 'Net sales', value: txt(formatPesoExact(net), 'net')},
      {label: 'Margin base', value: txt(formatPesoExact(gmNet), 'margin base')}, {label: 'Routine / large', value: `${txt(formatPesoExact(base), 'b')} / ${txt(formatPesoExact(large), 'l')}`},
      {label: 'Source', value: `Gold itemized fact · dataset ${md.source?.dataset_id ?? 'n/a'} · version ${md.source?.fact_version ?? 'n/a'}`}]}
}

export function buildDiagnosticsCard(md: any, streams: any, ext: any, f: InsightFilters): InsightCard {
  const years: YearRow[] = md.years ?? []
  const target = f.targetYear ?? years.at(-1)?.year, base = f.baseYear ?? (target === undefined ? undefined : target - 1)
  if (target === undefined || base === undefined) throw new Missing('No comparison years')
  if (base >= target) throw new Missing('Base year must be before target year')
  const months: any[] = streams.months ?? []
  const tMonths = months.filter(m => String(m.period).startsWith(String(target)))
  const matched = tMonths.filter(m => months.some(b => String(b.period) === `${base}${String(m.period).slice(4)}`))
  if (!matched.length) throw new Missing('No matched months between the two years')
  const tNet = matched.reduce((n, m) => n + need(m.total_php, 'target net'), 0)
  const bNet = matched.reduce((n, m) => n + need(months.find(b => String(b.period) === `${base}${String(m.period).slice(4)}`)?.total_php, 'base net'), 0)
  const changePct = bNet !== 0 ? 100 * (tNet - bNet) / Math.abs(bNet) : NaN
  need(changePct, 'change')
  const ty = years.find(y => y.year === target), by = years.find(y => y.year === base)
  if (!ty || !by) throw new Missing('Margin years missing')
  const mt = need(ty.margin_pct, 'target margin'), mb = need(by.margin_pct, 'base margin')
  const marginChange = mt - mb
  const consecutive = target - base === 1 && ty.change !== null
  const mix = consecutive ? need(ty.change!.by_category.mix_pts, 'mix') : null, rate = consecutive ? need(ty.change!.by_category.rate_pts, 'rate') : null
  const ey = (ext.years ?? []) as any[], et = ey.find(y => y.year === target)?.order_size, eb = ey.find(y => y.year === base)?.order_size
  const window = `${txt(formatPeriod(matched[0].period), 'p')}–${txt(formatPeriod(matched.at(-1).period), 'p')}`.replace(/ \d{4}–/, '–')
  const caveats: string[] = []
  const coverageShift = ty.margin_coverage_pct !== null && by.margin_coverage_pct !== null && Math.abs(ty.margin_coverage_pct - by.margin_coverage_pct) > COVERAGE_SHIFT_PTS
  if (PARTIAL_ITEMIZATION_YEARS.includes(base) || PARTIAL_ITEMIZATION_YEARS.includes(target) || coverageShift || ty.coverage?.cohort_shift_flag) caveats.push(RECORDING_CAVEAT)
  if (!consecutive) caveats.push('Mix and rate split is shown only for back-to-back years.')
  const stats = [{value: `${changePct > 0 ? '+' : ''}${txt(formatPct(changePct), 'change')}`, label: `Net sales ${base} → ${target} · same months (${window})`}, {value: txt(formatPts(marginChange), 'margin change'), label: `Gross margin ${base} → ${target} (full years recorded)`}]
  if (et && eb) stats.push({value: `${need(eb.documents, 'orders')} → ${need(et.documents, 'orders')}`, label: `Orders · average size ${txt(formatPeso(eb.mean_php), 'size')} → ${txt(formatPeso(et.mean_php), 'size')}`})
  const meaning = consecutive
    ? `Of the ${txt(formatPts(marginChange), 'm')} margin change, ${txt(formatPts(mix), 'mix')} came from selling a different product mix and ${txt(formatPts(rate), 'rate')} from price or cost changes within products. Both parts add up to the total.`
    : `Margin moved ${txt(formatPts(marginChange), 'm')} between ${base} and ${target}. Pick back-to-back years to see how much came from product mix versus price or cost.`
  const decision: Decision = {
    light: marginChange < -5 ? 'red' : marginChange < -1 ? 'amber' : 'green',
    rule: 'Red when gross margin fell more than 5 points; amber when it fell more than 1 point; otherwise green.',
    text: marginChange >= 0 ? 'Margin held or improved. Keep the current product mix and pricing.'
      : consecutive && Math.abs(mix!) >= Math.abs(rate!) ? 'Margin fell mainly from the product mix. Review the low-margin product families with sales.'
      : consecutive ? 'Margin fell mainly from prices or costs within products. Review supplier costs and discounts.'
      : 'Margin fell. Compare back-to-back years to see whether product mix or prices drove it.'}
  const model: ModelExplanation = {name: 'Same-month comparison and margin bridge',
    how: 'We compare only the months both years have, so a part-year is never compared with a full year. The margin change is then split into two parts: selling a different mix of products, and price or cost changes within the same products.',
    why: 'Management needs to know which lever moved the margin. Mix points to the product portfolio; price/cost points to supplier terms and discounts.',
    read: 'If “product mix” is the bigger part, review which product families grew. If “price / cost” is bigger, review supplier costs and discounts.',
    defend: 'The split is an accounting identity, not an estimate: product mix + price/cost = the total margin change exactly. Years with incomplete recording (2024–2025, decision 029) are flagged on the card.'}
  return {...SPECS.diagnostics, status: 'ok', model, stats, decision,
    visual: consecutive ? {kind: 'margin-bridge', title: 'What moved the margin', fromLabel: String(base), fromPct: mb, mixPts: mix!, ratePts: rate!, toLabel: String(target), toPct: mt} : undefined,
    answer: `Net sales were ${changePct >= 0 ? 'up' : 'down'} ${txt(formatPct(Math.abs(changePct)), 'change')} in ${target} versus ${base} for the same months (${window}); gross margin moved ${txt(formatPts(marginChange), 'm')}.`,
    meaning, scope: {period: `${base} vs ${target}, ${window}`, population: 'Itemized net sales; margin on sales with margin data', denominator: `Base: ${txt(formatPeso(bNet), 'base')} in ${base}`},
    confidence: confidenceLevel('exact'), caveats, dataThrough: txt(formatPeriod(months.at(-1)?.period), 'p'),
    details: [{label: 'Method', value: 'Same-month comparison; exact mix/rate margin split (product type)'}, {label: 'Base / target net', value: `${txt(formatPesoExact(bNet), 'b')} / ${txt(formatPesoExact(tNet), 't')}`},
      {label: 'Matched months', value: String(matched.length)}, {label: 'Margin', value: `${txt(formatPct(mb, 2), 'mb')} → ${txt(formatPct(mt, 2), 'mt')}`}]}
}

export function buildAreasCard(ac: any, f: InsightFilters): InsightCard {
  const rows: any[] = f.year === null ? ac.years ?? [] : (ac.years ?? []).filter((y: any) => y.year === f.year)
  if (!rows.length) throw new Missing('No area rows for the selected year')
  const total = rows.reduce((n, y) => n + need(y.net_php, 'net'), 0)
  const prov: Record<string, number> = {}
  for (const y of rows) for (const [p, v] of Object.entries(y.provinces ?? {})) prov[p] = (prov[p] ?? 0) + need(v, 'province net')
  const unresolved = prov.Unresolved ?? 0, known = 100 * (total - unresolved) / total
  const ranked = Object.entries(prov).filter(([p]) => p !== 'Unresolved').sort((a, b) => b[1] - a[1])
  if (!ranked.length) throw new Missing('No province rows')
  const [topName, topNet] = ranked[0]
  const period = f.year === null ? `${rows[0].year}–${rows.at(-1).year}` : String(f.year)
  const topShare = 100 * topNet / total
  const decision: Decision = {
    light: 100 - known > 10 ? 'amber' : 'green',
    rule: 'Amber when more than 10% of itemized sales has no known province; otherwise green.',
    text: `Protect ${topName} deliveries first — about ${Math.round(topShare)}% of itemized sales.`}
  const model: ModelExplanation = {name: 'Delivery-area mapping',
    how: 'Each sales line’s delivery label is mapped to a province using client-confirmed rules (for example, Government and Hospital deliveries are Quezon). Labels with no stated place stay “unresolved”.',
    why: 'Area decisions need to know where medicine is delivered. Guessing a place for unknown labels would make the rankings look more certain than they are.',
    read: 'Rankings cover itemized sales only. The unresolved share is mostly supplies and equipment, not medicine.',
    defend: 'Mapped totals reconcile to the Gold sales total every year in the same request; unknown labels are never assigned a province (decisions 021, 022, 047).'}
  return {...SPECS.areas, status: 'ok', model, decision,
    stats: [{value: txt(formatPct(known), 'known'), label: 'Province assigned (interpreted labels) · of itemized sales'}, {value: topName, label: `Largest province · ${txt(formatPct(100 * topNet / total), 'share')} of itemized sales`}],
    visual: {kind: 'stacked-split', leftPct: known, rightPct: 100 - known, leftLabel: 'Province assigned (interpreted)', rightLabel: 'Unresolved', title: `Itemized sales by interpreted province (${period})`},
    answer: `Province is assigned using interpreted delivery labels for ${txt(formatPct(known), 'known')} of itemized sales (${period}); ${topName} is the largest at ${txt(formatPeso(topNet), 'top')}.`,
    meaning: `The unresolved ${txt(formatPct(100 - known), 'u')} (${txt(formatPeso(unresolved), 'u')}) is mostly supplies and equipment with no stated place. Interpreted province assignments are broader than source-confirmed delivery areas; area rankings cover itemized sales only.`,
    scope: {period, population: 'Itemized sales (interpreted province labels; contract summaries excluded)', denominator: `${txt(formatPeso(total), 'total')} itemized`},
    confidence: confidenceLevel('exact'), caveats: ['Buyer labels are channels, not named customers.', 'Derived province assignments differ from source-confirmed delivery areas.'], dataThrough: period,
    details: [{label: 'Method', value: 'Recorded delivery labels mapped to provinces (decisions 021, 022, 047)'}, {label: 'Itemized total', value: txt(formatPesoExact(total), 't')},
      {label: 'Unresolved', value: txt(formatPesoExact(unresolved), 'u')}, {label: 'Source', value: String(ac.source?.view ?? 'area classification view')}]}
}

function isPastTargetPeriod(period: unknown, now = new Date()): boolean {
  const m = /^(\d{4})-(\d{2})$/.exec(String(period ?? ''))
  if (!m) return false
  return Number(m[1]) * 12 + (Number(m[2]) - 1) < now.getFullYear() * 12 + now.getMonth()
}

export function buildProductsCard(w: any, now = new Date()): InsightCard {
  const e = w.evaluation ?? {}
  const hits = need(e.hits, 'hits'), slots = need(e.slots, 'slots'), baseHits = need(e.baseline_hits, 'baseline hits'), months = need(e.months, 'months')
  const perMonth = slots / months, rate = 100 * hits / slots
  const window = `${txt(formatPeriod(e.first_target), 'p')}–${txt(formatPeriod(e.last_target), 'p')}`
  const targetLabel = txt(formatPeriod(w.target_month), 'target')
  const cutoffLabel = txt(formatPeriod(e.last_target), 'cutoff')
  const historicalReplay = isPastTargetPeriod(w.target_month, now)
  const fams: any[] = w.families ?? []
  const decision: Decision = {
    light: hits > baseHits ? 'green' : 'amber',
    rule: 'Green when the watchlist beat the "sold last month" rule on past data; otherwise amber.',
    text: historicalReplay
      ? `Historical replay — ${targetLabel} (sales through ${cutoffLabel}): review these ${fams.length} product families first.`
      : `Review these ${fams.length} product families before ordering for ${targetLabel}.`}
  const model: ModelExplanation = {name: 'Six-month activity watchlist (replay test)',
    how: 'Each month, the watchlist picks the product families that sold most consistently over the last six months. We then check whether each pick actually sold the following month.',
    why: 'Buyers need a short list of what to review first. The list says which products are likely to sell, not how much, because peso amounts per product are too irregular to forecast.',
    read: 'Use it as a review order before purchasing. It is not a sales forecast or a purchase quantity.',
    defend: `Compared slot for slot against the simplest rule (“it sold last month”) over ${months} months: ${hits} of ${slots} picks sold versus ${baseHits} of ${slots}. The test replays history month by month, so each pick used only data available at the time.`}
  return {...SPECS.products, status: 'ok', model, decision,
    stats: [{value: txt(formatRatio(hits, slots), 'hits'), label: `Watchlist picks that sold the next month · ${months} replay months`}, {value: txt(formatRatio(baseHits, slots), 'base'), label: '"Sold last month" rule, same slots'}],
    visual: {kind: 'target-meter', valuePct: rate, targetPct: 100 * baseHits / slots, title: 'Watchlist hit rate vs simple rule'},
    answer: `Over ${window} (sales through ${cutoffLabel}), the ${Math.round(perMonth)}-product watchlist picked items that sold the next month ${hits} of ${slots} times, versus ${baseHits} of ${slots} for the "sold last month" rule.`,
    meaning: `${historicalReplay ? `Historical replay — ${targetLabel}: review` : `Review`} these ${fams.length} product families first: ${fams.slice(0, 3).map(x => String(x.family)).join(', ')}${fams.length > 3 ? '…' : ''}. This is a review list, not a sales forecast or order.`,
    scope: {period: historicalReplay ? `Historical replay: ${window} · target ${targetLabel}` : window, population: `Product families with recorded sales (${need(e.eligible_sellers, 'eligible')} eligible)`, denominator: `${slots} watchlist slots`},
    confidence: confidenceLevel('hit-rate', rate), caveats: [PAST_DATA_CAVEAT], dataThrough: cutoffLabel,
    details: [{label: 'Method', value: 'Monthly replay of a six-month activity watchlist (decisions 054, 064–065)'}, {label: 'Target month', value: `${targetLabel}${historicalReplay ? ' (historical replay)' : ''}`},
      {label: 'Hits / slots', value: `${hits} / ${slots}`}, {label: 'Baseline hits', value: String(baseHits)}, {label: 'Status', value: 'Historical candidate; not approved for procurement'}]}
}

function medianOf(values: number[]): number {
  const s = [...values].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

export function buildMissMatrix(cf: any): Extract<Visual, {kind: 'miss-matrix'}> | undefined {
  if (!cf || typeof cf !== 'object') return undefined
  const raw: any[] = [...(cf.with_peso_forecast ?? []), ...(cf.irregular_series ?? [])]
  const points: MissMatrixPoint[] = []
  for (const r of raw) {
    const label = String(r?.series ?? '').trim()
    if (!label || CATEGORY_ROLLUPS.has(label)) continue
    if (!fin(r?.test_wape_pct) || !fin(r?.avg_monthly_miss_php)) continue
    const forecastable = r.status === 'peso forecast' ? true : r.status === 'too irregular for a peso forecast' ? false : r.test_wape_pct <= WAPE_GATE_PCT
    points.push({label, wapePct: r.test_wape_pct, missPhp: r.avg_monthly_miss_php, forecastable})
  }
  if (points.length < 3) return undefined
  return {
    kind: 'miss-matrix',
    title: 'Which category misses cost the most?',
    points,
    wapeLimit: WAPE_GATE_PCT,
    missMedianPhp: medianOf(points.map(p => p.missPhp)),
  }
}

export function buildForecastCard(rf: any, qr: any, cf?: any): InsightCard {
  const q = rf.quarter ?? {}, n = q.next ?? {}
  const point = need(n.forecast, 'receipts forecast'), low = need(n.low, 'low'), high = need(n.high, 'high')
  const err = need(q.backtest?.wape_pct, 'receipt error')
  const r = qr.routine ?? {}, rn = r.next ?? {}
  const pesoPoint = need(rn.point_php, 'peso point'), pesoLow = need(rn.low_php, 'peso low'), pesoHigh = need(rn.high_php, 'peso high')
  const covered = need(r.covered, 'covered'), tested = need(r.test_quarters?.length, 'tested')
  const quarter = String(n.period ?? rn.quarter ?? '')
  if (!/^\d{4}Q[1-4]$/.test(quarter)) throw new Missing('Forecast quarter missing')
  const qLabel = `Q${quarter.slice(5)} ${quarter.slice(0, 4)}`
  const qName = (p: string) => /^\d{4}Q[1-4]$/.test(p) ? `Q${p.slice(5)} ${p.slice(2, 4)}` : p
  const history = ((q.test ?? []) as any[]).slice(-4).map(t => ({label: qName(String(t.period)), value: need(t.actual, 'recorded receipts')}))
  const matrix = buildMissMatrix(cf)
  const costliest = matrix ? [...matrix.points].sort((a, b) => b.missPhp - a.missPhp)[0] : undefined
  const highestPct = matrix ? [...matrix.points].sort((a, b) => b.wapePct - a.wapePct)[0] : undefined
  const cfEnd = formatPeriod(cf?.source?.latest_month ?? rf.latest_period)
  const cfPeriod = cfEnd ? `Jan 2024–${cfEnd}` : 'Jan 2024 onward'
  const baseDecision = `Staff and schedule for about ${Math.round(point)} routine deliveries in ${qLabel}, with room up to ${Math.round(high)}.`
  const decision: Decision = {
    light: err <= 12 ? 'green' : 'amber',
    rule: 'Green when the receipts forecast missed by 12% or less on average in its test; otherwise amber.',
    text: costliest && !costliest.forecastable
      ? `Staff and schedule for about ${Math.round(point)} routine deliveries in ${qLabel}, with room up to ${Math.round(high)}; hold a cash buffer for ${costliest.label} instead of a forecast.`
      : baseDecision}
  const missDefend = costliest && highestPct
    ? highestPct.label !== costliest.label
      ? ` Percent error alone misleads: ${highestPct.label} had the highest average miss (${highestPct.wapePct.toFixed(1)}%, about ${formatPeso(highestPct.missPhp)}/month), while ${costliest.label} cost the most in pesos (about ${formatPeso(costliest.missPhp)}/month at ${costliest.wapePct.toFixed(1)}% average miss).`
      : ` Percent error alone can mislead across categories of different sizes; here ${costliest.label} led both percent miss (${costliest.wapePct.toFixed(1)}%) and peso miss (about ${formatPeso(costliest.missPhp)}/month).`
    : ''
  const model: ModelExplanation = {name: 'Average of recent periods (simple baseline)',
    how: 'Next quarter’s routine deliveries = the average of the last two quarters. The likely range comes from how far past forecasts landed from the actual number.',
    why: String(rf.notes?.evidence ?? 'More complex models were tested and none beat this simple average on months they had not seen, so the simplest honest method is kept (decisions 017, 031).'),
    read: 'Use the middle figure for staffing and scheduling and the range for capacity. Large orders are planned separately because they follow no calendar.',
    defend: `Pre-registered method, tested on ${need(q.backtest?.scored, 'scored')} past quarters it never saw: average miss ${err.toFixed(1)}%. For pesos, the range held the actual in ${covered} of ${tested} quarters. A new model can replace it only if it beats this baseline on held-out months.${missDefend}`}
  const baseMeaning = `Plan staffing and deliveries for about ${Math.round(point)}, with room up to ${Math.round(high)}. For pesos, plan against the range, not the middle figure (${txt(formatPeso(pesoPoint), 'p')}): past quarters landed inside the range ${covered} of ${tested} times.`
  const costliestLine = costliest ? ` The costliest category to get wrong is ${costliest.label}, off by about ${txt(formatPeso(costliest.missPhp), 'miss')} a month on average (${cfPeriod}).` : ''
  const fallbackVisual: Visual = history.length
    ? {kind: 'range-history', title: `Recent quarters and the ${qLabel} range (routine deliveries)`, points: history, nextLabel: qName(quarter), low, point, high}
    : {kind: 'range-track', low: String(Math.round(low)), point: `~${Math.round(point)}`, high: String(Math.round(high)), title: `Routine deliveries expected in ${qLabel}`}
  const cutoffLabel = txt(formatPeriod(rf.latest_period), 'p')
  return {...SPECS.forecast, status: 'ok', model, decision,
    stats: [{value: `~${Math.round(point)}`, label: `Routine deliveries, ${qLabel} (from ${cutoffLabel} sales) · likely ${Math.round(low)}–${Math.round(high)}`}, {value: `${txt(formatPeso(pesoLow), 'l')}–${txt(formatPeso(pesoHigh), 'h')}`, label: `Routine sales range, ${qLabel} (from ${cutoffLabel} sales)`}],
    visual: matrix ?? fallbackVisual,
    answer: `Issued from sales through ${cutoffLabel}: expect about ${Math.round(point)} routine deliveries in ${qLabel} (likely ${Math.round(low)}–${Math.round(high)}) and routine sales between ${txt(formatPeso(pesoLow), 'l')} and ${txt(formatPeso(pesoHigh), 'h')}.`,
    meaning: `${baseMeaning}${costliestLine}`,
    scope: {period: `${qLabel} outlook · sales through ${cutoffLabel}`, population: 'Routine orders (delivery receipts under ₱500k); large orders excluded', denominator: null},
    confidence: confidenceLevel('forecast-error', err),
    caveats: ['Large orders are not in this forecast; prepare for them separately.', 'Not a procurement quantity.'],
    dataThrough: cutoffLabel,
    details: [{label: 'Method', value: 'Average of the last two quarters (receipts); 3 × six-month average (pesos)'}, {label: 'Average miss (receipts)', value: `${err.toFixed(1)}% over ${need(q.backtest?.scored, 'scored')} quarters`},
      {label: 'Peso range held', value: `${covered} of ${tested} quarters`}, {label: 'Status', value: 'Registered method reproduced; forecast not approved for purchasing'}]}
}

export function buildSeasonalCard(sp: any, now = new Date()): InsightCard {
  const window: number[] = sp.preparedness_window_months ?? []
  if (!window.length || window.some(m => !Number.isInteger(m) || m < 1 || m > 12)) throw new Missing('Preparedness window missing')
  const scen: any[] = (sp.scenarios ?? []).filter((s: any) => fin(s.peak_vs_other_ratio))
  if (!scen.length) throw new Missing('Peak-month comparison missing')
  const ratios = scen.map(s => s.peak_vs_other_ratio as number).sort((a, b) => a - b)
  const median = ratios[Math.floor(ratios.length / 2)]
  const label = window.map(m => MONTHS[m - 1]).join(', ')
  const thisMonth = now.getMonth() + 1, nextMonth = thisMonth % 12 + 1
  const soon = window.includes(thisMonth) || window.includes(nextMonth)
  const decision: Decision = {
    light: soon ? 'amber' : 'green',
    rule: 'Amber when this month or next month is a readiness month; otherwise green.',
    text: `${soon ? 'Readiness window is now or next month' : `Next readiness months: ${label}`}. Check supplier contacts, cash and delivery capacity; this is not a reason to add stock.`}
  const model: ModelExplanation = {name: 'Recorded disease and rain calendar',
    how: 'DOH disease peaks and PAGASA / NASA POWER wet months mark the readiness months. We then compare routine sales in those months with the other months of the same years.',
    why: 'Pre-registered tests found that disease and weather data do not improve MedShield’s sales forecasts, so they guide readiness (people, cash, suppliers), not order quantities (decision 017).',
    read: 'Use the highlighted months as a readiness checklist. A ratio near 1.0× means sales stay about the same in peak months.',
    defend: 'The tests were registered before running and the negative result is reported, not hidden. Comparing the same years on both sides keeps the recording gap in 2024–2025 from biasing the ratio.'}
  return {...SPECS.seasonal, status: 'ok', model, decision,
    visual: {kind: 'month-strip', title: 'Readiness months (disease and rain calendar)', months: window},
    stats: [{value: label, label: 'Months to check readiness (disease and rain calendar)'}, {value: `${median.toFixed(2)}×`, label: `Typical routine sales in peak months vs other months · ${scen.length} categories`}],
    answer: `Disease and rain peak in ${label}. In tests, sales showed no reliable rise in those months (typical ratio ${median.toFixed(2)}× versus other months).`,
    meaning: 'Use these months to confirm supplier contacts, cash and delivery readiness. Tests found no reliable link between disease or weather and sales, so this is not a reason to add stock.',
    scope: {period: 'Recorded DOH and PAGASA calendar; routine sales of the same years', population: `${scen.length} product categories with disease links`, denominator: null},
    confidence: confidenceLevel('preparedness'),
    caveats: ['Disease and weather guide readiness only; they do not change the sales forecast (decision 017).', String(sp.coverage_note ?? RECORDING_CAVEAT)],
    dataThrough: 'Recorded calendar',
    details: [{label: 'Method', value: 'Recorded surge calendar; peak vs other months of routine sales'}, {label: 'Ratio range', value: `${ratios[0].toFixed(2)}× – ${ratios.at(-1)!.toFixed(2)}×`},
      {label: 'Evidence', value: String(sp.evidence_note ?? '')}, {label: 'Status', value: 'Readiness checklist; not a forecast or purchase order'}]}
}

export function buildLeadTimeCompare(policies: any[], defaultDays: number, targetPct: number): Extract<Visual, {kind: 'lead-time-compare'}> | undefined {
  const byDays = new Map<number, LeadTimeRow>()
  for (const p of policies) {
    if (!p || typeof p !== 'object') continue
    const days = p.lead_days, stockPhp = p.totals?.order_up_to_php
    const fill = p.backtest?.fill_rate, svc = p.backtest?.cycle_service
    if (!fin(days) || !fin(stockPhp) || !fin(fill) || !fin(svc)) continue
    byDays.set(days, {days, stockPhp, coveredPct: 100 * fill, fullyCoveredPct: 100 * svc})
  }
  const rows = [...byDays.values()].sort((a, b) => a.days - b.days)
  if (rows.length < 2) return undefined
  return {
    kind: 'lead-time-compare',
    title: `Supplier delivery lead time vs ${targetPct}% target`,
    rows,
    defaultDays: byDays.has(defaultDays) ? defaultDays : rows[0].days,
    targetPct,
  }
}

export function buildPlanningCard(pp: any, extraPolicies: any[] = []): InsightCard {
  const t = pp.totals ?? {}, b = pp.backtest ?? {}
  const orderUpTo = need(t.order_up_to_php, 'stock level'), safety = need(t.safety_stock_php, 'safety stock'), demand = need(t.monthly_demand_php, 'monthly demand')
  const fill = 100 * need(b.fill_rate, 'fill rate'), service = 100 * need(b.cycle_service, 'months fully covered')
  const target = 95
  const lead = need(pp.lead_days, 'lead time')
  const compare = buildLeadTimeCompare([pp, ...extraPolicies], lead, target)
  const leadSensitivity = compare
    ? ` If delivery takes ${compare.rows[0].days}–${compare.rows.at(-1)!.days} days instead of ${lead}, the stock level moves from ${txt(formatPeso(compare.rows[0].stockPhp), 'low stock')} to ${txt(formatPeso(compare.rows.at(-1)!.stockPhp), 'high stock')}.`
    : ''
  const decision: Decision = {
    light: service >= target ? 'green' : service >= target - 10 ? 'amber' : 'red',
    rule: `Green when past product-months were fully covered at least ${target}% of the time; amber within 10 points; otherwise red.`,
    text: `Plan around ${txt(formatPeso(orderUpTo), 'stock')} of stock at sales value, then confirm the ordering cost with the client before any order (lead time and shelf life came from the client on 2 Dec 2026).`}
  const model: ModelExplanation = {name: 'Order-up-to stock policy (scenario)',
    how: 'For each product family: expected demand over the supplier lead time plus a safety buffer sized from how much past forecasts missed. Steady sellers get more protection than irregular ones.',
    why: 'This is a standard inventory method that needs only sales history. It stays a scenario because lead time, ordering cost and shelf life have not yet been supplied by the client.',
    read: 'Read the stock level as a planning amount in sales pesos, not a purchase order or a number of boxes.',
    defend: `Replayed month by month on past data (${need(b.family_months, 'family months')} product-months): covered ${txt(formatPct(fill), 'fill')} of demand and fully covered ${txt(formatPct(service), 'svc')} of product-months against a ${target}% target. Assumptions (${lead}-day lead time, service targets) are stated on the card.`}
  return {...SPECS.planning, status: 'ok', model, decision,
    stats: [{value: txt(formatPeso(orderUpTo), 'stock'), label: `Stock to hold (sales value) · ${need(t.families, 'families')} product families`}, {value: txt(formatPct(fill), 'fill'), label: 'Demand covered when replayed on past months'}],
    visual: compare ?? {kind: 'target-meter', valuePct: service, targetPct: target, title: `Months fully covered vs ${target}% target`},
    answer: `Hold about ${txt(formatPeso(orderUpTo), 'stock')} of stock at sales value (including ${txt(formatPeso(safety), 'safety')} safety stock) against about ${txt(formatPeso(demand), 'demand')} of monthly demand.`,
    meaning: `Replayed on past months, this level covered ${txt(formatPct(fill), 'fill')} of demand and fully covered ${txt(formatPct(service), 'svc')} of product-months${service < target ? `, below the ${target}% target` : ''}. Holding more raises coverage but also raises expiry risk.${leadSensitivity}`,
    scope: {period: `Origin ${txt(formatPeriod(pp.origin_period), 'origin')}; replay ${txt(formatPeriod(b.first_origin), 'f')}–${txt(formatPeriod(b.last_origin), 'l')}`, population: 'Mapped product families', denominator: `${need(b.family_months, 'family months')} product-months replayed`},
    confidence: confidenceLevel('scenario'),
    caveats: [SCENARIO_CAVEAT, PAST_DATA_CAVEAT, `Assumes a ${lead}-day supplier lead time; ordering cost and shelf life are not yet supplied by the client.`],
    dataThrough: txt(formatPeriod(pp.origin_period), 'origin'),
    details: [{label: 'Method', value: 'Order-up-to level by product family, service targets by demand class'}, {label: 'Stock / safety', value: `${txt(formatPesoExact(orderUpTo), 's')} / ${txt(formatPesoExact(safety), 'ss')}`},
      {label: 'Policy version', value: String(pp.policy_version ?? 'n/a')}, {label: 'Units', value: 'Peso sales value, not purchase quantities'}]}
}

/** True when every number in a chart is finite; a chart with a missing number is dropped, never drawn as NaN. */
export function visualIsFinite(v: Visual | undefined): boolean {
  if (!v) return true
  if (v.kind === 'miss-matrix') {
    const valid = Array.isArray(v.points) ? v.points.filter(p => fin(p?.wapePct) && fin(p?.missPhp)) : []
    return valid.length >= 3 && valid.length === v.points.length && fin(v.wapeLimit) && fin(v.missMedianPhp)
  }
  if (v.kind === 'lead-time-compare') {
    return Array.isArray(v.rows) && v.rows.length >= 2 && fin(v.defaultDays) && fin(v.targetPct)
      && v.rows.every(r => fin(r?.days) && fin(r?.stockPhp) && fin(r?.coveredPct) && fin(r?.fullyCoveredPct))
  }
  const nums: unknown[] = v.kind === 'stacked-split' ? [v.leftPct, v.rightPct]
    : v.kind === 'target-meter' ? [v.valuePct, v.targetPct]
    : v.kind === 'margin-bridge' ? [v.fromPct, v.mixPts, v.ratePts, v.toPct]
    : v.kind === 'range-history' ? [v.low, v.point, v.high, ...v.points.map(p => p.value)]
    : v.kind === 'month-strip' ? v.months : []
  return nums.every(fin)
}

/** Filters non-finite points out of miss-matrix (recomputing median) and drops visuals that fail finite/minimum checks. */
export function sanitizeVisual(v: Visual | undefined): Visual | undefined {
  if (!v) return undefined
  if (v.kind === 'miss-matrix') {
    const valid = Array.isArray(v.points) ? v.points.filter(p => fin(p?.wapePct) && fin(p?.missPhp)) : []
    if (valid.length < 3 || !fin(v.wapeLimit)) return undefined
    return {...v, points: valid, missMedianPhp: medianOf(valid.map(p => p.missPhp))}
  }
  return visualIsFinite(v) ? v : undefined
}

// ---------- validator ----------
/** Returns the reasons a card breaks the wording rules; an empty list means it may be shown. */
export function validateCard(card: InsightCard): string[] {
  if (card.status !== 'ok') return []
  const out: string[] = []
  if (!card.scope?.period) out.push('missing period')
  if (!card.scope?.population) out.push('missing population')
  if (!card.answer || !card.meaning) out.push('missing answer or meaning')
  if (!card.confidence) out.push('missing confidence')
  if (!card.decision?.text || !['green', 'amber', 'red'].includes(card.decision.light) || !card.decision.rule) out.push('missing decision')
  if (!card.model?.name || !card.model.how || !card.model.why || !card.model.read || !card.model.defend) out.push('missing model explanation')
  for (const re of [/does(?: not|n't) drive/i, /\bproves?\b/i, /\bguarantee/i]) if (card.model && re.test(Object.values(card.model).join(' '))) out.push(`model text: banned phrase ${re}`)
  const body = [card.decision?.text, card.answer, card.meaning, ...(card.stats ?? []).flatMap(s => [s.value, s.label]), ...card.caveats].join(' ')
  if (/%/.test(card.answer ?? '') && /margin/i.test(card.answer ?? '') && !card.scope?.denominator) out.push('percentage without denominator')
  for (const re of BANNED_PHRASES) if (re.test(body)) out.push(`banned phrase ${re}`)
  if (/\\u20b1|&#8369;/i.test(body)) out.push('escaped peso sign')
  if (card.evidenceType === 'Scenario' && !card.caveats.includes(SCENARIO_CAVEAT)) out.push('scenario without purchase-order caveat')
  if (card.retrospective && !card.caveats.includes(PAST_DATA_CAVEAT)) out.push('retrospective without past-data tag')
  if (card.evidenceType === 'Forecast' && card.layer === 'predictive' && card.visual?.kind === 'range-track' && !/–/.test(card.answer ?? '')) out.push('forecast without range')
  return out
}

// ---------- orchestration ----------
type Builder = (r: Record<string, any>, f: InsightFilters) => InsightCard
type RequiredReaderKey = Exclude<keyof InsightReaders, 'categoryForecasts' | 'prescriptivePolicyByLead'>
const PLAN: Record<InsightPage, {needs: RequiredReaderKey[]; build: Builder}> = {
  overview: {needs: ['marginDrivers', 'salesStreams'], build: (r, f) => buildOverviewCard(r.marginDrivers, r.salesStreams, f)},
  diagnostics: {needs: ['marginDrivers', 'salesStreams', 'descriptiveExtensions'], build: (r, f) => buildDiagnosticsCard(r.marginDrivers, r.salesStreams, r.descriptiveExtensions, f)},
  areas: {needs: ['areaClassification'], build: (r, f) => buildAreasCard(r.areaClassification, f)},
  products: {needs: ['medicineWatchlist'], build: r => buildProductsCard(r.medicineWatchlist)},
  forecast: {needs: ['receiptForecast', 'quarterlyRange'], build: r => buildForecastCard(r.receiptForecast, r.quarterlyRange, r.categoryForecasts)},
  seasonal: {needs: ['surgePreparedness'], build: r => buildSeasonalCard(r.surgePreparedness)},
  planning: {needs: ['prescriptivePolicy'], build: r => buildPlanningCard(r.prescriptivePolicy, r.extraPolicies)},
}

export async function readInsightCards(pages: readonly InsightPage[], filters: InsightFilters, readers: InsightReaders, log: (msg: string) => void = () => {}) {
  const needed = [...new Set(pages.flatMap(p => PLAN[p].needs))]
  const tasks: Array<{key: string; run: () => Promise<any>}> = needed.map(k => ({key: k, run: () => readers[k]()}))
  if (pages.includes('forecast') && readers.categoryForecasts) {
    tasks.push({key: 'categoryForecasts', run: () => readers.categoryForecasts!()})
  }
  const extraLeadDays = pages.includes('planning') && readers.prescriptivePolicyByLead
    ? LEAD_TIME_COMPARE_DAYS.filter(d => d !== 14)
    : []
  for (const d of extraLeadDays) {
    tasks.push({key: `prescriptivePolicy:${d}`, run: () => readers.prescriptivePolicyByLead!(d)})
  }
  const settled = await Promise.allSettled(tasks.map(t => t.run()))
  const got: Record<string, any> = {}, failed = new Set<string>()
  const extraPolicies: any[] = []
  tasks.forEach((t, i) => {
    const s = settled[i]
    if (s.status === 'fulfilled') {
      if (t.key.startsWith('prescriptivePolicy:')) extraPolicies.push(s.value)
      else got[t.key] = s.value
    } else {
      failed.add(t.key)
    }
  })
  got.extraPolicies = extraPolicies
  const cards = pages.map(page => {
    const miss = PLAN[page].needs.filter(k => failed.has(k))
    if (miss.length) return unavailableCard(page, `Live source unavailable: ${miss.join(', ')}`)
    let card: InsightCard
    try { card = PLAN[page].build(got, filters) }
    catch (e) { return unavailableCard(page, e instanceof Missing ? e.message : 'Source values did not support this card') }
    const cleaned = sanitizeVisual(card.visual)
    if (card.visual && !cleaned) { log(`insight card ${card.id}: chart dropped (non-finite value)`); card = {...card, visual: undefined} }
    else if (cleaned !== card.visual) card = {...card, visual: cleaned}
    const problems = validateCard(card)
    if (problems.length) { log(`insight card ${card.id} blocked: ${problems.join('; ')}`); return unavailableCard(page, 'Card did not pass wording checks') }
    return card
  })
  return {status: 'insight_cards', filters, cards, interpretation: 'plain_language_summary_of_existing_evidence', forecast_approved: false, procurement_approved: false}
}

export class InsightInputError extends Error {}
const YEAR = /^\d{4}$/
/** Parses ?page=&year=&baseYear=&targetYear=. Years from 2017 to the current year + 1. */
export function parseInsightQuery(q: Record<string, unknown>, now = new Date()): {pages: InsightPage[]; filters: InsightFilters} {
  const allowed = new Set(['page', 'year', 'baseYear', 'targetYear'])
  for (const [k, v] of Object.entries(q)) { if (!allowed.has(k)) throw new InsightInputError(`Unknown parameter ${k}`); if (typeof v !== 'string') throw new InsightInputError(`${k} must be a single value`) }
  const page = (q.page as string | undefined) ?? 'all'
  if (page !== 'all' && !(INSIGHT_PAGES as readonly string[]).includes(page)) throw new InsightInputError('Unknown page')
  const maxYear = now.getFullYear() + 1
  const year = (k: string, allowAll: boolean): number | null => {
    const v = q[k] as string | undefined
    if (v === undefined || (allowAll && v === 'all')) return null
    if (!YEAR.test(v) || Number(v) < 2017 || Number(v) > maxYear) throw new InsightInputError(`${k} must be a year from 2017 to ${maxYear}`)
    return Number(v)
  }
  const filters = {year: year('year', true), baseYear: year('baseYear', false), targetYear: year('targetYear', false)}
  if (filters.baseYear !== null && filters.targetYear !== null && filters.baseYear >= filters.targetYear) throw new InsightInputError('baseYear must be before targetYear')
  return {pages: page === 'all' ? [...INSIGHT_PAGES] : [page as InsightPage], filters}
}
