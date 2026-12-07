/**
 * Live smoke check of core gateway readers (release binding, quarterly range, receipt forecast,
 * medicine watchlist, ingredient segments, disease outlook, area classification, active ingredients,
 * and decomposition). Exits non-zero if any required reader fails.
 *
 * Run from backend/:
 *   npx tsx ../scripts/ops/smoke-readers.ts
 */
import '../../backend/node_modules/dotenv/config'
import {readOriginalItemizedRelease} from '../../backend/src/originalItemizedSource'
import {readQuarterlyRange} from '../../backend/src/quarterlyRange'
import {readReceiptForecast} from '../../backend/src/receiptForecast'
import {readMedicineWatchlist} from '../../backend/src/medicineWatchlist'
import {readIngredientSegments} from '../../backend/src/ingredientSegments'
import {readDiseaseMedicineOutlook} from '../../backend/src/diseaseMedicineOutlook'
import {readAreaClassification} from '../../backend/src/areaClassification'
import {readActiveIngredientDemand} from '../../backend/src/activeIngredientDemand'
import {readDecomposition} from '../../backend/src/decompositionInsights'
import {readProphetComparison} from '../../backend/src/prophetComparison'
import {readSo4PolicyReplay} from '../../backend/src/so4PolicyReplay'
import {readSo4EoqSensitivity} from '../../backend/src/so4EoqSensitivity'

const readers: Record<string, () => Promise<unknown>> = {
  readOriginalItemizedRelease,
  readQuarterlyRange,
  readReceiptForecast,
  readMedicineWatchlist,
  readIngredientSegments,
  readDiseaseMedicineOutlook,
  readAreaClassification,
  readActiveIngredientDemand,
  readDecomposition,
  readProphetComparison,
  readSo4PolicyReplay,
  readSo4EoqSensitivity,
}

;(async () => {
  let failed = 0
  for (const [name, fn] of Object.entries(readers)) {
    try {
      const r: any = await fn()
      console.log('OK  ', name, JSON.stringify(r).length, 'bytes', r?.status ?? r?.publication_status ?? '')
    } catch (e: any) {
      failed += 1
      console.log('FAIL', name, e?.message ?? String(e))
    }
  }
  if (failed > 0) process.exit(1)
})()
