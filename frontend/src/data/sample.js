// Presentation data for layout previews. Not live railway information.

export const sampleJourneys = [
  {
    id: 'sample-12951',
    trainName: 'Mumbai Rajdhani',
    trainNumber: '12951',
    from: 'Mumbai Central',
    fromCode: 'MMCT',
    to: 'New Delhi',
    toCode: 'NDLS',
    date: '2026-12-18',
    depart: '17:05',
    arrive: '08:35',
    duration: '15h 30m',
    durationMinutes: 930,
    travelClass: 'AC 3 Tier',
    status: 'Intention noted',
    ticketStatus: 'Cancellation planned',
    reason: 'Change of plans',
  },
  {
    id: 'sample-12302',
    trainName: 'Howrah Rajdhani',
    trainNumber: '12302',
    from: 'New Delhi',
    fromCode: 'NDLS',
    to: 'Howrah',
    toCode: 'HWH',
    date: '2026-12-18',
    depart: '16:55',
    arrive: '10:05',
    duration: '17h 10m',
    durationMinutes: 1030,
    travelClass: 'AC 2 Tier',
    status: 'Under review',
    ticketStatus: 'Yet to cancel with the railway',
    reason: 'Date change',
  },
  {
    id: 'sample-12658',
    trainName: 'Bengaluru Mail',
    trainNumber: '12658',
    from: 'Bengaluru City',
    fromCode: 'SBC',
    to: 'Chennai Central',
    toCode: 'MAS',
    date: '2026-12-20',
    depart: '23:15',
    arrive: '05:05',
    duration: '5h 50m',
    durationMinutes: 350,
    travelClass: 'Sleeper',
    status: 'Intention noted',
    ticketStatus: 'Cancellation planned',
    reason: 'Travel no longer needed',
  },
  {
    id: 'sample-12007',
    trainName: 'Shatabdi Express',
    trainNumber: '12007',
    from: 'Chennai Central',
    fromCode: 'MAS',
    to: 'Bengaluru City',
    toCode: 'SBC',
    date: '2026-12-19',
    depart: '06:00',
    arrive: '',
    duration: '',
    durationMinutes: 9999,
    travelClass: 'Chair Car',
    status: 'Closed',
    ticketStatus: 'Already cancelled with the railway',
    reason: 'Change of plans',
  },
  {
    id: 'sample-12902',
    trainName: 'Gujarat Mail',
    trainNumber: '12902',
    from: 'Ahmedabad',
    fromCode: 'ADI',
    to: 'Mumbai Central',
    toCode: 'MMCT',
    date: '2026-12-21',
    depart: '22:00',
    arrive: '06:40',
    duration: '8h 40m',
    durationMinutes: 520,
    travelClass: 'AC 3 Tier',
    status: 'Intention noted',
    ticketStatus: 'Cancellation planned',
    reason: 'Other',
  },
  {
    id: 'sample-12301',
    trainName: 'Rajdhani Express',
    trainNumber: '12301',
    from: 'Howrah',
    fromCode: 'HWH',
    to: 'New Delhi',
    toCode: 'NDLS',
    date: '2026-12-18',
    depart: '14:05',
    arrive: '10:00',
    duration: '19h 55m',
    durationMinutes: 1195,
    travelClass: 'AC First',
    status: 'Under review',
    ticketStatus: 'Yet to cancel with the railway',
    reason: 'Date change',
  },
]

export const contributorJourneys = sampleJourneys.slice(0, 4)

export const sampleSearches = [
  { id: 'search-1', from: 'Mumbai Central', to: 'New Delhi', date: '2026-12-18', travelClass: 'AC 3 Tier', passengers: '1' },
  { id: 'search-2', from: 'Bengaluru City', to: 'Chennai Central', date: '2026-12-20', travelClass: 'Sleeper', passengers: '2' },
  { id: 'search-3', from: 'Howrah', to: 'New Delhi', date: '2026-12-18', travelClass: 'AC First', passengers: '1' },
]

export const sampleRequests = [
  { id: 'request-1', route: 'Mumbai Central → New Delhi', date: '2026-12-18', travelClass: 'AC 3 Tier', status: 'Request noted', seat: 'No' },
  { id: 'request-2', route: 'New Delhi → Howrah', date: '2026-12-18', travelClass: 'AC 2 Tier', status: 'Under review', seat: 'No' },
  { id: 'request-3', route: 'Ahmedabad → Mumbai Central', date: '2026-12-21', travelClass: 'AC 3 Tier', status: 'Closed', seat: 'No' },
]

export const sampleNotifications = [
  { id: 'note-1', category: 'Matches', title: 'A sample match was recorded', body: 'A cancellation intention overlaps a sample search for Mumbai Central to New Delhi.', time: '2 hours ago', unread: true },
  { id: 'note-2', category: 'Requests', title: 'Availability request noted', body: 'This preview request does not reserve a seat or contact a contributor.', time: 'Yesterday', unread: true },
  { id: 'note-3', category: 'Account', title: 'Preview profile is ready', body: 'Account details stay on this device until sign-in is connected.', time: '2 days ago', unread: false },
  { id: 'note-4', category: 'Matches', title: 'Intention status changed in the sample', body: 'One sample intention moved to under review. It is still not a confirmed seat.', time: '3 days ago', unread: false },
]

export const sampleUsers = [
  { id: 'user-1', label: 'Contributor sample 1', role: 'Contributor', status: 'Preview' },
  { id: 'user-2', label: 'Contributor sample 2', role: 'Contributor', status: 'Preview' },
  { id: 'user-3', label: 'Seeker sample 1', role: 'Seeker', status: 'Preview' },
  { id: 'user-4', label: 'Seeker sample 2', role: 'Seeker', status: 'Preview' },
]

export const sampleActivity = [
  { id: 'act-1', when: 'Today, 09:40', event: 'Sample intention submitted', area: 'Contributor' },
  { id: 'act-2', when: 'Today, 08:15', event: 'Sample route searched', area: 'Seeker' },
  { id: 'act-3', when: 'Yesterday', event: 'Sample match opened', area: 'Matching' },
  { id: 'act-4', when: 'Yesterday', event: 'Sample request noted', area: 'Requests' },
]

export const contributorStats = {
  submitted: contributorJourneys.length,
  active: contributorJourneys.filter((journey) => journey.status !== 'Closed').length,
  matching: contributorJourneys.filter((journey) => journey.status === 'Under review').length,
}

export const adminStats = [
  { label: 'Total users', value: '128', hint: 'Sample figure' },
  { label: 'Contributors', value: '74', hint: 'Sample figure' },
  { label: 'Seekers', value: '54', hint: 'Sample figure' },
  { label: 'Cancellation intentions', value: '46', hint: 'Sample figure' },
  { label: 'Search activity', value: '210', hint: 'Sample figure' },
  { label: 'Matching activity', value: '18', hint: 'Sample figure' },
  { label: 'Pending requests', value: '7', hint: 'Sample figure' },
]

export function findJourney(id) {
  return sampleJourneys.find((journey) => journey.id === id)
}

export function filterJourneys(journeys, query) {
  const from = query.from.trim().toLowerCase()
  const to = query.to.trim().toLowerCase()
  return journeys.filter((journey) => {
    const fromMatch = !from || journey.from.toLowerCase().includes(from) || journey.fromCode.toLowerCase().includes(from)
    const toMatch = !to || journey.to.toLowerCase().includes(to) || journey.toCode.toLowerCase().includes(to)
    const dateMatch = !query.date || journey.date === query.date
    return fromMatch && toMatch && dateMatch
  })
}

export function sortJourneys(journeys, sort) {
  const copy = [...journeys]
  if (sort === 'duration') {
    copy.sort((a, b) => a.durationMinutes - b.durationMinutes)
    return copy
  }
  if (sort === 'name') {
    copy.sort((a, b) => a.trainName.localeCompare(b.trainName))
    return copy
  }
  copy.sort((a, b) => a.depart.localeCompare(b.depart))
  return copy
}
