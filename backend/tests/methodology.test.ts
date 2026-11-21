import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import path from 'node:path'
import {readMethodology, PHASES, LOOPS} from '../src/methodology'

const ROOT = path.resolve(__dirname, '..', '..')
const items = PHASES.flatMap(p => [...p.items, ...(p.semma ?? []).flatMap(s => s.items)])

test('covers the six CRISP-DM phases in order, with SEMMA only inside Modeling', () => {
  assert.deepEqual(PHASES.map(p => p.id), ['business_understanding', 'data_understanding', 'data_preparation', 'modeling', 'evaluation', 'deployment'])
  assert.deepEqual(PHASES.find(p => p.id === 'modeling')!.semma!.map(s => s.id), ['sample', 'explore', 'modify', 'model', 'assess'])
  assert.ok(PHASES.filter(p => p.id !== 'modeling').every(p => !p.semma && p.items.length > 0))
  assert.ok(PHASES.find(p => p.id === 'modeling')!.semma!.every(s => s.items.length > 0))
})

test('every cited evidence file exists in the repository', () => {
  const cited = [...items.flatMap(i => i.evidence), ...LOOPS.map(l => l.evidence)]
  const missing = cited.filter(e => !existsSync(path.join(ROOT, e)))
  assert.deepEqual(missing, [])
})

test('statuses are valid, unfinished items say what comes next, loops join real phases', () => {
  assert.ok(items.every(i => ['done', 'iterating', 'waiting'].includes(i.status)))
  assert.ok(items.filter(i => i.status !== 'done').every(i => i.next))
  const ids = new Set(PHASES.map(p => p.id)); assert.ok(LOOPS.every(l => ids.has(l.from) && ids.has(l.to) && l.from !== l.to))
  assert.ok(items.every(i => i.pages.length > 0))
})

test('carries no analytical measures', () => {
  const d = readMethodology(); const text = JSON.stringify(d)
  assert.doesNotMatch(text, /\d+(\.\d+)?%/) // percentages belong to the cited evidence, not this registry
  assert.equal(d.counts.done + d.counts.iterating + d.counts.waiting, items.length)
})
