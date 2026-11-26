// Isolated contracts for the actual activity model and panel renderer; no browser or network.
// Invented counts prove presentation behavior only, never live warehouse acceptance.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { test } = require('node:test')
const ts = require('../node_modules/typescript')

function load(file, globals = {}, mocks = {}, cache = new Map()) {
  file = path.resolve(file)
  if (cache.has(file)) return cache.get(file)
  const exports = {}; cache.set(file, exports)
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText
  vm.runInNewContext(code, { exports, ...globals, require: name => mocks[name] ?? load(path.resolve(path.dirname(file), name + '.ts'), globals, mocks, cache) })
  return exports
}
const { buildCatalogActivity } = load(path.resolve(__dirname, '../services/api/catalog-activity.ts'))
const count = labels => ({ labels, net_php: 0 })
const groups = { ACTIVE_2026: count(8), NEW_IN_2026: count(10), LAST_SOLD_2025: count(12), NOT_SOLD_SINCE_2024_OR_EARLIER: count(30) }

test('four disjoint activity counts reconcile to total names on a shared zero-based scale', () => {
  const result = buildCatalogActivity([2026, 2017, 2025], 60, groups)
  assert.equal(result.firstYear, 2017); assert.equal(result.latestYear, 2026)
  assert.equal(result.groups.map(g => g.count).join(','), '8,10,12,30')
  assert.equal(result.groups.reduce((total, g) => total + g.count, 0), 60)
  assert.equal(result.axisMaximum, 30)
  assert.equal(result.groups[1].label, 'First recorded in 2026')
  assert.equal(result.groups[3].label, 'Last recorded in 2024 or earlier')
})
test('gateway omits empty groups; reconciled absent groups are real zeros', () => {
  const result = buildCatalogActivity([2017, 2026], 10, { NEW_IN_2026: count(10) })
  assert.equal(result.groups.map(g => g.count).join(','), '0,10,0,0')
  const empty = buildCatalogActivity([2026], 0, {})
  assert.equal(empty.groups.map(g => g.count).join(','), '0,0,0,0')
  assert.equal(empty.axisMaximum, 1)
})
test('future periods use supplied years and keys without a fixed 2026 chart label', () => {
  const result = buildCatalogActivity([2030, 2017], 1234, { ACTIVE_2030: count(1234) })
  assert.equal(result.groups[0].label, 'Sold before and during 2030')
  assert.equal(result.groups[2].label, 'Last recorded in 2029')
  assert.equal(result.groups[3].label, 'Last recorded in 2028 or earlier')
  assert.equal(result.axisMaximum, 2000)
})
test('missing, unknown and unreconciled groups are unavailable rather than guessed', () => {
  for (const activity of [undefined, null, [], {}, { NEW_IN_2026: count(59) }, { OTHER: count(60) }, { NEW_IN_2026: null }]) {
    assert.throws(() => buildCatalogActivity([2017, 2026], 60, activity))
  }
})
test('negative, noninteger and unsafe counts cannot become chart bars', () => {
  for (const value of [-1, 1.5, NaN, Infinity, '60', Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => buildCatalogActivity([2026], 60, { NEW_IN_2026: count(value) }))
    assert.throws(() => buildCatalogActivity([2026], value, {}))
  }
  for (const years of [[], [2026.5], [NaN], [0], [10000], undefined]) assert.throws(() => buildCatalogActivity(years, 0, {}))
})

// Minimal DOM model: checks nodes, counts, widths and failure cleanup, not browser geometry.
class Element {
  constructor(tag) {
    this.tag = tag; this.children = []; this.dataset = {}; this.attributes = {}; this.listeners = {}
    this.style = {}; this.classList = { toggle() {} }; this.hidden = false; this.disabled = false; this.value = ''
  }
  append(...children) { for (const child of children) { child.remove(); child.parent = this; this.children.push(child) } }
  remove() { if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this), 1); this.parent = null }
  replaceChildren(...children) { this.children.forEach(child => { child.parent = null }); this.children = []; this.value = ''; this.append(...children) }
  set textContent(value) { this.replaceChildren(); this.value = String(value) }
  get textContent() { return this.value + this.children.map(child => child.textContent).join('') }
  set innerHTML(html) {
    this.replaceChildren(); const stack = [this]
    for (const match of html.matchAll(/<\/([\w-]+)\s*>|<([\w-]+)([^>]*)>|([^<]+)/g)) {
      if (match[1]) { stack.pop(); continue }
      if (match[2]) {
        const el = new Element(match[2]); stack.at(-1).append(el)
        for (const a of match[3].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) el.setAttribute(a[1], a[2] ?? '')
        if (!['input', 'br', 'hr', 'img'].includes(el.tag)) stack.push(el)
      } else { const text = new Element('#text'); text.value = match[4]; stack.at(-1).append(text) }
    }
  }
  setAttribute(name, value) {
    this.attributes[name] = value
    if (name === 'id') this.id = value
    if (name === 'hidden' || name === 'disabled') this[name] = true
  }
  querySelectorAll(selector) {
    const matches = el => selector.startsWith('#') ? el.id === selector.slice(1) : el.tag === selector
    return this.children.flatMap(child => [...(matches(child) ? [child] : []), ...child.querySelectorAll(selector)])
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null }
  addEventListener(type, listener) { this.listeners[type] = listener }
  createTHead() { const el = new Element('thead'); this.append(el); return el }
  createTBody() { const el = new Element('tbody'); this.append(el); return el }
  insertRow() { const el = new Element('tr'); this.append(el); return el }
  insertCell() { const el = new Element('td'); this.append(el); return el }
  get tBodies() { return this.children.filter(el => el.tag === 'tbody') }
  get rows() { return this.children.filter(el => el.tag === 'tr') }
  get cells() { return this.children.filter(el => ['th', 'td'].includes(el.tag)) }
}
function fixture() {
  return { source: { dataset_id: 'synthetic', fact_version: 0, total_php: 100000 }, years: [2017, 2026],
    summary: { labels: 60, by_activity: groups, by_mapping: { FAMILY_AND_CATEGORY: { labels: 5, net_php: 25000 } } },
    columns: ['product', 'last_sold'], rows: [['SYNTHETIC', '2026-09-30']], notes: { labels: 'Source names.', category: 'Candidate mapping.' } }
}
async function mount(response) {
  const root = new Element('main'), page = new Element('section'); page.id = 'page-products'; root.append(page)
  const document = { createElement: tag => new Element(tag) }
  const api = { getJson: async () => { if (response instanceof Error) throw response; return response } }
  const { installCatalogAreaPanels } = load(path.resolve(__dirname, '../services/api/catalog-area-panel.ts'),
    { document, AbortController, setTimeout, URL, Blob }, { 'chart.js/auto': { default: class {} }, './api-client': api })
  const dispose = installCatalogAreaPanels(root)
  const context = root.querySelector('#caCatalogContext'); context.open = true; context.listeners.toggle()
  await new Promise(setImmediate)
  return { q: id => root.querySelector('#' + id), dispose }
}
test('actual panel renders readable counts; grouping coverage is separate from the four bars', async () => {
  const { q, dispose } = await mount(fixture())
  assert.equal(q('caLabels').textContent, '60'); assert.equal(q('caMapped').textContent, '5 (25% of sales)')
  assert.equal(q('caCatalogActivity').hidden, false)
  assert.equal(q('caCatalogActivity').attributes['data-summary-keep'], '')
  const rows = q('caCatalogActivityBars').children
  assert.equal(rows.length, 4)
  assert.equal(rows.map(row => row.children[2].textContent).join(','), '8,10,12,30')
  assert.equal(rows[3].children[1].children[0].style.width, '100%')
  assert.equal(rows[0].children[1].attributes['aria-hidden'], 'true')
  assert.equal(q('caCatalogActivityTable').tBodies[0].rows.length, 4)
  assert.equal(q('caNew').textContent, '10'); assert.equal(q('caLapsed').textContent, '30')
  assert.equal(q('caDownload').disabled, false)
  assert.match(q('caCatalogStatus').textContent, /2017–2026 · Latest recorded sale: Sep 2026/)
  assert.match(q('caCatalogActivity').textContent, /First recorded does not mean a product launch/)
  dispose(); assert.equal(q('caCatalog'), null)
})
test('confirmed zero groups and an empty catalog stay distinct from unavailable data', async () => {
  const data = fixture(); data.summary.labels = 0; data.summary.by_activity = {}; data.summary.by_mapping = {}; data.rows = []; data.source.total_php = 0
  const { q } = await mount(data)
  assert.equal(q('caLabels').textContent, '0')
  assert.equal(q('caMapped').textContent, '0 (– of sales)')
  assert.equal(q('caCatalogActivity').hidden, true); assert.equal(q('caCatalogActivityEmpty').hidden, false)
  assert.equal(q('caCatalogActivityTable').tBodies[0].rows[0].cells[1].textContent, '0')
  assert.equal(q('caDownload').disabled, false)
})
test('source outages and unreconciled activity leave no chart values or enabled download', async () => {
  for (const data of [new Error('Unavailable'), {}, { ...fixture(), summary: { ...fixture().summary, labels: 61 } }]) {
    const { q } = await mount(data)
    assert.match(q('caCatalogStatus').textContent, /unavailable/)
    assert.equal(q('caLabels').textContent, '–'); assert.equal(q('caMapped').textContent, '–')
    assert.equal(q('caCatalogActivity').hidden, true); assert.equal(q('caCatalogActivityEmpty').hidden, true)
    assert.equal(q('caCatalogActivityBars').children.length, 0)
    assert.equal(q('caCatalogActivityTable').children.length, 0); assert.equal(q('caDownload').disabled, true)
  }
})
test('a rendering failure after counts were assigned clears the partial results', async () => {
  const { q } = await mount({ ...fixture(), columns: null })
  assert.match(q('caCatalogStatus').textContent, /unavailable/)
  assert.equal(q('caCatalogActivityBars').children.length, 0); assert.equal(q('caCatalogActivity').hidden, true)
  assert.equal(q('caLabels').textContent, '–'); assert.equal(q('caDownload').disabled, true)
})
