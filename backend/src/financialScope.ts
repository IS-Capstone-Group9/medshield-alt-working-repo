import {AsyncLocalStorage} from 'node:async_hooks'
import type {DescriptiveRelease} from './descriptiveSource'
import {ITEMIZED_PREVIEW_BINDING} from './itemizedPreviewBinding'

/** Decision 026: contract lines are NDA extra sales and are excluded at every layer; itemized is the only scope. */
export type FinancialScope = 'itemized'
export const RETIRED_CONTRACT_SCOPES = ['contracts','combined_unreconciled'] as const
const context = new AsyncLocalStorage<FinancialScope>()
export const currentFinancialScope = (): FinancialScope => context.getStore() ?? 'itemized'
/** Async-local request context; never changes a shared release or another request's scope. */
export function withFinancialScope<T>(scope: FinancialScope, read: () => T): T { return context.run(scope, read) }
export class FinancialScopeError extends Error {
  constructor(message:string, public status=400, public code='INVALID_FINANCIAL_SCOPE') { super(message) }
}
export function parseFinancialScope(value:unknown):FinancialScope {
  if(value === undefined || value === 'itemized') return 'itemized'
  if((RETIRED_CONTRACT_SCOPES as readonly unknown[]).includes(value))
    throw new FinancialScopeError('Contract sales are excluded from MedShield (decision 026). Only itemized sales are available.',410,'CONTRACTS_EXCLUDED')
  throw new FinancialScopeError('Invalid financial_scope. Use itemized.')
}
/** Kept for route compatibility; with a single scope there is nothing role-gated. */
export function authorizeFinancialScope(value:unknown,_role?:unknown):FinancialScope { return parseFinancialScope(value) }
export function financialScopeMetadata(_scope=currentFinancialScope()) {
  const itemized=ITEMIZED_PREVIEW_BINDING.itemizedTable
  return {id:'itemized' as const, label:'Sales',
    contracts_excluded:true, contracts_policy:'excluded_nda_decision_026', unreconciled:false,
    additivity:'not_applicable', complete_company_sales:false, financial_release_approved:false,
    product_analysis_scope:'itemized', area_analysis_scope:'itemized', diagnostic_analysis_scope:'itemized', model_scope:'itemized',
    record_count_semantics:'recorded_entries_not_unique_economic_transactions', dimension_policy:'itemized_only',
    source_tables:[itemized], delta_version:0,
    note:'Recorded sales. NDA contract lines and lines without a product are excluded (decisions 026 and 029).'}
}
export function scopedFinancialRelease(release:DescriptiveRelease) {
  const metadata=financialScopeMetadata()
  return {...release, financial_scope:release.original_itemized?{...metadata,
    source_tables:release.itemized_classification?[release.itemized_classification.gold_table]:metadata.source_tables}:{...metadata,
    source_tables:release.source_table?[release.source_table]:[],delta_version:release.fact_delta_version,
    note:'Source-bound legacy reporting. Contracts excluded (decision 026).'}}
}
