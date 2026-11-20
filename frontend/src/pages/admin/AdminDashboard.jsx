import { useEffect, useState } from 'react'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import Button from '../../components/Button'
import api, { apiError } from '../../services/api'

const stats = [
  ['totalUsers', 'Total users', 'Registered accounts'],
  ['contributors', 'Contributors', 'Role count'],
  ['seekers', 'Seekers', 'Role count'],
  ['activeIntentions', 'Active intentions', 'Journey date still ahead'],
  ['withdrawnIntentions', 'Withdrawn intentions', 'Kept, not deleted'],
  ['expiredIntentions', 'Expired intentions', 'Journey date has passed'],
  ['activeSearches', 'Active searches', 'Journey date still open'],
  ['cancelledSearches', 'Cancelled searches', 'Kept, not deleted'],
  ['expiredSearches', 'Expired searches', 'Journey date has passed'],
  ['totalNotifications', 'Notifications', 'Stored in-app notices'],
  ['potentialMatches', 'Potential matches', 'Not confirmed seats'],
]

export default function AdminDashboard() {
  const [counts, setCounts] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/admin/stats')
      .then((response) => setCounts(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load the dashboard.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/admin/stats')
      .then((response) => {
        if (active) setCounts(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load the dashboard.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <PageHeader
        title="Admin overview"
        description="These counts come from the database. A potential match is an overlap between an active intention and an active search, not a confirmed seat."
      />
      {loading && <div className="mt-5"><LoadingState label="Loading statistics" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {counts && !error && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(([key, label, hint]) => (
            <StatCard key={key} label={label} value={String(counts[key])} hint={hint} />
          ))}
        </div>
      )}
    </div>
  )
}
