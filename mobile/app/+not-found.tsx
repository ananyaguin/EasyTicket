import { Link } from 'expo-router'
import { Text, View } from 'react-native'
import { colors } from '../lib/theme'

export default function NotFoundScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text style={{ color: colors.text, fontSize: 22, fontWeight: '700' }}>That screen is not part of EasyTicket.</Text>
      <Link href="/" style={{ marginTop: 16, color: colors.accent, fontWeight: '700' }}>Go home</Link>
    </View>
  )
}
