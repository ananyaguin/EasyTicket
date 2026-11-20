import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from './useAuth'

export const NOTIFICATIONS_CHANGED = 'notifications-changed'

export function refreshNotifications() {
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED))
}

export function useUnreadCount() {
  const { user } = useAuth()
  const location = useLocation()
  const [count, setCount] = useState(0)
  const eligible = Boolean(user && (user.role === 'CONTRIBUTOR' || user.role === 'SEEKER'))

  useEffect(() => {
    if (!eligible) return undefined
    let active = true
    function load() {
      api.get('/api/notifications/unread-count')
        .then((response) => {
          if (active) setCount(response.data.count)
        })
        .catch(() => {
          if (active) setCount(0)
        })
    }
    load()
    window.addEventListener(NOTIFICATIONS_CHANGED, load)
    return () => {
      active = false
      window.removeEventListener(NOTIFICATIONS_CHANGED, load)
    }
  }, [eligible, location.pathname])

  return eligible ? count : 0
}
