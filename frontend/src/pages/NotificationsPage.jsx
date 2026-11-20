import { useEffect, useState } from 'react'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import NotificationCard from '../components/NotificationCard'
import PageHeader from '../components/PageHeader'
import { refreshNotifications } from '../hooks/useUnreadCount'
import api, { apiError } from '../services/api'
import { formatSubmitted } from '../utils/intentions'

const inactiveNotice = 'This potential match is no longer active.'

export default function NotificationsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/notifications')
      .then((response) => setItems(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load notifications.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/notifications')
      .then((response) => {
        if (active) setItems(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load notifications.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  function markRead(id) {
    api.patch(`/api/notifications/${id}/read`)
      .then((response) => {
        setItems((current) => current.map((item) => (item.id === id ? response.data : item)))
        refreshNotifications()
      })
      .catch((requestError) => setError(apiError(requestError, 'Could not update that notification.')))
  }

  function markAll() {
    setBusy(true)
    api.patch('/api/notifications/read-all')
      .then(() => {
        setItems((current) => current.map((item) => ({ ...item, read: true })))
        refreshNotifications()
      })
      .catch((requestError) => setError(apiError(requestError, 'Could not update your notifications.')))
      .finally(() => setBusy(false))
  }

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="A notification records that a potential match was found. It is not confirmed seat availability."
        action={<Button variant="outline" onClick={markAll} disabled={busy || items.length === 0}>Mark all as read</Button>}
      />
      {loading && <div className="mt-5"><LoadingState label="Loading notifications" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <div className="mt-5">
          <EmptyState title="No notifications yet" description="When a new cancellation intention matches a journey search, both people see a notice here." />
        </div>
      )}
      {!loading && !error && items.length > 0 && (
        <div className="mt-5 space-y-3">
          {items.map((item) => (
            <NotificationCard
              key={item.id}
              to={item.href}
              onRead={item.read ? undefined : markRead}
              notification={{
                id: item.id,
                title: item.title,
                body: item.message,
                time: formatSubmitted(item.createdAt),
                unread: !item.read,
                category: 'Matches',
                note: item.matchActive ? '' : inactiveNotice,
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
