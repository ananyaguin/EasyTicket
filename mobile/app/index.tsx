import { router } from 'expo-router'
import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { useAuth } from '../lib/auth'
import { colors } from '../lib/theme'

export default function SplashScreen() {
  const { user, ready, seenIntro } = useAuth()

  useEffect(() => {
    if (!ready) return undefined
    const timer = setTimeout(() => {
      if (user) router.replace('/(tabs)')
      else if (seenIntro) router.replace('/login')
      else router.replace('/onboarding')
    }, 700)
    return () => clearTimeout(timer)
  }, [ready, seenIntro, user])

  return (
    <View style={styles.screen}>
      <Animated.View entering={FadeIn.duration(700)} style={styles.mark}>
        <Text style={styles.markText}>ET</Text>
      </Animated.View>
      <Text style={styles.name}>EasyTicket</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center', gap: 18 },
  mark: {
    width: 84,
    height: 84,
    borderRadius: 28,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOpacity: 0.45,
    shadowRadius: 24,
  },
  markText: { color: colors.canvas, fontSize: 28, fontWeight: '800' },
  name: { color: colors.text, fontSize: 22, fontWeight: '700' },
})
