/**
 * Large-order register (20 November 2026): every delivery document (DR) with eligible itemized net >= PHP 500,000, plus
 * contract summaries (no product, buyer or area in the source). Fields available in the records: first and last delivery
 * date, delivery months, buyer type and area label (decisions 021-022), province, value, lines, products.
 * Award date: NOT in the sales records (no award, PO or tender field exists); left blank, never inferred.
 * Run from backend/:  npx tsx ../outputs/large_order_register_20261120/build.ts
 */
import '../../backend/node_modules/dotenv/config'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement as ex} from '../../backend/src/databricks'
const V = 'workspace.medshield_warehouse.vw_itemized_area_classified_v2'
const C = 'workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_contract_candidates VERSION AS OF 0'
const q = (v: unknown) => { const s = v === null || v === undefined ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
;(async () => {
  const it = await ex(`SELECT data_source_year, dr_number, MIN(date_delivered) first_delivery, MAX(date_delivered) last_delivery,
      CONCAT_WS(';', SORT_ARRAY(COLLECT_SET(DATE_FORMAT(date_delivered, 'yyyy-MM')))) delivery_months,
      FIRST(buyer_type) buyer_type, FIRST(area_label) area_label, FIRST(province) province,
      CAST(ROUND(SUM(net_sales), 2) AS STRING) net_php, CAST(COUNT(*) AS STRING) lines, CAST(COUNT(DISTINCT normalized_product) AS STRING) products
    FROM ${V} WHERE is_net_sales_technically_eligible AND dr_number IS NOT NULL GROUP BY 1, 2 HAVING SUM(net_sales) >= 500000 ORDER BY first_delivery`, {rowLimit: 5000})
  const co = await ex(`SELECT data_source_year, date_delivered, CAST(ROUND(net_sales, 2) AS STRING) net_php FROM ${C} WHERE is_net_sales_technically_eligible ORDER BY date_delivered`, {rowLimit: 1000})
  const head = ['source', 'data_source_year', 'dr_number', 'award_date', 'first_delivery', 'last_delivery', 'delivery_months', 'buyer_type', 'area_label', 'province', 'net_php', 'lines', 'products']
  const rows = [...it.rows.map(r => ['itemized_document', r.data_source_year, r.dr_number, '', r.first_delivery, r.last_delivery, r.delivery_months, r.buyer_type, r.area_label, r.province, r.net_php, r.lines, r.products]),
    ...co.rows.map(r => ['contract_summary', r.data_source_year, '', '', r.date_delivered, r.date_delivered, String(r.date_delivered).slice(0, 7), '', '', '', r.net_php, '', ''])]
  writeFileSync(path.join(__dirname, 'large_order_register.csv'), [head, ...rows].map(r => r.map(q).join(',')).join('\n') + '\n')
  const sum = (rs: any[]) => rs.reduce((n, r) => n + Number(r.net_php), 0)
  const byType: Record<string, {n: number; php: number}> = {}; for (const r of it.rows) { const k = String(r.buyer_type); byType[k] ??= {n: 0, php: 0}; byType[k].n++; byType[k].php += Number(r.net_php) }
  const multi = it.rows.filter(r => String(r.delivery_months).includes(';')).length
  const summary = {itemized_documents: it.rows.length, itemized_php: sum(it.rows), contract_summaries: co.rows.length, contract_php: sum(co.rows), by_buyer_type: byType,
    documents_spanning_several_months: multi, award_date_available: false}
  writeFileSync(path.join(__dirname, 'summary.json'), JSON.stringify(summary, null, 2) + '\n'); console.log(JSON.stringify(summary, null, 1))
})().catch(e => { console.error('ERR', e.message); process.exit(1) })
