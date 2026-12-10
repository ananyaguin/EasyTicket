import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { Text } from 'react-native'
import { Card, ClassPicker, DateField, Field, GhostButton, LimeButton, Muted, Screen, Title } from '../../components/ui'
import { ApiError, api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { colors } from '../../lib/theme'

type Row = {
  id?: string
  intentionId: number
  originStation: string
  destinationStation: string
  journeyDate: string
  travelClass: string
  trainNumber?: string
  trainName?: string
  ticketStatus?: string
  matchCount?: number
}

function includes(value: string, query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return value.trim().toLowerCase().includes(needle)
}

export default function DiscoverScreen() {
  const params = useLocalSearchParams<{ from?: string, to?: string, date?: string, class?: string }>()
  const { user } = useAuth()
  const [from, setFrom] = useState(params.from ?? '')
  const [to, setTo] = useState(params.to ?? '')
  const [date, setDate] = useState(params.date ?? '')
  const [travelClass, setTravelClass] = useState(params.class ?? '')
  const [rows, setRows] = useState<Row[]>([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  function load() {
    if (!user || user.role === 'ADMIN') {
      setLoading(false)
      return
    }
    setLoading(true)
    const path = user.role === 'SEEKER' ? '/api/seeker/matches' : '/api/contributor/matches'
    api<Row[]>(path)
      .then(setRows)
      .catch((cause) => setError(cause instanceof ApiError ? cause.message : 'Could not load opportunities.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [user])

  const results = rows.filter((item) => (
    includes(item.originStation, from)
    && includes(item.destinationStation, to)
    && (!date || item.journeyDate === date)
    && (!travelClass || item.travelClass === travelClass)
  ))

  async function saveSearch() {
    setError('')
    setNotice('')
    try {
      await api('/api/seeker/searches', {
        method: 'POST',
        body: JSON.stringify({
          originStation: from.trim(),
          destinationStation: to.trim(),
          journeyDate: date,
          travelClass,
        }),
      })
      setNotice('Search saved. A later overlap can notify you.')
      load()
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'The search was not saved.')
    }
  }

  return (
    <Screen>
      <Title>Discover</Title>
      <Muted>A match is a cancellation intention, not a confirmed seat or a transferable ticket.</Muted>
      <Field label="Origin" value={from} onChangeText={setFrom} />
      <Field label="Destination" value={to} onChangeText={setTo} />
      <DateField label="Journey date" value={date} onChange={setDate} />
      <ClassPicker value={travelClass} onChange={setTravelClass} />
      {loading ? <Muted>Loading opportunities</Muted> : null}
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      {notice ? <Text style={{ color: colors.accent }}>{notice}</Text> : null}
      {!loading && results.length === 0 && (
        <>
          <Muted>No matching intention is on this account for that route.</Muted>
          {user?.role === 'SEEKER' && from && to && date && travelClass ? (
            <LimeButton label="Save this search" onPress={saveSearch} />
          ) : null}
          {user?.role === 'CONTRIBUTOR' ? (
            <GhostButton label="Create cancellation intention" onPress={() => router.push('/intention/new')} />
          ) : null}
        </>
      )}
      {results.map((item) => (
        <Card key={item.id || String(item.intentionId)} onPress={() => router.push(`/opportunity/${item.id || item.intentionId}`)}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>{item.originStation} → {item.destinationStation}</Text>
          <Text style={{ color: colors.muted }}>{item.journeyDate} · {item.travelClass}{item.trainNumber ? ` · ${item.trainNumber}` : ''}</Text>
          <Text style={{ color: colors.accent }}>{item.ticketStatus || (item.matchCount ? `${item.matchCount} overlapping searches` : 'Active intention')}</Text>
        </Card>
      ))}
    </Screen>
  )
}
