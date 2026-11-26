const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { spawnSync } = require('node:child_process')
const root = path.resolve(__dirname, '../..')
const files = fs.readdirSync(__dirname).filter(name => name.endsWith('.before'))
let diff = ''
const hashes = []
for (const name of files) {
  const source = name.slice(0, -7).replaceAll('__', '/')
  const before = path.join(__dirname, name)
  const current = path.join(root, source)
  const result = spawnSync('git', ['diff', '--no-index', '--ignore-space-at-eol', '--', before, current], { cwd: root, encoding: 'utf8' })
  if (![0, 1].includes(result.status)) throw new Error(result.stderr)
  diff += result.stdout
  const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
  hashes.push({ source, before_sha256: hash(before), after_sha256: hash(current) })
}
const newTest = 'frontend/e2e/growth-simple-workspace.spec.ts'
hashes.push({ source: newTest, before_sha256: null, after_sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(root, newTest))).digest('hex') })
fs.writeFileSync(path.join(__dirname, 'task-only.diff'), diff)
fs.writeFileSync(path.join(__dirname, 'source-identity.json'), JSON.stringify({ base: '987d953c5cdb927ed3cdcc33b0def539e39c091c', files: hashes }, null, 2) + '\n')
for (const { source } of hashes) {
  const text = fs.readFileSync(path.join(root, source), 'utf8')
  if (/[^\S\r\n]+\r?$/m.test(text)) throw new Error('Trailing whitespace: ' + source)
}
require(path.join(root, 'frontend/node_modules/postcss')).parse(fs.readFileSync(path.join(root, 'frontend/app/overrides.css'), 'utf8'))
console.log('PASS: scoped source identity, task-only comparison, whitespace and CSS parsing.')
