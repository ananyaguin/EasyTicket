import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Button from '../../components/Button'
import ConfirmationModal from '../../components/ConfirmationModal'
import EmptyState from '../../components/EmptyState'
import LoadingState from '../../components/LoadingState'
import StatusBadge from '../../components/StatusBadge'
import api, { apiError } from '../../services/api'
import { formatSubmitted, seatNotice, statusLabel } from '../../utils/intentions'
import { matchNotice } from '../../utils/matches'

function Fact({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink">{value || '—'}</p>
    </div>
  )
}

export default function IntentionDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const [intention, setIntention] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [missing, setMissing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [withdrawing, setWithdrawing] = useState(false)
  const [notice, setNotice] = useState(location.state?.saved ? 'Your intention was saved.' : '')
  const [overlap, setOverlap] = useState(null)
  const [overlapError, setOverlapError] = useState('')
  const [requestId, setRequestId] = useState(id)

  if (requestId !== id) {
    setRequestId(id)
    setIntention(null)
    setLoading(true)
    setError('')
    setMissing(false)
    setNotice('')
    setOverlap(null)
    setOverlapError('')
  }

  useEffect(() => {
    let active = true
    api.get(`/api/contributor/intentions/${id}`)
      .then((response) => {
        if (active) setIntention(response.data)
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError.response?.status === 404) setMissing(true)
        else setError(apiError(requestError, 'Could not load this intention.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  function loadOverlap() {
    setOverlap(null)
    setOverlapError('')
    api.get('/api/contributor/matches')
      .then((response) => {
        const list = Array.isArray(response.data) ? response.data : []
        const row = list.find((item) => String(item.intentionId) === String(id))
        setOverlap(row ? row.matchCount : 0)
      })
      .catch((requestError) => setOverlapError(apiError(requestError, 'Could not load overlap counts.')))
  }

  useEffect(() => {
    let active = true
    api.get('/api/contributor/matches')
      .then((response) => {
        if (!active) return
        const list = Array.isArray(response.data) ? response.data : []
        const row = list.find((item) => String(item.intentionId) === String(id))
        setOverlap(row ? row.matchCount : 0)
      })
      .catch((requestError) => {
        if (active) setOverlapError(apiError(requestError, 'Could not load overlap counts.'))
      })
    return () => {
      active = false
    }
  }, [id])

  async function withdraw() {
    setWithdrawing(true)
    setError('')
    try {
      const response = await api.patch(`/api/contributor/intentions/${id}/withdraw`)
      setIntention(response.data)
      setNotice('This intention is withdrawn. The record is kept.')
      setConfirming(false)
      setOverlap(0)
    } catch (requestError) {
      setError(apiError(requestError, 'The intention was not withdrawn.'))
      setConfirming(false)
    } finally {
      setWithdrawing(false)
    }
  }

  if (loading) return <LoadingState label="Loading intention" />
  if (missing) {
    return (
      <EmptyState
        title="Intention not found"
        description="This intention is not on your account."
        action={<Button to="/contributor/journeys">Back to my journeys</Button>}
      />
    )
  }
  if (!intention) {
    return (
      <div className="rounded-2xl border border-line bg-card p-5">
        <p className="text-sm text-danger">{error || 'Could not load this intention.'}</p>
        <Button className="mt-4" to="/contributor/journeys">Back to my journeys</Button>
      </div>
    )
  }

  return (
    <div>
      <Link to="/contributor/journeys" className="text-sm font-medium text-accent">Back to my journeys</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink">{intention.trainName || 'Train name not provided'}</h1>
          <p className="mt-1 text-sm text-muted">Train {intention.trainNumber}</p>
        </div>
        <StatusBadge status={statusLabel(intention.status)} />
      </div>
      <p className="mt-3 text-sm text-muted">{seatNotice}</p>
      {notice && <p className="mt-3 rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink">{notice}</p>}
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      <section className="mt-4 rounded-2xl border border-line bg-card p-5 shadow-card">
        <h2 className="text-lg font-semibold text-ink">Journey details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Fact label="From" value={intention.originStation} />
          <Fact label="To" value={intention.destinationStation} />
          <Fact label="Journey date" value={intention.journeyDate} />
          <Fact label="Travel class" value={intention.travelClass} />
          <Fact label="Train number" value={intention.trainNumber} />
          <Fact label="Train name" value={intention.trainName} />
          <Fact label="Submitted" value={formatSubmitted(intention.createdAt)} />
          <Fact label="Updated" value={formatSubmitted(intention.updatedAt)} />
        </div>
      </section>
      <section className="mt-4 rounded-2xl border border-line bg-card p-5 shadow-card">
        <h2 className="text-lg font-semibold text-ink">What you recorded</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Your name, phone number, and email are not shown on this record.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Fact label="Ticket status" value={intention.ticketStatus} />
          <Fact label="Cancellation reason" value={intention.cancellationReason} />
          <Fact label="Intent status" value={statusLabel(intention.status)} />
        </div>
        {intention.status === 'ACTIVE' && (
          <Button className="mt-5" variant="outline" onClick={() => setConfirming(true)}>Withdraw intention</Button>
        )}
      </section>
      <section className="mt-4 rounded-2xl border border-line bg-card p-5 shadow-card">
        <h2 className="text-lg font-semibold text-ink">Saved searches that overlap</h2>
        {overlapError && (
          <div className="mt-3">
            <p className="text-sm text-danger">{overlapError}</p>
            <Button className="mt-4" onClick={loadOverlap}>Try again</Button>
          </div>
        )}
        {!overlapError && overlap === null && <p className="mt-2 text-sm text-muted">Checking overlap…</p>}
        {!overlapError && overlap !== null && (
          <p className="mt-2 text-sm leading-6 text-muted">
            {overlap === 0
              ? 'No active saved searches overlap this intention yet.'
              : `${overlap} saved search${overlap === 1 ? '' : 'es'} overlap${overlap === 1 ? 's' : ''} this intention. Seeker names are not shown.`}
            {' '}{matchNotice}
          </p>
        )}
      </section>
      <section className="mt-4 rounded-2xl bg-navy p-5 text-white">
        <h2 className="text-lg font-semibold">Official booking</h2>
        <p className="mt-2 text-sm leading-6 text-white/75">
          Cancel or change the railway ticket on an authorised railway booking channel. EasyTicket only stores this intention. It does not cancel the ticket or confirm a seat.
        </p>
      </section>
      <ConfirmationModal
        open={confirming}
        title="Withdraw this intention?"
        confirmLabel={withdrawing ? 'Withdrawing' : 'Withdraw'}
        cancelLabel="Keep it"
        onClose={() => setConfirming(false)}
        onConfirm={withdraw}
      >
        The record stays on your account with a withdrawn status. This does not cancel a railway ticket.
      </ConfirmationModal>
    </div>
  )
}
