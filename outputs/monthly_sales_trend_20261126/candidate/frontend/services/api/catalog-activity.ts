export type CatalogActivityCount = { labels: number; net_php: number }
export type CatalogActivityGroup = { key: string; label: string; count: number }

/** The gateway counts one source name in exactly one activity group. Mapping is a separate dimension. */
export function buildCatalogActivity(years: number[], total: number, activity: Record<string, CatalogActivityCount>) {
  if (!Array.isArray(years) || !years.length || years.some(year => !Number.isInteger(year) || year < 1 || year > 9999)) throw new Error('Catalog years unavailable')
  if (!Number.isSafeInteger(total) || total < 0 || !activity || typeof activity !== 'object' || Array.isArray(activity)) throw new Error('Catalog activity unavailable')
  const firstYear = Math.min(...years), latestYear = Math.max(...years)
  const groups: CatalogActivityGroup[] = [
    { key: `ACTIVE_${latestYear}`, label: `Sold before and during ${latestYear}`, count: 0 },
    { key: `NEW_IN_${latestYear}`, label: `First recorded in ${latestYear}`, count: 0 },
    { key: `LAST_SOLD_${latestYear - 1}`, label: `Last recorded in ${latestYear - 1}`, count: 0 },
    { key: `NOT_SOLD_SINCE_${latestYear - 2}_OR_EARLIER`, label: `Last recorded in ${latestYear - 2} or earlier`, count: 0 },
  ]
  for (const [key, value] of Object.entries(activity)) {
    const group = groups.find(group => group.key === key)
    if (!group || !value || !Number.isSafeInteger(value.labels) || value.labels < 0) throw new Error('Catalog activity group unavailable')
    group.count = value.labels
  }
  if (groups.reduce((sum, group) => sum + group.count, 0) !== total) throw new Error('Catalog activity does not reconcile')
  const maximum = Math.max(0, ...groups.map(group => group.count))
  const step = maximum > 0 ? 10 ** Math.floor(Math.log10(maximum)) : 1
  const axisMaximum = Math.max(1, Math.ceil(maximum / step) * step)
  return { firstYear, latestYear, total, groups, axisMaximum }
}
