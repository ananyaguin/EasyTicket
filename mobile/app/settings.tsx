import { router } from 'expo-router'
import { GhostButton, LimeButton, Muted, Screen, Title } from '../components/ui'
import { apiBase } from '../lib/api'
import { useAuth } from '../lib/auth'

export default function SettingsScreen() {
  const { logout } = useAuth()
  return (
    <Screen>
      <Title>Settings</Title>
      <Muted>This app uses the same EasyTicket API as the website.</Muted>
      <Muted>{`API ${apiBase()}`}</Muted>
      <Muted>On a phone, localhost is the phone itself. Set EXPO_PUBLIC_API_URL to your computer’s address before starting Expo.</Muted>
      <LimeButton label="Log out" onPress={async () => { await logout(); router.replace('/login') }} />
      <GhostButton label="Back" onPress={() => router.back()} />
    </Screen>
  )
}
