/** Read-only Gold evidence capture. Run from backend; no account/source mutations. */
import 'dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {readSeasonalNaiveComparison} from '../src/seasonalNaiveComparison'

async function main() {
  const value = await readSeasonalNaiveComparison()
  writeFileSync(path.resolve(__dirname, '../../outputs/seasonal_naive_comparison_20261118/live-evidence.json'), JSON.stringify({...value, captured_at: new Date().toISOString()}, null, 2) + '\n')
  console.log(JSON.stringify({source: value.source, summary: value.summaries.retrospective}, null, 2))
}
main().catch(() => {console.error('Seasonal-naive evidence unavailable; no substitute values captured.'); process.exitCode = 1})
