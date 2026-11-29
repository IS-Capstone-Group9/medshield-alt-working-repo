import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'
import {FAMILY_BINDING, parseFamilyMapping} from './familyAbcXyz'
import {decimalMicros} from './itemizedPreview'
import {ITEMIZED_PREVIEW_BINDING} from './itemizedPreviewBinding'
import {originalItemizedFactSql, readOriginalItemizedRelease} from './originalItemizedSource'
import {readReleaseManifest} from './releaseManifest'

type Row = Record<string, string | null>
const CATALOG_TABLE = 'workspace.medshield_warehouse.reference_generic_v2'
const FIRST_ORIGIN = '2024-01'
const LAST_TARGET = '2026-09'
const SLOTS = 10
const compare = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0
const compareValue = (a: bigint, b: bigint) => a > b ? -1 : a < b ? 1 : 0
const monthKey = (index: number) => `${Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2, '0')}`
const monthIndex = (key: string) => Number(key.slice(0, 4)) * 12 + Number(key.slice(5)) - 1

/** Expected values from the release manifest (decision 054); null computes without checking (manifest build only). */
export type WatchlistPins = {category_sha256: string; hits: number; baseline_hits: number; slots: number; eligible_sellers: number}

export function catalogCategorySha(rows: Row[]) { return readCategories(rows, null).sha }

function readCategories(rows: Row[], expectedSha: string | null) {
  const categories = new Map<string, string>()
  for (const row of rows) {
    const label = row.product_label?.trim().toUpperCase()
    if (!label || !row.reporting_category || categories.has(label)) throw new Error('Invalid medicine catalog')
    categories.set(label, row.reporting_category)
  }
  const sorted = [...categories].sort(([a], [b]) => compare(a, b))
  const sha = createHash('sha256').update(JSON.stringify(sorted)).digest('hex')
  if (expectedSha !== null && sha !== expectedSha) throw new Error('Medicine catalog categories differ from the tested mapping')
  return {categories, sha}
}

/**
 * Item 7 (disease preparedness plan): the active ingredients behind each watchlist family, read exactly from the catalog
 * (family mapping label → catalog generic_inn). Used only for context badges; the ranking and pilot counts are unchanged.
 */
export function familyGenerics(family: string, families: Record<string, string>, catalog: Row[]) {
  const generic = new Map(catalog.map(r => [String(r.product_label ?? '').trim().toUpperCase(), String(r.generic_inn ?? '').trim().toLowerCase()]))
  return [...new Set(Object.entries(families).filter(([, f]) => f === family).map(([label]) => generic.get(label.trim().toUpperCase()) ?? '').filter(Boolean))].sort()
}

export function buildMedicineWatchlist(rows: Row[], families: Record<string, string>, catalog: Row[], pins: WatchlistPins | null) {
  const {categories, sha: categorySha} = readCategories(catalog, pins?.category_sha256 ?? null)
  const series = new Map<string, Map<number, bigint>>()
  const seenMonths = new Set<number>()
  const first = monthIndex(FIRST_ORIGIN), last = monthIndex(LAST_TARGET)
  let netTotal = 0n
  for (const row of rows) {
    const label = row.normalized_product, period = row.period
    if (!label || !period || !/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) throw new Error('Invalid monthly sales row')
    const category = categories.get(label.trim().toUpperCase())
    const month = monthIndex(period), net = decimalMicros(row.net_php ?? '')
    if (!category || month > last) throw new Error('Sales outside the tested watchlist basis')
    netTotal += net
    seenMonths.add(month)
    if (category !== 'medicine' || month < first - 11) continue
    const family = Object.hasOwn(families, label) ? families[label] : undefined
    if (!family) throw new Error('Medicine label missing from candidate family mapping')
    const history = series.get(family) ?? new Map<number, bigint>()
    history.set(month, (history.get(month) ?? 0n) + net)
    series.set(family, history)
  }
  if (netTotal !== decimalMicros(ITEMIZED_PREVIEW_BINDING.expectedNet)) throw new Error('Watchlist sales do not reconcile to Gold')
  for (let month = first - 11; month <= last; month++)
    if (!seenMonths.has(month)) throw new Error('Incomplete watchlist sales window')

  let hits = 0, baselineHits = 0, slots = 0, eligibleSellers = 0
  let latest: Array<{family: string; months_with_sales: number; recorded_sale: boolean}> = []
  for (let origin = first; origin < last; origin++) {
    const ranked = [...series].map(([family, history]) => {
      let value = 0n, months_with_sales = 0
      for (let month = origin - 11; month <= origin; month++) {
        const net = history.get(month) ?? 0n
        if (net <= 0n) continue
        value += net
        if (month >= origin - 5) months_with_sales++
      }
      return {family, value, months_with_sales, last_month: Number((history.get(origin) ?? 0n) > 0n),
        recorded_sale: (history.get(origin + 1) ?? 0n) > 0n}
    }).filter(row => row.value > 0n).sort((a, b) => compareValue(a.value, b.value) || compare(a.family, b.family))
    const total = ranked.reduce((sum, row) => sum + row.value, 0n)
    let cumulative = 0n
    const eligible = ranked.filter(row => {
      if (5n * cumulative >= 4n * total) return false
      cumulative += row.value
      return true
    })
    // Stable sorting preserves the value and family tie-breaks from the eligibility pass.
    const selected = [...eligible].sort((a, b) => b.months_with_sales - a.months_with_sales).slice(0, SLOTS)
    const baseline = [...eligible].sort((a, b) => b.last_month - a.last_month).slice(0, SLOTS)
    hits += selected.filter(row => row.recorded_sale).length
    baselineHits += baseline.filter(row => row.recorded_sale).length
    eligibleSellers += eligible.filter(row => row.recorded_sale).length
    slots += selected.length
    if (origin === last - 1)
      latest = selected.map(({family, months_with_sales, recorded_sale}) => ({family, months_with_sales, recorded_sale}))
  }
  if (latest.length !== SLOTS || (pins && (hits !== pins.hits || baselineHits !== pins.baseline_hits || slots !== pins.slots || eligibleSellers !== pins.eligible_sellers)))
    throw new Error('Medicine watchlist did not reproduce the pilot')
  return {
    status: 'historical_watchlist_candidate',
    origin_month: monthKey(last - 1), target_month: LAST_TARGET,
    families: latest,
    evaluation: {first_target: monthKey(first + 1), last_target: LAST_TARGET, months: last - first,
      hits, baseline_hits: baselineHits, slots, eligible_sellers: eligibleSellers},
    category_sha256: categorySha,
    forecast_approved: false, procurement_approved: false,
  }
}

/** Runs the watchlist replay. pins = null computes without checks (used by the release-manifest build). */
export async function computeMedicineWatchlist(execute = executeDatabricksStatement, pins: WatchlistPins | null) {
  const release = await readOriginalItemizedRelease(execute)
  const [sales, catalog, mapping] = await Promise.all([
    execute(`SELECT DATE_FORMAT(month_start, 'yyyy-MM') AS period, normalized_product,
        CAST(SUM(net_sales) AS STRING) AS net_php
      FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible GROUP BY 1, 2`,
    {rowLimit: 30000, timeoutMs: 90000}),
    execute(`SELECT product_label, reporting_category, generic_inn FROM ${CATALOG_TABLE}`, {rowLimit: 7000}),
    execute(`SELECT mapping_sha256, payload_json FROM ${FAMILY_BINDING.table} VERSION AS OF 0`, {rowLimit: 2}),
  ])
  const saved = mapping.rows[0]
  if (mapping.rows.length !== 1 || saved?.mapping_sha256 !== FAMILY_BINDING.mappingSha256 || !saved.payload_json)
    throw new Error('Candidate family mapping unavailable')
  const families = parseFamilyMapping(saved.payload_json).families, built = buildMedicineWatchlist(sales.rows, families, catalog.rows, pins)
  return {
    ...built, families: built.families.map(f => ({...f, generics: familyGenerics(f.family, families, catalog.rows)})),
    source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version, policy_version: release.policy_version,
      catalog_table: CATALOG_TABLE, catalog_categories_sha256: built.category_sha256, family_mapping_sha256: FAMILY_BINDING.mappingSha256},
  }
}

export async function readMedicineWatchlist(execute = executeDatabricksStatement) {
  const m = await readReleaseManifest(execute)
  const pins: WatchlistPins = {category_sha256: m.catalog_category_sha256, hits: Number(m.watchlist_hits), baseline_hits: Number(m.watchlist_baseline_hits),
    slots: Number(m.watchlist_slots), eligible_sellers: Number(m.watchlist_eligible_sellers)}
  return computeMedicineWatchlist(execute, pins)
}
