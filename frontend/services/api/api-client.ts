import { getSupabaseAccessToken, isSupabaseBrowserConfigured } from '@/lib/supabase/client'
import { getStoredToken } from '@/lib/auth-tokens'

// Always use relative /api path so Next.js rewrites proxy it to the backend.
// NEXT_PUBLIC_API_BASE_URL should be left UNSET (or empty) in Vercel.
// For local dev pointing directly at Express, set it to http://localhost:5000.
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/$/, '')

export class ApiRequestError extends Error {
  readonly path: string
  readonly code?: string
  /** Sanitized gateway category (network, deadline, queue, provider, source_integrity, …); additive. */
  readonly failureCategory?: string

  constructor(path: string, readonly status: number, statusText: string, body: unknown) {
    const details = body && typeof body === 'object' ? body as Record<string, unknown> : {}
    const message = typeof details.error === 'string' ? details.error : `Request failed: ${status} ${statusText}`
    const code = typeof details.code === 'string' ? details.code : undefined
    const endpoint = path.split('?')[0]
    super(`${message} (${status}${code ? ` ${code}` : ''}; ${endpoint})`)
    this.name = 'ApiRequestError'
    this.path = endpoint
    this.code = code
    this.failureCategory = typeof details.failure_category === 'string' ? details.failure_category : undefined
  }
}

export async function authHeaders(extra?: HeadersInit): Promise<Headers> {
  const headers = new Headers(extra)
  const token = isSupabaseBrowserConfigured()
    ? await getSupabaseAccessToken()
    : getStoredToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  return headers
}

const inFlightGet = new Map<string, Promise<unknown>>()
export const DEFAULT_GET_TIMEOUT_MS = 35_000
/**
 * Budget for the initial /api/financial/dashboard snapshot only; other GETs keep the default.
 * Derived from measurements on 3 Dec 2026 (outputs/loading_latency_20261203): a cold warehouse
 * took ~19 s to validate the source plus ~4 s of measure reads, and each failed TCP connect to
 * Databricks costs ~10 s before the gateway's bounded retry. 90 s covers a cold start with two
 * or three such retries while still ending visibly. It is not a performance improvement by itself.
 */
export const DASHBOARD_INITIAL_LOAD_TIMEOUT_MS = 90_000

function raceWithSignal<T>(promise: Promise<T>, signal?: AbortSignal | null): Promise<T> {
  if (!signal) return promise
  if (signal.aborted) return Promise.reject(signal.reason ?? new DOMException('Aborted', 'AbortError'))
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(signal.reason ?? new DOMException('Aborted', 'AbortError'))
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(
      (value) => { signal.removeEventListener('abort', onAbort); resolve(value) },
      (error) => { signal.removeEventListener('abort', onAbort); reject(error) },
    )
  })
}

export async function getJson<T>(
  path: string,
  options: Pick<RequestInit, 'signal'> & { timeoutMs?: number } = {},
): Promise<T> {
  const existing = inFlightGet.get(path) as Promise<T> | undefined
  if (existing) return raceWithSignal(existing, options.signal)

  const timeoutMs = options.timeoutMs ?? DEFAULT_GET_TIMEOUT_MS
  const request = (async (): Promise<T> => {
    const fetchController = new AbortController()
    let timedOut = false
    const timer = timeoutMs > 0
      ? globalThis.setTimeout(() => { timedOut = true; fetchController.abort() }, timeoutMs)
      : null
    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        cache: 'no-store',
        headers: await authHeaders(),
        signal: fetchController.signal,
      })
      if (!response.ok) {
        throw new ApiRequestError(path, response.status, response.statusText, await response.json().catch(() => null))
      }
      return (await response.json()) as T
    } catch (error) {
      if (timedOut) {
        throw new ApiRequestError(path, 504, 'Request Timeout', {
          code: 'REQUEST_TIMEOUT',
          error: 'Request timed out waiting for the analytical source. Retry to try again.',
        })
      }
      throw error
    } finally {
      if (timer !== null) globalThis.clearTimeout(timer)
    }
  })()

  inFlightGet.set(path, request)
  const clearInFlight = () => {
    if (inFlightGet.get(path) === request) inFlightGet.delete(path)
  }
  void request.then(clearInFlight, clearInFlight)

  return raceWithSignal(request, options.signal)
}

export async function authenticatedJson<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    cache: 'no-store',
    headers: await authHeaders(init.headers),
  })
  const body = await response.json().catch(error => {
    if (init.signal?.aborted) throw error
    return {}
  })
  if (!response.ok) {
    throw new Error(String(body?.error ?? `Request failed: ${response.status}`))
  }
  return body as T
}

export async function getPublicJson<T>(path: string): Promise<T> {
  const response = await fetch(path, { cache: 'no-store' })
  if (!response.ok) throw new Error(`Public data fetch failed: ${response.status}`)
  return (await response.json()) as T
}
