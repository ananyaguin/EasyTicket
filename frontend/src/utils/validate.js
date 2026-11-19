export function required(value, label) {
  if (!String(value ?? '').trim()) return `${label} is required.`
  return ''
}

export function emailError(value) {
  const missing = required(value, 'Email')
  if (missing) return missing
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Enter a valid email address.'
  return ''
}

export function phoneError(value) {
  const missing = required(value, 'Phone number')
  if (missing) return missing
  const digits = value.replace(/\D/g, '')
  if (digits.length !== 10) return 'Enter a 10-digit phone number.'
  return ''
}

export function passwordError(value) {
  const missing = required(value, 'Password')
  if (missing) return missing
  if (value.length < 8) return 'Use at least 8 characters.'
  return ''
}

export function hasErrors(errors) {
  return Object.values(errors).some(Boolean)
}
