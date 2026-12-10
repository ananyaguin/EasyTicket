import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { Text } from 'react-native'
import { Card, ClassPicker, DateField, Field, LimeButton, Muted, Screen, Title } from '../../components/ui'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { colors } from '../../lib/theme'

type Match = {
  id?: string
  intentionId: number
  originStation: string
  destinationStation: string
  journeyDate: string
  travelClass: string
  matchCount?: number
}

export default function HomeScreen() {
  const { user } = useAuth()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const [travelClass, setTravelClass] = useState('')
  const [rows, setRows] = useState<Match[]>([])

  useEffect(() => {
    if (!user || user.role === 'ADMIN') return undefined
    let active = true
    const path = user.role === 'SEEKER' ? '/api/seeker/matches' : '/api/contributor/matches'
    api<Match[]>(path)
      .then((data) => {
        if (!active) return
        setRows(user.role === 'CONTRIBUTOR' ? data.filter((item) => (item.matchCount ?? 0) > 0) : data)
      })
      .catch(() => {
        if (active) setRows([])
      })
    return () => {
      active = false
    }
  }, [user])

  return (
    <Screen>
      <Text style={{ color: colors.accent, fontWeight: '700', letterSpacing: 2, fontSize: 12 }}>EASYTICKET</Text>
      <Title>Your next journey starts here.</Title>
      <Muted>Discover railway cancellation intentions and stay updated on matching travel opportunities.</Muted>
      <Field label="From" value={from} onChangeText={setFrom} placeholder="Mumbai Central" />
      <Field label="Destination" value={to} onChangeText={setTo} placeholder="New Delhi" />
      <DateField label="Journey date" value={date} onChange={setDate} />
      <ClassPicker value={travelClass} onChange={setTravelClass} />
      <LimeButton
        label="Discover"
        onPress={() => router.push({ pathname: '/(tabs)/discover', params: { from, to, date, class: travelClass } })}
      />
      <LimeButton label="Explore opportunities" onPress={() => router.push('/(tabs)/discover')} />
      {user?.role === 'CONTRIBUTOR' ? (
        <LimeButton label="Create cancellation intention" onPress={() => router.push('/intention/new')} />
      ) : null}
      <Muted>{rows.length === 0 ? 'No overlap is loaded for this account yet.' : 'Recent matches from your account'}</Muted>
      {rows.slice(0, 3).map((item) => (
        <Card
          key={item.id || String(item.intentionId)}
          onPress={() => router.push(`/opportunity/${item.id || item.intentionId}`)}
        >
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>{item.originStation} → {item.destinationStation}</Text>
          <Text style={{ color: colors.muted }}>{item.journeyDate} · {item.travelClass}</Text>
          <Text style={{ color: colors.accent }}>Cancellation intention, not a confirmed seat</Text>
        </Card>
      ))}
    </Screen>
  )
}
