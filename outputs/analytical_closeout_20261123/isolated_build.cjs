// Build a fresh source copy with its own .next; leave the user's next dev process/cache alone.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync, execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname, '../..');
const source = path.join(root, 'frontend');
const target = fs.mkdtempSync(path.join(os.tmpdir(), 'medshield-closeout-build-'));
const inputs = ['app', 'components', 'hooks', 'lib', 'public', 'services', 'types', 'package.json', 'package-lock.json', 'tsconfig.json', 'next-env.d.ts', 'next.config.mjs', 'proxy.ts', 'eslint.config.mjs'];
for (const name of inputs) {
  fs.cpSync(path.join(source, name), path.join(target, name), {recursive: true});
}
fs.symlinkSync(path.join(source, 'node_modules'), path.join(target, 'node_modules'), 'junction');
require(path.join(root, 'backend/node_modules/dotenv')).config({path: path.join(source, '.env.local')});
process.env.NEXT_PUBLIC_API_BASE_URL = 'http://localhost:5100';
const snapshot = createHash('sha256');
for (const relative of fs.readdirSync(target, {recursive: true}).sort()) {
  if (relative.split(path.sep)[0] === 'node_modules') continue;
  const file = path.join(target, relative);
  if (fs.statSync(file).isFile()) snapshot.update(relative + '\0').update(fs.readFileSync(file)).update('\0');
}
const revision = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
const lint = spawnSync(process.execPath, [path.join(target, 'node_modules/eslint/bin/eslint.js'), 'app', 'components', 'hooks', 'lib', 'services', 'proxy.ts', 'next.config.mjs'],
  {cwd: target, encoding: 'utf8', maxBuffer: 20_000_000});
fs.writeFileSync(path.join(__dirname, 'e14-frontend-lint.log'), (lint.stdout || '') + (lint.stderr || ''));
const result = spawnSync(process.execPath, [path.join(target, 'node_modules/next/dist/bin/next'), 'build', '--webpack'],
  {cwd: target, env: {...process.env, NEXT_TELEMETRY_DISABLED: '1'}, encoding: 'utf8', maxBuffer: 20_000_000});
const log = `Isolated source: ${target}\n${result.stdout || ''}\n${result.stderr || ''}`;
fs.writeFileSync(path.join(__dirname, 'e14-frontend-build.log'), log);
const buildId = path.join(target, '.next', 'BUILD_ID');
fs.writeFileSync(path.join(__dirname, 'e14-frontend-build.json'), JSON.stringify({
  checked_at: new Date().toISOString(), revision, snapshot_sha256: snapshot.digest('hex'),
  exit_code: result.status, lint_exit_code: lint.status, isolated_source: target,
  build_id: fs.existsSync(buildId) ? fs.readFileSync(buildId, 'utf8').trim() : null,
  command: 'node node_modules/next/dist/bin/next build --webpack', shared_dev_cache_used: false,
}, null, 2) + '\n');
console.log(log);
process.exit(result.status ?? 1);
