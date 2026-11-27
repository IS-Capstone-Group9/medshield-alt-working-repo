const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { spawnSync } = require('node:child_process')
const root = path.resolve(__dirname, '../..')
const records = []
let diff = ''
for (const name of fs.readdirSync(__dirname).filter(name => name.endsWith('.before'))) {
  const source = name.slice(0, -7).replaceAll('__', '/')
  const before = path.join(__dirname, name), current = path.join(root, source)
  const result = spawnSync('git', ['diff', '--no-index', '--ignore-space-at-eol', '--', before, current], { cwd: root, encoding: 'utf8' })
  if (![0, 1].includes(result.status)) throw new Error(result.stderr)
  diff += result.stdout
  const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
  records.push({ source, before_sha256: hash(before), after_sha256: hash(current) })
  if (/[^\S\r\n]+\r?$/m.test(fs.readFileSync(current, 'utf8'))) throw new Error('Trailing whitespace: ' + source)
}
// CSV metadata and records must stay identical; the UI change must not redefine the export population.
const csvPrefix = text => text.split('/** Optional warehouse capability:')[0].replaceAll('\r\n', '\n')
if (csvPrefix(fs.readFileSync(path.join(__dirname, 'frontend__services__api__stl-panel.ts.before'), 'utf8')) !== csvPrefix(fs.readFileSync(path.join(root, 'frontend/services/api/stl-panel.ts'), 'utf8'))) throw new Error('STL CSV contract changed')
require(path.join(root, 'frontend/node_modules/postcss')).parse(fs.readFileSync(path.join(root, 'frontend/app/overrides.css'), 'utf8'))
fs.writeFileSync(path.join(__dirname, 'source-identity.json'), JSON.stringify({ base: '720f8fb90fb0606b498661cd4ed2bbfe1ca6916a', files: records }, null, 2) + '\n')
fs.writeFileSync(path.join(__dirname, 'task-only.diff'), diff)
console.log('PASS: task source identity, unchanged STL CSV contract, CSS parsing and scoped whitespace.')
