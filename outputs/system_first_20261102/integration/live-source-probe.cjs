// Read-only current Gold status probe. No credentials, raw records or provider details are emitted.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '../../..')
require(path.join(root, 'backend/node_modules/dotenv')).config({ path: path.join(root, 'backend/.env'), quiet: true })
const destination = path.join(__dirname, 'live-source-status.json')
function finish(result, code) {
  fs.writeFileSync(destination, JSON.stringify({ checked_at: new Date().toISOString(), read_only: true, ...result }, null, 2))
  console.log(JSON.stringify(result))
  process.exit(code)
}
const timer = setTimeout(() => finish({ status: 'NOT_VERIFIED', reason: 'read_only_probe_exceeded_45_seconds' }, 1), 45000)
;(async () => {
  try {
    const { getDatabricksSalesStatus } = require(path.join(root, 'backend/src/databricksDashboard.ts'))
    const status = await getDatabricksSalesStatus()
    clearTimeout(timer)
    finish({ status: 'PASS_LIVE_GOLD_STATUS_READ', checksum: status.checksum,
      cleaning_status: status.cleaning_status,
      rows_extracted: status.quality_summary.rows_extracted,
      rows_accepted: status.quality_summary.rows_accepted,
      period_start: status.quality_summary.source_period_start,
      period_end: status.quality_summary.source_period_end,
      observed_years: Object.keys(status.quality_summary.years),
      limitation: 'Read-only aggregate gateway reader; not authenticated HTTP/browser, model parity or publication approval.' }, 0)
  } catch (error) {
    clearTimeout(timer)
    const message = typeof error?.message === 'string' ? error.message : ''
    const http = message.match(/returned HTTP (\d{3})/)
    const category = http ? 'provider_http_' + http[1]
      : /not configured/.test(message) ? 'missing_server_configuration'
      : /fetch failed|ENOTFOUND|ECONN/.test(message) ? 'provider_transport_failure'
      : /unsupported characters|must use HTTPS/.test(message) ? 'invalid_server_configuration'
      : 'source_contract_or_provider_failure'
    finish({ status: 'NOT_VERIFIED', reason: 'configured_gateway_source_read_failed', error_type: error?.name || 'Error',
      diagnostic_category: category,
      limitation: 'Provider/configuration details omitted. No substitute data used; isolated checks remain separate.' }, 1)
  }
})()
