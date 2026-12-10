import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { Text } from 'react-native'
import { GhostButton, Muted, Screen, Title } from '../../components/ui'
import { ApiError, api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { colors } from '../../lib/theme'

type Detail = {
  originStation: string
  destinationStation: string
  journeyDate: string
  travelClass: string
  trainNumber?: string
  trainName?: string
  ticketStatus?: string
  cancellationReason?: string
  status?: string
}

export default function OpportunityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { user } = useAuth()
  const [detail, setDetail] = useState<Detail | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id || !user) return undefined
    const path = user.role === 'SEEKER' ? `/api/seeker/matches/${id}` : `/api/contributor/intentions/${id}`
    api<Detail>(path)
      .then(setDetail)
      .catch((cause) => setError(cause instanceof ApiError ? cause.message : 'Could not load this opportunity.'))
    return undefined
  }, [id, user])

  return (
    <Screen>
      <GhostButton label="Back" onPress={() => router.back()} />
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      {detail ? (
        <>
          <Title>{detail.originStation} → {detail.destinationStation}</Title>
          <Muted>{detail.journeyDate} · {detail.travelClass}</Muted>
          <Muted>{detail.trainNumber ? `Train ${detail.trainNumber}${detail.trainName ? ` · ${detail.trainName}` : ''}` : 'Train name was not provided.'}</Muted>
          <Muted>{detail.ticketStatus || detail.status || 'Recorded on your account'}</Muted>
          {detail.cancellationReason ? <Muted>{detail.cancellationReason}</Muted> : null}
          <Muted>This is a cancellation intention, not a confirmed seat. Check availability on an authorised railway channel.</Muted>
        </>
      ) : !error ? <Muted>Loading opportunity</Muted> : null}
    </Screen>
  )
}
