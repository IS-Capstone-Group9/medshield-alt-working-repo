import test from 'node:test'
import assert from 'node:assert/strict'
import {parseSurvey, signedSurveyDetail, summarizeSurveyAuditEntries, surveySigningKey, susScore, summarizeSurveys, SurveyInputError, SURVEY_ACTION} from '../src/acceptanceSurvey'

const ok = {sus: [5, 1, 5, 1, 5, 1, 5, 1, 5, 1], usefulness: [5, 4, 3], role: 'sales', comment: ' good '}

test('survey signing requires an independent dedicated key', () => {
  const key = 'fixture-only-survey-key-not-used-outside-tests'
  assert.equal(surveySigningKey({SUPABASE_SECRET_KEY: key}), undefined)
  assert.equal(surveySigningKey({MEDSHIELD_SURVEY_SIGNING_KEY: 'short'}), undefined)
  for (const name of ['SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'SESSION_SECRET']) {
    assert.equal(surveySigningKey({MEDSHIELD_SURVEY_SIGNING_KEY: key, [name]: key}), undefined)
  }
  assert.equal(surveySigningKey({MEDSHIELD_SURVEY_SIGNING_KEY: key, SUPABASE_SECRET_KEY: 'separate-fixture'}), key)
})
test('SUS scoring follows the standard formula', () => {
  assert.equal(susScore(ok.sus), 100)
  assert.equal(susScore([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]), 0)
  assert.equal(susScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]), 50)
  assert.equal(susScore([4, 2, 4, 2, 4, 2, 4, 2, 4, 2]), 75)
})

test('validates every answer and trims the comment', () => {
  assert.equal(parseSurvey(ok).comment, 'good')
  for (const bad of [{...ok, sus: ok.sus.slice(1)}, {...ok, sus: [...ok.sus.slice(1), 6]}, {...ok, usefulness: [1, 2]}, {...ok, role: 'boss'},
    {...ok, comment: 'x'.repeat(1001)}, {...ok, extra: 1}, null]) assert.throws(() => parseSurvey(bad), SurveyInputError)
})

test('summary reports mean SUS, benchmark count and ignores malformed rows', () => {
  const s = summarizeSurveys([JSON.stringify(parseSurvey(ok)), JSON.stringify({...ok, sus: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], comment: ''}), 'not json'])
  assert.equal(s.responses, 2); assert.equal(s.sus_mean, 75); assert.equal(s.at_or_above_benchmark, 1)
  assert.equal(s.usefulness_mean[0].mean, 5); assert.deepEqual(s.comments, ['good'])
  assert.equal(summarizeSurveys([]).sus_mean, null)
})

test('acceptance statistics count only valid, server-signed survey events', () => {
  const key = 'test-only-signing-key'
  const event = { event_id: 'fixture-event', username: 'test-client', created_at: '2026-11-29T03:00:00.000Z' }
  const signed = {
    ...event, action: SURVEY_ACTION, detail: signedSurveyDetail(key, event, parseSurvey(ok)),
    storage_source: 'supabase' as const, tamper_evident: false as const,
  }
  const result = summarizeSurveyAuditEntries(key, [
    { ...signed, created_at: '2026-11-29T03:00:00+00:00' },
    { ...signed, event_id: 'different-event' },
    { ...signed, detail: JSON.stringify(ok) },
    { ...signed, detail: signedSurveyDetail(key, event, { ...parseSurvey(ok), usefulness: [8, 4, 3] }) },
    { ...signed, action: 'CLIENT_TELEMETRY:fixture' },
  ])
  assert.equal(result.responses, 1)
  assert.equal(result.sus_mean, 100)
  assert.equal(result.excluded_unverified_responses, 3)
})
