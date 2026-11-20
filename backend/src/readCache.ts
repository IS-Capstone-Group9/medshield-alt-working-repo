/**
 * Short shared cache for read-only analytical routes whose inputs are pinned (fixed Gold versions and stored snapshots).
 * Concurrent callers share one Databricks read; a success is reused for the TTL; a failure is never cached, so the next
 * request reads Databricks again and an outage still returns an explicit unavailable state (no substitute values).
 */
const entries = new Map<string, {expires: number; value: Promise<unknown>}>()
const ttlMs = () => { const n = Number(process.env.GATEWAY_READ_CACHE_TTL_MS ?? 300_000); return Number.isFinite(n) && n >= 0 ? n : 300_000 }

export function cachedRead<T>(key: string, read: () => Promise<T>, now = Date.now): Promise<T> {
  const hit = entries.get(key)
  if (hit && hit.expires > now()) return hit.value as Promise<T>
  const value = read()
  entries.set(key, {expires: now() + ttlMs(), value})
  value.catch(() => { if (entries.get(key)?.value === value) entries.delete(key) })
  return value
}

export function clearReadCache() { entries.clear() }
