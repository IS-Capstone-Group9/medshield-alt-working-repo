// Executes the actual table renderer against an isolated DOM model. No browser or network access.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('../node_modules/typescript')

const modules = new Map()
function load(file) {
  file = path.resolve(file)
  if (modules.has(file)) return modules.get(file)
  const exports = {}
  modules.set(file, exports)
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText
  vm.runInNewContext(code, { exports, require: name => load(path.resolve(path.dirname(file), name + '.ts')) })
  return exports
}

class Element {
  constructor(tag) {
    this.tag = tag
    this.children = []
    this.dataset = {}
    this.attributes = {}
    this.listeners = {}
    this.style = { setProperty() {} }
    this.classList = { toggle() {} }
    this.value = ''
  }
  set textContent(value) { this.replaceChildren(); this.value = String(value) }
  get textContent() { return this.value + this.children.map(child => child.textContent).join(' ') }
  get nextElementSibling() { return this.parent?.children[this.parent.children.indexOf(this) + 1] ?? null }
  get nextSibling() { return this.nextElementSibling }
  get isConnected() { return this.connected || Boolean(this.parent?.isConnected) }
  append(...children) {
    for (const child of children) {
      assert.ok(child instanceof Element)
      child.remove(); child.parent = this; this.children.push(child)
    }
  }
  replaceChildren(...children) {
    this.children.forEach(child => { child.parent = null })
    this.children = []; this.value = ''; this.append(...children)
  }
  remove() {
    if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this), 1)
    this.parent = null
  }
  after(child) {
    child.remove()
    const parent = this.parent
    parent.children.splice(parent.children.indexOf(this) + 1, 0, child); child.parent = parent
  }
  insertBefore(child, before) {
    child.remove(); child.parent = this
    this.children.splice(this.children.indexOf(before), 0, child)
  }
  setAttribute(name, value) { this.attributes[name] = String(value) }
  addEventListener(type, listener) { this.listeners[type] = listener }
  toggle(open) { this.open = open; this.listeners.toggle?.() }
  querySelectorAll(tag) { return this.children.flatMap(child => [...(child.tag === tag ? [child] : []), ...child.querySelectorAll(tag)]) }
  createCaption() { const child = new Element('caption'); this.append(child); return child }
  createTHead() { const child = new Element('thead'); this.append(child); return child }
  createTBody() { const child = new Element('tbody'); this.append(child); return child }
  insertRow() { const child = new Element('tr'); this.append(child); return child }
  insertCell() { const child = new Element('td'); this.append(child); return child }
}

const script = load(path.resolve(__dirname, '../services/api/descriptive-products-runtime.ts')).PRODUCT_PRIORITIZATION_SCRIPT
new vm.Script(script)
const renderer = script.slice(script.indexOf('function renderProductPerformanceTable()'), script.indexOf('function configureProductYearControls('))
assert.ok(renderer.startsWith('function renderProductPerformanceTable()'))

const root = new Element('main'); root.connected = true
const table = new Element('table'), page = new Element('section')
table.id = 'productTable'; page.id = 'page-products'; page.dataset.productWorkspace = 'true'
root.append(page); page.append(table)
for (const id of ['productTableStatus', 'productTablePrevious', 'productTableNext']) {
  const element = new Element('div'); element.id = id; root.append(element)
}
const all = () => [root, ...descendants(root)]
function descendants(element) { return element.children.flatMap(child => [child, ...descendants(child)]) }
const inspectCalls = []
const rows = Array.from({ length: 7 }, (_, index) => ({
  rank: index + 1, id: 'id-' + index, name: index === 5 ? 'AMBIDOL 50MG/ML (100MG/2ML)' : 'Product ' + (index + 1),
  revenue: 543182.9, positiveSales: 546782.9, returnsValue: -3600, share: 0.09, cumulativeShare: 80.9,
  observedMonths: 24, quantity: 7, abc: 'A', metadata: {}, productEvidence: 'source_recorded',
  aliases: index === 5 ? ['AMBIDOL 50MG/ML (100MG/2ML)', 'Original alias <kept as text>'] : ['Product ' + (index + 1)], lineage: ['row-17'],
}))
const context = vm.createContext({
  document: { createElement: tag => new Element(tag), getElementById: id => all().find(element => element.id === id) ?? null },
  productTableSearch: '', productTablePage: 2, productExportRows: rows, productTableHasSource: true,
  productTableBasisAvailable: true, salesSectorsData: { source: { release: { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy' } } },
  salesSectorsError: '', productCategory: 'All', productSalesGroupNames: { A: 'A · Largest contributors' },
  formatCurrency: value => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value),
  openDiagnosticDrilldown: value => inspectCalls.push(value),
})
vm.runInContext(renderer, context)
const render = () => vm.runInContext('renderProductPerformanceTable()', context)
const body = () => table.children.find(child => child.tag === 'tbody')
const details = row => row.querySelectorAll('details')[0]
const panelFor = row => row.querySelectorAll('section')[0]
render()
assert.equal(body().children.length, 2, 'second page retains only its two product rows')
const productRow = body().children[0], toggle = details(productRow), summary = toggle.children[0]
assert.ok(productRow.textContent.includes('AMBIDOL'))
assert.equal(toggle.children.length, 1, 'evidence is detached from the narrow details cell')
assert.equal(summary.attributes['aria-expanded'], 'false')
toggle.toggle(true)
const expanded = body().children[1], panel = panelFor(expanded)
assert.equal(expanded.className, 'product-evidence-row')
assert.equal(expanded.children[0].colSpan, 6, 'evidence spans the whole table')
assert.equal(panel.attributes['aria-label'], 'Evidence for AMBIDOL 50MG/ML (100MG/2ML)')
assert.equal(summary.attributes['aria-controls'], panel.id)
assert.equal(summary.attributes['aria-expanded'], 'true')
const sales = panel.children.find(child => child.tag === 'dl')
const technical = panel.children.find(child => child.className === 'product-evidence-technical')
const aliases = panel.children.find(child => child.className === 'product-evidence-aliases')
assert.deepEqual(sales.querySelectorAll('dt').map(term => term.textContent), ['Sales before adjustments', 'Adjustments', 'Months with recorded sales', 'Category'])
assert.equal(sales.querySelectorAll('dd').length, 4)
assert.equal(Boolean(technical.open), false, 'technical evidence starts closed')
assert.equal(technical.children[0].textContent, 'Technical details')
assert.equal(technical.querySelectorAll('dt').length, 15)
assert.equal(technical.querySelectorAll('dd').length, 15)
assert.equal(technical.querySelectorAll('dl')[0].children.length, 15, 'raw label/value pairs remain intact')
assert.ok(panel.children.some(child => child.textContent === 'Product identity needs review.'))
assert.ok(panel.children.some(child => child.textContent === 'Pack quantities are unavailable; these figures show sales value.'))
assert.ok(!sales.textContent.includes('fixture-dataset'), 'source hashes stay outside the visible summary')
assert.equal(aliases.children[0].textContent, 'Other recorded names (1)')
assert.equal(aliases.querySelectorAll('p').length, 1, 'the repeated product name is omitted from alternate names')
technical.toggle(true)
assert.equal(body().children.length, 3, 'opening technical details does not toggle the product evidence')
technical.toggle(false)
for (const text of ['546,782.90', '-₱3,600.00', 'fixture-dataset', 'fixture-policy', 'Original alias <kept as text>', 'row-17']) assert.ok(panel.textContent.includes(text), text)
panel.querySelectorAll('button')[0].onclick()
assert.equal(inspectCalls[0].product_id, 'id-5')
assert.equal(inspectCalls[0].category, 'All')
toggle.toggle(false)
assert.equal(body().children.length, 2)
assert.equal(summary.attributes['aria-expanded'], 'false')
toggle.toggle(true)
assert.equal(body().children.length, 3, 'reopening inserts exactly one evidence row')
context.productTablePage = 1; render()
assert.equal(body().children.length, 5, 'paging clears the old evidence row')
toggle.toggle(false); toggle.toggle(true)
assert.equal(body().children.length, 5, 'removed controls cannot reattach stale evidence')
context.productTableSearch = 'no matching name'; render()
assert.equal(body().children.length, 1)
assert.equal(body().children[0].children[0].colSpan, 6)
context.productTableSearch = ''; context.productExportRows = []; context.productTableHasSource = false; render()
assert.ok(table.textContent.includes('unavailable'))
context.productExportRows = [{ ...rows[0], positiveSales: 0, returnsValue: 0, revenue: 0, aliases: ['Product 1'], metadata: { identity_status: 'approved', packaging_unit: 'box', contained_unit: 'tablet' } }]
context.productTableHasSource = true; render()
details(body().children[0]).toggle(true)
let current = panelFor(body().children[1])
assert.equal(current.children.find(child => child.tag === 'dl').querySelectorAll('dd')[0].textContent, '₱0.00', 'real zero is retained')
assert.ok(!current.children.some(child => child.className === 'product-evidence-aliases'), 'a matching alias adds no summary disclosure')
assert.ok(!current.children.some(child => child.textContent === 'Product identity needs review.'))
assert.ok(!current.children.some(child => child.textContent.startsWith('Pack quantities are unavailable;')))
context.productTableBasisAvailable = false; render()
details(body().children[0]).toggle(true)
current = panelFor(body().children[1])
assert.equal(current.children.find(child => child.tag === 'dl').querySelectorAll('dd')[0].textContent, 'Unavailable')
assert.ok(current.children.some(child => child.textContent === 'Sales before adjustments and adjustments could not be reconciled.'))
context.productTableBasisAvailable = true
context.productExportRows = rows; context.productTableHasSource = true; delete page.dataset.productWorkspace; render()
assert.equal(body().children.length, 7, 'non-workspace pagination is unchanged')
assert.ok(details(body().children[0]).querySelectorAll('dl').length, 'legacy evidence remains inside its disclosure')
console.log('PASS: plain four-field summary, closed complete technical evidence, conditional identity/unit notes, useful aliases, zero/unavailable distinction, full-width expansion/cleanup, drilldown parameters and legacy behavior.')
