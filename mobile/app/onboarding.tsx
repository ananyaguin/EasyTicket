import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { GhostButton, LimeButton, Screen } from '../components/ui'
import { useAuth } from '../lib/auth'
import { colors } from '../lib/theme'

const slides = [
  { title: 'Your next journey starts here.', body: 'Discover railway cancellation intentions and stay updated on matching travel opportunities.' },
  { title: 'Record an intention.', body: 'If you can no longer travel, share the route, date, train, and class. EasyTicket does not collect a PNR.' },
  { title: 'A match is not a seat.', body: 'When a saved search overlaps an intention, both people are notified. Book or cancel on an authorised railway channel.' },
]

export default function OnboardingScreen() {
  const { finishIntro } = useAuth()
  const [index, setIndex] = useState(0)
  const slide = slides[index] ?? slides[0]

  async function next() {
    if (index < slides.length - 1) {
      setIndex(index + 1)
      return
    }
    await finishIntro()
    router.replace('/login')
  }

  return (
    <Screen scroll={false}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>0{index + 1}</Text>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.body}>{slide.body}</Text>
      </View>
      <View style={styles.actions}>
        <LimeButton label={index === slides.length - 1 ? 'Continue' : 'Next'} onPress={next} />
        <GhostButton label="Skip" onPress={async () => { await finishIntro(); router.replace('/login') }} />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  hero: { flex: 1, justifyContent: 'flex-end', gap: 16 },
  kicker: { color: colors.accent, fontSize: 14, fontWeight: '700', letterSpacing: 2 },
  title: { color: colors.text, fontSize: 42, fontWeight: '700', letterSpacing: -1 },
  body: { color: colors.muted, fontSize: 17, lineHeight: 26 },
  actions: { gap: 12 },
})
