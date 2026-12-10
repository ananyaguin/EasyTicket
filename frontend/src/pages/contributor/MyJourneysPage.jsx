import { useEffect, useState } from 'react'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import JourneyCard from '../../components/JourneyCard'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import api, { apiError } from '../../services/api'
import { seatNotice, toCard } from '../../utils/intentions'

export default function MyJourneysPage() {
  const [intentions, setIntentions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/contributor/intentions')
      .then((response) => setIntentions(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load your journeys.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/contributor/intentions')
      .then((response) => {
        if (active) setIntentions(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load your journeys.'))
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
      <PageHeader title="My cancellation intentions" description={seatNotice} />
      {loading && <div className="mt-5"><LoadingState label="Loading your journeys" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-card p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {!loading && !error && intentions.length === 0 && (
        <div className="mt-5">
          <EmptyState
            title="No intentions yet"
            description="Submit a cancellation intention when you can no longer take a journey."
            action={<Button to="/contributor/intentions/new">Submit cancellation intention</Button>}
          />
        </div>
      )}
      {!loading && !error && intentions.length > 0 && (
        <div className="mt-5 space-y-4">
          {intentions.map((intention) => (
            <JourneyCard key={intention.id} journey={toCard(intention)} />
          ))}
        </div>
      )}
    </div>
  )
}
