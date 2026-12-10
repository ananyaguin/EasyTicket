import { Ionicons } from '@expo/vector-icons'
import { router, Tabs } from 'expo-router'
import { useEffect } from 'react'
import { useAuth } from '../../lib/auth'
import { colors } from '../../lib/theme'

export default function TabLayout() {
  const { user, ready } = useAuth()

  useEffect(() => {
    if (ready && !user) router.replace('/login')
  }, [ready, user])

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 16,
          height: 68,
          borderRadius: 24,
          backgroundColor: colors.card,
          borderTopWidth: 0,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Ionicons name="home" color={typeof color === 'string' ? color : colors.muted} size={size} /> }} />
      <Tabs.Screen name="discover" options={{ title: 'Discover', tabBarIcon: ({ color, size }) => <Ionicons name="compass" color={typeof color === 'string' ? color : colors.muted} size={size} /> }} />
      <Tabs.Screen name="activity" options={{ title: 'Activity', tabBarIcon: ({ color, size }) => <Ionicons name="pulse" color={typeof color === 'string' ? color : colors.muted} size={size} /> }} />
      <Tabs.Screen name="notifications" options={{ title: 'Notifications', tabBarIcon: ({ color, size }) => <Ionicons name="notifications" color={typeof color === 'string' ? color : colors.muted} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <Ionicons name="person" color={typeof color === 'string' ? color : colors.muted} size={size} /> }} />
    </Tabs>
  )
}
