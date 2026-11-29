/** Live smoke check of gateway readers that depend on reference_generic_v2, ingredient segments and area v2. Run from backend/. */
import '../../backend/node_modules/dotenv/config'
import {readMedicineWatchlist} from '../../backend/src/medicineWatchlist'
import {readIngredientSegments} from '../../backend/src/ingredientSegments'
import {readDiseaseMedicineOutlook} from '../../backend/src/diseaseMedicineOutlook'
import {readAreaClassification} from '../../backend/src/areaClassification'
import {readActiveIngredientDemand} from '../../backend/src/activeIngredientDemand'
import {readDecomposition} from '../../backend/src/decompositionInsights'
const readers: Record<string, () => Promise<unknown>> = {readMedicineWatchlist, readIngredientSegments, readDiseaseMedicineOutlook, readAreaClassification, readActiveIngredientDemand, readDecomposition}
;(async () => { for (const [n, f] of Object.entries(readers)) {
  try { const r: any = await f(); console.log('OK  ', n, JSON.stringify(r).length, 'bytes', r?.status ?? '') } catch (e: any) { console.log('FAIL', n, e.message) } } })()
