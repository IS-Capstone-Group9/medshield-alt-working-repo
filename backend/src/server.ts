import { readRegionalForecastResearch } from './regionalForecastResearch'
import { ForecastGapDriversInputError, parseGapDriversScope, readForecastGapDrivers } from './forecastGapDrivers'
import {createGatewayHttpServer} from './httpServer'
import { salesIngestionRouter } from './salesIngestionRoutes'
import {authorizeFinancialScope, withFinancialScope, FinancialScopeError} from './financialScope'
import { catalogProducts, parseCatalogCategory, CatalogInputError } from './catalogContract'
import { invalidScalarQueryKey } from './monthlyQuery'
import { itemizedPreviewRouter } from './itemizedPreviewRoutes'
import { SalesDiagnosticInputError } from './salesDiagnostics'
import { readSo1Diagnostics, So1InputError } from './so1Diagnostics'
import { readPredictiveRelease, PredictiveInputError } from './predictiveRelease'
import { readPredictiveResearch, PredictiveResearchInputError } from './predictiveResearch'
import { readCurrentSourceResearch } from './originalResearch'
import { readRollingResearch } from './rollingResearch'
import { readTournamentResearch } from './tournamentResearch'
import { readAbcResearch } from './abcResearch'
import { readUnitResearch } from './unitBaselineResearch'
import { readRegionalReview } from './regionalSalesReview'
import { readDeliveryAreaReview } from './deliveryAreaReview'
import { readAreaStl } from './deliveryAreaStl'
import { readAreaPriorityReview } from './areaPriorityReview'
import { readTerritorySignals } from './territorySignals'
import { readSalesStreams } from './salesStreams'
import { readFamilyAbcXyz } from './familyAbcXyz'
import { readDiagnosticBreakdowns } from './diagnosticBreakdowns'
import { readDescriptiveExtensions } from './descriptiveExtensions'
import { readMarginDrivers } from './marginDrivers'
import { readCatalogReview, readAreaProducts } from './descriptiveCatalog'
import { readProductCategories } from './productCategories'
import { readBusinessCategoryAnalytics, readCategoryForecasts } from './businessCategoryAnalytics'
import { readProductPlanning } from './productPlanning'
import { readDiseaseSales } from './diseaseSales'
import { readDiseaseEvidence } from './diseaseEvidence'
import { readEarlyWarning } from './earlyWarning'
import {
  readRegionalMarketContext,
  regionalMarketContextToCsv,
  VALID_REGIONS,
  VALID_MEDICAL_SCOPES,
  type RegionScope,
  type MedicalScope,
} from './regionalMarketContext'
import { readAreaClassification } from './areaClassification'
import { readDecomposition } from './decompositionInsights'
import { readQuarterlyRange } from './quarterlyRange'
import { readReceiptForecast } from './receiptForecast'
import { readSegmentReceiptForecast } from './segmentReceiptForecast'
import { readMedicineWatchlist } from './medicineWatchlist'
import { readActiveIngredientDemand } from './activeIngredientDemand'
import { readContractTotals } from './contractTotals'
import { readIngredientSegments } from './ingredientSegments'
import { readMonthEndEstimate, readMonthEndRows } from './monthEndEstimate'
import { readDemandProfile } from './demandProfile'
import { readPrescriptivePolicy, POLICY } from './prescriptivePolicy'
import { readSurgePreparedness } from './surgePreparedness'
import { readDiseaseMedicineOutlook } from './diseaseMedicineOutlook'
import { cachedRead } from './readCache'
import { readReadiness } from './readiness'
import { readLargeOrderProducts } from './largeOrderProducts'
import { readBaselinePlan, baselinePlanEnabled } from './baselinePlan'
import { modelRegister } from './modelRegister'
import { readInsightCards, parseInsightQuery, InsightInputError } from './insightCards'
import { readSarimaComparison } from './sarimaComparison'
import { readSeasonalNaiveComparison } from './seasonalNaiveComparison'
import { readFullModelReview } from './fullModelReview'
import { readHistoricalModelReview } from './historicalModelReview'
import { parseSurvey, signedSurveyDetail, summarizeSurveyAuditEntries, surveySigningKey, susScore, SurveyInputError, SURVEY_ACTION, SUS_ITEMS, USEFULNESS_ITEMS, ROLES } from './acceptanceSurvey'
import { readRegionalStl } from './regionalStlReview'
import { readRegionalDecisionBoard } from './regionalDecisionBoard'
import { reviewDatabricksDatedPlan } from './datedPlanGateway'
import { createPlanningReceipt, parsePlanningDecision, planningDecisionListPath, planningReviewerRoles, PlanningDecisionInputError } from './planningDecisions'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { config as loadDotenv } from 'dotenv'
import cors from 'cors'
import { robustnessCsv } from './planningRobustness'
import express, { NextFunction, Request, Response } from 'express'
import rateLimit from 'express-rate-limit'

import { verifyLocalLogin } from './localAuth'
import { authenticateSelectedMode, resolveAuthenticationMode } from './authConfiguration'
import { AuditPersistenceError, createAuditStore } from './auditStore'
import {
  databricksConfigured,
  getDatabricksConnectionStatus,
  getDatabricksExternalConnectionStatus,
} from './databricks'
import {
  DatabricksDashboardInputError,
  DatabricksSourceUnavailableError,
  descriptiveRelease,
  getDatabricksExternalRegression,
  getDatabricksHistoricalComparison,
  getDatabricksForecastValidation,
  getDatabricksPlanningShortlist,
  getDatabricksSalesHeatmap,
  getDatabricksStl,
  getDatabricksSalesSectors,
  getDatabricksSectorTrend,
  getDatabricksSalesStatus,
  getDatabricksSalesSummary,
  getDatabricksSalesTransactions,
  getDatabricksFinancialLedgerCsv,
  getDatabricksSalesDiagnostics,
  getDatabricksWeatherEffects,
  solveDatabricksPlanningScenario,
  robustDatabricksPlanningScenario,
} from './databricksDashboard'
import {
  DatabricksYearlySyncInProgressError,
  DatabricksYearlySyncValidationError,
  synchronizeDatabricksYearlyCandidate,
} from './databricksYearlySync'
import {
  WeatherProviderUnavailableError,
  WeatherRefreshInputError,
} from './nasaPowerWeather'
import { refreshWeatherProvider } from './weatherProviders'
import {
  fetchGoogleCurrentConditions,
  fetchGoogleForecastDays,
  fetchGooglePublicAlerts,
  getGoogleOperationalWeather,
  GoogleWeatherError,
} from './googleWeather'
import { createSession, revokeSessionToken, SessionUser, verifySessionToken } from './sessionAuth'
import { loadSnapshot } from './snapshot'
import { filterMonthlyYear, parseMonthlyYear } from './monthlyQuery'
import {
  completeRequiredPasswordReset,
  getLinkedAccount,
  identityFailureStage,
  signInWithIdentifier,
  SupabaseServerSecretMissingError,
} from './supabaseIdentity'
import { createSupabaseAuthCache } from './supabaseAuthCache'
import { SupabaseWarehouseError, supabaseWarehouseConfigured } from './supabaseWarehouse'
import { currentRequestId, requestContextMiddleware, timeRequestStage } from './requestContext'
import { classifyAnalyticalFailure } from './analyticalFailure'

function loadEnvironment(): void {
  const candidates = [
    process.env.MEDSHIELD_ENV_FILE,
    // Prefer the backend-specific file so server-only secrets are loaded when
    // a repository-level .env also exists.
    path.resolve(__dirname, '..', '.env'),
    path.resolve(process.cwd(), '.env'),
    path.resolve(__dirname, '..', '..', '.env'),
  ].filter((entry): entry is string => Boolean(entry))

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      loadDotenv({ path: candidate })
      break
    }
  }
}

loadEnvironment()
// Fail startup for incomplete Supabase configuration instead of selecting demo auth.
const authenticationMode = resolveAuthenticationMode()

const app = express()
// Do not advertise the server framework to clients.
app.disable('x-powered-by')
if (process.env.VERCEL === '1' || process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1)
}
const port = Number(process.env.PORT ?? '5000')
app.use(requestContextMiddleware)

// C-2 fix: restrict CORS to known frontend origins instead of wildcard.
// Set CORS_ALLOWED_ORIGINS to a comma-separated list for production
// (e.g. "https://medshield.example.com,https://staging.medshield.example.com").
// Falls back to localhost development origins when unset.
const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean)
if (process.env.VERCEL === '1') {
  for (const host of [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]) {
    const trimmed = host?.trim().replace(/^https?:\/\//, '').replace(/\/$/, '')
    if (trimmed) {
      const origin = `https://${trimmed}`
      if (!allowedOrigins.includes(origin)) allowedOrigins.push(origin)
    }
  }
}
if (!allowedOrigins.length) {
  allowedOrigins.push('http://localhost:3000', 'http://localhost:5000')
}

class CorsOriginDeniedError extends Error {}

function isCorsOriginAllowed(requestOrigin: string, patterns: string[]): boolean {
  const normalized = requestOrigin.trim().replace(/\/$/, '')
  return patterns.some((pattern) => {
    if (pattern === normalized) return true
    if (!pattern.includes('*')) return false
    const regex = new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`)
    return regex.test(normalized)
  })
}

app.use(
  cors({
    origin(requestOrigin, callback) {
      // Allow requests with no origin (server-to-server, curl, health checks)
      if (!requestOrigin || isCorsOriginAllowed(requestOrigin, allowedOrigins)) {
        return callback(null, true)
      }
      console.warn(JSON.stringify({ event: 'cors_origin_denied', origin: requestOrigin }))
      return callback(new CorsOriginDeniedError('Browser origin is not allowed.'))
    },
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['X-Request-ID', 'Server-Timing'],
  }),
)
app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (error instanceof CorsOriginDeniedError) {
    return res.status(403).json({ error: 'Browser origin is not allowed.', code: 'CORS_ORIGIN_DENIED' })
  }
  next(error)
})
const defaultJsonParser = express.json()
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/api/sales/ingestions/')) return next()
  return defaultJsonParser(req, res, next)
})

function validateScalarQuery(req: Request, res: Response, next: NextFunction) {
  const invalid = invalidScalarQueryKey(req.query)
  if (invalid) return res.status(400).json({ error: `Query parameter ${invalid} must occur once with a scalar value.`, code: 'INVALID_QUERY_PARAMETER' })
  if(req.query.financial_scope!==undefined && !['/api/financial/dashboard','/api/sales/status','/api/sales/transactions','/api/sales/summary','/api/sales/financial-export'].includes(req.path))
    return res.status(400).json({error:'financial_scope is supported by the unified financial dashboard and ledger endpoints. Product, area, diagnostic and model endpoints retain itemized scope.',code:'UNSUPPORTED_FINANCIAL_SCOPE_ENDPOINT'})
  next()
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10000, // Increased for local development to prevent lockouts
  message: { error: 'Too many requests from this IP, please try again after 15 minutes', code: 'RATE_LIMITED' },
  standardHeaders: true,
  legacyHeaders: false,
})

app.use(apiLimiter)

const databricksYearlySyncLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    error: 'Too many Databricks yearly synchronization requests. Try again later.',
    code: 'DATABRICKS_YEARLY_SYNC_RATE_LIMITED',
  },
  standardHeaders: true,
  legacyHeaders: false,
})

const weatherRefreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 6,
  message: {
    error: 'Too many weather refresh requests. Try again later.',
    code: 'WEATHER_REFRESH_RATE_LIMITED',
  },
  standardHeaders: true,
  legacyHeaders: false,
})

function supabaseEnabled(): boolean {
  return authenticationMode === 'supabase'
}

app.use((_, res, next) => {
  // Security headers only; CORS origin is now handled by cors() middleware above.
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  res.setHeader('Referrer-Policy', 'no-referrer-when-downgrade')
  next()
})

interface AuthenticatedRequest extends Request {
  user?: SessionUser
  accessToken?: string
  authSource?: 'local' | 'supabase'
}

function bearerToken(req: Request): string | null {
  const header = req.header('authorization') ?? ''
  const [scheme, token] = header.split(/\s+/)
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return null
  }

  return token
}

async function supabaseAuthFetch(pathName: string, init: RequestInit): Promise<globalThis.Response> {
  const baseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '')
  const anonKey = process.env.SUPABASE_ANON_KEY ?? ''
  if (!baseUrl || !anonKey) {
    throw new Error('Supabase Auth is not configured')
  }

  const headers = new globalThis.Headers(init.headers)
  headers.set('apikey', anonKey)
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json')
  }

  return fetch(`${baseUrl}/auth/v1${pathName}`, {
    ...init,
    headers,
    signal: init.signal ?? AbortSignal.timeout(10000),
  })
}

async function supabaseDbFetch(
  pathName: string,
  init: RequestInit,
  schema: string = 'medshield_identity'
): Promise<globalThis.Response> {
  const baseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '')
  const serviceRoleKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  if (!baseUrl || !serviceRoleKey) {
    throw new Error('Supabase DB is not configured')
  }

  const headers = new globalThis.Headers(init.headers)
  headers.set('apikey', serviceRoleKey)
  // Supabase secret keys authenticate through apikey only; legacy
  // service-role JWTs still need the Authorization header.
  if (!serviceRoleKey.startsWith('sb_secret_')) {
    headers.set('Authorization', `Bearer ${serviceRoleKey}`)
  }
  headers.set('Accept-Profile', schema)
  headers.set('Content-Profile', schema)
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json')
  }

  return await fetch(`${baseUrl}/rest/v1${pathName}`, {
    ...init,
    headers,
    signal: init.signal ?? AbortSignal.timeout(10000),
  })
}

const defaultAuditLogPath = process.env.VERCEL === '1'
  ? '/tmp/medshield_audit_logs.jsonl'
  : path.resolve(__dirname, '..', 'data', 'local_audit_logs.jsonl')

const auditStore = createAuditStore({
  logPath: path.resolve(process.env.MEDSHIELD_AUDIT_LOG_PATH || defaultAuditLogPath),
  remoteRequest: supabaseEnabled() ? supabaseDbFetch : undefined,
})
const persistAuditLog = auditStore.persist

const supabaseAuthCache = createSupabaseAuthCache<SessionUser>()

async function getSupabaseAuthUser(token: string): Promise<SessionUser | null> {
  return supabaseAuthCache.getOrVerify(token, async (rawToken) => {
    const account = await getLinkedAccount(rawToken)
    if (!account) return null
    return {
      account_id: account.account_id,
      username: account.username,
      email: account.email,
      role: account.role,
      password_reset_required: account.password_reset_required,
    }
  })
}

async function revokeSupabaseToken(token: string): Promise<void> {
  supabaseAuthCache.invalidate(token)
  await supabaseAuthFetch('/logout', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).catch(() => undefined)
}

async function authenticateRequest(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
  allowPasswordResetRequired: boolean,
) {
  const token = bearerToken(req)
  if (!token) {
    return res.status(401).json({ error: 'Authentication token is required' })
  }

  let user: SessionUser | null
  try {
    user = await timeRequestStage('auth', () => authenticateSelectedMode(authenticationMode, token, {
      local: verifySessionToken, supabase: getSupabaseAuthUser,
    }))
  } catch (error) {
    // Sanitized: stage, error class and transport code only — never the token, identity or response body.
    const failure = identityFailureStage(error)
    const cause = (error as { cause?: { code?: unknown } } | undefined)?.cause?.code
    console.error(JSON.stringify({ event: 'authentication_unavailable', request_id: currentRequestId(),
      stage: failure?.stage ?? 'unknown', attempts: failure?.attempts ?? null,
      error_name: error instanceof Error ? error.name : 'Error', cause_code: typeof cause === 'string' ? cause : undefined,
      category: classifyAnalyticalFailure(error) === 'network' ? 'network' : 'service' }))
    res.locals.failureCategory = 'authentication'
    return res.status(503).json({ error: 'Authentication service is unavailable', code: 'AUTHENTICATION_UNAVAILABLE' })
  }

  if (!user) {
    return res.status(401).json({ error: 'Session expired or invalid' })
  }

  req.user = user
  req.accessToken = token
  req.authSource = authenticationMode
  if (user.password_reset_required && !allowPasswordResetRequired) {
    return res.status(403).json({
      error: 'A password change is required before accessing MedShield.',
      code: 'PASSWORD_RESET_REQUIRED',
    })
  }
  validateScalarQuery(req, res, next)
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  void authenticateRequest(req, res, next, false)
}

function requireAuthDuringPasswordReset(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  void authenticateRequest(req, res, next, true)
}

function requireRole(allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const userRole = (req.user?.role || 'viewer').toLowerCase()
    const allowed = allowedRoles.map(r => r.toLowerCase())
    if (userRole !== 'admin' && !allowed.includes(userRole)) {
      return res.status(403).json({
        error: `Access Denied: Action requires [${allowedRoles.join(', ')}] role clearance. Current role is '${userRole}'.`,
        code: 'FORBIDDEN_ROLE'
      })
    }
    next()
  }
}

const requireSalesRecordsRole = requireRole(['coo', 'manager', 'analyst'])
const requireSalesExportRole = requireRole(['coo', 'manager'])

async function auditSalesExport(req: AuthenticatedRequest, filename: string) {
  await persistAuditLog({
    username: req.user!.username,
    action: 'SALES_RECORDS_EXPORT',
    detail: filename,
    ip_address: req.ip || req.socket.remoteAddress || '',
    user_agent: String(req.headers['user-agent'] || ''),
    created_at: new Date().toISOString(),
  })
}

function databricksDashboardFailure(res: Response, error: unknown): Response {
  if (error instanceof DatabricksDashboardInputError || error instanceof CatalogInputError || error instanceof SalesDiagnosticInputError) {
    return res.status(400).json({ error: error.message, code: 'INVALID_DATABRICKS_QUERY' })
  }
  // Additive, sanitized category; status codes and error codes are unchanged.
  const failureCategory = classifyAnalyticalFailure(error)
  res.locals.failureCategory = failureCategory
  if (error instanceof DatabricksSourceUnavailableError) {
    return res.status(503).json({ error: error.message, code: 'DATABRICKS_SOURCE_UNAVAILABLE', failure_category: failureCategory })
  }
  console.error(JSON.stringify({ event: 'databricks_dashboard_failure', request_id: currentRequestId(),
    failure_category: failureCategory, error_name: error instanceof Error ? error.name : 'Error' }))
  return res.status(502).json({
    error: 'Live Databricks dashboard data is unavailable. No local or mock fallback was used.',
    code: 'DATABRICKS_QUERY_FAILED',
    failure_category: failureCategory,
  })
}

async function withDashboardSnapshot(
  res: Response,
  send: (snapshot: Awaited<ReturnType<typeof loadSnapshot>>) => Response,
): Promise<Response> {
  try {
    return send(await loadSnapshot())
  } catch (error) {
    return databricksDashboardFailure(res, error)
  }
}

app.get('/api/health', validateScalarQuery, (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'MedShield API gateway',
    architecture: 'typescript-api-gateway',
    source: 'databricks',
    runtime: 'typescript',
    auth_mode: supabaseEnabled() ? 'supabase-auth-jwt' : 'local-session',
    dashboard_fallback: false,
    analytical_source_adapter: process.env.DATABRICKS_DESCRIPTIVE_ADAPTER || 'legacy',
  })
})

app.get(
  '/api/integrations/databricks/status',
  requireAuth,
  requireRole(['admin']),
  async (_req: AuthenticatedRequest, res: Response) => {
    if (!databricksConfigured()) {
      return res.status(503).json({
        connected: false,
        error: 'Databricks is not configured on the MedShield backend.',
        code: 'DATABRICKS_NOT_CONFIGURED',
      })
    }

    try {
      return res.json(await getDatabricksConnectionStatus())
    } catch (error) {
      console.error(
        'Databricks status check failed:',
        error instanceof Error ? error.message : 'Unknown error',
      )
      return res.status(502).json({
        connected: false,
        error: 'MedShield could not reach the approved Databricks Gold view.',
        code: 'DATABRICKS_CONNECTION_FAILED',
      })
    }
  },
)

app.get(
  '/api/integrations/databricks/external/status',
  requireAuth,
  requireRole(['admin']),
  async (_req: AuthenticatedRequest, res: Response) => {
    if (!databricksConfigured()) {
      return res.status(503).json({
        connected: false,
        error: 'Databricks is not configured on the MedShield backend.',
        code: 'DATABRICKS_NOT_CONFIGURED',
      })
    }

    try {
      return res.json(await getDatabricksExternalConnectionStatus())
    } catch (error) {
      console.error(
        'Databricks external status check failed:',
        error instanceof Error ? error.message : 'Unknown error',
      )
      return res.status(502).json({
        connected: false,
        error: 'MedShield could not validate the Databricks DOH/PAGASA candidate view.',
        code: 'DATABRICKS_EXTERNAL_CONNECTION_FAILED',
      })
    }
  },
)

app.post(
  '/api/integrations/databricks/sync/yearly',
  requireAuth,
  requireRole(['admin']),
  databricksYearlySyncLimiter,
  async (req: AuthenticatedRequest, res: Response) => {
    const username = req.user?.username ?? 'unknown-admin'
    const auditBase = {
      username,
      ip_address: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || ''),
      user_agent: String(req.headers['user-agent'] || ''),
      created_at: new Date().toISOString(),
    }

    if (!databricksConfigured() || !supabaseWarehouseConfigured()) {
      try {
        await persistAuditLog({
          ...auditBase,
          action: 'DATABRICKS_YEARLY_CANDIDATE_SYNC_BLOCKED',
          detail: 'Yearly candidate synchronization was blocked because a backend-only integration credential is missing.',
        })
      } catch {
        return res.status(503).json({ error: 'Yearly sync was blocked and its audit event could not be persisted.', code: 'AUDIT_PERSISTENCE_FAILED' })
      }
      return res.status(503).json({
        error: 'Databricks or the protected Supabase warehouse connection is not configured.',
        code: 'YEARLY_SYNC_NOT_CONFIGURED',
      })
    }

    try {
      const result = await synchronizeDatabricksYearlyCandidate(username)
      await persistAuditLog({
        ...auditBase,
        action: 'DATABRICKS_YEARLY_CANDIDATE_SYNC_COMPLETED',
        detail: `Candidate-only yearly cache synchronized: ${result.loaded_rows} rows, ${result.period.minimum_year}-${result.period.maximum_year}, ${result.reconciliation.loaded_transaction_count} transactions, pipeline run ${result.pipeline_run_key}. Published dashboard facts were not replaced.`,
      })
      return res.json(result)
    } catch (error) {
      if (error instanceof AuditPersistenceError) {
        return res.status(503).json({
          error: 'Candidate synchronization completed, but its audit event could not be persisted.',
          code: error.code, candidate_sync_completed: true,
        })
      }
      const code =
        error instanceof DatabricksYearlySyncInProgressError
          ? error.code
          : error instanceof DatabricksYearlySyncValidationError
            ? error.code
            : error instanceof SupabaseWarehouseError
              ? error.code
              : 'DATABRICKS_YEARLY_SYNC_FAILED'

      console.error(
        'Databricks yearly candidate sync failed:',
        error instanceof Error ? `${error.name}: ${error.message}` : 'Unknown error',
      )
      try {
        await persistAuditLog({
          ...auditBase,
          action: 'DATABRICKS_YEARLY_CANDIDATE_SYNC_FAILED',
          detail: `Candidate-only yearly synchronization failed with code ${code}. The published dashboard facts were not changed.`,
        })
      } catch {
        return res.status(503).json({ error: 'Candidate synchronization failed and its audit event could not be persisted.', code: 'AUDIT_PERSISTENCE_FAILED', sync_error_code: code })
      }

      if (error instanceof DatabricksYearlySyncInProgressError) {
        return res.status(409).json({ error: error.message, code: error.code })
      }
      if (error instanceof DatabricksYearlySyncValidationError) {
        return res.status(422).json({
          error: error.message,
          code: error.code,
          candidate_cache_preserved: error.candidateCachePreserved,
          pipeline_run_key: error.pipelineRunKey,
        })
      }
      if (error instanceof SupabaseWarehouseError) {
        return res.status(502).json({
          error: 'The protected Supabase yearly-candidate sync is unavailable. Confirm migration 013 is applied.',
          code: error.code,
          candidate_cache_preserved: null,
        })
      }
      return res.status(502).json({
        error: 'MedShield could not synchronize the validated Databricks yearly candidates.',
        code,
        candidate_cache_preserved: null,
      })
    }
  },
)

app.get('/api/financial/dashboard', requireAuth, async (req:Request,res:Response)=>{
  try {
    if(Object.keys(req.query).some(key=>key!=='financial_scope')) throw new FinancialScopeError('The financial dashboard snapshot accepts financial_scope only; date/year display filters are applied to its matching daily series.')
    const scope=authorizeFinancialScope(req.query.financial_scope,(req as AuthenticatedRequest).user?.role)
    const result=await withFinancialScope(scope,async()=>{
      // Shared, process-retained validation; ~0 ms once validated. Timed separately from the measure reads.
      if(process.env.DATABRICKS_DESCRIPTIVE_ADAPTER==='original_itemized_v1') await timeRequestStage('sourceValidation',descriptiveRelease)
      const [snapshot,sectors]=await Promise.all([timeRequestStage('snapshot',loadSnapshot),timeRequestStage('sectors',getDatabricksSectorTrend)])
      return {snapshot,sectors}
    })
    return res.json(result)
  } catch(error) {
    if(error instanceof FinancialScopeError) return res.status(error.status).json({code:error.status===410?error.code:'FINANCIAL_SCOPE_UNAVAILABLE',error:error.message})
    return databricksDashboardFailure(res,error)
  }
})

app.get('/api/summary', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.totals))
})

app.get('/api/dashboard_status', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.data_status))
})

app.get('/api/monthly', requireAuth, async (req: Request, res: Response) => {
  const year = parseMonthlyYear(req.query.year)
  if (year === null) {
    return res.status(400).json({ error: 'year must be a single four-digit year between 1000 and 9999' })
  }
  return withDashboardSnapshot(res, (snapshot) => {
    return res.json(filterMonthlyYear(snapshot.monthly, year))
  })
})

app.get('/api/by_area', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.by_area))
})

app.get('/api/products', requireAuth, async (req: Request, res: Response) => {
  const rawLimit = req.query.limit ?? 15
  if (typeof rawLimit !== 'string' && typeof rawLimit !== 'number') return res.status(400).json({error: 'Invalid limit'})
  const limit = Number(rawLimit)
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ error: 'limit must be an integer between 1 and 100' })
  }
  try {
    const category = parseCatalogCategory(req.query.category)
    const data = await getDatabricksSalesSectors()
    const result = catalogProducts(data.rows, category, limit)
    // Preserve the array response consumed by existing clients; metadata accompanies each result.
    return res.json(result.products.map(row => ({...row, release: data.source.release,
      selected_positive_sales: result.denominator, unresolved_count: result.unresolved_count,
      unresolved_revenue: result.unresolved_revenue})))
  } catch (error) { return databricksDashboardFailure(res, error) }
})

app.get('/api/year_summary', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.year_summary))
})

app.get('/api/seasonality/stl', requireAuth, async (_req: Request, res: Response) => {
  try { return res.json(await cachedRead('seasonality-stl', () => getDatabricksStl())) }
  catch { return res.status(503).json({ code: 'STL_UNAVAILABLE', error: 'Validated STL is unavailable for the active dataset. Calendar-month averages remain a separate descriptive measure.' }) }
})

app.get('/api/sales/so1', requireAuth, async (req: Request, res: Response) => {
  try {
    const key = `sales-so1:${JSON.stringify(Object.entries(req.query).sort(([a], [b]) => a.localeCompare(b)))}`
    return res.json(await cachedRead(key, () => readSo1Diagnostics(req.query)))
  }
  catch (error) {
    if (error instanceof So1InputError) return res.status(400).json({ code: 'INVALID_SO1_SCOPE', error: error.message })
    return res.status(503).json({ code: 'SO1_UNAVAILABLE', error: 'Validated territorial diagnostics are unavailable for the active sales source.' })
  }
})

app.get('/api/seasonality', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.seasonality))
})

app.get('/api/forecasts', requireAuth, async (_req: Request, res: Response) => {
  if (Object.keys(_req.query).length) {
    try { return res.json(await readPredictiveRelease(_req.query)) }
    catch (error) { return res.status(error instanceof PredictiveInputError ? 400 : 503).json({ code: error instanceof PredictiveInputError ? 'INVALID_FORECAST_FILTER' : 'FORECAST_UNAVAILABLE', error: error instanceof PredictiveInputError ? error.message : 'Published forecast evidence is unavailable.' }) }
  }
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.forecasts ?? []))
})

app.get('/api/external_signals', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.external_signals ?? []))
})

app.get('/api/inventory_recommendations', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.inventory_recommendations ?? []))
})

app.get('/api/regional_priorities', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.regional_priorities ?? []))
})

app.get('/api/area_clusters', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.area_clusters ?? []))
})

app.get('/api/product_priorities', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.product_priorities ?? []))
})

app.get('/api/allocation_recommendations', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.allocation_recommendations ?? []))
})

app.get('/api/product_region_matches', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.product_region_matches ?? []))
})

app.get('/api/decision_alerts', requireAuth, async (_req: Request, res: Response) => {
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.decision_alerts ?? []))
})

app.get('/api/model_evaluation', requireAuth, async (_req: Request, res: Response) => {
  if (Object.keys(_req.query).length) {
    try { return res.json(await readPredictiveRelease(_req.query)) }
    catch (error) { return res.status(error instanceof PredictiveInputError ? 400 : 503).json({ code: error instanceof PredictiveInputError ? 'INVALID_FORECAST_FILTER' : 'FORECAST_UNAVAILABLE', error: error instanceof PredictiveInputError ? error.message : 'Published evaluation evidence is unavailable.' }) }
  }
  return withDashboardSnapshot(res, (snapshot) => res.json(snapshot.model_evaluation ?? []))
})

app.use('/api/sales/ingestions', salesIngestionRouter(requireAuth, requireRole(['analyst']), async (actor, id) => persistAuditLog({
  username: `account:${actor.account_id}`, action: 'sales_ingestion_requested', detail: id,
  ip_address: '', user_agent: '', created_at: new Date().toISOString(),
})))
app.use('/api/sales/itemized-preview', itemizedPreviewRouter(
  requireAuth, requireSalesRecordsRole, [requireSalesExportRole], auditSalesExport,
))

app.get('/api/sales/status', requireAuth, async (req: Request, res: Response) => {
  try {
    const scope=authorizeFinancialScope(req.query.financial_scope,(req as AuthenticatedRequest).user?.role)
    return res.json(await withFinancialScope(scope,()=>getDatabricksSalesStatus()))
  } catch (error) {
    if(error instanceof FinancialScopeError) return res.status(error.status).json({code:error.status===410?error.code:'FINANCIAL_SCOPE_UNAVAILABLE',error:error.message})
    return databricksDashboardFailure(res, error)
  }
})

app.get('/api/sales/heatmap', requireAuth, async (req: Request, res: Response) => {
  try {
    return res.json(await getDatabricksSalesHeatmap(parseCatalogCategory(req.query.category)))
  } catch (error) {
    return databricksDashboardFailure(res, error)
  }
})

app.get('/api/sales/sectors', requireAuth, async (req: Request, res: Response) => {
  try {
    return res.json(await getDatabricksSalesSectors(parseCatalogCategory(req.query.category)))
  } catch (error) {
    return databricksDashboardFailure(res, error)
  }
})

app.get('/api/sales/sector-trend', requireAuth, async (_req: Request, res: Response) => {
  try {
    return res.json(await getDatabricksSectorTrend())
  } catch (error) {
    return databricksDashboardFailure(res, error)
  }
})

app.get('/api/sales/predictive-research', requireAuth, async (req: Request, res: Response) => {
  try {
    return res.json(await readPredictiveResearch(req.query))
  } catch (error) {
    const invalid = error instanceof PredictiveResearchInputError
    return res.status(invalid ? 400 : 503).json({ code: invalid ? 'INVALID_RESEARCH_FILTER' : 'PREDICTIVE_RESEARCH_UNAVAILABLE', error: invalid ? error.message : 'Earlier research used superseded contract allocations. It is retained historically and unavailable as current evidence until reevaluated on corrected itemized sales.' })
  }
})

app.get('/api/sales/unit-baseline-research', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_RESEARCH_SCOPE',error:'Unit research has fixed BUPIRIGHT, HOSPITAL channel and ampoule scope. Choose lead within the panel.'})
  try { return res.json(await cachedRead('unit-baseline-research', () => readUnitResearch())) }
  catch { return res.status(503).json({code:'UNIT_RESEARCH_UNAVAILABLE',error:'Source-matched unit research is unavailable or inconsistent. No substitute results were used.'}) }
})

app.get('/api/sales/confirmed-area-priority', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_AREA_SCOPE',error:'Use the year and region controls inside the confirmed-area panel.'})
  try { return res.json(await cachedRead('confirmed-area-priority', () => readAreaPriorityReview())) }
  catch { return res.status(503).json({code:'AREA_PRIORITY_UNAVAILABLE',error:'Confirmed area source is unavailable or inconsistent. No substitute values were used.'}) }
})

app.get('/api/sales/territory-signals', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_TERRITORY_SIGNAL_SCOPE',error:'Territory signals have fixed approved scope. Use the year control inside the panel.'})
  try { return res.json(await cachedRead('territory-signals', () => readTerritorySignals())) }
  catch { return res.status(503).json({code:'TERRITORY_SIGNALS_UNAVAILABLE',error:'Approved territory signals are unavailable. No substitute values were used.'}) }
})

app.get('/api/sales/sales-streams', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_SALES_STREAM_SCOPE',error:'The base and large-order split has fixed itemized scope and threshold.'})
  try { return res.json(await cachedRead('sales-streams', () => readSalesStreams())) }
  catch { return res.status(503).json({code:'SALES_STREAMS_UNAVAILABLE',error:'Base and large-order split is unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/family-abc-xyz', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_FAMILY_ABC_SCOPE',error:'Family ABC-XYZ has fixed year, mapping and itemized scope.'})
  try { return res.json(await cachedRead('family-abc-xyz', () => readFamilyAbcXyz())) }
  catch { return res.status(503).json({code:'FAMILY_ABC_UNAVAILABLE',error:'Family mapping or Gold sales unavailable or inconsistent. No substitute classes were used.'}) }
})

app.get('/api/sales/diagnostic-breakdowns', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_DIAGNOSTIC_BREAKDOWN_SCOPE',error:'Diagnostic breakdowns use the fixed registered rules, itemized scope and family mapping.'})
  try { return res.json(await cachedRead('diagnostic-breakdowns', () => readDiagnosticBreakdowns())) }
  catch { return res.status(503).json({code:'DIAGNOSTIC_BREAKDOWNS_UNAVAILABLE',error:'Family mapping or Gold sales unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/descriptive-extensions', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_DESCRIPTIVE_EXTENSION_SCOPE',error:'Yearly sales structure has fixed itemized scope and family mapping.'})
  try { return res.json(await cachedRead('descriptive-extensions', () => readDescriptiveExtensions())) }
  catch { return res.status(503).json({code:'DESCRIPTIVE_EXTENSIONS_UNAVAILABLE',error:'Family mapping or Gold sales unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/margin-drivers', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_MARGIN_DRIVERS_SCOPE',error:'Margin drivers have fixed itemized scope, segments and rules.'})
  try { return res.json(await cachedRead('margin-drivers', () => readMarginDrivers())) }
  catch { return res.status(503).json({code:'MARGIN_DRIVERS_UNAVAILABLE',error:'Gold sales unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/catalog-review', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_CATALOG_REVIEW_SCOPE',error:'The catalog review has fixed itemized scope and years.'})
  try { return res.json(await cachedRead('catalog-review', () => readCatalogReview())) }
  catch { return res.status(503).json({code:'CATALOG_REVIEW_UNAVAILABLE',error:'Catalog view or Gold sales unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/area-products', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_AREA_PRODUCTS_SCOPE',error:'Products by area have fixed itemized scope and ranking rules.'})
  try { return res.json(await cachedRead('area-products', () => readAreaProducts())) }
  catch { return res.status(503).json({code:'AREA_PRODUCTS_UNAVAILABLE',error:'Area-product view or Gold sales unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/product-categories', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_PRODUCT_CATEGORIES_SCOPE',error:'Product categories have fixed itemized scope and years.'})
  try { return res.json(await cachedRead('product-categories', () => readProductCategories())) }
  catch { return res.status(503).json({code:'PRODUCT_CATEGORIES_UNAVAILABLE',error:'Catalog view or Gold sales unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/business-category-analytics', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_BUSINESS_CATEGORY_SCOPE',error:'Business category analytics have fixed Gold v2 scope and years.'})
  try { return res.json(await cachedRead('business-category-analytics', () => readBusinessCategoryAnalytics())) }
  catch { return res.status(503).json({code:'BUSINESS_CATEGORY_ANALYTICS_UNAVAILABLE',error:'Gold v2 business category mart unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/category-forecasts', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_CATEGORY_FORECASTS_SCOPE',error:'Category forecasts have fixed Gold v2 rules and horizon.'})
  try { return res.json(await cachedRead('category-forecasts', () => readCategoryForecasts())) }
  catch { return res.status(503).json({code:'CATEGORY_FORECASTS_UNAVAILABLE',error:'Category forecast table unavailable or failed validation. No substitute values were used.'}) }
})

app.get('/api/sales/product-planning', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_PRODUCT_PLANNING_SCOPE',error:'Product planning has fixed rules and months.'})
  try { return res.json(await cachedRead('product-planning', () => readProductPlanning())) }
  catch { return res.status(503).json({code:'PRODUCT_PLANNING_UNAVAILABLE',error:'Product planning tables unavailable or did not match their summary. No substitute values were used.'}) }
})

app.get('/api/sales/disease-sales', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_DISEASE_SALES_SCOPE',error:'Disease beside sales has fixed regions, mapping and window.'})
  try { return res.json(await cachedRead('disease-sales', () => readDiseaseSales())) }
  catch { return res.status(503).json({code:'DISEASE_SALES_UNAVAILABLE',error:'Disease view or Gold sales unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/external/early-warning', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_EARLY_WARNING_SCOPE',error:'The early warning has fixed territories, mapping and rule.'})
  try { return res.json(await cachedRead('early-warning', () => readEarlyWarning())) }
  catch { return res.status(503).json({code:'EARLY_WARNING_UNAVAILABLE',error:'Rainfall, DOH cases or population unavailable. No substitute values were used.'}) }
})

app.get('/api/external/regional-market-context', requireAuth, async (req: Request, res: Response) => {
  const allowed = new Set(['region', 'medical_scope', 'format'])
  for (const k of Object.keys(req.query)) {
    if (!allowed.has(k)) {
      return res.status(400).json({ code: 'INVALID_REGIONAL_MARKET_SCOPE', error: `Unsupported query parameter: ${k}` })
    }
  }
  const rawRegion = String(req.query.region ?? 'ALL').trim().toUpperCase()
  const region = (rawRegion === 'ALL' ? 'ALL' : rawRegion) as RegionScope
  if (!VALID_REGIONS.has(region)) {
    return res.status(400).json({ code: 'INVALID_REGIONAL_MARKET_SCOPE', error: 'region must be ALL, IV-A, IV-B, or V.' })
  }
  const medicalScope = String(req.query.medical_scope ?? 'strict').trim().toLowerCase() as MedicalScope
  if (!VALID_MEDICAL_SCOPES.has(medicalScope)) {
    return res.status(400).json({ code: 'INVALID_REGIONAL_MARKET_SCOPE', error: 'medical_scope must be strict or broad.' })
  }
  const format = String(req.query.format ?? 'json').trim().toLowerCase()
  if (format !== 'json' && format !== 'csv') {
    return res.status(400).json({ code: 'INVALID_REGIONAL_MARKET_SCOPE', error: 'format must be json or csv.' })
  }
  try {
    const payload = await cachedRead(`regional-market-context:${region}:${medicalScope}`, () =>
      readRegionalMarketContext({ region, medicalScope }),
    )
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8')
      res.setHeader('Content-Disposition', `attachment; filename="medshield-regional-market-${region.toLowerCase()}-${medicalScope}.csv"`)
      return res.send(regionalMarketContextToCsv(payload))
    }
    return res.json(payload)
  } catch {
    return res.status(503).json({
      code: 'REGIONAL_MARKET_CONTEXT_UNAVAILABLE',
      error: 'Regional market context tables are unavailable or failed reconciliation. No substitute values were used.',
    })
  }
})

app.get('/api/sales/area-classification', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_AREA_CLASSIFICATION_SCOPE',error:'The area classification has fixed itemized scope (decision 021).'})
  try { return res.json(await cachedRead('area-classification', () => readAreaClassification())) }
  catch { return res.status(503).json({code:'AREA_CLASSIFICATION_UNAVAILABLE',error:'Area classification or Gold sales unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/medicine-watchlist', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_MEDICINE_WATCHLIST_SCOPE',error:'The watchlist replays the fixed historical pilot.'})
  try { return res.json(await cachedRead('medicine-watchlist', () => readMedicineWatchlist())) }
  catch { return res.status(503).json({code:'MEDICINE_WATCHLIST_UNAVAILABLE',error:'The medicine watchlist evidence is unavailable or did not reconcile.'}) }
})

app.get('/api/sales/quarterly-range', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_QUARTERLY_RANGE_SCOPE',error:'The quarterly range uses the registered method and windows.'})
  try { return res.json(await cachedRead('quarterly-range', () => readQuarterlyRange())) }
  catch { return res.status(503).json({code:'QUARTERLY_RANGE_UNAVAILABLE',error:'Gold sales unavailable or the quarterly range did not reproduce the registered test. No substitute values were used.'}) }
})

app.get('/api/sales/receipt-forecast', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_RECEIPT_FORECAST_SCOPE',error:'The receipt forecast uses the registered method and windows.'})
  try { return res.json(await cachedRead('receipt-forecast', () => readReceiptForecast())) }
  catch { return res.status(503).json({code:'RECEIPT_FORECAST_UNAVAILABLE',error:'The routine activity view is unavailable or did not reproduce the registered test. No substitute values were used.'}) }
})

app.get('/api/sales/segment-receipt-forecast', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_SEGMENT_RECEIPT_SCOPE',error:'The segment receipt forecast uses the registered segments, method and windows.'})
  try { return res.json(await cachedRead('segment-receipt-forecast', () => readSegmentReceiptForecast())) }
  catch { return res.status(503).json({code:'SEGMENT_RECEIPT_FORECAST_UNAVAILABLE',error:'Gold sales are unavailable, the segment backtest did not reproduce, or a segment is above the 20% approval bar. No substitute values were used.'}) }
})

app.get('/api/sales/decomposition', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_DECOMPOSITION_SCOPE',error:'The decomposition has fixed year pairs and rules.'})
  try { return res.json(await cachedRead('decomposition', () => readDecomposition())) }
  catch { return res.status(503).json({code:'DECOMPOSITION_UNAVAILABLE',error:'Decomposition evidence or Gold sales unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/contract-totals', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_CONTRACT_TOTALS_SCOPE',error:'Contract totals have a fixed scope: amount and recorded month only (decision 073).'})
  try { return res.json(await cachedRead('contract-totals', () => readContractTotals())) }
  catch { return res.status(503).json({code:'CONTRACT_TOTALS_UNAVAILABLE',error:'Contract totals view unavailable or did not reconcile to the Gold receipt. No substitute values were used.'}) }
})

app.get('/api/sales/active-ingredients', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_ACTIVE_INGREDIENT_SCOPE',error:'Demand by active ingredient has a fixed itemized scope (decision 022).'})
  try { return res.json(await cachedRead('active-ingredients', () => readActiveIngredientDemand())) }
  catch { return res.status(503).json({code:'ACTIVE_INGREDIENT_UNAVAILABLE',error:'Catalog v2 or Gold sales unavailable or did not reconcile. No substitute values were used.'}) }
})

app.get('/api/sales/ingredient-segments', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_INGREDIENT_SEGMENT_SCOPE',error:'Ingredient segments have fixed pre-registered windows and rules.'})
  try { return res.json(await cachedRead('ingredient-segments', () => readIngredientSegments())) }
  catch { return res.status(503).json({code:'INGREDIENT_SEGMENTS_UNAVAILABLE',error:'Ingredient segments, catalog v2 or warehouse sales unavailable or did not reconcile. No substitute classes were used.'}) }
})

app.get('/api/forecast/month-end-estimate', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_MONTH_END_SCOPE',error:'The day-20 estimate has a fixed registered method and scope.'})
  try { return res.json(await readMonthEndEstimate(() => cachedRead('month-end-estimate-rows', () => readMonthEndRows()))) }
  catch { return res.status(503).json({code:'MONTH_END_ESTIMATE_UNAVAILABLE',error:'Gold sales unavailable, incomplete, or the registered day-20 result did not reproduce. No substitute values were used.'}) }
})

app.get('/api/sales/demand-profile', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_DEMAND_PROFILE_SCOPE',error:'The demand profile has fixed rules, windows and mappings.'})
  try { return res.json(await cachedRead('demand-profile', () => readDemandProfile())) }
  catch { return res.status(503).json({code:'DEMAND_PROFILE_UNAVAILABLE',error:'Category mapping, family mapping or Gold sales unavailable or inconsistent. No substitute classes were used.'}) }
})

// Automatic baseline plan: proposed only. Off unless MEDSHIELD_BASELINE_PLAN_ENABLED=1 after the proposal is approved.
app.get('/api/planning/baseline-plan', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_BASELINE_PLAN_SCOPE',error:'The baseline plan has fixed rules.'})
  if (!baselinePlanEnabled()) return res.status(409).json({code:'BASELINE_PLAN_NOT_APPROVED',error:'The automatic baseline plan is proposed and awaits approval (docs/proposals/AUTOMATIC_BASELINE_PLAN_PROPOSAL.md). No plan was calculated.'})
  try { return res.json(await cachedRead('baseline-plan', () => readBaselinePlan())) }
  catch { return res.status(503).json({code:'BASELINE_PLAN_UNAVAILABLE',error:'Family mapping or Gold sales unavailable or inconsistent. No substitute plan was used.'}) }
})

app.get('/api/sales/large-order-products', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_LARGE_ORDER_SCOPE',error:'The large-order product list has fixed rules.'})
  try { return res.json(await cachedRead('large-order-products', () => readLargeOrderProducts())) }
  catch { return res.status(503).json({code:'LARGE_ORDER_PRODUCTS_UNAVAILABLE',error:'Gold sales unavailable or inconsistent. No substitute list was used.'}) }
})

app.get('/api/sales/readiness', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_READINESS_SCOPE',error:'The day-20 estimate and government readiness range have fixed rules.'})
  try { return res.json(await cachedRead('readiness', () => readReadiness())) }
  catch { return res.status(503).json({code:'READINESS_UNAVAILABLE',error:'Gold sales unavailable or inconsistent. No substitute estimate or range was used.'}) }
})

// Plain-language answer cards (docs/INSIGHT_CARDS.md). Composes the cached readers above; each card fails closed on its own.
app.get('/api/insights', requireAuth, async (req: Request, res: Response) => {
  let parsed: ReturnType<typeof parseInsightQuery>
  try { parsed = parseInsightQuery(req.query as Record<string, unknown>) }
  catch (error) { return res.status(400).json({code: 'INVALID_INSIGHTS_SCOPE', error: error instanceof InsightInputError ? error.message : 'Invalid insight request'}) }
  try {
    const result = await readInsightCards(parsed.pages, parsed.filters, {
      marginDrivers: () => cachedRead('margin-drivers', () => readMarginDrivers()),
      salesStreams: () => cachedRead('sales-streams', () => readSalesStreams()),
      descriptiveExtensions: () => cachedRead('descriptive-extensions', () => readDescriptiveExtensions()),
      areaClassification: () => cachedRead('area-classification', () => readAreaClassification()),
      medicineWatchlist: () => cachedRead('medicine-watchlist', () => readMedicineWatchlist()),
      receiptForecast: () => cachedRead('receipt-forecast', () => readReceiptForecast()),
      quarterlyRange: () => cachedRead('quarterly-range', () => readQuarterlyRange()),
      categoryForecasts: () => cachedRead('category-forecasts', () => readCategoryForecasts()),
      surgePreparedness: () => cachedRead('surge-preparedness', () => readSurgePreparedness()),
      prescriptivePolicy: () => cachedRead(`prescriptive-policy:${POLICY.defaultLeadDays}`, () => readPrescriptivePolicy(POLICY.defaultLeadDays)),
      prescriptivePolicyByLead: (days: number) => cachedRead(`prescriptive-policy:${days}`, () => readPrescriptivePolicy(days)),
    }, msg => console.warn(msg))
    if (result.cards.every(c => c.status === 'unavailable')) return res.status(503).json({code: 'INSIGHTS_UNAVAILABLE', error: 'Live Gold sources unavailable. No substitute figures were used.', cards: result.cards})
    return res.json({page: req.query.page ?? 'all', ...result})
  } catch { return res.status(503).json({code: 'INSIGHTS_UNAVAILABLE', error: 'Live Gold sources unavailable. No substitute figures were used.'}) }
})

app.get('/api/models/register', requireAuth, (_req: Request, res: Response) => res.json(modelRegister()))

app.get('/api/sales/sarima-comparison', requireAuth, async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store')
  if (Object.keys(req.query).length) return res.status(400).json({code: 'INVALID_SARIMA_SCOPE', error: 'SARIMA research uses a fixed routine-sales target and historical windows.'})
  try { return res.json(await cachedRead('sarima-comparison', () => readSarimaComparison())) }
  catch { return res.status(503).json({code: 'SARIMA_COMPARISON_UNAVAILABLE', error: 'SARIMA evidence or Gold sales unavailable or inconsistent. No substitute predictions were used.'}) }
})

app.get('/api/sales/seasonal-naive-comparison', requireAuth, async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store')
  if (Object.keys(req.query).length) return res.status(400).json({code: 'INVALID_SEASONAL_NAIVE_SCOPE', error: 'Seasonal-naive comparison uses fixed historical routine-sales windows.'})
  try { return res.json(await cachedRead('seasonal-naive-comparison', () => readSeasonalNaiveComparison())) }
  catch { return res.status(503).json({code: 'SEASONAL_NAIVE_COMPARISON_UNAVAILABLE', error: 'Gold sales unavailable or inconsistent. No substitute seasonal predictions were used.'}) }
})

app.get('/api/sales/research-outcomes', requireAuth, async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store')
  if (Object.keys(req.query).length) return res.status(400).json({code: 'INVALID_RESEARCH_OUTCOMES_SCOPE', error: 'Research outcomes use the original fixed study windows and metrics.'})
  try { return res.json(await cachedRead('full-model-review', () => readFullModelReview())) }
  catch { return res.status(503).json({code: 'RESEARCH_OUTCOMES_UNAVAILABLE', error: 'Historical study evidence or Gold controls unavailable or inconsistent. No substitute results were used.'}) }
})

app.get('/api/sales/historical-model-review', requireAuth, async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store')
  if (Object.keys(req.query).length) return res.status(400).json({code: 'INVALID_HISTORICAL_REVIEW_SCOPE', error: 'Historical review uses fixed routine-sales targets through September 2026.'})
  try { return res.json(await cachedRead('historical-model-review', () => readHistoricalModelReview())) }
  catch { return res.status(503).json({code: 'HISTORICAL_REVIEW_UNAVAILABLE', error: 'Historical evidence or Gold controls unavailable or inconsistent. No substitute results were used.'}) }
})

app.get('/api/sales/surge-preparedness', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_SURGE_PREPAREDNESS_SCOPE',error:'The surge calendar, alert results and uplift options are fixed.'})
  try { return res.json(await cachedRead('surge-preparedness', () => readSurgePreparedness())) }
  catch { return res.status(503).json({code:'SURGE_PREPAREDNESS_UNAVAILABLE',error:'Surge calendar, mappings or Gold sales unavailable or inconsistent. No substitute calendar or values were used.'}) }
})

app.get('/api/planning/disease-medicine-outlook', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_DISEASE_MEDICINE_OUTLOOK_SCOPE',error:'The outlook month, provinces and medicines are fixed.'})
  try { return res.json(await cachedRead('disease-medicine-outlook', () => readDiseaseMedicineOutlook())) }
  catch { return res.status(503).json({code:'DISEASE_MEDICINE_OUTLOOK_UNAVAILABLE',error:'Medicine outlook table unavailable or inconsistent. No substitute cases or medicine needs were used.'}) }
})

app.get('/api/planning/disease-evidence', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_DISEASE_EVIDENCE_SCOPE',error:'Disease literature benchmarks are fixed.'})
  try { return res.json(await cachedRead('disease-evidence', () => readDiseaseEvidence())) }
  catch { return res.status(503).json({code:'DISEASE_EVIDENCE_UNAVAILABLE',error:'Disease literature benchmark table unavailable or inconsistent. No substitute benchmarks were used.'}) }
})

app.get('/api/sales/prescriptive-policy', requireAuth, async (req: Request, res: Response) => {
  const keys = Object.keys(req.query), raw = req.query.lead_days
  const leadDays = raw === undefined ? POLICY.defaultLeadDays : Number(raw)
  if (keys.some(k => k !== 'lead_days') || typeof (raw ?? '14') !== 'string' || !(POLICY.leadDays as readonly number[]).includes(leadDays))
    return res.status(400).json({code:'INVALID_PRESCRIPTIVE_POLICY_SCOPE',error:'Choose a supplier lead time of 7, 14 or 30 days. Other settings are fixed.'})
  try { return res.json(await cachedRead(`prescriptive-policy:${leadDays}`, () => readPrescriptivePolicy(leadDays))) }
  catch { return res.status(503).json({code:'PRESCRIPTIVE_POLICY_UNAVAILABLE',error:'Family mapping or Gold sales unavailable or inconsistent. No substitute stock levels were used.'}) }
})

app.get('/api/sales/delivery-area-stl', requireAuth, async (req: Request, res: Response) => {
  res.setHeader('Cache-Control','no-store')
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_DELIVERY_AREA_STL_SCOPE',error:'Area STL has fixed source and historical fitting windows.'})
  try { return res.json(await cachedRead('delivery-area-stl', () => readAreaStl())) }
  catch { return res.status(503).json({code:'DELIVERY_AREA_STL_UNAVAILABLE',error:'Verified area STL unavailable. No local or regional components substituted.'}) }
})

app.get('/api/sales/delivery-area-review', requireAuth, async (req: Request, res: Response) => {
  res.setHeader('Cache-Control','no-store')
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_DELIVERY_AREA_SCOPE',error:'Select delivery areas and periods inside the panel; fixed itemized all-buyers scope.'})
  try { return res.json(await cachedRead('delivery-area-review', () => readDeliveryAreaReview())) }
  catch { return res.status(503).json({code:'DELIVERY_AREA_UNAVAILABLE',error:'Validated delivery-area source unavailable or inconsistent. No substitute values were used.'}) }
})

app.get('/api/sales/regional-source-review', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_REGIONAL_SCOPE',error:'Regional review has fixed original itemized scope. Select region and year inside its panel.'})
  try { return res.json(await cachedRead('regional-source-review', () => readRegionalReview())) }
  catch { return res.status(503).json({code:'REGIONAL_REVIEW_UNAVAILABLE',error:'Source-matched regional review is unavailable or inconsistent. No substitute values were used.'}) }
})

app.get('/api/sales/regional-stl-review', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_REGIONAL_STL_SCOPE',error:'Regional STL has fixed confirmed-delivery scope; choose region/year inside its panel.'})
  try { return res.json(await cachedRead('regional-stl-review', () => readRegionalStl())) }
  catch { return res.status(503).json({code:'REGIONAL_STL_UNAVAILABLE',error:'Source-matched regional STL is unavailable or inconsistent. No substitute components were used.'}) }
})

app.get('/api/sales/regional-decision-board', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_DECISION_BOARD_SCOPE',error:'The decision board has fixed confirmed-delivery scope. Analysis filters do not apply.'})
  try { return res.json(await cachedRead('regional-decision-board', () => readRegionalDecisionBoard())) }
  catch { return res.status(503).json({code:'REGIONAL_DECISION_BOARD_UNAVAILABLE',error:'Source-matched regional review is unavailable or inconsistent. No substitute or previous values were used.'}) }
})

app.get('/api/sales/rolling-source-research', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_RESEARCH_SCOPE',error:'Rolling research has fixed itemized, all-buyers PHP scope. Choose lead within the research panel.'})
  try { return res.json(await cachedRead('rolling-source-research', () => readRollingResearch())) }
  catch { return res.status(503).json({code:'ROLLING_RESEARCH_UNAVAILABLE',error:'Source-matched rolling research is unavailable or inconsistent. No substitute results were used.'}) }
})

app.get('/api/sales/regional-php-research', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_RESEARCH_SCOPE',error:'Regional PHP research has fixed confirmed-delivery, all-buyers scope. Choose region, window and lead within the panel.'})
  try { return res.json(await cachedRead('regional-php-research', () => readRegionalForecastResearch())) }
  catch { return res.status(503).json({code:'REGIONAL_PHP_RESEARCH_UNAVAILABLE',error:'Source-matched regional PHP research is unavailable or inconsistent. No substitute results were used.'}) }
})

app.get('/api/sales/tournament-research', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_RESEARCH_SCOPE',error:'Tournament research has fixed itemized, all-buyers PHP scope. Choose stage and lead within the panel.'})
  try { return res.json(await cachedRead('tournament-research', () => readTournamentResearch())) }
  catch { return res.status(503).json({code:'TOURNAMENT_RESEARCH_UNAVAILABLE',error:'Source-matched tournament research is unavailable or inconsistent. No substitute results were used.'}) }
})

app.get('/api/sales/abc-research', requireAuth, async (req: Request, res: Response) => {
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_RESEARCH_SCOPE',error:'ABC research uses a fixed source-label financial population. Choose stage, model and cohort within the panel.'})
  try { return res.json(await cachedRead('abc-research', () => readAbcResearch())) }
  catch { return res.status(503).json({code:'ABC_RESEARCH_UNAVAILABLE',error:'Source-matched ABC research is unavailable or inconsistent. No substitute results were used.'}) }
})

app.get('/api/sales/current-source-research', requireAuth, async (req: Request, res: Response) => {
  // Fixed all-buyers PHP research scope; independent of dashboard filters and model activation.
  if (Object.keys(req.query).length) return res.status(400).json({code:'INVALID_RESEARCH_SCOPE',error:'Current-source research has fixed all-buyers and PHP scope; dashboard filters do not apply.'})
  try { return res.json(await cachedRead('current-source-research', () => readCurrentSourceResearch())) }
  catch { return res.status(503).json({code:'CURRENT_RESEARCH_UNAVAILABLE',error:'Source-matched research is unavailable or inconsistent. No substitute results were used.'}) }
})

app.get('/api/sales/forecast-validation', requireAuth, async (req: Request, res: Response) => {
  try {
    const invalid = invalidScalarQueryKey(req.query)
    if (invalid || Object.keys(req.query).some(key => !['sector', 'product', 'metric'].includes(key))) return res.status(400).json({ code: 'INVALID_FORECAST_FILTER', error: 'Forecast filters must be recognized scalar values.' })
    return res.json(await getDatabricksForecastValidation({
      sector: typeof req.query.sector === 'string' ? req.query.sector : undefined,
      product: typeof req.query.product === 'string' ? req.query.product : undefined,
      metric: typeof req.query.metric === 'string' ? req.query.metric : undefined,
    }))
  } catch (error) {
    return databricksDashboardFailure(res, error)
  }
})

app.get('/api/sales/forecast-gap-drivers', requireAuth, async (req: Request, res: Response) => {
  const invalid = invalidScalarQueryKey(req.query)
  if (invalid || Object.keys(req.query).some(key => !['sector', 'product', 'metric', 'window'].includes(key))) {
    return res.status(400).json({ code: 'INVALID_GAP_DRIVERS_SCOPE', error: 'Forecast gap driver filters must be recognized scalar values (sector, product, metric, window).' })
  }
  const input = {
    sector: typeof req.query.sector === 'string' ? req.query.sector : undefined,
    product: typeof req.query.product === 'string' ? req.query.product : undefined,
    metric: typeof req.query.metric === 'string' ? req.query.metric : undefined,
    window: typeof req.query.window === 'string' ? req.query.window : undefined,
  }
  try {
    const scope = parseGapDriversScope(input)
    // Product-scoped and non-peso scopes return a fixed "not available" answer without a Databricks read.
    // Keep them out of the shared cache so free-text product names cannot evict other entries.
    if (scope.product || scope.metric !== 'revenue') return res.json(await readForecastGapDrivers(input))
    const cacheKey = `forecast-gap-drivers:${scope.sector}:${scope.metric}:${scope.window}`
    return res.json(await cachedRead(cacheKey, () => readForecastGapDrivers(input)))
  } catch (error) {
    if (error instanceof ForecastGapDriversInputError) {
      return res.status(400).json({ code: error.code, error: error.message })
    }
    return res.status(503).json({
      code: 'FORECAST_GAP_DRIVERS_UNAVAILABLE',
      error: 'Databricks Gold source is unavailable for forecast gap drivers. No substitute or cached offline values were used.',
    })
  }
})

app.get('/api/sales/historical-context', requireAuth, async (req: Request, res: Response) => {
  if(Object.keys(req.query).length) return res.status(400).json({code:'INVALID_CONTEXT_SCOPE',error:'This historical pilot has fixed Quezon, all-buyers and 2017–2025 scope.'})
  try { return res.json(await cachedRead('historical-context', () => getDatabricksHistoricalComparison())) }
  catch(error) { return databricksDashboardFailure(res,error) }
})

app.get('/api/sales/external-regression', requireAuth, async (req: Request, res: Response) => {
  try {
    const input = Object.fromEntries(
      ['sector', 'territory', 'product', 'metric', 'mode', 'provider', 'disease', 'lag', 'rainfall_lag']
        .map((name) => [name, typeof req.query[name] === 'string' ? req.query[name] as string : undefined]),
    )
    return res.json(await getDatabricksExternalRegression(input))
  } catch (error) {
    return databricksDashboardFailure(res, error)
  }
})

app.get('/api/sales/planning-shortlist', requireAuth, async (req: Request, res: Response) => {
  try {
    return res.json(await getDatabricksPlanningShortlist({
      sector: typeof req.query.sector === 'string' ? req.query.sector : undefined,
      territory: typeof req.query.territory === 'string' ? req.query.territory : undefined,
    }))
  } catch (error) { return databricksDashboardFailure(res, error) }
})

function planningDecisionSecret() {
  return process.env.PLANNING_DECISION_SECRET?.trim() || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || ''
}

app.post('/api/sales/planning-solve', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await solveDatabricksPlanningScenario(req.body ?? {})
    const secret = planningDecisionSecret()
    if (req.authSource !== 'supabase' || !req.user || !planningReviewerRoles.includes(req.user.role.toLowerCase()) ||
        secret.length < 32 || !('source_release' in result) || !result.source_release) return res.json(result)
    const receipt = createPlanningReceipt(req.user.account_id, typeof req.body?.checksum === 'string' ? req.body.checksum : '', result.source_release, result, req.body ?? {}, secret)
    return res.set('Cache-Control', 'no-store').json({ ...result, decision_receipt: receipt })
  } catch (error) { return databricksDashboardFailure(res, error) }
})

// G09: assumption-robustness pack for the entered scenario. Scenario rows only; no receipt, decision or purchase.
app.post('/api/sales/planning-robustness', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await robustDatabricksPlanningScenario(req.body ?? {})
    if (req.query.format === 'csv' && result.status === 'planning_robustness') {
      return res.set('Cache-Control', 'no-store').type('text/csv').attachment('medshield-planning-robustness.csv').send(robustnessCsv(result))
    }
    return res.set('Cache-Control', 'no-store').json(result)
  } catch (error) { return databricksDashboardFailure(res, error) }
})

app.post('/api/planning/decisions', requireAuth, requireRole(planningReviewerRoles), async (req: AuthenticatedRequest, res: Response) => {
  res.set('Cache-Control', 'no-store')
  const secret = planningDecisionSecret()
  if (req.authSource !== 'supabase' || !req.user || secret.length < 32) {
    return res.status(503).json({ code: 'PLANNING_DECISIONS_UNAVAILABLE', error: 'The planning decision log is unavailable.' })
  }
  try {
    const input = parsePlanningDecision(req.body, req.user.account_id, secret)
    const response = await supabaseDbFetch('/rpc/record_planning_decision', {
      method: 'POST',
      body: JSON.stringify({
        p_id: input.id, p_actor_id: input.actor_id, p_username: req.user.username, p_role: req.user.role.toLowerCase(),
        p_scenario_checksum: input.scenario_checksum, p_shortlist_checksum: input.shortlist_checksum,
        p_release_id: input.release_id, p_decision: input.decision, p_note: input.note,
      }),
    })
    if (response.status === 409) {
      return res.status(409).json({ code: 'PLANNING_DECISION_EXISTS', error: 'A decision already exists for this calculation.' })
    }
    if (!response.ok) throw new Error('Planning decision persistence unavailable')
    const saved: unknown = await response.json()
    const record = Array.isArray(saved) ? saved[0] : saved
    if (!record || record.id !== input.id || record.scenario_checksum !== input.scenario_checksum ||
        record.decision !== input.decision || typeof record.created_at !== 'string') throw new Error('Invalid decision receipt')
    return res.status(200).json({ id: record.id, scenario_checksum: record.scenario_checksum, decision: record.decision, created_at: record.created_at })
  } catch (error) {
    if (error instanceof PlanningDecisionInputError) return res.status(400).json({ code: 'INVALID_PLANNING_DECISION', error: error.message })
    return res.status(503).json({ code: 'PLANNING_DECISIONS_UNAVAILABLE', error: 'The planning decision could not be confirmed. Retry the same decision.' })
  }
})

app.get('/api/planning/decisions', requireAuth, requireRole(planningReviewerRoles), async (req: AuthenticatedRequest, res: Response) => {
  res.set('Cache-Control', 'no-store')
  if (req.authSource !== 'supabase' || !req.user) {
    return res.status(503).json({ code: 'PLANNING_DECISIONS_UNAVAILABLE', error: 'The planning decision log is unavailable.' })
  }
  if (Object.keys(req.query).length) return res.status(400).json({ code: 'INVALID_PLANNING_DECISION_FILTER', error: 'The decision log does not accept query filters.' })
  try {
    const response = await supabaseDbFetch(planningDecisionListPath(req.user.role.toLowerCase(), req.user.account_id), { method: 'GET' })
    if (!response.ok) throw new Error('Planning decision list unavailable')
    const decisions: unknown = await response.json()
    if (!Array.isArray(decisions) || decisions.length > 50) throw new Error('Invalid planning decision list')
    return res.json({ decisions })
  } catch {
    return res.status(503).json({ code: 'PLANNING_DECISIONS_UNAVAILABLE', error: 'The planning decision log is unavailable.' })
  }
})
app.post('/api/sales/planning-dated-review', requireAuth, async (req:Request,res:Response)=>{
  try{return res.json(await reviewDatabricksDatedPlan(req.body??{}))}
  catch(error){return databricksDashboardFailure(res,error)}
})
app.post('/api/sales/planning-dated-select', requireAuth, async (req:Request,res:Response)=>{
  try{return res.json(await reviewDatabricksDatedPlan(req.body??{},true))}
  catch(error){return databricksDashboardFailure(res,error)}
})

function salesEvidenceQuery(req: Request) {
  return { startDate: req.query.start_date, endDate: req.query.end_date, productId: req.query.product_id,
    area: req.query.area, sector: req.query.sector, region: req.query.region, territory: req.query.territory, category: req.query.category }
}

app.get('/api/sales/diagnostics', requireAuth, async (req: Request, res: Response) => {
  try {
    return res.json(await getDatabricksSalesDiagnostics(salesEvidenceQuery(req)))
  } catch (error) { return databricksDashboardFailure(res, error) }
})

app.get('/api/sales/transactions', requireAuth, requireSalesRecordsRole, async (req: Request, res: Response) => {
  try {
    const scope=authorizeFinancialScope(req.query.financial_scope,(req as AuthenticatedRequest).user?.role)
    return res.set('Cache-Control', 'no-store').json(await withFinancialScope(scope,()=>getDatabricksSalesTransactions({
      ...salesEvidenceQuery(req),
      year: typeof req.query.year === 'string' ? req.query.year : undefined,
      page: typeof req.query.page === 'string' ? req.query.page : undefined,
      pageSize: typeof req.query.page_size === 'string' ? req.query.page_size : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      qualityStatus: typeof req.query.quality_status === 'string' ? req.query.quality_status : undefined,
    })))
  } catch (error) {
    if(error instanceof FinancialScopeError) return res.status(error.status).json({code:error.status===410?error.code:'FINANCIAL_SCOPE_UNAVAILABLE',error:error.message})
    return databricksDashboardFailure(res, error)
  }
})

app.get('/api/sales/summary', requireAuth, (req, res, next) => {
  if (typeof req.query.search === 'string' && req.query.search.trim()) return requireSalesRecordsRole(req, res, next)
  next()
}, async (req: Request, res: Response) => {
  try {
    const scope=authorizeFinancialScope(req.query.financial_scope,(req as AuthenticatedRequest).user?.role)
    return res.json(await withFinancialScope(scope,()=>getDatabricksSalesSummary({
      ...salesEvidenceQuery(req),
      year: typeof req.query.year === 'string' ? req.query.year : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      qualityStatus: typeof req.query.quality_status === 'string' ? req.query.quality_status : undefined,
    })))
  } catch (error) {
    if(error instanceof FinancialScopeError) return res.status(error.status).json({code:error.status===410?error.code:'FINANCIAL_SCOPE_UNAVAILABLE',error:error.message})
    return databricksDashboardFailure(res, error)
  }
})

app.get('/api/sales/financial-export', requireAuth, requireSalesExportRole, async (req:AuthenticatedRequest,res:Response)=>{
  try {
    const scope=authorizeFinancialScope(req.query.financial_scope,(req as AuthenticatedRequest).user?.role)
    const file=await withFinancialScope(scope,()=>getDatabricksFinancialLedgerCsv({
      ...salesEvidenceQuery(req),
      year:typeof req.query.year==='string'?req.query.year:undefined,
      search:typeof req.query.search==='string'?req.query.search:undefined,
      qualityStatus:typeof req.query.quality_status==='string'?req.query.quality_status:undefined,
    }))
    try { await auditSalesExport(req, file.filename) }
    catch { return res.status(503).json({ code: 'AUDIT_PERSISTENCE_FAILED', error: 'The export could not be logged. Please retry.' }) }
    return res.set('Cache-Control','no-store').set('Content-Type','text/csv; charset=utf-8')
      .set('Content-Disposition',`attachment; filename="${file.filename}"`).send(file.csv)
  } catch(error) {
    if(error instanceof FinancialScopeError) return res.status(error.status).json({code:error.status===410?error.code:'FINANCIAL_SCOPE_UNAVAILABLE',error:error.message})
    return databricksDashboardFailure(res,error)
  }
})

app.post(
  '/api/sales/upload',
  requireAuth,
  express.raw({ type: () => true, limit: '30mb' }),
  async (_req: Request, res: Response) => {
    return res.status(409).json({
      error: 'Browser uploads are disabled because Databricks is the dashboard system of record. Ingest and validate files in the Databricks pipeline.',
      code: 'DATABRICKS_INGESTION_REQUIRED',
    })
  },
)

app.get('/api/weather/effects', requireAuth, async (req: Request, res: Response) => {
  try {
    return res.json(await getDatabricksWeatherEffects({
      year: typeof req.query.year === 'string' ? req.query.year : undefined,
      area: typeof req.query.area === 'string' ? req.query.area : undefined,
      grain: typeof req.query.grain === 'string' ? req.query.grain : undefined,
      provider: typeof req.query.provider === 'string' ? req.query.provider : undefined,
    }))
  } catch (error) {
    return databricksDashboardFailure(res, error)
  }
})

app.post(
  '/api/weather/refresh',
  requireAuth,
  requireRole(['analyst']),
  weatherRefreshLimiter,
  async (req: Request, res: Response) => {
    try {
      return res.json(await refreshWeatherProvider(req.body ?? {}))
    } catch (error) {
      if (error instanceof WeatherRefreshInputError || error instanceof WeatherProviderUnavailableError) {
        return res.status(error.status).json({ error: error.message, code: error.code })
      }
      return databricksDashboardFailure(res, error)
    }
  },
)

app.get('/api/weather/google/operational', requireAuth, async (req: Request, res: Response) => {
  try {
    const area = typeof req.query.area === 'string' ? req.query.area : 'Quezon'
    return res.json(await getGoogleOperationalWeather(area))
  } catch (error) {
    if (error instanceof GoogleWeatherError) {
      return res.status(error.status).json({ error: error.message, code: error.code })
    }
    return res.status(502).json({ error: 'Google Weather service is temporarily unavailable.', code: 'GOOGLE_WEATHER_UNAVAILABLE' })
  }
})

app.get('/api/weather/google/current', requireAuth, async (req: Request, res: Response) => {
  try {
    const area = typeof req.query.area === 'string' ? req.query.area : 'Quezon'
    return res.json(await fetchGoogleCurrentConditions(area))
  } catch (error) {
    if (error instanceof GoogleWeatherError) {
      return res.status(error.status).json({ error: error.message, code: error.code })
    }
    return res.status(502).json({ error: 'Google Weather service is temporarily unavailable.', code: 'GOOGLE_WEATHER_UNAVAILABLE' })
  }
})

app.get('/api/weather/google/forecast', requireAuth, async (req: Request, res: Response) => {
  try {
    const area = typeof req.query.area === 'string' ? req.query.area : 'Quezon'
    const days = typeof req.query.days === 'string' ? Number(req.query.days) : 10
    return res.json(await fetchGoogleForecastDays(area, Number.isFinite(days) ? days : 10))
  } catch (error) {
    if (error instanceof GoogleWeatherError) {
      return res.status(error.status).json({ error: error.message, code: error.code })
    }
    return res.status(502).json({ error: 'Google Weather service is temporarily unavailable.', code: 'GOOGLE_WEATHER_UNAVAILABLE' })
  }
})

app.get('/api/weather/google/alerts', requireAuth, async (req: Request, res: Response) => {
  try {
    const area = typeof req.query.area === 'string' ? req.query.area : 'Quezon'
    return res.json(await fetchGooglePublicAlerts(area))
  } catch (error) {
    if (error instanceof GoogleWeatherError) {
      return res.status(error.status).json({ error: error.message, code: error.code })
    }
    return res.status(502).json({ error: 'Google Weather service is temporarily unavailable.', code: 'GOOGLE_WEATHER_UNAVAILABLE' })
  }
})

app.get('/api/auth/me', requireAuthDuringPasswordReset, (req: AuthenticatedRequest, res: Response) => {
  res.json({ user: req.user })
})

const authLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: { error: 'Too many login attempts. Try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
})

app.post('/api/auth/logout', requireAuthDuringPasswordReset, (req: AuthenticatedRequest, res: Response) => {
  if (req.accessToken) {
    if (req.authSource === 'supabase') {
      void revokeSupabaseToken(req.accessToken)
    } else {
      revokeSessionToken(req.accessToken)
    }
  }

  res.json({ ok: true })
})

app.post('/api/auth/login', validateScalarQuery, authLoginLimiter, async (req: Request, res: Response) => {
  const username = String(req.body?.username ?? '').trim()
  // Passwords are opaque credentials; trimming would change valid leading or trailing spaces.
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  const remember = Boolean(req.body?.remember)

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' })
  }

  if (supabaseEnabled()) {
    try {
      const session = await signInWithIdentifier(username, password)
      if (!session) {
        return res.status(401).json({ error: 'Invalid username or password' })
      }
      return res.json({
        ...session,
        user: {
          account_id: session.user.account_id,
          username: session.user.username,
          email: session.user.email,
          role: session.user.role,
          password_reset_required: session.user.password_reset_required,
        },
      })
    } catch (error) {
      if (error instanceof SupabaseServerSecretMissingError) {
        return res.status(503).json({
          error: 'Account migration is not configured on the server. Ask an administrator to configure the Supabase server secret.',
          code: 'SUPABASE_SERVER_SECRET_REQUIRED',
        })
      }
      console.error('Login error:', error)
      return res.status(503).json({ error: 'Authentication service is unavailable', code: 'AUTHENTICATION_UNAVAILABLE' })
    }
  }

  try {
    const result = await verifyLocalLogin({ username, password })
    if (result.error === 'Account is disabled') {
      return res.status(403).json({ error: 'Account is disabled' })
    }

    if (!result.account) {
      return res.status(401).json({ error: 'Invalid username or password' })
    }

    return res.json(createSession(result.account, remember))
  } catch (error) {
    console.error('Local login error:', error)
    return res.status(503).json({ error: 'Authentication service is unavailable' })
  }
})

app.post(
  '/api/auth/complete-password-reset',
  requireAuthDuringPasswordReset,
  async (req: AuthenticatedRequest, res: Response) => {
    if (req.authSource !== 'supabase' || !req.accessToken) {
      return res.status(400).json({ error: 'Password migration applies only to Supabase Auth accounts' })
    }

    const currentPassword = String(req.body?.current_password ?? '')
    const newPassword = String(req.body?.new_password ?? '')
    const passwordComplexityRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,}$/
    if (!passwordComplexityRegex.test(newPassword)) {
      return res.status(400).json({
        error: 'New password must be at least 12 characters and include uppercase, lowercase, number, and special characters.',
      })
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({ error: 'New password must be different from the current password.' })
    }

    try {
      const updated = await completeRequiredPasswordReset(req.accessToken, currentPassword, newPassword)
      if (!updated) return res.status(401).json({ error: 'Current password is incorrect or reset is not required.' })
      supabaseAuthCache.invalidate(req.accessToken)
      await persistAuditLog({
        username: req.user?.username ?? 'unknown',
        action: 'PASSWORD_RESET_COMPLETED',
        detail: 'Required Supabase Auth migration password change completed.',
        ip_address: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || ''),
        user_agent: String(req.headers['user-agent'] || ''),
        created_at: new Date().toISOString(),
      })
      return res.json({ ok: true, message: 'Password updated. Sign in again with your new password.' })
    } catch (error) {
      console.error('Required password reset failed:', error)
      if (error instanceof AuditPersistenceError) {
        return res.status(503).json({
          error: 'The password was updated, but its audit event could not be persisted. Sign in again with your new password.',
          code: error.code, password_updated: true,
        })
      }
      return res.status(503).json({ error: 'Password update could not be completed. Please try again.' })
    }
  },
)

app.all(
  [
    '/api/classify_medicine',
    '/api/therapeutic_categories',
    '/api/procurement_orders',
    '/api/seasonal_epidemic_matrix',
    '/api/dss/prescriptive',
    '/api/seasonal_restock_detail',
    '/api/model_summary',
    '/api/mcda_territories',
    '/api/eoq_scenarios',
  ],
  requireAuth,
  (_req: Request, res: Response) => res.status(503).json({
    error: 'This legacy local-analysis endpoint is disabled. Publish an approved Databricks Gold view before exposing this result.',
    code: 'DATABRICKS_VIEW_REQUIRED',
  }),
)

app.post('/api/audit', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const action = typeof req.body?.action === 'string' ? req.body.action.trim() : ''
  const detail = typeof req.body?.detail === 'string' ? req.body.detail.trim() : ''

  if (!action || !detail) {
    return res.status(400).json({ error: 'Action and detail are required' })
  }

  const ipAddress = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
  const userAgent = String(req.headers['user-agent'] || '')

  const entry = {
    username: req.user?.username ?? 'unknown',
    action: `CLIENT_TELEMETRY:${action}`,
    detail,
    ip_address: ipAddress,
    user_agent: userAgent,
    created_at: new Date().toISOString(),
  }

  try {
    const receipt = await persistAuditLog(entry)
    return res.json({ ok: true, storage: receipt.storage, event_id: receipt.entry.event_id })
  } catch (error) {
    console.error('Audit persistence failed:', error instanceof Error ? error.message : 'Unknown error')
    return res.status(503).json({ error: 'The audit event could not be persisted. Please retry.', code: 'AUDIT_PERSISTENCE_FAILED' })
  }
})

app.get('/api/audit', requireAuth, requireRole(['coo', 'manager']), async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await auditStore.read()
    res.setHeader('X-MedShield-Audit-Read-Degraded', String(result.remoteUnavailable))
    res.setHeader('Access-Control-Expose-Headers', 'X-Request-ID, Server-Timing, X-MedShield-Audit-Read-Degraded')
    return res.set('Cache-Control', 'no-store').json(result.entries)
  } catch (error) {
    console.error('Audit retrieval failed:', error instanceof Error ? error.message : 'Unknown error')
    return res.status(503).json({ error: 'The audit record view is unavailable.', code: 'AUDIT_READ_FAILED' })
  }
})

app.get('/api/acceptance/survey/questions', requireAuth, (_req: Request, res: Response) => res.json({sus: SUS_ITEMS, usefulness: USEFULNESS_ITEMS, roles: ROLES}))

app.post('/api/acceptance/survey', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  let survey
  try { survey = parseSurvey(req.body) } catch (error) {
    if (error instanceof SurveyInputError) return res.status(400).json({code:'INVALID_SURVEY', error: error.message})
    return res.status(500).json({code:'SURVEY_PARSE_FAILED', error:'Survey submission could not be processed.'})
  }
  try {
    const secret = surveySigningKey()
    if (!secret || !req.user) return res.status(503).json({code:'SURVEY_NOT_SAVED', error:'Survey signing is unavailable.'})
    const identity = { event_id: randomUUID(), username: req.user.username, created_at: new Date().toISOString() }
    await persistAuditLog({username: identity.username, action: SURVEY_ACTION, detail: signedSurveyDetail(secret, identity, survey),
      ip_address: req.ip || req.socket.remoteAddress || '', user_agent: String(req.headers['user-agent'] || ''), created_at: identity.created_at}, identity.event_id)
    return res.status(201).json({saved: true, sus_score: susScore(survey.sus)})
  } catch { return res.status(503).json({code:'SURVEY_NOT_SAVED', error:'The survey could not be saved. Please try again.'}) }
})

app.get('/api/acceptance/survey/summary', requireAuth, requireRole(['coo', 'manager']), async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const secret = surveySigningKey()
    if (!secret) return res.status(503).json({code:'SURVEY_SUMMARY_UNAVAILABLE', error:'Survey verification is unavailable.'})
    const result = await auditStore.read(100, SURVEY_ACTION)
    if (result.remoteUnavailable) return res.status(503).json({code:'SURVEY_SUMMARY_UNAVAILABLE', error:'Survey responses are temporarily incomplete.'})
    return res.set('Cache-Control', 'no-store').json({
      ...summarizeSurveyAuditEntries(secret, result.entries),
      response_window_limit: 100,
    })
  } catch { return res.status(503).json({code:'SURVEY_SUMMARY_UNAVAILABLE', error:'Survey responses are unavailable.'}) }
})

// Local / Docker: bind a real HTTP server
if (process.env.VERCEL !== '1') {
  createGatewayHttpServer(app).listen(port, () => {
    console.log(`MedShield TypeScript API listening on port ${port}`)
    if(process.env.DATABRICKS_DESCRIPTIVE_ADAPTER==='original_itemized_v1') {
      void descriptiveRelease().then(release=>console.log(JSON.stringify({event:'original_itemized_source_validated',
        dataset_id:release.dataset_id,source_table:release.source_table,delta_version:release.fact_delta_version,
        itemized_classification:release.itemized_classification,candidate_only:true})))
        .catch(error=>console.warn(JSON.stringify({event:'original_itemized_source_validation_failed',
          failure_category:classifyAnalyticalFailure(error),error_name:error instanceof Error?error.name:'Error',
          note:'Analytical requests fail closed; the next request retries validation.'})))
    }
  })
}

// Vercel serverless export
export default app
