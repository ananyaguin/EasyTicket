export const matchNotice = 'Potential cancellation match — not confirmed seat availability. This is not a seat you can take over.'

export function stationIncludes(station, query) {
  const needle = String(query || '').trim().toLowerCase()
  if (!needle) return true
  return String(station || '').trim().toLowerCase().includes(needle)
}

export function opportunityMatches(item, query) {
  if (!stationIncludes(item.originStation, query.from)) return false
  if (!stationIncludes(item.destinationStation, query.to)) return false
  if (query.date && item.journeyDate !== query.date) return false
  if (query.travelClass && item.travelClass !== query.travelClass) return false
  return true
}

export function statusLabel(status) {
  return status === 'POTENTIAL' ? 'Potential' : status
}
