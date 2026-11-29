import test from 'node:test'
import assert from 'node:assert/strict'
import {parseManifest, MANIFEST_KEYS} from '../src/releaseManifest'

const rows = () => MANIFEST_KEYS.map(k => ({manifest_key: k, manifest_value: k === 'gold_rows' ? '40171' : 'x'}))

test('release manifest returns every required key', () => {
  const m = parseManifest([...rows(), {manifest_key: 'unrelated_note', manifest_value: 'ignored'}])
  assert.equal(m.gold_rows, '40171')
  assert.deepEqual(Object.keys(m).sort(), [...MANIFEST_KEYS].sort())
})

test('release manifest fails when a key is missing, empty or duplicated', () => {
  assert.throws(() => parseManifest(rows().slice(1)), /missing gold_rows/)
  assert.throws(() => parseManifest(rows().map(r => r.manifest_key === 'watchlist_hits' ? {...r, manifest_value: ''} : r)), /Invalid/)
  assert.throws(() => parseManifest([...rows(), rows()[0]]), /Invalid/)
})
