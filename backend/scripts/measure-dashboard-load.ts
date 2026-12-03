/**
 * Read-only latency harness for the initial financial dashboard critical path.
 *
 * Runs the same gateway functions used by GET /api/financial/dashboard
 * (source validation, then snapshot + daily sector trend) in a separate process,
 * so the user's running gateway and its caches are untouched. It measures the
 * gateway-side work only; Supabase authentication and browser/HTTP time are
 * outside this harness (use Server-Timing/X-Request-ID on the live route).
 *
 * Output excludes credentials, SQL text, rows, identities and statement IDs.
 * Statements are identified by a short SHA-256 prefix of their text.
 *
 * Usage (from backend/):
 *   node --import tsx scripts/measure-dashboard-load.ts --label cold --repeat 3
 * --repeat N runs the snapshot+sector stage N times with validation retained and
 * gateway measure caches expired (TTL forced to 1 ms), i.e. "expired caches" case.
 */
import path from 'node:path'
import { createHash } from 'node:crypto'
import { performance } from 'node:perf_hooks'
import { config } from 'dotenv'

config({ path: process.env.MEDSHIELD_ENV_FILE || path.resolve(__dirname, '../.env') })
// Force every measure read to miss after the first validation so repeats measure expired caches.
process.env.DATABRICKS_QUERY_CACHE_TTL_MS = '1'
process.env.DASHBOARD_SNAPSHOT_CACHE_TTL_MS = '1'

type StatementTrace = { sql: string; submitted_ms: number; first_response_ms?: number; terminal_ms?: number; polls: number; state?: string; fetch_error?: string }
const started = performance.now()
const at = () => Number((performance.now() - started).toFixed(1))
const statements = new Map<string, StatementTrace>()
const bySubmission: StatementTrace[] = []
let currentStage = 'setup'
const stageOf = new Map<StatementTrace, string>()

const realFetch = globalThis.fetch
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input instanceof Request ? input.url : input)
  const isSubmit = /\/api\/2\.0\/sql\/statements$/.test(url) && init?.method === 'POST'
  const poll = /\/api\/2\.0\/sql\/statements\/([^/]+)$/.exec(url)
  let trace: StatementTrace | undefined
  if (isSubmit) {
    const statement = JSON.parse(String(init?.body ?? '{}')).statement ?? ''
    trace = { sql: createHash('sha256').update(statement).digest('hex').slice(0, 10), submitted_ms: at(), polls: 0 }
    bySubmission.push(trace)
    stageOf.set(trace, currentStage)
  }
  let response: Response
  try { response = await realFetch(input as RequestInfo, init) } catch (error) {
    const cause = (error as { cause?: { code?: string } })?.cause?.code
    const failed = trace ?? (poll ? statements.get(decodeURIComponent(poll[1])) : undefined)
    if (failed) failed.fetch_error = `${error instanceof Error ? error.name : 'Error'}${cause ? ':' + cause : ''}@${at()}`
    throw error
  }
  if (trace || poll) {
    const body = await response.clone().json().catch(() => ({})) as { statement_id?: string; status?: { state?: string } }
    if (trace) {
      trace.first_response_ms = at()
      if (body.statement_id) statements.set(body.statement_id, trace)
    } else if (poll) {
      trace = statements.get(decodeURIComponent(poll[1]))
      if (trace) trace.polls++
    }
    if (trace && body.status?.state) {
      trace.state = body.status.state
      if (['SUCCEEDED', 'FAILED', 'CANCELED', 'CLOSED'].includes(body.status.state)) trace.terminal_ms = at()
    }
  }
  return response
}) as typeof fetch

async function warehouseState(): Promise<string> {
  const raw = process.env.DATABRICKS_HOST || ''
  const origin = new URL(raw.includes('://') ? raw : 'https://' + raw).origin
  const response = await realFetch(new URL('/api/2.0/sql/warehouses/' + encodeURIComponent(process.env.DATABRICKS_SQL_WAREHOUSE_ID || ''), origin), {
    headers: { Authorization: 'Bearer ' + process.env.DATABRICKS_TOKEN }, signal: AbortSignal.timeout(20000),
  }).catch(() => undefined)
  if (!response?.ok) return 'UNKNOWN'
  return String(((await response.json()) as { state?: string }).state ?? 'UNKNOWN')
}

async function timed<T>(stage: string, work: () => Promise<T>) {
  currentStage = stage
  const begin = performance.now()
  try {
    const value = await work()
    return { value, row: { stage, ok: true, ms: Number((performance.now() - begin).toFixed(1)) } }
  } catch (error) {
    // Message class only; source messages contain no rows or credentials but may be long.
    const name = error instanceof Error ? error.name : 'Error'
    const detail = error instanceof Error ? error.message.replace(/[A-Za-z0-9_-]{32,}/g, '<id>').slice(0, 220) : ''
    return { value: undefined, row: { stage, ok: false, ms: Number((performance.now() - begin).toFixed(1)), error: name, detail } }
  }
}

async function main() {
  const label = process.argv[process.argv.indexOf('--label') + 1] || 'run'
  const repeatIndex = process.argv.indexOf('--repeat')
  const repeat = repeatIndex > 0 ? Math.max(1, Number(process.argv[repeatIndex + 1]) || 1) : 1
  const before = await warehouseState()
  const { descriptiveRelease, getDatabricksSectorTrend } = await import('../src/databricksDashboard')
  const { loadSnapshot } = await import('../src/snapshot')
  const { withFinancialScope } = await import('../src/financialScope')
  const stages: Array<Record<string, unknown>> = []
  const total = performance.now()
  const validation = await timed('source_validation', () => descriptiveRelease())
  stages.push(validation.row)
  const release = validation.value
  for (let i = 0; validation.row.ok && i < repeat; i++) {
    const both = await timed(`snapshot_and_sectors_${i + 1}`, () => withFinancialScope('itemized', () =>
      Promise.all([loadSnapshot(), getDatabricksSectorTrend()])))
    stages.push(both.row)
  }
  const traces = bySubmission.map(trace => ({ stage: stageOf.get(trace), ...trace,
    duration_ms: trace.terminal_ms !== undefined ? Number((trace.terminal_ms - trace.submitted_ms).toFixed(1)) : null }))
  console.log(JSON.stringify({
    label, measured_at: new Date().toISOString(), read_only: true,
    adapter: process.env.DATABRICKS_DESCRIPTIVE_ADAPTER || 'legacy',
    itemized_source: process.env.DATABRICKS_ITEMIZED_SOURCE || 'gold',
    concurrency: Number(process.env.DATABRICKS_QUERY_CONCURRENCY) || 6,
    connect_retries: (await import('../src/databricks')).databricksConnectRetries(),
    validation_overlap: (await import('../src/itemizedPreview')).validationOverlapEnabled(),
    warehouse_before: before, warehouse_after: await warehouseState(),
    release: release ? { dataset_id: String(release.dataset_id).slice(0, 12), policy_version: release.policy_version,
      classification: release.itemized_classification?.id, delta_version: release.fact_delta_version } : null,
    first_call_wall_ms: Number(((stages[0]?.ms as number) + ((stages[1]?.ms as number) ?? 0)).toFixed(1)),
    total_ms: Number((performance.now() - total).toFixed(1)),
    stages, statement_count: traces.length,
    statements: traces,
  }))
}

main().catch(error => {
  console.log(JSON.stringify({ read_only: true, harness_failed: true, error: error instanceof Error ? error.name : 'Error' }))
  process.exitCode = 1
})
