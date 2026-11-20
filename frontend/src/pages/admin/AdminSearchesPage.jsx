import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button'
import DataTable from '../../components/DataTable'
import EmptyState from '../../components/EmptyState'
import Input from '../../components/Input'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import Select from '../../components/Select'
import StatusBadge from '../../components/StatusBadge'
import api, { apiError } from '../../services/api'
import { formatSubmitted, statusLabel } from '../../utils/searches'

const statuses = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'CANCELLED', label: 'Cancelled' },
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

export default function AdminSearchesPage() {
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

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/admin/searches', { params: { q: query || undefined, status: status || undefined, page, size: 10 } })
      .then((response) => setResult(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load searches.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/admin/searches', { params: { q: query || undefined, status: status || undefined, page, size: 10 } })
      .then((response) => {
        if (active) setResult(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load searches.'))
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
    api.get(`/api/admin/searches/${id}`)
      .then((response) => setSelected(response.data))
      .catch((requestError) => setDetailError(apiError(requestError, 'Could not load that search.')))
  }

  return (
    <div>
      <PageHeader title="Journey searches" description="Read a saved search by route. Ownership stays with the seeker, and contact details are not shown." />
      <form
        className="mt-5 grid gap-3 sm:grid-cols-[1fr_180px_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          setPage(0)
          setQuery(draftQuery.trim())
          setStatus(draftStatus)
        }}
      >
        <Input label="Route" name="q" value={draftQuery} onChange={(event) => setDraftQuery(event.target.value)} placeholder="Origin or destination" />
        <Select label="Status" name="status" value={draftStatus} onChange={(event) => setDraftStatus(event.target.value)} placeholder="All statuses" options={statuses} />
        <div className="sm:pt-7"><Button type="submit">Apply</Button></div>
      </form>
      {loading && <div className="mt-5"><LoadingState label="Loading searches" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {!loading && !error && result?.items.length === 0 && (
        <div className="mt-5"><EmptyState title="No searches match" description="Try another station or status." /></div>
      )}
      {!loading && !error && result?.items.length > 0 && (
        <>
          <div className="mt-5">
            <DataTable
              caption="Journey searches"
              columns={[
                { key: 'route', header: 'Route', cell: (row) => `${row.originStation} → ${row.destinationStation}` },
                { key: 'date', header: 'Date', cell: (row) => row.journeyDate },
                { key: 'class', header: 'Class', cell: (row) => row.travelClass },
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
          <p className="mt-2 text-sm text-muted">A saved search asks for matching information. It does not reserve a seat.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Fact label="Status" value={statusLabel(selected.status)} />
            <Fact label="Seeker" value={<Link className="text-accent" to={`/admin/users/${selected.seekerId}`}>User {selected.seekerId}</Link>} />
            <Fact label="Journey date" value={selected.journeyDate} />
            <Fact label="Travel class" value={selected.travelClass} />
            <Fact label="Submitted" value={formatSubmitted(selected.createdAt)} />
          </div>
        </section>
      )}
    </div>
  )
}
