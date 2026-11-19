import { Link } from 'react-router-dom'

export default function NotificationCard({ notification, onRead, to }) {
  const className = `w-full rounded-2xl border px-4 py-4 text-left transition hover:border-accent/40 ${notification.unread ? 'border-accent/30 bg-white' : 'border-line bg-white'}`
  const body = (
    <div className="flex items-start gap-3">
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notification.unread ? 'bg-accent' : 'bg-line'}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={`text-sm ${notification.unread ? 'font-semibold text-navy' : 'font-medium text-ink'}`}>{notification.title}</h2>
          <span className="text-xs text-muted">{notification.time}</span>
        </div>
        <p className="mt-1 text-sm leading-6 text-muted">{notification.body}</p>
        <p className="mt-2 text-xs font-medium uppercase tracking-wide text-muted">{notification.category} · {notification.unread ? 'Unread' : 'Read'}</p>
      </div>
    </div>
  )

  if (to) {
    return (
      <Link to={to} className={`block ${className}`}>
        {body}
      </Link>
    )
  }

  return (
    <button type="button" onClick={() => onRead(notification.id)} className={className}>
      {body}
    </button>
  )
}
