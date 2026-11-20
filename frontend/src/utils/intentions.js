const statusLabels = {
  ACTIVE: 'Active',
  WITHDRAWN: 'Withdrawn',
  EXPIRED: 'Expired',
}

export const seatNotice = 'Cancellation intention — not a confirmed seat.'

export function statusLabel(status) {
  return statusLabels[status] || status
}

export function toCard(intention) {
  return {
    id: intention.id,
    trainName: intention.trainName || 'Train name not provided',
    trainNumber: intention.trainNumber || '—',
    status: statusLabel(intention.status),
    depart: '',
    from: intention.originStation,
    fromCode: '',
    arrive: '',
    to: intention.destinationStation,
    toCode: '',
    duration: '',
    date: intention.journeyDate,
    travelClass: intention.travelClass,
    submittedAt: formatSubmitted(intention.createdAt),
    notice: seatNotice,
    detailsTo: `/contributor/journeys/${intention.id}`,
  }
}

export function formatSubmitted(value) {
  if (!value) return ''
  return String(value).replace('T', ' ').slice(0, 16)
}

export function countsFor(intentions) {
  return {
    total: intentions.length,
    active: intentions.filter((item) => item.status === 'ACTIVE').length,
    withdrawn: intentions.filter((item) => item.status === 'WITHDRAWN').length,
    expired: intentions.filter((item) => item.status === 'EXPIRED').length,
  }
}
