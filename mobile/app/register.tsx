import { Link, router } from 'expo-router'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { Field, LimeButton, Muted, Screen, Title } from '../components/ui'
import { ApiError } from '../lib/api'
import { Role, useAuth } from '../lib/auth'
import { colors } from '../lib/theme'

const roles: { id: Role, label: string }[] = [
  { id: 'CONTRIBUTOR', label: 'Contributor' },
  { id: 'SEEKER', label: 'Seeker' },
]

export default function RegisterScreen() {
  const { register } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role | ''>('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    if (!role) {
      setError('Choose contributor or seeker. One account has one role.')
      return
    }
    if (password.length < 8) {
      setError('Use at least 8 characters.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await register({ fullName: fullName.trim(), email: email.trim(), password, role })
      router.replace('/(tabs)')
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Registration failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Title>Create your account</Title>
      <Muted>Phone numbers are not stored. This login cannot switch roles later.</Muted>
      <Field label="Full name" value={fullName} onChangeText={setFullName} />
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {roles.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => setRole(item.id)}
            style={{ flex: 1, borderRadius: 16, padding: 14, backgroundColor: role === item.id ? colors.accent : colors.card }}
          >
            <Text style={{ textAlign: 'center', fontWeight: '700', color: role === item.id ? colors.canvas : colors.text }}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
      <LimeButton label={busy ? 'Creating account' : 'Register'} onPress={submit} disabled={busy} />
      <Link href="/login" style={{ color: colors.accent, fontWeight: '700' }}>Already have an account</Link>
    </Screen>
  )
}
