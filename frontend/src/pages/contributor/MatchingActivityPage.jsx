import { useEffect, useState } from 'react'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import api, { apiError } from '../../services/api'
import { matchNotice } from '../../utils/matches'

export default function MatchingActivityPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/contributor/matches')
      .then((response) => setRows(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load matching activity.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/contributor/matches')
      .then((response) => {
        if (active) setRows(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load matching activity.'))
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
      <PageHeader title="Matching activity" description={matchNotice} />
      {loading && <div className="mt-5"><LoadingState label="Loading matching activity" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {!loading && !error && rows.length === 0 && (
        <div className="mt-5">
          <EmptyState
            title="No active intentions"
            description="Potential seeker interest is counted against active intentions whose journey date is still open."
            action={<Button to="/contributor/intentions/new">Submit cancellation intention</Button>}
          />
        </div>
      )}
      {!loading && !error && rows.length > 0 && (
        <div className="mt-5 space-y-4">
          {rows.map((row) => (
            <article key={row.intentionId} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-navy">{row.originStation} → {row.destinationStation}</h2>
                  <p className="mt-1 text-sm text-muted">{row.journeyDate} · {row.travelClass} · Train {row.trainNumber}</p>
                </div>
                <p className="text-sm font-semibold text-navy">{row.matchCount} potential {row.matchCount === 1 ? 'match' : 'matches'}</p>
              </div>
              <p className="mt-3 text-xs text-muted">{matchNotice} Seeker names and contact details are not shown.</p>
              <div className="mt-4 flex justify-end border-t border-line pt-4">
                <Button variant="outline" to={`/contributor/journeys/${row.intentionId}`}>View intention</Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
