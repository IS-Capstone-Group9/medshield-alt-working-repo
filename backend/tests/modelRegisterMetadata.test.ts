import test from 'node:test'
import assert from 'node:assert/strict'
import {modelRegister, studyDate, MODEL_REGISTER_VERSION} from '../src/modelRegister'

test('G01: every register entry carries a dated authority and never grants forecast or procurement approval', () => {
  const r = modelRegister()
  assert.equal(r.reviewed.date, MODEL_REGISTER_VERSION)
  assert.equal(r.reviewed.sales_cutoff, '2026-09')
  for (const m of r.models) {
    assert.ok(m.status_authority.length > 0, m.name)
    assert.equal(m.forecast_approved, false, m.name)
    assert.equal(m.procurement_approved, false, m.name)
    if (m.planning_use_approved) assert.equal(m.status, 'kept', m.name)
    if (m.evidence.startsWith('outputs/')) assert.match(String(m.study_date), /^20\d{2}-\d{2}-\d{2}$/, m.name)
  }
  // Every dated study precedes or equals the register review date.
  for (const m of r.models) if (m.study_date) assert.ok(m.study_date <= r.reviewed.date, m.name)
  assert.ok(r.models.some(m => m.planning_use_approved))
})

test('G01: study date is read only from a dated evidence folder', () => {
  assert.equal(studyDate('outputs/model_redirect_20261123'), '2026-11-23')
  assert.equal(studyDate('outputs/model_redirect_20261123/README.md'), '2026-11-23')
  assert.equal(studyDate('docs/MODEL_REGISTER.md'), null)
})
