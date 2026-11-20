import { useEffect, useState } from 'react'
import Button from '../../components/Button'
import DataTable from '../../components/DataTable'
import EmptyState from '../../components/EmptyState'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import api, { apiError } from '../../services/api'
import { formatSubmitted } from '../../utils/intentions'

const actionLabels = {
  USER_ENABLED: 'User enabled',
  USER_DISABLED: 'User disabled',
  INTENTION_WITHDRAWN: 'Intention withdrawn',
  INTENTION_RESTORED: 'Intention restored',
}

export default function AdminAuditPage() {
  const [page, setPage] = useState(0)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/admin/audit-logs', { params: { page, size: 20 } })
      .then((response) => setResult(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load the audit log.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/admin/audit-logs', { params: { page, size: 20 } })
      .then((response) => {
        if (active) setResult(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load the audit log.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [page])

  return (
    <div>
      <PageHeader title="Audit log" description="Administrative changes are recorded here and cannot be edited or deleted from the application." />
      {loading && <div className="mt-5"><LoadingState label="Loading audit log" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {!loading && !error && result?.items.length === 0 && (
        <div className="mt-5"><EmptyState title="No audit records yet" description="Enabling an account or moderating an intention writes a record here." /></div>
      )}
      {!loading && !error && result?.items.length > 0 && (
        <>
          <div className="mt-5">
            <DataTable
              caption="Administrative audit log"
              columns={[
                { key: 'when', header: 'When', cell: (row) => formatSubmitted(row.createdAt) },
                { key: 'action', header: 'Action', cell: (row) => actionLabels[row.actionType] || row.actionType },
                { key: 'target', header: 'Target', cell: (row) => `${row.targetType} ${row.targetId}` },
                { key: 'admin', header: 'Admin', cell: (row) => `User ${row.adminId}` },
                { key: 'reason', header: 'Reason', cell: (row) => row.reason },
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
    </div>
  )
}
