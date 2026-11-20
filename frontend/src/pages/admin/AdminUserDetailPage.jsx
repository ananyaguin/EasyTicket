import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../../components/Button'
import ConfirmationModal from '../../components/ConfirmationModal'
import EmptyState from '../../components/EmptyState'
import Input from '../../components/Input'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import StatusBadge from '../../components/StatusBadge'
import api, { apiError } from '../../services/api'
import { formatSubmitted } from '../../utils/intentions'

function Fact({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink">{value || '—'}</p>
    </div>
  )
}

export default function AdminUserDetailPage() {
  const { id } = useParams()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [missing, setMissing] = useState(false)
  const [requestId, setRequestId] = useState(id)
  const [confirming, setConfirming] = useState(false)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')

  if (requestId !== id) {
    setRequestId(id)
    setUser(null)
    setLoading(true)
    setError('')
    setMissing(false)
    setNotice('')
    setConfirming(false)
  }

  function load() {
    setLoading(true)
    setError('')
    setMissing(false)
    api.get(`/api/admin/users/${id}`)
      .then((response) => setUser(response.data))
      .catch((requestError) => {
        if (requestError.response?.status === 404) setMissing(true)
        else setError(apiError(requestError, 'Could not load this user.'))
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get(`/api/admin/users/${id}`)
      .then((response) => {
        if (active) setUser(response.data)
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError.response?.status === 404) setMissing(true)
        else setError(apiError(requestError, 'Could not load this user.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  async function saveStatus() {
    if (!reason.trim()) {
      setReasonError('A reason is required.')
      return
    }
    setSaving(true)
    setReasonError('')
    try {
      const response = await api.patch(`/api/admin/users/${id}/enabled`, { enabled: !user.enabled, reason: reason.trim() })
      setUser(response.data)
      setConfirming(false)
      setReason('')
      setNotice(response.data.enabled ? 'Account enabled.' : 'Account disabled.')
    } catch (requestError) {
      setReasonError(apiError(requestError, 'Could not update this account.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        title={user ? user.fullName : 'User'}
        description="Account status can be changed with a reason. The role cannot be changed here."
        action={<Button variant="outline" to="/admin/users">Back to users</Button>}
      />
      {loading && <div className="mt-5"><LoadingState label="Loading user" /></div>}
      {missing && (
        <div className="mt-5">
          <EmptyState title="User not found" description="That account is not in the database." action={<Button to="/admin/users">Back to users</Button>} />
        </div>
      )}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {user && !error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
          {notice && <p className="mb-4 text-sm text-success">{notice}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Fact label="Email" value={user.email} />
            <Fact label="Role" value={user.role} />
            <Fact label="Status" value={<StatusBadge status={user.enabled ? 'Enabled' : 'Disabled'} />} />
            <Fact label="User id" value={String(user.id)} />
            <Fact label="Created" value={formatSubmitted(user.createdAt)} />
            <Fact label="Updated" value={formatSubmitted(user.updatedAt)} />
          </div>
          <Button className="mt-6" variant={user.enabled ? 'outline' : 'primary'} onClick={() => { setReason(''); setReasonError(''); setConfirming(true) }}>
            {user.enabled ? 'Disable account' : 'Enable account'}
          </Button>
          <p className="mt-4 text-sm text-muted">
            Related records stay with this user. <Link className="font-medium text-accent" to="/admin/audit-logs">Audit log</Link>
          </p>
        </div>
      )}
      <ConfirmationModal
        open={confirming}
        title={user?.enabled ? 'Disable this account?' : 'Enable this account?'}
        confirmLabel={saving ? 'Saving' : user?.enabled ? 'Disable' : 'Enable'}
        confirmDisabled={saving}
        onClose={() => setConfirming(false)}
        onConfirm={saveStatus}
      >
        <p>A disabled person cannot sign in. This does not delete their intentions, searches, or notifications.</p>
        <div className="mt-4">
          <Input label="Reason" name="reason" value={reason} onChange={(event) => setReason(event.target.value)} error={reasonError} />
        </div>
      </ConfirmationModal>
    </div>
  )
}
