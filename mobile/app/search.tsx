import { router } from 'expo-router'
import { useState } from 'react'
import { ClassPicker, DateField, Field, GhostButton, LimeButton, Muted, Screen, Title } from '../components/ui'

export default function SearchScreen() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const [travelClass, setTravelClass] = useState('')

  return (
    <Screen>
      <Title>Journey search</Title>
      <Muted>Results come from cancellation intentions that overlap your saved searches.</Muted>
      <Field label="From" value={from} onChangeText={setFrom} />
      <Field label="Destination" value={to} onChangeText={setTo} />
      <DateField label="Journey date" value={date} onChange={setDate} />
      <ClassPicker value={travelClass} onChange={setTravelClass} />
      <LimeButton
        label="See results"
        onPress={() => router.push({ pathname: '/(tabs)/discover', params: { from, to, date, class: travelClass } })}
      />
      <GhostButton label="Back" onPress={() => router.back()} />
    </Screen>
  )
}
