import { useEffect, useState } from 'react'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import api, { apiError } from '../../services/api'
import { matchNotice, statusLabel } from '../../utils/matches'

export default function MatchesPage() {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/seeker/matches')
      .then((response) => setMatches(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load matches.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/seeker/matches')
      .then((response) => {
        if (active) setMatches(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load matches.'))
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
      <PageHeader title="Matches" description={matchNotice} />
      {loading && <div className="mt-5"><LoadingState label="Loading matches" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {!loading && !error && matches.length === 0 && (
        <div className="mt-5">
          <EmptyState
            title="No potential matches"
            description="When an active cancellation intention fits one of your active searches, it will appear here."
            action={<Button to="/seeker/search">New search</Button>}
          />
        </div>
      )}
      {!loading && !error && matches.length > 0 && (
        <div className="mt-5 space-y-4">
          {matches.map((match) => (
            <article key={match.id} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-navy">{match.originStation} → {match.destinationStation}</h2>
                  <p className="mt-1 text-sm text-muted">{match.journeyDate} · {match.travelClass}</p>
                </div>
                <StatusBadge status={statusLabel(match.status)} />
              </div>
              <p className="mt-3 text-xs text-muted">{matchNotice}</p>
              <div className="mt-4 flex justify-end border-t border-line pt-4">
                <Button variant="outline" to={`/seeker/matches/${match.id}`}>View Details</Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
