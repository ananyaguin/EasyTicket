import { formatSubmitted } from './intentions'

const statusLabels = {
  ACTIVE: 'Active',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
}

export const searchNotice = 'Saved search — a request for matching information, not a confirmed seat.'

export function statusLabel(status) {
  return statusLabels[status] || status
}

export function countsFor(searches) {
  return {
    total: searches.length,
    active: searches.filter((item) => item.status === 'ACTIVE').length,
    cancelled: searches.filter((item) => item.status === 'CANCELLED').length,
    expired: searches.filter((item) => item.status === 'EXPIRED').length,
  }
}

export { formatSubmitted }
