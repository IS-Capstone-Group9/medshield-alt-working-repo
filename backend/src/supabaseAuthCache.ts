import { createHash } from 'node:crypto'

export interface AuthCacheOptions {
  ttlMs?: number
  maxEntries?: number
  now?: () => number
}

function tokenKey(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

function jwtExpiryMs(token: string): number | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as { exp?: unknown }
    return typeof payload.exp === 'number' && Number.isFinite(payload.exp) ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

/**
 * Short-lived verified-session cache with in-flight coalescing for Supabase bearer tokens.
 * - Keyed by SHA-256 digest (raw bearer tokens are never retained as map keys).
 * - Never caches null results or upstream errors.
 * - Caps cache expiry by the JWT `exp` claim when present.
 * - Explicitly invalidated on logout and password reset.
 */
export function createSupabaseAuthCache<T>(options: AuthCacheOptions = {}) {
  const maxEntries = Math.max(1, options.maxEntries ?? 256)
  const now = options.now ?? Date.now
  const resolveTtl = () => {
    if (options.ttlMs !== undefined) return Math.max(0, options.ttlMs)
    const raw = Number(process.env.SUPABASE_AUTH_CACHE_TTL_MS ?? 15_000)
    return Number.isFinite(raw) && raw >= 0 ? raw : 15_000
  }

  const cached = new Map<string, { value: T; expiresAt: number }>()
  const pending = new Map<string, Promise<T | null>>()

  function getOrVerify(token: string, verify: (token: string) => Promise<T | null>): Promise<T | null> {
    const key = tokenKey(token)
    const ttl = resolveTtl()
    const current = now()

    if (ttl > 0) {
      const hit = cached.get(key)
      if (hit) {
        if (hit.expiresAt > current) return Promise.resolve(hit.value)
        cached.delete(key)
      }
    }

    const inFlight = pending.get(key)
    if (inFlight) return inFlight

    const load = verify(token)
      .then((user) => {
        if (user !== null && ttl > 0) {
          const exp = jwtExpiryMs(token)
          const expiresAt = exp !== null ? Math.min(now() + ttl, exp) : now() + ttl
          if (expiresAt > now()) {
            if (cached.size >= maxEntries && !cached.has(key)) {
              const oldest = cached.keys().next().value
              if (oldest !== undefined) cached.delete(oldest)
            }
            cached.set(key, { value: user, expiresAt })
          }
        }
        return user
      })
      .finally(() => {
        if (pending.get(key) === load) pending.delete(key)
      })

    pending.set(key, load)
    return load
  }

  function invalidate(token: string): void {
    const key = tokenKey(token)
    cached.delete(key)
    pending.delete(key)
  }

  function clear(): void {
    cached.clear()
    pending.clear()
  }

  return { getOrVerify, invalidate, clear }
}
