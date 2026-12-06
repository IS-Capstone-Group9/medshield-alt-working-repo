import { authenticatedJson } from './api-client'

export interface DatabricksConnectionStatus {
  connected: true
  source: {
    catalog: string
    schema: string
    view: string
  }
  period: {
    minimum_year: number
    maximum_year: number
    year_count: number
  }
  row_count: number
  checked_at: string
}

export function checkDatabricksConnection(): Promise<DatabricksConnectionStatus> {
  return authenticatedJson<DatabricksConnectionStatus>(
    '/api/integrations/databricks/status',
    { method: 'GET' },
  )
}
