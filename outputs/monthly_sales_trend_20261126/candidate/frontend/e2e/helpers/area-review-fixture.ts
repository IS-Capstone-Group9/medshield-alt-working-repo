import { sumRegional } from '../../services/api/regional-sales-model'
import type { AreaPriorityData } from '../../services/api/area-priority-model'

// Invented observations matching the validator envelope; never live warehouse evidence.
export function areaFixture(): AreaPriorityData {
  // The current validator pins cohort size/totals. Synthetic rows meet that envelope without copying source records.
  const mappings = ['QUEZON', 'BATANGAS', 'CAVITE', 'LAGUNA', 'RIZAL', 'MARINDUQUE', 'ORIENTAL MINDORO', 'CAMARINES NORTE', 'CAMARINES SUR'].map((recorded_label, i) => ({
    recorded_label, province: recorded_label, region: i < 5 ? 'CALABARZON' : i < 7 ? 'MIMAROPA' : 'BICOL', delivery_meaning: 'user_confirmed',
  }))
  const unallocated_labels = Array.from({ length: 13 }, (_, i) => `SYNTHETIC UNALLOCATED ${i + 1}`)
  const labels = [...mappings.map(row => row.recorded_label), ...unallocated_labels.slice(0, 3)]
  const area_months = labels.flatMap((name, index) => Array.from({ length: 86 }, (_, month) => {
    const first = index === 0 && month === 0
    return {
      area: name, region: mappings.find(row => row.recorded_label === name)?.region ?? 'UNALLOCATED',
      period: `${2019 + Math.floor(month / 12)}-${String(month % 12 + 1).padStart(2, '0')}`,
      records: first ? 39140 : 1, net_eligible_records: first ? 38255 : 1, margin_eligible_records: 1, unreviewed_records: 0,
      net_sales_php: first ? '638014320.530000' : '1.000000', gross_profit_php: '0.500000', margin_revenue_basis_php: '1.000000',
    }
  }))
  const regions = ['CALABARZON', 'MIMAROPA', 'BICOL', 'UNALLOCATED']
  const periods = [...new Set(area_months.map(row => row.period))]
  const months = regions.flatMap(region => periods.map(period => sumRegional(area_months.filter(row => row.region === region && row.period === period), region, period)))
  const company = sumRegional(months)
  return {
    status: 'confirmed_area_priority_review', area_months, account_identity_available: false, forecast_approved: false,
    interpretation: 'observed_signed_area_net_abc_not_predictive_not_inventory_slow_movers',
    regional: {
      status: 'user_confirmed_regional_financial_review',
      scope: { unit: 'PHP', contracts_excluded: true, source_completeness: 'unknown', filter_policy: 'fixed_itemized_all_buyers_independent_of_analysis_filters', mapping_evidence: 'Synthetic fixture only', financial_publication_approved: false, forecast_approved: false, external_join_approved: false },
      source: { dataset_id: 'a'.repeat(64), fact_table: 'synthetic.gold', fact_version: 0, policy_version: 'fixture', receipt_sha256: 'b'.repeat(64), mapping_sha256: 'c'.repeat(64), mapping_table: 'synthetic.mapping', current_monthly_sha256: 'd'.repeat(64), calendar_start: periods[0], calendar_end: periods.at(-1)!, source_months: periods.length },
      mappings, unallocated_labels, company, months,
      summaries: regions.map(region => sumRegional(months.filter(row => row.region === region), region)),
      coverage: { confirmed_labels: 9, total_labels: 22, mapped_records: company.records - 258, retained_records: company.records, mapped_record_pct: 0, mapped_signed_net_sales_php: '638015093.530000' }, limitations: ['Synthetic fixture only'],
    },
  }
}
