import { useEffect, useState } from 'react'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import LoadingState from '../../components/LoadingState'
import OpportunityCard from '../../components/OpportunityCard'
import PageHeader from '../../components/PageHeader'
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
      <PageHeader title="Match activity" description={`${matchNotice} Railway reservation charts are not shown here.`} />
      {loading && <div className="mt-5"><LoadingState label="Loading matches" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-card p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {!loading && !error && matches.length === 0 && (
        <div className="mt-5">
          <EmptyState
            title="No potential matches"
            description="When an active cancellation intention fits one of your active searches, it will appear here."
            action={<Button to="/seeker/discover">Discover opportunities</Button>}
          />
        </div>
      )}
      {!loading && !error && matches.length > 0 && (
        <div className="mt-5 space-y-4">
          {matches.map((match) => (
            <OpportunityCard
              key={match.id}
              origin={match.originStation}
              destination={match.destinationStation}
              date={match.journeyDate}
              travelClass={match.travelClass}
              trainNumber={match.trainNumber}
              trainName={match.trainName}
              badge={statusLabel(match.status)}
              note={`${match.ticketStatus || 'Intention recorded'}. ${matchNotice}`}
              updated="Loaded when you opened this page. Not a railway chart."
              to={`/seeker/matches/${match.id}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
