import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Button from '../../components/Button'
import ConfirmationModal from '../../components/ConfirmationModal'
import EmptyState from '../../components/EmptyState'
import LoadingState from '../../components/LoadingState'
import StatusBadge from '../../components/StatusBadge'
import api, { apiError } from '../../services/api'
import { formatSubmitted, searchNotice, statusLabel } from '../../utils/searches'

function Fact({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink">{value || '—'}</p>
    </div>
  )
}

export default function SearchDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const [search, setSearch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [missing, setMissing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [notice, setNotice] = useState(location.state?.saved ? 'Your search was saved.' : '')
  const [requestId, setRequestId] = useState(id)

  if (requestId !== id) {
    setRequestId(id)
    setSearch(null)
    setLoading(true)
    setError('')
    setMissing(false)
    setNotice('')
  }

  useEffect(() => {
    let active = true
    api.get(`/api/seeker/searches/${id}`)
      .then((response) => {
        if (active) setSearch(response.data)
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError.response?.status === 404) setMissing(true)
        else setError(apiError(requestError, 'Could not load this search.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  async function cancel() {
    setCancelling(true)
    setError('')
    try {
      const response = await api.patch(`/api/seeker/searches/${id}/cancel`)
      setSearch(response.data)
      setNotice('This search is cancelled. The record is kept.')
      setConfirming(false)
    } catch (requestError) {
      setError(apiError(requestError, 'The search was not cancelled.'))
      setConfirming(false)
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <LoadingState label="Loading search" />
  if (missing) {
    return (
      <EmptyState
        title="Search not found"
        description="This search is not on your account."
        action={<Button to="/seeker/searches">Back to my searches</Button>}
      />
    )
  }
  if (!search) {
    return (
      <div className="rounded-2xl border border-line bg-white p-5">
        <p className="text-sm text-danger">{error || 'Could not load this search.'}</p>
        <Button className="mt-4" to="/seeker/searches">Back to my searches</Button>
      </div>
    )
  }

  return (
    <div>
      <Link to="/seeker/searches" className="text-sm font-medium text-accent">Back to my searches</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-navy">{search.originStation} → {search.destinationStation}</h1>
        <StatusBadge status={statusLabel(search.status)} />
      </div>
      <p className="mt-3 text-sm text-muted">{searchNotice}</p>
      {notice && <p className="mt-3 rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink">{notice}</p>}
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      <section className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <h2 className="text-lg font-semibold text-navy">Search details</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Your name, phone number, and email are not shown on this record. Contributor contact details are not included.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Fact label="From" value={search.originStation} />
          <Fact label="To" value={search.destinationStation} />
          <Fact label="Journey date" value={search.journeyDate} />
          <Fact label="Travel class" value={search.travelClass} />
          <Fact label="Status" value={statusLabel(search.status)} />
          <Fact label="Submitted" value={formatSubmitted(search.createdAt)} />
          <Fact label="Updated" value={formatSubmitted(search.updatedAt)} />
        </div>
        {search.status === 'ACTIVE' && (
          <Button className="mt-5" variant="outline" onClick={() => setConfirming(true)}>Cancel search</Button>
        )}
      </section>
      <section className="mt-4 rounded-2xl bg-navy p-5 text-white">
        <h2 className="text-lg font-semibold">Official booking</h2>
        <p className="mt-2 text-sm leading-6 text-white/75">
          This search only asks for matching information later. It does not reserve a seat. Check the train on an authorised railway booking channel.
        </p>
      </section>
      <ConfirmationModal
        open={confirming}
        title="Cancel this search?"
        confirmLabel={cancelling ? 'Cancelling' : 'Cancel search'}
        cancelLabel="Keep it"
        onClose={() => setConfirming(false)}
        onConfirm={cancel}
      >
        The record stays on your account with a cancelled status. This does not change a railway booking.
      </ConfirmationModal>
    </div>
  )
}
