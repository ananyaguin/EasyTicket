import DateTimePicker from '@react-native-community/datetimepicker'
import { ReactNode, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors, travelClasses } from '../lib/theme'

export function Screen({ children, scroll = true }: { children: ReactNode, scroll?: boolean }) {
  const body = scroll ? (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={styles.scroll}>{children}</View>
  )
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  error,
}: {
  label: string
  value: string
  onChangeText: (value: string) => void
  placeholder?: string
  secureTextEntry?: boolean
  keyboardType?: 'default' | 'email-address'
  error?: string
}) {
  const [focused, setFocused] = useState(false)
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, focused && styles.inputFocus]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  )
}

export function DateField({ label, value, onChange }: { label: string, value: string, onChange: (value: string) => void }) {
  const current = value ? new Date(`${value}T12:00:00`) : new Date()
  const [open, setOpen] = useState(Platform.OS === 'ios')
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {Platform.OS === 'android' && (
        <Pressable onPress={() => setOpen(true)} style={styles.input}>
          <Text style={{ color: value ? colors.text : colors.muted }}>{value || 'Choose a date'}</Text>
        </Pressable>
      )}
      {open && (
        <DateTimePicker
          value={current}
          mode="date"
          display={Platform.OS === 'ios' ? 'compact' : 'default'}
          themeVariant="dark"
          onChange={(_event, selected) => {
            if (Platform.OS === 'android') setOpen(false)
            if (selected) onChange(selected.toISOString().slice(0, 10))
          }}
        />
      )}
    </View>
  )
}

export function ClassPicker({ value, onChange }: { value: string, onChange: (value: string) => void }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>Travel class</Text>
      <View style={styles.chips}>
        {travelClasses.map((item) => {
          const selected = item === value
          return (
            <Pressable key={item} onPress={() => onChange(item)} style={[styles.chip, selected && styles.chipOn]}>
              <Text style={[styles.chipText, selected && styles.chipTextOn]}>{item}</Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export function LimeButton({ label, onPress, disabled }: { label: string, onPress: () => void, disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [styles.button, (pressed || disabled) && styles.pressed]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  )
}

export function GhostButton({ label, onPress }: { label: string, onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.ghost}>
      <Text style={styles.ghostText}>{label}</Text>
    </Pressable>
  )
}

export function Card({ children, onPress }: { children: ReactNode, onPress?: () => void }) {
  const body = <View style={styles.card}>{children}</View>
  if (!onPress) return body
  return <Pressable onPress={onPress}>{body}</Pressable>
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  scroll: { padding: 20, paddingBottom: 120, gap: 16 },
  title: { color: colors.text, fontSize: 34, fontWeight: '700', letterSpacing: -0.8 },
  muted: { color: colors.muted, fontSize: 16, lineHeight: 24 },
  field: { gap: 8 },
  label: { color: colors.text, fontSize: 14, fontWeight: '600' },
  input: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    color: colors.text,
    paddingHorizontal: 16,
    justifyContent: 'center',
    fontSize: 16,
  },
  inputFocus: { borderColor: colors.accent },
  error: { color: colors.danger, fontSize: 13 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, paddingVertical: 10 },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.text, fontWeight: '600' },
  chipTextOn: { color: colors.canvas },
  button: {
    minHeight: 54,
    borderRadius: 999,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  pressed: { opacity: 0.7 },
  buttonText: { color: colors.canvas, fontSize: 16, fontWeight: '700' },
  ghost: { minHeight: 54, borderRadius: 999, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  ghostText: { color: colors.text, fontSize: 16, fontWeight: '600' },
  card: { backgroundColor: colors.card, borderRadius: 24, padding: 18, gap: 6, borderWidth: 1, borderColor: colors.line },
})
