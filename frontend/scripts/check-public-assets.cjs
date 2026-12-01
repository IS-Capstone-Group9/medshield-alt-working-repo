const { readdirSync, readFileSync, statSync } = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const checks = [
  { path: '.next/static', extensions: /\.(?:js|map|json|html|txt|csv)$/i },
  { path: '.next/server/app', extensions: /\.(?:html|rsc|body|txt)$/i },
  { path: 'public', extensions: /\.(?:js|json|html|txt|csv)$/i },
]
const clientDirectory = /\bCLI-\d{4}\b|MAPPED_CLIENT_CATALOG|medshield_mapped_client_reference/i

function scan(directory, extensions) {
  let count = 0
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, item.name)
    if (item.isDirectory()) {
      count += scan(target, extensions)
    } else if (item.isFile() && extensions.test(item.name)) {
      count++
      if (clientDirectory.test(readFileSync(target, 'utf8'))) {
        throw new Error(`Client reference data marker found in ${path.relative(root, target)}`)
      }
    }
  }
  return count
}

let checked = 0
for (const check of checks) {
  const directory = path.join(root, check.path)
  if (!statSync(directory).isDirectory()) throw new Error(`Missing build directory ${check.path}`)
  const count = scan(directory, check.extensions)
  if (check.path === '.next/static' && count === 0) throw new Error('No compiled static files checked')
  checked += count
}
console.log(`Checked ${checked} public and prerendered text assets for client reference data.`)
