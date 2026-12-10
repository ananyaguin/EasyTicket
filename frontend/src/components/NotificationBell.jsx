import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useUnreadCount } from '../hooks/useUnreadCount'

export default function NotificationBell() {
  const { user } = useAuth()
  const count = useUnreadCount()
  if (!user || (user.role !== 'CONTRIBUTOR' && user.role !== 'SEEKER')) return null
  const to = user.role === 'CONTRIBUTOR' ? '/contributor/notifications' : '/seeker/notifications'
  const label = count === 1 ? '1 unread notification' : count > 1 ? `${count} unread notifications` : 'Notifications'

  return (
    <Link
      to={to}
      aria-label={label}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line text-ink"
    >
      <Bell className="h-5 w-5" aria-hidden="true" />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-[#090A0E]">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  )
}
