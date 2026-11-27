import test from 'node:test'
import assert from 'node:assert/strict'

test('item 7: family generics come from exact catalog labels only', async () => {
  const {familyGenerics} = await import('../src/medicineWatchlist')
  const families = {'LACTAMOX 625MG TAB': 'LACTAMOX', 'LACTAMOX 1G VIAL': 'LACTAMOX', 'OTHER': 'X'}
  const catalog = [{product_label: 'LACTAMOX 625MG TAB', generic_inn: 'Co-amoxiclav'}, {product_label: 'lactamox 1g vial', generic_inn: ' co-amoxiclav '}, {product_label: 'OTHER', generic_inn: ''}]
  assert.deepEqual(familyGenerics('LACTAMOX', families, catalog as never), ['co-amoxiclav'])
  assert.deepEqual(familyGenerics('X', families, catalog as never), [])
})
