import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { Text } from 'react-native'
import { Card, LimeButton, Muted, Screen, Title } from '../../components/ui'
import { ApiError, api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { colors } from '../../lib/theme'

type Intention = {
  id: number
  originStation: string
  destinationStation: string
  journeyDate: string
  travelClass: string
  status: string
}

type Search = Intention

export default function ActivityScreen() {
  const { user } = useAuth()
  const [rows, setRows] = useState<Array<Intention | Search>>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || user.role === 'ADMIN') {
      setLoading(false)
      return
    }
    const path = user.role === 'SEEKER' ? '/api/seeker/searches' : '/api/contributor/intentions'
    api<Array<Intention | Search>>(path)
      .then(setRows)
      .catch((cause) => setError(cause instanceof ApiError ? cause.message : 'Could not load activity.'))
      .finally(() => setLoading(false))
  }, [user])

  return (
    <Screen>
      <Title>{user?.role === 'CONTRIBUTOR' ? 'Cancellation intentions' : 'Journey searches'}</Title>
      <Muted>Activity on this account. It is separate from railway reservation charts.</Muted>
      {user?.role === 'CONTRIBUTOR' ? <LimeButton label="Create cancellation intention" onPress={() => router.push('/intention/new')} /> : null}
      {loading ? <Muted>Loading activity</Muted> : null}
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      {!loading && rows.length === 0 ? <Muted>Nothing is saved on this account yet.</Muted> : null}
      {rows.map((item) => (
        <Card key={item.id} onPress={() => router.push(user?.role === 'CONTRIBUTOR' ? `/opportunity/${item.id}` : '/(tabs)/discover')}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>{item.originStation} → {item.destinationStation}</Text>
          <Text style={{ color: colors.muted }}>{item.journeyDate} · {item.travelClass}</Text>
          <Text style={{ color: colors.accent }}>{item.status}</Text>
        </Card>
      ))}
    </Screen>
  )
}
