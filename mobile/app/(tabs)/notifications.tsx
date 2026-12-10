import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, Text } from 'react-native'
import { Card, Muted, Screen, Title } from '../../components/ui'
import { ApiError, api } from '../../lib/api'
import { colors } from '../../lib/theme'

type Notice = {
  id: number
  title: string
  message: string
  read: boolean
  href: string
  matchActive: boolean
}

export default function NotificationsScreen() {
  const [rows, setRows] = useState<Notice[]>([])
  const [error, setError] = useState('')

  function load() {
    api<Notice[]>('/api/notifications')
      .then(setRows)
      .catch((cause) => setError(cause instanceof ApiError ? cause.message : 'Could not load notifications.'))
  }

  useEffect(() => {
    load()
  }, [])

  async function mark(id: number, href: string) {
    await api(`/api/notifications/${id}/read`, { method: 'PATCH' }).catch(() => undefined)
    if (href.startsWith('/seeker/matches/') || href.startsWith('/contributor/journeys/')) {
      const idPart = href.split('/').pop()
      if (idPart) router.push(`/opportunity/${idPart}`)
    }
    load()
  }

  return (
    <Screen>
      <Title>Notifications</Title>
      <Muted>A notice means a potential match was found. It is not confirmed seat availability.</Muted>
      <Pressable onPress={() => api('/api/notifications/read-all', { method: 'PATCH' }).then(load)}>
        <Text style={{ color: colors.accent, fontWeight: '700' }}>Mark all as read</Text>
      </Pressable>
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      {rows.length === 0 ? <Muted>No notifications yet.</Muted> : null}
      {rows.map((item) => (
        <Card key={item.id} onPress={() => mark(item.id, item.href)}>
          <Text style={{ color: colors.text, fontWeight: '700' }}>{item.title}</Text>
          <Text style={{ color: colors.muted }}>{item.message}</Text>
          {!item.matchActive ? <Text style={{ color: colors.text }}>This potential match is no longer active.</Text> : null}
          <Text style={{ color: item.read ? colors.muted : colors.accent }}>{item.read ? 'Read' : 'Unread'}</Text>
        </Card>
      ))}
    </Screen>
  )
}
