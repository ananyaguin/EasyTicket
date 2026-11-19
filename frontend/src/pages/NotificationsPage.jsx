import { useMemo, useState } from 'react'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import NotificationCard from '../components/NotificationCard'
import PageHeader from '../components/PageHeader'
import SampleNotice from '../components/SampleNotice'
import { sampleNotifications } from '../data/sample'

const categories = ['All', 'Matches', 'Requests', 'Account', 'Reminders']

export default function NotificationsPage() {
  const [items, setItems] = useState(sampleNotifications)
  const [category, setCategory] = useState('All')
  const visible = useMemo(
    () => items.filter((item) => category === 'All' || item.category === category),
    [items, category],
  )

  function markRead(id) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, unread: false } : item)))
  }

  function markAll() {
    setItems((current) => current.map((item) => ({ ...item, unread: false })))
  }

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Read and unread states update in this preview only."
        action={<Button variant="outline" onClick={markAll}>Mark all as read</Button>}
      />
      <div className="mt-5">
        <SampleNotice />
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium ${category === item ? 'bg-navy text-white' : 'border border-line bg-white text-navy'}`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        {visible.length === 0 ? (
          <EmptyState title="No notifications in this category" description="Reminders will appear here once that category has preview items." />
        ) : (
          visible.map((notification) => (
            <NotificationCard key={notification.id} notification={notification} onRead={markRead} />
          ))
        )}
      </div>
    </div>
  )
}
