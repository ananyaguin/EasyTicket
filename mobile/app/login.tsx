import { Link, router } from 'expo-router'
import { useState } from 'react'
import { Text } from 'react-native'
import { Field, LimeButton, Muted, Screen, Title } from '../components/ui'
import { ApiError } from '../lib/api'
import { useAuth } from '../lib/auth'
import { colors } from '../lib/theme'

export default function LoginScreen() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    setBusy(true)
    setError('')
    try {
      await login(email.trim(), password)
      router.replace('/(tabs)')
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Login failed. Check the email and password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Title>Welcome back</Title>
      <Muted>Sign in with your EasyTicket account. A match is a cancellation intention, not a seat.</Muted>
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="you@example.com" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 8 characters" />
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      <LimeButton label={busy ? 'Signing in' : 'Login'} onPress={submit} disabled={busy} />
      <Link href="/register" style={{ color: colors.accent, fontWeight: '700' }}>Create an account</Link>
    </Screen>
  )
}
