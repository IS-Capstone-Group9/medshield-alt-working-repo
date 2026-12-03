import { createHash } from 'node:crypto'
import { currentRequestSignal, recordRequestMetric } from './requestContext'
import { OperationDeadline, StatementAdmission, isConnectRetryableRead, isSafelyCancellableRead, runtimeClock, type RuntimeClock } from './databricksRuntime'

const YEARLY_DASHBOARD_VIEW = 'vw_dashboard_yearly_sales_candidate'
const EXTERNAL_SIGNALS_VIEW = 'vw_dss_external_signals_candidate'
const EXPECTED_YEARS = Object.freeze([2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025])
const CANDIDATE_FINANCIAL_STATUS = 'CANDIDATE_PENDING_FINANCE_APPROVAL'

const YEARLY_CANDIDATE_COLUMNS = Object.freeze([
  'calendar_year',
  'first_delivery_date',
  'last_delivery_date',
  'calendar_month_count',
  'active_month_count',
  'zero_activity_month_count',
  'month_activity_status',
  'transaction_count',
  'distinct_dr_count',
  'distinct_area_count',
  'distinct_product_count',
  'warning_transaction_count',
  'fully_eligible_transaction_count',
  'partially_eligible_transaction_count',
  'dimension_only_transaction_count',
  'source_year_mismatch_count',
  'negative_quantity_review_count',
  'financial_formula_warning_count',
  'quantity_eligible_transaction_count',
  'gross_sales_eligible_transaction_count',
  'net_sales_eligible_transaction_count',
  'transfer_value_eligible_transaction_count',
  'gross_margin_eligible_transaction_count',
  'total_quantity_candidate',
  'gross_sales_candidate',
  'net_sales_candidate',
  'transfer_value_candidate',
  'gross_margin_candidate',
  'weighted_gross_margin_pct_candidate',
  'warning_transaction_rate',
  'fully_eligible_transaction_rate',
  'quantity_coverage_rate',
  'net_sales_coverage_rate',
  'gross_margin_coverage_rate',
  'previous_calendar_year',
  'previous_transaction_count',
  'previous_total_quantity_candidate',
  'previous_gross_sales_candidate',
  'previous_net_sales_candidate',
  'previous_gross_margin_candidate',
  'transaction_count_yoy_pct',
  'quantity_yoy_pct_candidate',
  'gross_sales_yoy_pct_candidate',
  'net_sales_yoy_pct_candidate',
  'gross_margin_yoy_pct_candidate',
  'yoy_comparison_status',
  'financial_definition_status',
] as const)

type StatementState =
  | 'PENDING'
  | 'RUNNING'
  | 'SUCCEEDED'
  | 'FAILED'
  | 'CANCELED'
  | 'CLOSED'

interface StatementResponse {
  error_code?: string
  message?: string
  statement_id?: string
  status?: {
    state?: StatementState
    error?: {
      error_code?: string
      message?: string
    }
  }
  manifest?: {
    total_row_count?: number
    truncated?: boolean
    schema?: {
      columns?: Array<{
        name: string
        position: number
        type_name?: string
      }>
    }
  }
  result?: {
    data_array?: Array<Array<string | null>>
    next_chunk_internal_link?: string
  }
}

export type DatabricksYearlyCandidateRow = Record<
  (typeof YEARLY_CANDIDATE_COLUMNS)[number],
  string | null
>

export interface DatabricksConnectionStatus {
  connected: true
  source: {
    catalog: string
    schema: string
    view: string
  }
  period: {
    minimum_year: number
    maximum_year: number
    year_count: number
  }
  row_count: number
  checked_at: string
}

export interface DatabricksYearlyCandidateExtract {
  rows: DatabricksYearlyCandidateRow[]
  source: DatabricksConnectionStatus['source']
  period: DatabricksConnectionStatus['period']
  source_transaction_count: number
  source_checksum: string
  checked_at: string
}

export interface DatabricksExternalConnectionStatus {
  connected: true
  source: {
    catalog: string
    schema: string
    view: string
  }
  period: {
    minimum_year: number
    maximum_year: number
  }
  totals: {
    rows: number
    rows_with_value: number
    territories: number
    join_ready_rows: number
    forecast_eligible_rows: number
  }
  families: Array<{
    signal_family: string
    rows: number
    rows_with_value: number
  }>
  candidate_only: true
  checked_at: string
}

export interface DatabricksConfiguration {
  host: string
  token: string
  warehouseId: string
  catalog: string
  schema: string
}

export interface DatabricksStatementResult {
  rows: Record<string, string | null>[]
  columns: string[]
}

export interface DatabricksStatementOptions {
  rowLimit?: number
  timeoutMs?: number
  /** Defaults to the exclusive HTTP caller signal; shared loaders supply their own signal. */
  signal?: AbortSignal
  /** Mutating/uncertain SQL is never automatically cancelled, regardless of this option. */
  cancellation?: 'safe-read' | 'never'
  /** Values are sent separately from SQL, using Databricks named parameters. */
  parameters?: Array<{ name: string; value: string; type: 'STRING' | 'DATE' }>
}

const TERMINAL_STATES = new Set<StatementState>([
  'SUCCEEDED',
  'FAILED',
  'CANCELED',
  'CLOSED',
])

export class DatabricksYearlyValidationError extends Error {
  readonly code = 'DATABRICKS_YEARLY_VALIDATION_FAILED'

  constructor(message: string) {
    super(message)
    this.name = 'DatabricksYearlyValidationError'
  }
}

function requiredEnvironment(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`${name} is not configured`)
  }
  return value
}

function safeIdentifier(name: string, value: string): string {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(value)) {
    throw new Error(`${name} contains unsupported characters`)
  }
  return value
}

function normalizeHost(rawHost: string): string {
  const value = /^https?:\/\//i.test(rawHost) ? rawHost : `https://${rawHost}`
  const url = new URL(value)
  if (url.protocol !== 'https:') {
    throw new Error('DATABRICKS_HOST must use HTTPS')
  }
  return url.origin
}

function configuration(): DatabricksConfiguration {
  return {
    host: normalizeHost(requiredEnvironment('DATABRICKS_HOST')),
    token: requiredEnvironment('DATABRICKS_TOKEN'),
    warehouseId: requiredEnvironment('DATABRICKS_SQL_WAREHOUSE_ID'),
    catalog: safeIdentifier(
      'DATABRICKS_CATALOG',
      process.env.DATABRICKS_CATALOG?.trim() || 'workspace',
    ),
    schema: safeIdentifier(
      'DATABRICKS_SCHEMA',
      process.env.DATABRICKS_SCHEMA?.trim() || 'medshield_gold',
    ),
  }
}

function yearlyCandidateConfiguration(): DatabricksConfiguration {
  const config = configuration()
  if (config.catalog !== 'workspace' || config.schema !== 'medshield_gold') {
    throw new Error(
      'The yearly pilot is allowlisted only for workspace.medshield_gold',
    )
  }
  return config
}

export function databricksConfigured(): boolean {
  return Boolean(
    process.env.DATABRICKS_HOST?.trim() &&
      process.env.DATABRICKS_TOKEN?.trim() &&
      process.env.DATABRICKS_SQL_WAREHOUSE_ID?.trim(),
  )
}

function statementError(response: StatementResponse): Error {
  const state = response.status?.state ?? 'UNKNOWN'
  const code = response.status?.error?.error_code
  const message = response.status?.error?.message
  const detail = [state, code, message].filter(Boolean).join(': ')
  return new Error(`Databricks SQL statement did not succeed${detail ? ` (${detail})` : ''}`)
}

function positiveInteger(name: string, fallback: number): number {
  const value = Number(process.env[name])
  return Number.isInteger(value) && value > 0 ? value : fallback
}

let sharedAdmission: StatementAdmission | undefined
function statementAdmission(): StatementAdmission {
  return sharedAdmission ??= new StatementAdmission(positiveInteger('DATABRICKS_QUERY_CONCURRENCY', 6),
    positiveInteger('DATABRICKS_QUERY_MAX_QUEUED', 100), positiveInteger('DATABRICKS_QUERY_QUEUE_TIMEOUT_MS', 30_000))
}

export interface StatementExecutorDependencies {
  configuration?: () => DatabricksConfiguration
  fetch?: typeof fetch
  clock?: RuntimeClock
  admission?: StatementAdmission
  connectRetries?: number
}

/** Connection-establishment retries for conservative reads; 1 restores the previous single retry. */
export function databricksConnectRetries(env = process.env): number {
  const value = Number(env.DATABRICKS_CONNECT_RETRIES)
  return env.DATABRICKS_CONNECT_RETRIES?.trim() && Number.isInteger(value) && value >= 0 && value <= 3 ? value : 2
}

/** The factory makes real request sequencing testable without a live warehouse. */
export function createDatabricksStatementExecutor(dependencies: StatementExecutorDependencies = {}) {
  const clock = dependencies.clock ?? runtimeClock
  const send: typeof fetch = dependencies.fetch ?? ((input, init) => globalThis.fetch(input, init))
  return async (statement: string, options: DatabricksStatementOptions = {}): Promise<DatabricksStatementResult> => {
    const config = (dependencies.configuration ?? configuration)()
    const endpoint = `${config.host}/api/2.0/sql/statements`
    const rowLimit = Math.min(Math.max(options.rowLimit ?? 100, 1), 50_000)
    const timeoutMs = Math.min(Math.max(options.timeoutMs ?? 60_000, 5_000), 120_000)
    const canCancel = options.cancellation !== 'never' && isSafelyCancellableRead(statement)
    const canRetryConnect = options.cancellation !== 'never' && isConnectRetryableRead(statement)
    // Read per statement: the shared executor is created before the gateway loads its environment.
    const maxConnectRetries = dependencies.connectRetries ?? databricksConnectRetries()
    const operation = new OperationDeadline(timeoutMs, clock, options.signal ?? (canCancel ? currentRequestSignal() : undefined))
    const admission = dependencies.admission ?? statementAdmission()
    let release: (() => void) | undefined
    let statementId: string | undefined
    let running = false
    let warehouseStarted: number | undefined
    let connectionRetries = 0

    const request = async (url: string, init: RequestInit): Promise<StatementResponse> => {
      const headers = new Headers(init.headers)
      headers.set('Authorization', `Bearer ${config.token}`)
      headers.set('Content-Type', 'application/json')
      let response: Response
      while (true) {
        try {
          response = await operation.run(() => send(url, { ...init, headers, signal: operation.signal }))
          break
        } catch (error) {
          const code = (error as {cause?: {code?: string}})?.cause?.code
          // Connection establishment failed before any request bytes reached the
          // provider; retry only a conservative read, a bounded number of times,
          // inside the original budget. Resets, response/body failures, HTTP
          // errors and mutations are never retried.
          if (!canRetryConnect || code !== 'UND_ERR_CONNECT_TIMEOUT' || connectionRetries >= maxConnectRetries) throw error
          operation.check()
          connectionRetries++
          recordRequestMetric('connectionRetries')
          await operation.sleep(100)
        }
      }
      const body = await operation.run(() => response.json().catch(() => ({}))) as StatementResponse
      if (!response.ok) {
        const detail = [body.error_code, body.message].filter(Boolean).join(': ')
        throw new Error(`Databricks request returned HTTP ${response.status}${detail ? ` (${detail})` : ''}`)
      }
      return body
    }

    const cancelOwnedRead = () => {
      if (!canCancel || !statementId || !running) return
      // A receipt only acknowledges the request, not terminal remote cancellation.
      // Independent bounded cleanup must not extend the caller's expired budget.
      const cleanup = new AbortController()
      const timer = clock.setTimeout(() => cleanup.abort(), 2000)
      try {
        void send(`${endpoint}/${encodeURIComponent(statementId)}/cancel`, { method: 'POST',
          headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
          body: '{}', signal: cleanup.signal }).then(response => response.body?.cancel()).catch(() => undefined)
          .finally(() => clock.clearTimeout(timer))
      } catch { clock.clearTimeout(timer) }
    }

    try {
      const queuedAt = clock.now()
      try { release = await admission.acquire(operation) }
      finally { recordRequestMetric('queueWaitMs', clock.now() - queuedAt) }
      operation.check()
      warehouseStarted = clock.now()
      recordRequestMetric('warehouseStatements')
      const waitSeconds = Math.min(50, Math.floor(operation.remaining()/1000)-1)
      let response = await request(endpoint, { method: 'POST', body: JSON.stringify({
        warehouse_id: config.warehouseId, catalog: config.catalog, schema: config.schema, statement,
        ...(options.parameters?.length ? { parameters: options.parameters } : {}),
        wait_timeout: waitSeconds >= 5 ? `${waitSeconds}s` : '0s', on_wait_timeout: 'CONTINUE',
        format: 'JSON_ARRAY', disposition: 'INLINE', row_limit: rowLimit,
      }) })
      statementId = response.statement_id
      running = Boolean(statementId && !TERMINAL_STATES.has(response.status?.state as StatementState))
      while (response.status?.state && !TERMINAL_STATES.has(response.status.state)) {
        if (!statementId) throw new Error('Databricks did not return a statement ID')
        await operation.sleep(750)
        response = await request(`${endpoint}/${encodeURIComponent(statementId)}`, { method: 'GET' })
        running = !TERMINAL_STATES.has(response.status?.state as StatementState)
      }
      if (response.status?.state !== 'SUCCEEDED') throw statementError(response)
      running = false
      if (response.manifest?.truncated === true)
        throw new Error(`Databricks result exceeded the ${rowLimit}-row safety limit; narrow the requested scope`)
      const manifestColumns = [...(response.manifest?.schema?.columns ?? [])].sort((left, right) => left.position-right.position)
      if (!manifestColumns.length) {
        if ((response.manifest?.total_row_count ?? 0) === 0) return { columns: [], rows: [] }
        throw new Error('Databricks returned rows without a result schema')
      }
      if (!statementId) throw new Error('Databricks did not return a statement ID')
      const data = [...(response.result?.data_array ?? [])]
      const expectedRows = response.manifest?.total_row_count ?? data.length
      if (!Number.isSafeInteger(expectedRows) || expectedRows < 0 || expectedRows > rowLimit)
        throw new Error(`Databricks result manifest exceeds the ${rowLimit}-row safety limit`)
      let nextChunkLink = response.result?.next_chunk_internal_link
      let nextChunkIndex = 1
      const chunkPrefix = `/api/2.0/sql/statements/${encodeURIComponent(statementId)}/result/chunks/`
      while (data.length < expectedRows) {
        operation.check()
        const chunkUrl = new URL(nextChunkLink || `${chunkPrefix}${nextChunkIndex}`, config.host)
        if (chunkUrl.origin !== config.host || !chunkUrl.pathname.startsWith(chunkPrefix))
          throw new Error('Databricks returned an invalid result chunk path')
        const chunk = await request(chunkUrl.toString(), { method: 'GET' })
        const chunkRows = ((chunk as StatementResponse & { data_array?: Array<Array<string | null>> }).data_array
          ?? chunk.result?.data_array ?? [])
        if (!chunkRows.length) break
        data.push(...chunkRows)
        nextChunkLink = (chunk as StatementResponse & { next_chunk_internal_link?: string }).next_chunk_internal_link
          ?? chunk.result?.next_chunk_internal_link
        nextChunkIndex += 1
      }
      operation.check()
      if (data.length !== expectedRows)
        throw new Error(`Databricks returned ${data.length} rows but the result manifest declared ${expectedRows}`)
      return { columns: manifestColumns.map(column => column.name), rows: data.map(values => Object.fromEntries(
        manifestColumns.map((column, index) => [column.name, values[index] ?? null]))) }
    } finally {
      if (operation.signal.aborted) cancelOwnedRead()
      if (warehouseStarted !== undefined) recordRequestMetric('warehouseMs', clock.now()-warehouseStarted)
      release?.()
      operation.dispose()
    }
  }
}

const executeStatement = createDatabricksStatementExecutor()

export async function executeDatabricksStatement(
  statement: string,
  options: DatabricksStatementOptions = {},
): Promise<DatabricksStatementResult> {
  return executeStatement(statement, options)
}

function numberValue(row: Record<string, string | null>, column: string): number {
  const rawValue = row[column]
  if (rawValue === null || rawValue.trim() === '') {
    throw new DatabricksYearlyValidationError(`Gold column ${column} is missing`)
  }
  const value = Number(rawValue)
  if (!Number.isFinite(value)) {
    throw new DatabricksYearlyValidationError(`Gold column ${column} is not numeric`)
  }
  return value
}

function validateExpectedColumns(actualColumns: string[]): void {
  if (
    actualColumns.length !== YEARLY_CANDIDATE_COLUMNS.length ||
    actualColumns.some((column, index) => column !== YEARLY_CANDIDATE_COLUMNS[index])
  ) {
    throw new DatabricksYearlyValidationError(
      'The Databricks yearly Gold view no longer matches the approved 47-column contract',
    )
  }
}

export async function getDatabricksConnectionStatus(): Promise<DatabricksConnectionStatus> {
  const config = yearlyCandidateConfiguration()
  const qualifiedView = `\`${config.catalog}\`.\`${config.schema}\`.\`${YEARLY_DASHBOARD_VIEW}\``
  const result = await executeDatabricksStatement(`
    SELECT
      COUNT(*) AS row_count,
      COUNT(DISTINCT calendar_year) AS year_count,
      MIN(calendar_year) AS minimum_year,
      MAX(calendar_year) AS maximum_year
    FROM ${qualifiedView}
  `)
  const row = result.rows[0]
  if (!row) {
    throw new Error('Databricks yearly dashboard view returned no status row')
  }

  const rowCount = Number(row.row_count)
  const yearCount = Number(row.year_count)
  const minimumYear = Number(row.minimum_year)
  const maximumYear = Number(row.maximum_year)
  if (![rowCount, yearCount, minimumYear, maximumYear].every(Number.isFinite)) {
    throw new Error('Databricks yearly dashboard status returned invalid numeric values')
  }

  return {
    connected: true,
    source: {
      catalog: config.catalog,
      schema: config.schema,
      view: YEARLY_DASHBOARD_VIEW,
    },
    period: {
      minimum_year: minimumYear,
      maximum_year: maximumYear,
      year_count: yearCount,
    },
    row_count: rowCount,
    checked_at: new Date().toISOString(),
  }
}

export async function getDatabricksExternalConnectionStatus(): Promise<DatabricksExternalConnectionStatus> {
  const config = yearlyCandidateConfiguration()
  const qualifiedView = `\`${config.catalog}\`.\`${config.schema}\`.\`${EXTERNAL_SIGNALS_VIEW}\``
  const result = await executeDatabricksStatement(`
    SELECT
      'DISEASE' AS signal_family,
      COUNT(*) AS row_count,
      SUM(CASE WHEN signal_value IS NOT NULL THEN 1 ELSE 0 END) AS rows_with_value,
      COUNT(DISTINCT territory) AS territory_count,
      SUM(CASE WHEN is_external_join_ready THEN 1 ELSE 0 END) AS join_ready_rows,
      SUM(CASE WHEN is_forecast_eligible THEN 1 ELSE 0 END) AS forecast_eligible_rows,
      MIN(YEAR(period_start)) AS minimum_year,
      MAX(YEAR(period_start)) AS maximum_year
    FROM ${qualifiedView}
    WHERE signal_family = 'DISEASE'
    UNION ALL
    SELECT
      'WEATHER' AS signal_family,
      COUNT(*) AS row_count,
      SUM(CASE WHEN signal_value IS NOT NULL THEN 1 ELSE 0 END) AS rows_with_value,
      COUNT(DISTINCT territory) AS territory_count,
      SUM(CASE WHEN is_external_join_ready THEN 1 ELSE 0 END) AS join_ready_rows,
      SUM(CASE WHEN is_forecast_eligible THEN 1 ELSE 0 END) AS forecast_eligible_rows,
      MIN(YEAR(period_start)) AS minimum_year,
      MAX(YEAR(period_start)) AS maximum_year
    FROM ${qualifiedView}
    WHERE signal_family = 'WEATHER'
  `)

  if (result.rows.length !== 2) {
    const observed = result.rows
      .map((row) => `${row.signal_family ?? 'NULL'}:${row.row_count ?? 'NULL'}`)
      .join(', ')
    throw new Error(
      `Expected two external signal families but received ${result.rows.length} (${observed || 'no rows'})`,
    )
  }

  const families = result.rows.map((row) => ({
    signal_family: row.signal_family ?? '',
    rows: Number(row.row_count),
    rows_with_value: Number(row.rows_with_value),
    territories: Number(row.territory_count),
    join_ready_rows: Number(row.join_ready_rows),
    forecast_eligible_rows: Number(row.forecast_eligible_rows),
    minimum_year: Number(row.minimum_year),
    maximum_year: Number(row.maximum_year),
  }))
  const numericValues = families.flatMap((family) => [
    family.rows,
    family.rows_with_value,
    family.territories,
    family.join_ready_rows,
    family.forecast_eligible_rows,
    family.minimum_year,
    family.maximum_year,
  ])
  if (numericValues.some((value) => !Number.isFinite(value))) {
    throw new Error('Databricks external signal status returned invalid numeric values')
  }

  const disease = families.find((family) => family.signal_family === 'DISEASE')
  const weather = families.find((family) => family.signal_family === 'WEATHER')
  if (
    !disease ||
    !weather ||
    disease.rows !== 1787 ||
    disease.rows_with_value !== 1787 ||
    weather.rows !== 384 ||
    weather.rows_with_value !== 383
  ) {
    throw new Error(
      `Databricks external candidate counts do not match the validated bridge contract: ` +
      `DISEASE=${disease?.rows ?? 'missing'}/${disease?.rows_with_value ?? 'missing'}, ` +
      `WEATHER=${weather?.rows ?? 'missing'}/${weather?.rows_with_value ?? 'missing'}`,
    )
  }

  const rows = families.reduce((sum, family) => sum + family.rows, 0)
  const rowsWithValue = families.reduce((sum, family) => sum + family.rows_with_value, 0)
  const joinReadyRows = families.reduce((sum, family) => sum + family.join_ready_rows, 0)
  const forecastEligibleRows = families.reduce(
    (sum, family) => sum + family.forecast_eligible_rows,
    0,
  )
  const territoryCount = Math.max(...families.map((family) => family.territories))
  const minimumYear = Math.min(...families.map((family) => family.minimum_year))
  const maximumYear = Math.max(...families.map((family) => family.maximum_year))

  if (
    rows !== 2171 ||
    rowsWithValue !== 2170 ||
    territoryCount !== 7 ||
    joinReadyRows !== 0 ||
    forecastEligibleRows !== 0 ||
    minimumYear !== 2017 ||
    maximumYear !== 2025
  ) {
    throw new Error('Databricks external bridge failed its candidate-only reconciliation')
  }

  return {
    connected: true,
    source: {
      catalog: config.catalog,
      schema: config.schema,
      view: EXTERNAL_SIGNALS_VIEW,
    },
    period: {
      minimum_year: minimumYear,
      maximum_year: maximumYear,
    },
    totals: {
      rows,
      rows_with_value: rowsWithValue,
      territories: territoryCount,
      join_ready_rows: joinReadyRows,
      forecast_eligible_rows: forecastEligibleRows,
    },
    families: families.map((family) => ({
      signal_family: family.signal_family,
      rows: family.rows,
      rows_with_value: family.rows_with_value,
    })),
    candidate_only: true,
    checked_at: new Date().toISOString(),
  }
}

export async function getDatabricksYearlyCandidateExtract(): Promise<DatabricksYearlyCandidateExtract> {
  const config = yearlyCandidateConfiguration()
  const qualifiedView = `\`${config.catalog}\`.\`${config.schema}\`.\`${YEARLY_DASHBOARD_VIEW}\``
  const result = await executeDatabricksStatement(`
    SELECT
      ${YEARLY_CANDIDATE_COLUMNS.map((column) => `\`${column}\``).join(',\n      ')}
    FROM ${qualifiedView}
    ORDER BY calendar_year
  `)

  validateExpectedColumns(result.columns)
  const years = result.rows.map((row) => numberValue(row, 'calendar_year'))
  if (!years.length || years.some((year, index) => !Number.isInteger(year) || year < 2017 || year > 9999 || (index > 0 && year <= years[index - 1]))) {
    throw new DatabricksYearlyValidationError('Gold yearly rows must have unique ascending dataset years from 2017 onward')
  }

  const transactionCounts = result.rows.map((row) => numberValue(row, 'transaction_count'))
  if (transactionCounts.some((count) => !Number.isSafeInteger(count) || count < 0)) {
    throw new DatabricksYearlyValidationError(
      'Every Gold yearly transaction count must be a non-negative integer',
    )
  }
  const sourceTransactionCount = transactionCounts.reduce((total, count) => total + count, 0)

  for (const row of result.rows) {
    const calendarMonthCount = numberValue(row, 'calendar_month_count')
    const activeMonthCount = numberValue(row, 'active_month_count')
    const zeroActivityMonthCount = numberValue(row, 'zero_activity_month_count')
    if (calendarMonthCount !== 12 || activeMonthCount + zeroActivityMonthCount !== 12) {
      throw new DatabricksYearlyValidationError(
        `Year ${row.calendar_year} does not reconcile to a 12-month calendar scaffold`,
      )
    }
    if (![CANDIDATE_FINANCIAL_STATUS, 'DEFINITIONS_APPROVED_DATASET_RELEASE_PENDING'].includes(row.financial_definition_status ?? '')) {
      throw new DatabricksYearlyValidationError(
        `Year ${row.calendar_year} is not labeled as a candidate financial definition`,
      )
    }
  }

  const rows = result.rows as DatabricksYearlyCandidateRow[]
  const checkedAt = new Date().toISOString()
  return {
    rows,
    source: {
      catalog: config.catalog,
      schema: config.schema,
      view: YEARLY_DASHBOARD_VIEW,
    },
    period: {
      minimum_year: years[0],
      maximum_year: years[years.length - 1],
      year_count: years.length,
    },
    source_transaction_count: sourceTransactionCount,
    source_checksum: createHash('sha256').update(JSON.stringify(rows)).digest('hex'),
    checked_at: checkedAt,
  }
}
