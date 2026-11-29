import { recordRequestMetric, withoutRequestCancellation } from './requestContext'

/**
 * Short shared cache for read-only analytical routes whose inputs are pinned (fixed Gold versions and stored snapshots).
 * Concurrent callers share one Databricks read; a success is reused for the TTL; a failure is never cached, so the next
 * request reads Databricks again and an outage still returns an explicit unavailable state (no substitute values).
 */
const MAX_ENTRIES = 256
const entries = new Map<string, {expiresAt?: number; value: Promise<unknown>}>()
const ttlMs = () => { const n = Number(process.env.GATEWAY_READ_CACHE_TTL_MS ?? 300_000); return Number.isFinite(n) && n >= 0 ? n : 300_000 }

function pruneExpired(ts: number) {
  for (const [k, v] of entries) {
    if (v.expiresAt !== undefined && v.expiresAt <= ts) entries.delete(k)
  }
  while (entries.size >= MAX_ENTRIES) {
    const oldest = entries.keys().next().value
    if (oldest === undefined) break
    entries.delete(oldest)
  }
}

export function cachedRead<T>(key: string, read: () => Promise<T>, now = Date.now): Promise<T> {
  const ts = now()
  const hit = entries.get(key)
  if (hit && (hit.expiresAt === undefined || hit.expiresAt > ts)) {
    recordRequestMetric(hit.expiresAt === undefined ? 'cacheSharedLoads' : 'cacheHits')
    return hit.value as Promise<T>
  }
  if (hit) entries.delete(key)
  if (entries.size >= MAX_ENTRIES) pruneExpired(ts)
  recordRequestMetric('cacheMisses')
  const value = withoutRequestCancellation(read)
  const entry: { expiresAt?: number; value: Promise<unknown> } = { value }
  entries.set(key, entry)
  void value.then(() => {
    entry.expiresAt = now() + ttlMs()
  }, () => {
    if (entries.get(key) === entry) entries.delete(key)
  })
  return value
}

export function clearReadCache() { entries.clear() }
