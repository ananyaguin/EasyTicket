import { router } from 'expo-router'
import { GhostButton, Muted, Screen, Title } from '../../components/ui'
import { useAuth } from '../../lib/auth'

export default function ProfileScreen() {
  const { user } = useAuth()
  return (
    <Screen>
      <Title>{user?.fullName ?? 'Profile'}</Title>
      <Muted>{user?.email ?? ''}</Muted>
      <Muted>{user?.role === 'CONTRIBUTOR' ? 'This login records cancellation intentions.' : user?.role === 'SEEKER' ? 'This login saves journey searches.' : 'Administrator tools stay on the web app.'}</Muted>
      <Muted>One account has one role. EasyTicket cannot switch it until the account model supports both.</Muted>
      <GhostButton label="Settings" onPress={() => router.push('/settings')} />
    </Screen>
  )
}
