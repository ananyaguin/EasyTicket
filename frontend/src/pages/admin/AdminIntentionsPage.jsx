import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button'
import ConfirmationModal from '../../components/ConfirmationModal'
import DataTable from '../../components/DataTable'
import EmptyState from '../../components/EmptyState'
import Input from '../../components/Input'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import Select from '../../components/Select'
import StatusBadge from '../../components/StatusBadge'
import api, { apiError } from '../../services/api'
import { formatSubmitted, statusLabel } from '../../utils/intentions'

const statuses = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'WITHDRAWN', label: 'Withdrawn' },
  { value: 'EXPIRED', label: 'Expired' },
]

function Fact({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink">{value || '—'}</p>
    </div>
  )
}

export default function AdminIntentionsPage() {
  const [draftQuery, setDraftQuery] = useState('')
  const [draftStatus, setDraftStatus] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [detailError, setDetailError] = useState('')
  const [action, setAction] = useState('')
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')

  function load(nextPage = page) {
    setLoading(true)
    setError('')
    api.get('/api/admin/intentions', { params: { q: query || undefined, status: status || undefined, page: nextPage, size: 10 } })
      .then((response) => setResult(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load intentions.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/admin/intentions', { params: { q: query || undefined, status: status || undefined, page, size: 10 } })
      .then((response) => {
        if (active) setResult(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load intentions.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [query, status, page])

  function open(id) {
    setDetailError('')
    setNotice('')
    api.get(`/api/admin/intentions/${id}`)
      .then((response) => setSelected(response.data))
      .catch((requestError) => setDetailError(apiError(requestError, 'Could not load that intention.')))
  }

  async function moderate() {
    if (!reason.trim()) {
      setReasonError('A reason is required.')
      return
    }
    setSaving(true)
    setReasonError('')
    try {
      const response = await api.patch(`/api/admin/intentions/${selected.id}/${action}`, { reason: reason.trim() })
      setSelected(response.data)
      setAction('')
      setReason('')
      setNotice(response.data.status === 'WITHDRAWN' ? 'Intention withdrawn. The record is kept.' : 'Intention restored to active.')
      load()
    } catch (requestError) {
      setReasonError(apiError(requestError, 'Could not update that intention.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Cancellation intentions"
        description="Review intentions without contact details or ticket credentials. Withdrawing keeps the record and can be restored when an administrator made the withdrawal."
      />
      <form
        className="mt-5 grid gap-3 sm:grid-cols-[1fr_180px_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          setPage(0)
          setQuery(draftQuery.trim())
          setStatus(draftStatus)
        }}
      >
        <Input label="Search" name="q" value={draftQuery} onChange={(event) => setDraftQuery(event.target.value)} placeholder="Station, train number, or train name" />
        <Select label="Status" name="status" value={draftStatus} onChange={(event) => setDraftStatus(event.target.value)} placeholder="All statuses" options={statuses} />
        <div className="sm:pt-7"><Button type="submit">Apply</Button></div>
      </form>
      {loading && <div className="mt-5"><LoadingState label="Loading intentions" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={() => load()}>Try again</Button>
        </div>
      )}
      {!loading && !error && result?.items.length === 0 && (
        <div className="mt-5"><EmptyState title="No intentions match" description="Try another station, train, or status." /></div>
      )}
      {!loading && !error && result?.items.length > 0 && (
        <>
          <div className="mt-5">
            <DataTable
              caption="Cancellation intentions"
              columns={[
                { key: 'route', header: 'Route', cell: (row) => `${row.originStation} → ${row.destinationStation}` },
                { key: 'train', header: 'Train', cell: (row) => row.trainNumber },
                { key: 'date', header: 'Date', cell: (row) => row.journeyDate },
                { key: 'status', header: 'Status', cell: (row) => <StatusBadge status={statusLabel(row.status)} /> },
                { key: 'view', header: 'Details', cell: (row) => <button type="button" className="font-medium text-accent" onClick={() => open(row.id)}>View</button> },
              ]}
              rows={result.items}
            />
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm text-muted">Page {result.page + 1} of {Math.max(result.totalPages, 1)}</p>
            <div className="flex gap-2">
              <Button variant="outline" disabled={result.page === 0} onClick={() => setPage((current) => current - 1)}>Previous</Button>
              <Button variant="outline" disabled={result.page + 1 >= result.totalPages} onClick={() => setPage((current) => current + 1)}>Next</Button>
            </div>
          </div>
        </>
      )}
      {detailError && <p className="mt-4 text-sm text-danger">{detailError}</p>}
      {selected && (
        <section className="mt-5 rounded-2xl border border-line bg-white p-5">
          <h2 className="text-lg font-semibold text-navy">{selected.originStation} → {selected.destinationStation}</h2>
          {notice && <p className="mt-2 text-sm text-success">{notice}</p>}
          <p className="mt-2 text-sm text-muted">This is a cancellation intention, not a confirmed seat. Contributor contact details are not shown.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Fact label="Status" value={statusLabel(selected.status)} />
            <Fact label="Contributor" value={<Link className="text-accent" to={`/admin/users/${selected.contributorId}`}>User {selected.contributorId}</Link>} />
            <Fact label="Journey date" value={selected.journeyDate} />
            <Fact label="Travel class" value={selected.travelClass} />
            <Fact label="Train" value={`${selected.trainNumber}${selected.trainName ? ` · ${selected.trainName}` : ''}`} />
            <Fact label="Ticket status" value={selected.ticketStatus} />
            <Fact label="Cancellation reason" value={selected.cancellationReason} />
            <Fact label="Submitted" value={formatSubmitted(selected.createdAt)} />
          </div>
          {selected.status === 'ACTIVE' && (
            <Button className="mt-6" variant="outline" onClick={() => { setAction('withdraw'); setReason(''); setReasonError('') }}>Withdraw intention</Button>
          )}
          {selected.status === 'WITHDRAWN' && (
            <Button className="mt-6" variant="outline" onClick={() => { setAction('restore'); setReason(''); setReasonError('') }}>Restore intention</Button>
          )}
        </section>
      )}
      <ConfirmationModal
        open={Boolean(action)}
        title={action === 'restore' ? 'Restore this intention?' : 'Withdraw this intention?'}
        confirmLabel={saving ? 'Saving' : action === 'restore' ? 'Restore' : 'Withdraw'}
        confirmDisabled={saving}
        onClose={() => setAction('')}
        onConfirm={moderate}
      >
        <p>
          {action === 'restore'
            ? 'Restoring puts an administrator withdrawal back to active when the journey date is still ahead. A contributor’s own withdrawal cannot be restored.'
            : 'Withdrawing keeps the record, removes it from matching, and stores your reason in the audit log. It does not cancel a railway ticket.'}
        </p>
        <div className="mt-4">
          <Input label="Reason" name="reason" value={reason} onChange={(event) => setReason(event.target.value)} error={reasonError} />
        </div>
      </ConfirmationModal>
    </div>
  )
}
