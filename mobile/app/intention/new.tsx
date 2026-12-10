import { router } from 'expo-router'
import { useState } from 'react'
import { Pressable, Text } from 'react-native'
import { ClassPicker, DateField, Field, GhostButton, LimeButton, Muted, Screen, Title } from '../../components/ui'
import { ApiError, api } from '../../lib/api'
import { cancellationReasons, colors, ticketStatuses } from '../../lib/theme'

export default function NewIntentionScreen() {
  const [step, setStep] = useState(0)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const [trainNumber, setTrainNumber] = useState('')
  const [trainName, setTrainName] = useState('')
  const [travelClass, setTravelClass] = useState('')
  const [ticketStatus, setTicketStatus] = useState('')
  const [reason, setReason] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function next() {
    if (step === 0 && (!from.trim() || !to.trim() || !date || from.trim().toLowerCase() === to.trim().toLowerCase())) {
      setError('Enter two different stations and a journey date.')
      return
    }
    if (step === 1 && (!/\d/.test(trainNumber) || !travelClass || !ticketStatus || !reason || !confirmed)) {
      setError('Add a train number, class, status, reason, and confirm this is an intention.')
      return
    }
    setError('')
    setStep((current) => current + 1)
  }

  async function submit() {
    setBusy(true)
    setError('')
    try {
      const saved = await api<{ id: number }>('/api/contributor/intentions', {
        method: 'POST',
        body: JSON.stringify({
          originStation: from.trim(),
          destinationStation: to.trim(),
          journeyDate: date,
          trainNumber: trainNumber.trim(),
          trainName: trainName.trim() || null,
          travelClass,
          ticketStatus,
          cancellationReason: reason,
        }),
      })
      router.replace(`/opportunity/${saved.id}`)
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'The intention was not saved.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Title>Cancellation intention</Title>
      <Muted>Do not enter a PNR, ticket QR code, or railway password.</Muted>
      {step === 0 && (
        <>
          <Field label="Origin" value={from} onChangeText={setFrom} />
          <Field label="Destination" value={to} onChangeText={setTo} />
          <DateField label="Journey date" value={date} onChange={setDate} />
        </>
      )}
      {step === 1 && (
        <>
          <Field label="Train number" value={trainNumber} onChangeText={setTrainNumber} />
          <Field label="Train name" value={trainName} onChangeText={setTrainName} placeholder="Optional" />
          <ClassPicker value={travelClass} onChange={setTravelClass} />
          {ticketStatuses.map((item) => (
            <Pressable key={item} onPress={() => setTicketStatus(item)}>
              <Text style={{ color: ticketStatus === item ? colors.accent : colors.text }}>{item}</Text>
            </Pressable>
          ))}
          {cancellationReasons.map((item) => (
            <Pressable key={item} onPress={() => setReason(item)}>
              <Text style={{ color: reason === item ? colors.accent : colors.muted }}>{item}</Text>
            </Pressable>
          ))}
          <Pressable onPress={() => setConfirmed((value) => !value)}>
            <Text style={{ color: colors.text }}>{confirmed ? 'Confirmed. ' : 'Tap to confirm. '}This is a cancellation intention, not a ticket transfer.</Text>
          </Pressable>
        </>
      )}
      {step === 2 && (
        <Muted>{`${from} → ${to} on ${date}. Train ${trainNumber}${trainName ? ` ${trainName}` : ''}. ${travelClass}. ${ticketStatus}. ${reason}.`}</Muted>
      )}
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      {step < 2 ? <LimeButton label="Continue" onPress={next} /> : <LimeButton label={busy ? 'Saving' : 'Submit intention'} onPress={submit} disabled={busy} />}
      {step > 0 ? <GhostButton label="Back" onPress={() => setStep((current) => current - 1)} /> : <GhostButton label="Close" onPress={() => router.back()} />}
    </Screen>
  )
}
