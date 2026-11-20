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

const roles = [
  { value: 'CONTRIBUTOR', label: 'Contributor' },
  { value: 'SEEKER', label: 'Seeker' },
  { value: 'ADMIN', label: 'Admin' },
]

export default function AdminUsersPage() {
  const [draftQuery, setDraftQuery] = useState('')
  const [draftRole, setDraftRole] = useState('')
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(0)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load(nextPage = page, nextQuery = query, nextRole = role) {
    setLoading(true)
    setError('')
    api.get('/api/admin/users', { params: { q: nextQuery || undefined, role: nextRole || undefined, page: nextPage, size: 10 } })
      .then((response) => setResult(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load users.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/admin/users', { params: { q: query || undefined, role: role || undefined, page, size: 10 } })
      .then((response) => {
        if (active) setResult(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load users.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [query, role, page])

  return (
    <div>
      <PageHeader title="Users" description="Search by name or email, and filter by role. Passwords and tokens are not shown." />
      <form
        className="mt-5 grid gap-3 sm:grid-cols-[1fr_180px_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          setPage(0)
          setQuery(draftQuery.trim())
          setRole(draftRole)
        }}
      >
        <Input label="Search" name="q" value={draftQuery} onChange={(event) => setDraftQuery(event.target.value)} placeholder="Name or email" />
        <Select label="Role" name="role" value={draftRole} onChange={(event) => setDraftRole(event.target.value)} placeholder="All roles" options={roles} />
        <div className="sm:pt-7">
          <Button type="submit">Apply</Button>
        </div>
      </form>
      {loading && <div className="mt-5"><LoadingState label="Loading users" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={() => load()}>Try again</Button>
        </div>
      )}
      {!loading && !error && result?.items.length === 0 && (
        <div className="mt-5">
          <EmptyState title="No users match" description="Try another name, email, or role." />
        </div>
      )}
      {!loading && !error && result?.items.length > 0 && (
        <>
          <div className="mt-5">
            <DataTable
              caption="Registered users"
              columns={[
                { key: 'name', header: 'Name', cell: (row) => <Link className="font-medium text-accent" to={`/admin/users/${row.id}`}>{row.fullName}</Link> },
                { key: 'email', header: 'Email', cell: (row) => row.email },
                { key: 'role', header: 'Role', cell: (row) => row.role },
                { key: 'status', header: 'Status', cell: (row) => <StatusBadge status={row.enabled ? 'Enabled' : 'Disabled'} /> },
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
