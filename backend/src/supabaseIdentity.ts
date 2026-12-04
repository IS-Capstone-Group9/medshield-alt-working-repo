import { setTimeout as delay } from 'node:timers/promises'

export interface MedShieldAccount {
  account_id: number
  auth_user_id: string | null
  username: string
  email: string
  role: string
  is_active: boolean
  password_reset_required: boolean
}

export interface SupabaseIdentityUser {
  id: string
  email?: string
  app_metadata?: Record<string, unknown>
}

export interface SupabaseIdentitySession {
  access_token: string
  refresh_token: string
  token_type: 'Bearer'
  expires_at: string
  user: MedShieldAccount
}

export class SupabaseServerSecretMissingError extends Error {
  constructor() {
    super('Supabase server secret is not configured')
  }
}

function configuration() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, '') ?? ''
  const publishableKey =
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    ''
  const serverSecret =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    ''

  if (!url || !publishableKey) {
    throw new Error('Supabase Auth is not configured')
  }

  return { url, publishableKey, serverSecret }
}

async function authFetch(pathName: string, init: RequestInit, useServerSecret = false) {
  const { url, publishableKey, serverSecret } = configuration()
  if (useServerSecret && !serverSecret) throw new SupabaseServerSecretMissingError()
  const key = useServerSecret ? serverSecret : publishableKey
  const headers = new Headers(init.headers)
  headers.set('apikey', key)
  // Modern sb_secret keys are opaque and must not be sent as Bearer JWTs.
  // Legacy service-role JWTs still need Authorization for backwards compatibility.
  if (useServerSecret && !key.startsWith('sb_secret_')) {
    headers.set('Authorization', `Bearer ${key}`)
  }
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  return fetch(`${url}/auth/v1${pathName}`, { ...init, headers, signal: init.signal ?? AbortSignal.timeout(10000) })
}

async function identityDbFetch(pathName: string, init: RequestInit) {
  const { url, serverSecret } = configuration()
  if (!serverSecret) throw new SupabaseServerSecretMissingError()
  const headers = new Headers(init.headers)
  headers.set('apikey', serverSecret)
  if (!serverSecret.startsWith('sb_secret_')) {
    headers.set('Authorization', `Bearer ${serverSecret}`)
  }
  headers.set('Accept-Profile', 'medshield_identity')
  headers.set('Content-Profile', 'medshield_identity')
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  return fetch(`${url}/rest/v1${pathName}`, { ...init, headers, signal: init.signal ?? AbortSignal.timeout(10000) })
}

async function responseJson(response: Response): Promise<Record<string, unknown>> {
  return (await response.json().catch(() => ({}))) as Record<string, unknown>
}

class IdentityReadHttpError extends Error {
  constructor(readonly status: number, readonly stage: 'login_lookup' | 'linked_account' | 'token_validation' | 'password_exchange') {
    super(`Supabase ${stage} failed with status ${status}`)
  }
}

function retryableIdentityRead(error: unknown): boolean {
  if (error instanceof IdentityReadHttpError) return [429, 500, 502, 503, 504].includes(error.status)
  if (!(error instanceof Error)) return false
  // The signal is owned here; a body read can report its timeout as AbortError.
  if (error.name === 'TimeoutError' || error.name === 'AbortError') return true
  const code = (error.cause as { code?: string } | undefined)?.code
  return ['ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'EAI_AGAIN', 'UND_ERR_SOCKET', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT'].includes(code ?? '')
}

export type IdentityStage = IdentityReadHttpError['stage']
const IDENTITY_FAILURE = Symbol('medshield.identityFailure')

/** Keeps the original error (and message) while recording which identity read failed, for sanitized logs. */
function tagIdentityStage(error: unknown, stage: IdentityStage, attempts: number): unknown {
  if (error !== null && typeof error === 'object' && Object.isExtensible(error))
    Object.defineProperty(error, IDENTITY_FAILURE, { value: { stage, attempts }, enumerable: false, configurable: true })
  return error
}

export function identityFailureStage(error: unknown): { stage: IdentityStage; attempts: number } | undefined {
  return error !== null && typeof error === 'object' ? (error as Record<symbol, { stage: IdentityStage; attempts: number }>)[IDENTITY_FAILURE] : undefined
}

// The login identifier RPC is a stable SELECT. Password exchange and writes
// stay outside this retry policy.
async function readIdentityJson<T>(
  request: (signal: AbortSignal) => Promise<Response>,
  stage: IdentityReadHttpError['stage'],
  allowInvalidSession = false,
): Promise<T | null> {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await request(AbortSignal.timeout(5000))
      if (allowInvalidSession && [401, 403].includes(response.status)) {
        await response.body?.cancel()
        return null
      }
      if (!response.ok) {
        await response.body?.cancel()
        throw new IdentityReadHttpError(response.status, stage)
      }
      return await response.json() as T
    } catch (error) {
      if (attempt >= 2 || !retryableIdentityRead(error)) throw tagIdentityStage(error, stage, attempt + 1)
      await delay(250 * (attempt + 1))
    }
  }
}

async function resolveIdentifier(identifier: string): Promise<MedShieldAccount | null> {
  const rows = await readIdentityJson<MedShieldAccount[]>(signal => identityDbFetch('/rpc/resolve_login_identifier', {
    method: 'POST',
    body: JSON.stringify({ p_identifier: identifier }),
    signal,
  }), 'login_lookup')
  return rows?.[0] ?? null
}

async function resolveAuthUser(authUserId: string): Promise<MedShieldAccount | null> {
  const query = new URLSearchParams({
    select: 'account_id,auth_user_id,username,email,role,is_active,password_reset_required',
    auth_user_id: `eq.${authUserId}`,
    limit: '1',
  })
  const rows = await readIdentityJson<MedShieldAccount[]>(signal => identityDbFetch(`/accounts?${query.toString()}`, { method: 'GET', signal }), 'linked_account')
  return rows?.[0] ?? null
}

async function getAuthUser(accessToken: string): Promise<SupabaseIdentityUser | null> {
  const user = await readIdentityJson<SupabaseIdentityUser>(signal => authFetch('/user', {
    method: 'GET',
    signal,
    headers: { Authorization: `Bearer ${accessToken}` },
  }), 'token_validation', true)
  return user?.id ? user : null
}

async function passwordSignIn(email: string, password: string) {
  const response = await authFetch('/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return { response, body: await responseJson(response) }
}

export async function signInWithIdentifier(
  identifier: string,
  password: string,
): Promise<SupabaseIdentitySession | null> {
  const account = await resolveIdentifier(identifier)
  if (!account?.is_active || !account.auth_user_id) return null

  const { response, body } = await passwordSignIn(account.email, password)
  if (!response.ok) {
    if (response.status >= 500 || response.status === 429) {
      throw new IdentityReadHttpError(response.status, 'password_exchange')
    }
    return null
  }

  const authUser = body.user as SupabaseIdentityUser | undefined
  if (!authUser?.id || authUser.id !== account.auth_user_id) return null
  if (!body.access_token || !body.refresh_token) return null
  const expiresIn = Number(body.expires_in ?? 3600)

  return {
    access_token: String(body.access_token),
    refresh_token: String(body.refresh_token),
    token_type: 'Bearer',
    expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
    user: account,
  }
}

export async function getLinkedAccount(accessToken: string): Promise<MedShieldAccount | null> {
  const authUser = await getAuthUser(accessToken)
  if (!authUser) return null
  const account = await resolveAuthUser(authUser.id)
  return account?.is_active ? account : null
}

export async function completeRequiredPasswordReset(
  accessToken: string,
  currentPassword: string,
  newPassword: string,
): Promise<boolean> {
  const authUser = await getAuthUser(accessToken)
  if (!authUser?.id || !authUser.email) return false
  const account = await resolveAuthUser(authUser.id)
  if (!account?.is_active || !account.password_reset_required) return false

  const reauthentication = await passwordSignIn(authUser.email, currentPassword)
  const signedInUser = reauthentication.body.user as SupabaseIdentityUser | undefined
  if (!reauthentication.response.ok || signedInUser?.id !== authUser.id) return false

  const appMetadata = {
    ...(authUser.app_metadata ?? {}),
    account_id: account.account_id,
    username: account.username,
    medshield_role: account.role,
    must_reset_password: false,
  }
  const updateResponse = await authFetch(`/admin/users/${encodeURIComponent(authUser.id)}`, {
    method: 'PUT',
    body: JSON.stringify({ password: newPassword, app_metadata: appMetadata }),
  }, true)
  if (!updateResponse.ok) throw new Error(`Auth password update failed with status ${updateResponse.status}`)

  const query = new URLSearchParams({ auth_user_id: `eq.${authUser.id}` })
  const accountResponse = await identityDbFetch(`/accounts?${query.toString()}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ password_reset_required: false, updated_at: new Date().toISOString() }),
  })
  if (!accountResponse.ok) throw new Error(`Account reset flag update failed with status ${accountResponse.status}`)
  return true
}
