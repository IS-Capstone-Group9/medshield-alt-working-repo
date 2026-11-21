const originalFetch = globalThis.fetch
const { performance } = require('node:perf_hooks')
const emit = event => process.stdout.write('MEDSHIELD_PROBE ' + JSON.stringify(event) + '\n')

function identify(input, init) {
  try {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url)
    const host = process.env.DATABRICKS_HOST
    const sqlOrigin = host ? new URL(host.includes('://') ? host : `https://${host}`).origin : ''
    const authOrigin = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : ''
    if (url.origin === sqlOrigin && url.pathname.startsWith('/api/2.0/sql/statements')) {
      const operation = url.pathname.endsWith('/cancel') ? 'cancel' : url.pathname.includes('/chunks/') ? 'chunk' : init?.method === 'POST' ? 'submit' : 'poll'
      return { provider: 'databricks', operation }
    }
    if (url.origin === authOrigin) {
      return { provider: 'supabase', operation: url.pathname === '/auth/v1/user' ? 'validate_token' : url.pathname === '/auth/v1/token' ? 'issue_token' : 'identity_lookup' }
    }
  } catch {}
  return undefined
}

const recognizedCodes = new Set(['UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT', 'ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'AbortError', 'TimeoutError', 'DATABRICKS_DEADLINE_EXCEEDED'])
const errorCode = error => [error?.cause?.code, error?.code, error?.name].find(code => recognizedCodes.has(code)) || 'other'

globalThis.fetch = async function (input, init) {
  const target = identify(input, init)
  if (!target) return originalFetch(input, init)
  const started = Date.now()
  const start = performance.now()
  try {
    const response = await originalFetch(input, init)
    emit({ ...target, phase: 'headers', started, elapsed_ms: performance.now() - start, status: response.status })
    if (target.provider === 'databricks') {
      const read = response.json.bind(response)
      response.json = async () => {
        try {
          const body = await read()
          const raw = body?.status?.state
          const state = ['PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELED', 'CLOSED'].includes(raw) ? raw : undefined
          emit({ ...target, phase: 'body', started, elapsed_ms: performance.now() - start, status: response.status, state })
          return body
        } catch (error) {
          emit({ ...target, phase: 'body_error', started, elapsed_ms: performance.now() - start, error: errorCode(error) })
          throw error
        }
      }
    }
    return response
  } catch (error) {
    emit({ ...target, phase: 'transport_error', started, elapsed_ms: performance.now() - start, error: errorCode(error) })
    throw error
  }
}
