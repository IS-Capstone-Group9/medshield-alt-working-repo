/**
 * Safe failure categories for analytical (Databricks) reads.
 *
 * The category tells operators and the dashboard *why* a read failed without
 * exposing SQL, rows, tokens or identities. It never changes fail-closed
 * behaviour: every category still returns an explicit unavailable error.
 */
export type AnalyticalFailureCategory =
  | 'network'           // TCP/TLS/DNS failure before a provider response
  | 'deadline'          // the gateway's operation budget expired (includes admission wait)
  | 'queue'             // gateway admission queue full or timed out
  | 'cancelled'         // caller disconnected; work was abandoned
  | 'provider'          // Databricks answered with an HTTP or statement failure
  | 'source_integrity'  // a required identity, receipt, key, hash or reconciliation check rejected the source
  | 'configuration'     // gateway is not configured for Databricks
  | 'unknown'

const NETWORK_CODES = new Set(['UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_SOCKET', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT',
  'ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'EAI_AGAIN', 'ENOTFOUND', 'ENETUNREACH', 'EHOSTUNREACH', 'EPIPE'])
const RUNTIME_CATEGORY: Record<string, AnalyticalFailureCategory> = {
  DATABRICKS_DEADLINE_EXCEEDED: 'deadline', DATABRICKS_QUEUE_FULL: 'queue', DATABRICKS_QUEUE_TIMEOUT: 'queue',
  DATABRICKS_CACHE_PENDING_LIMIT: 'queue', DATABRICKS_ABORTED: 'cancelled',
}
const PROVIDER_MESSAGE = /^Databricks (SQL statement did not succeed|request returned HTTP|result|returned|did not return)/

function chain(error: unknown): unknown[] {
  const seen: unknown[] = []
  for (let current = error; current && seen.length < 6 && !seen.includes(current); current = (current as { cause?: unknown }).cause) seen.push(current)
  return seen
}

/** Most specific transport/runtime cause wins; integrity is assigned only to validation rejections. */
export function classifyAnalyticalFailure(error: unknown): AnalyticalFailureCategory {
  const links = chain(error)
  for (const link of links) {
    const code = (link as { code?: unknown })?.code
    if (typeof code === 'string' && RUNTIME_CATEGORY[code]) return RUNTIME_CATEGORY[code]
  }
  for (const link of links) {
    const code = (link as { code?: unknown })?.code
    if (typeof code === 'string' && NETWORK_CODES.has(code)) return 'network'
    if (link instanceof Error && link.name === 'TimeoutError') return 'network'
  }
  for (const link of links) {
    if (!(link instanceof Error)) continue
    if (link.message === 'fetch failed') return 'network'
    if (link.message === 'Databricks is not configured on the MedShield backend.') return 'configuration'
    if (PROVIDER_MESSAGE.test(link.message)) return 'provider'
  }
  if (links.some(link => link instanceof Error && (link.name === 'AssertionError' || (link as { sourceIntegrity?: boolean }).sourceIntegrity === true)))
    return 'source_integrity'
  return 'unknown'
}

/** Marks an error raised by a required source check, so it is never mistaken for a transient outage. */
export function sourceIntegrityError(message: string): Error {
  return Object.assign(new Error(message), { sourceIntegrity: true })
}

/** Errors that a later retry may clear; integrity and configuration failures need operator action. */
export function isTransientAnalyticalFailure(category: AnalyticalFailureCategory): boolean {
  return category === 'network' || category === 'deadline' || category === 'queue' || category === 'provider'
}
