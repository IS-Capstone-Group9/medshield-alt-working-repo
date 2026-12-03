import { ApiRequestError } from './api-client'

/**
 * Plain-language reason for an unavailable dashboard. Constant strings only (safe for innerHTML).
 * No category ever leads to substitute values: every case keeps charts and values unavailable.
 */
export function unavailableExplanation(error: unknown): { category?: string; message: string } {
  if (!(error instanceof ApiRequestError)) return { message: 'Source data could not be loaded. Charts and values are unavailable.' }
  if (error.code === 'REQUEST_TIMEOUT')
    return { category: 'timeout', message: 'The analytical source did not answer in time. The warehouse may still be starting or the network connection may be unstable. Charts and values are unavailable.' }
  switch (error.failureCategory) {
    case 'source_integrity':
      return { category: 'source_integrity', message: 'The source failed a required integrity check, so no values are shown. Retrying will not help until an administrator reviews the source.' }
    case 'network':
      return { category: 'network', message: 'The gateway could not connect to the analytical source (network problem). Charts and values are unavailable.' }
    case 'deadline':
    case 'queue':
      return { category: error.failureCategory, message: 'The analytical source was too busy or too slow to answer in time. Charts and values are unavailable.' }
    case 'configuration':
      return { category: 'configuration', message: 'The gateway is not configured for the analytical source. Charts and values are unavailable.' }
    default:
      return { category: error.failureCategory, message: 'Source data could not be loaded. Charts and values are unavailable.' }
  }
}
