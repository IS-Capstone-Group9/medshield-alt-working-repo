const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const net = require('node:net')
const { spawn } = require('node:child_process')
const { setTimeout: delay } = require('node:timers/promises')

async function main() {
  const frontend = path.join(__dirname, 'isolated-build/frontend')
  const standalone = path.join(frontend, '.next/standalone')
  fs.cpSync(path.join(frontend, '.next/static'), path.join(standalone, '.next/static'), { recursive: true })
  fs.cpSync(path.join(frontend, 'public'), path.join(standalone, 'public'), { recursive: true })
  const probe = net.createServer()
  await new Promise((resolve, reject) => probe.once('error', reject).listen(0, '127.0.0.1', resolve))
  const { port } = probe.address()
  await new Promise(resolve => probe.close(resolve))
  const child = spawn(process.execPath, ['server.js'], {
    cwd: standalone, windowsHide: true, stdio: 'ignore',
    env: { ...process.env, PORT: String(port), HOSTNAME: '127.0.0.1' },
  })
  let launchError
  child.once('error', error => { launchError = error })
  try {
    const base = `http://127.0.0.1:${port}`
    let login
    for (let attempt = 0; attempt < 40; attempt++) {
      if (launchError) throw launchError
      if (child.exitCode !== null) throw Error('Standalone process exited before login')
      login = await fetch(`${base}/login`, { signal: AbortSignal.timeout(1000) }).catch(() => undefined)
      if (login) break
      await delay(250)
    }
    assert.equal(login?.status, 200)
    const html = await login.text()
    const assets = [...new Set([...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"?]+)[^"]*"/g)].map(match => match[1]))]
    assert.ok(assets.length > 0)
    for (const asset of assets) {
      const response = await fetch(base + asset, { signal: AbortSignal.timeout(5000) })
      assert.equal(response.status, 200, asset)
      assert.ok((await response.arrayBuffer()).byteLength > 0, asset)
    }
    const result = { status: 'PASS', login_status: 200, checked_assets: assets.length, scope: 'isolated production build anonymous login and static assets', checked_at: new Date().toISOString() }
    fs.writeFileSync(path.join(__dirname, 'standalone-smoke.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' })
    console.log(JSON.stringify(result))
  } finally {
    child.kill()
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1 })
