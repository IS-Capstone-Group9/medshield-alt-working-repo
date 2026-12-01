import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto'

export const planningReviewerRoles = ['analyst', 'coo', 'manager', 'admin']
const decisions = ['adopted', 'modified', 'rejected', 'deferred']
const hashPattern = /^[a-f0-9]{64}$/
const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
const receiptTtl = 60 * 60 * 1000

type Source = { dataset_id: string; fact_delta_version: number }
type Receipt = {
  id: string
  actor_id: number
  scenario_checksum: string
  shortlist_checksum: string
  release_id: string
  expires: number
}

export class PlanningDecisionInputError extends Error {}

function sign(payload: string, secret: string) {
  return createHmac('sha256', secret).update('medshield:planning-decision:v1:').update(payload).digest()
}

export function createPlanningReceipt(
  actorId: number, shortlist: unknown, source: Source | null, scenario: unknown, assumptions: unknown,
  secret: string, now = Date.now(),
) {
  if (!Number.isSafeInteger(actorId) || actorId < 1 ||
      !source || !hashPattern.test(source.dataset_id) || !Number.isSafeInteger(source.fact_delta_version) ||
      source.fact_delta_version < 0 || typeof shortlist !== 'string' || !hashPattern.test(shortlist)) return null
  const receipt: Receipt = {
    id: randomUUID(),
    actor_id: actorId,
    scenario_checksum: createHash('sha256').update(JSON.stringify([source, assumptions, scenario])).digest('hex'),
    shortlist_checksum: shortlist,
    release_id: `${source.dataset_id}@${source.fact_delta_version}`,
    expires: now + receiptTtl,
  }
  const payload = Buffer.from(JSON.stringify(receipt)).toString('base64url')
  return {
    token: payload + '.' + sign(payload, secret).toString('base64url'),
    scenario_checksum: receipt.scenario_checksum,
  }
}

function readReceipt(token: unknown, actorId: number, secret: string, now: number): Receipt {
  const error = new PlanningDecisionInputError('Calculate the scenario again before recording a decision.')
  if (typeof token !== 'string' || token.length > 2048 || !/^[\w-]+\.[\w-]{43}$/.test(token)) throw error
  const [payload, signature] = token.split('.')
  if (!timingSafeEqual(sign(payload, secret), Buffer.from(signature, 'base64url'))) throw error
  let receipt: Receipt
  try { receipt = JSON.parse(Buffer.from(payload, 'base64url').toString()) as Receipt }
  catch { throw error }
  if (!receipt || receipt.actor_id !== actorId || !uuidPattern.test(receipt.id) ||
      !hashPattern.test(receipt.scenario_checksum) || !hashPattern.test(receipt.shortlist_checksum) ||
      !/^[a-f0-9]{64}@[0-9]+$/.test(receipt.release_id) ||
      !Number.isSafeInteger(receipt.expires) || receipt.expires <= now) throw error
  return receipt
}

export function parsePlanningDecision(input: unknown, actorId: number, secret: string, now = Date.now()) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new PlanningDecisionInputError('Enter a decision.')
  const { receipt, decision, note } = input as Record<string, unknown>
  if (Object.keys(input).some(key => !['receipt', 'decision', 'note'].includes(key)) ||
      typeof decision !== 'string' || !decisions.includes(decision) ||
      (note !== undefined && (typeof note !== 'string' || note.length > 1000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(note)))) {
    throw new PlanningDecisionInputError('Select a valid decision and enter a note of up to 1,000 characters.')
  }
  const { expires: _expires, ...bound } = readReceipt(receipt, actorId, secret, now)
  return { ...bound, decision, note: typeof note === 'string' ? note.trim() : '' }
}

export function planningDecisionListPath(role: string, actorId: number) {
  const filters = new URLSearchParams({
    select: 'id,actor_id,role,decision,note,scenario_checksum,shortlist_checksum,release_id,created_at',
    order: 'created_at.desc,id.desc',
    limit: '50',
  })
  if (role === 'analyst') filters.set('actor_id', `eq.${actorId}`)
  return '/planning_decisions?' + filters.toString()
}
