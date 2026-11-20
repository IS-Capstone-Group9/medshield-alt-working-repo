// Build a fresh source copy with its own .next; leave the user's next dev process/cache alone.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const source = path.join(root, 'frontend');
const target = fs.mkdtempSync(path.join(os.tmpdir(), 'medshield-research-outcomes-build-'));
for (const name of ['app', 'components', 'hooks', 'lib', 'public', 'services', 'types', 'package.json', 'package-lock.json', 'tsconfig.json', 'next-env.d.ts', 'next.config.mjs', 'proxy.ts']) {
  fs.cpSync(path.join(source, name), path.join(target, name), {recursive: true});
}
fs.symlinkSync(path.join(source, 'node_modules'), path.join(target, 'node_modules'), 'junction');
require(path.join(root, 'backend/node_modules/dotenv')).config({path: path.join(source, '.env.local')});
const result = spawnSync(process.execPath, [path.join(target, 'node_modules/next/dist/bin/next'), 'build', '--webpack'],
  {cwd: target, env: {...process.env, NEXT_TELEMETRY_DISABLED: '1'}, encoding: 'utf8', maxBuffer: 20_000_000});
const log = `Isolated source: ${target}\n${result.stdout || ''}\n${result.stderr || ''}`;
fs.writeFileSync(path.join(__dirname, 'frontend-build.log'), log);
fs.writeFileSync(path.join(__dirname, 'frontend-build.json'), JSON.stringify({exit_code: result.status, isolated_source: target, command: 'node node_modules/next/dist/bin/next build --webpack', shared_dev_cache_used: false}, null, 2) + '\n');
console.log(log);
process.exit(result.status ?? 1);

