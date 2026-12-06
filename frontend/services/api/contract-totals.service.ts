import { getJson } from './api-client'

/** Contract totals by recorded month (decision 075): amount and date only, never product, area or buyer detail. */
export type ContractTotals = {
  status: 'contract_totals'
  months: Array<{ period: string; rows: number; net: number; rows_dated_dec_31: number }>
  years: Array<{ year: string; rows: number; net: number }>
  stated: Array<{ year: string; stated_net: number }>
  totals: { rows: number; net: number; rows_dated_dec_31: number }
  notes: { scope: string; dates: string; stated: string; exclusions: string }
}

let pending: Promise<ContractTotals> | null = null
/** One shared request per page; a failure is not cached, and callers show itemized-only with an unavailable note. */
export function getContractTotals(): Promise<ContractTotals> {
  if (!pending) pending = getJson<ContractTotals>('/api/sales/contract-totals').catch(error => { pending = null; throw error })
  return pending
}

/** Sum of contract sales whose recorded month falls inside [start, end] (YYYY-MM-DD or YYYY-MM). */
export function contractNetBetween(data: ContractTotals, start: string, end: string) {
  const a = start.slice(0, 7), b = end.slice(0, 7)
  return data.months.filter(m => m.period >= a && m.period <= b).reduce((sum, m) => sum + m.net, 0)
}

export const isAllSectors = (sector?: string) => !sector || /^all( sectors)?$/i.test(sector.trim())
