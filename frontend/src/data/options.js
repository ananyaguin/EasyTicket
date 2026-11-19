export const travelClasses = [
  'Sleeper',
  'AC 3 Tier',
  'AC 2 Tier',
  'AC First',
  'Chair Car',
]

export const ticketStatuses = [
  'Cancellation planned',
  'Yet to cancel with the railway',
  'Already cancelled with the railway',
]

export const cancellationReasons = [
  'Change of plans',
  'Travel no longer needed',
  'Date change',
  'Other',
]

export const departureWindows = [
  { id: 'morning', label: 'Morning', hint: 'Before 12:00' },
  { id: 'afternoon', label: 'Afternoon', hint: '12:00–17:00' },
  { id: 'evening', label: 'Evening', hint: '17:00–21:00' },
  { id: 'night', label: 'Night', hint: 'After 21:00' },
]

export const passengerOptions = ['1', '2', '3', '4', '5', '6']

export function departureWindowFor(time) {
  const hour = Number(String(time).slice(0, 2))
  if (Number.isNaN(hour)) return ''
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  if (hour < 21) return 'evening'
  return 'night'
}

export function toOptions(values) {
  return values.map((value) => ({ value, label: value }))
}
