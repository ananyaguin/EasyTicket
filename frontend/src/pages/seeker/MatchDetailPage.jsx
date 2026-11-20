import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import LoadingState from '../../components/LoadingState'
import StatusBadge from '../../components/StatusBadge'
import api, { apiError } from '../../services/api'
import { matchNotice, statusLabel } from '../../utils/matches'

function Fact({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink">{value || '—'}</p>
    </div>
  )
}

export default function MatchDetailPage() {
  const { id } = useParams()
  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [missing, setMissing] = useState(false)
  const [requestId, setRequestId] = useState(id)

  if (requestId !== id) {
    setRequestId(id)
    setMatch(null)
    setLoading(true)
    setError('')
    setMissing(false)
  }

  useEffect(() => {
    let active = true
    api.get(`/api/seeker/matches/${id}`)
      .then((response) => {
        if (active) setMatch(response.data)
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError.response?.status === 404) setMissing(true)
        else setError(apiError(requestError, 'Could not load this match.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  if (loading) return <LoadingState label="Loading match" />
  if (missing) {
    return (
      <EmptyState
        title="Match not found"
        description="This match is not on your account, or the intention and search no longer line up."
        action={<Button to="/seeker/matches">Back to matches</Button>}
      />
    )
  }
  if (!match) {
    return (
      <div className="rounded-2xl border border-line bg-white p-5">
        <p className="text-sm text-danger">{error || 'Could not load this match.'}</p>
        <Button className="mt-4" to="/seeker/matches">Back to matches</Button>
      </div>
    )
  }

  return (
    <div>
      <Link to="/seeker/matches" className="text-sm font-medium text-accent">Back to matches</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-navy">{match.originStation} → {match.destinationStation}</h1>
        <StatusBadge status={statusLabel(match.status)} />
      </div>
      <p className="mt-3 text-sm text-muted">{matchNotice}</p>
      <section className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <h2 className="text-lg font-semibold text-navy">Journey recorded by a contributor</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Names, phone numbers, and email addresses are not shown. This is a cancellation intention, not a seat you can take over.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Fact label="From" value={match.originStation} />
          <Fact label="To" value={match.destinationStation} />
          <Fact label="Journey date" value={match.journeyDate} />
          <Fact label="Travel class" value={match.travelClass} />
          <Fact label="Train number" value={match.trainNumber} />
          <Fact label="Train name" value={match.trainName} />
          <Fact label="Ticket status" value={match.ticketStatus} />
          <Fact label="Cancellation reason" value={match.cancellationReason} />
          <Fact label="Match status" value={statusLabel(match.status)} />
        </div>
      </section>
      <section className="mt-4 rounded-2xl bg-navy p-5 text-white">
        <h2 className="text-lg font-semibold">Official booking</h2>
        <p className="mt-2 text-sm leading-6 text-white/75">
          Check whether a seat is actually free on an authorised railway booking channel. EasyTicket does not reserve, transfer, or sell the ticket.
        </p>
      </section>
    </div>
  )
}
