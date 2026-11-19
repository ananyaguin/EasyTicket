import { Eye, EyeOff } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Button from '../components/Button'
import Input from '../components/Input'
import { useAuth } from '../hooks/useAuth'
import { apiError } from '../services/api'
import { homeFor } from '../utils/roles'
import { emailError, hasErrors, passwordError, phoneError, required } from '../utils/validate'

const roles = [
  { value: 'contributor', title: 'Contributor', text: 'Can’t travel? Share your cancellation intention and help other travellers discover potential availability.' },
  { value: 'seeker', title: 'Seeker', text: 'Looking for a journey? Search routes and discover matching cancellation intentions.' },
]

const emptyErrors = { name: '', email: '', phone: '', password: '', confirm: '', accountType: '' }

export default function RegisterPage() {
  const [params] = useSearchParams()
  const initialRole = params.get('role') === 'seeker' ? 'seeker' : params.get('role') === 'contributor' ? 'contributor' : ''
  const navigate = useNavigate()
  const { register } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
    accountType: initialRole,
  })
  const [errors, setErrors] = useState(emptyErrors)
  const passwordToggle = useMemo(() => (
    <button type="button" className="text-muted" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>
      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  ), [showPassword])

  function update(event) {
    const { name, value } = event.target
    setFormError('')
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    const nextErrors = {
      name: required(values.name, 'Full name'),
      email: emailError(values.email),
      phone: phoneError(values.phone),
      password: passwordError(values.password),
      confirm: values.confirm !== values.password ? 'Passwords do not match.' : required(values.confirm, 'Confirm password'),
      accountType: required(values.accountType, 'Account type'),
    }
    setErrors(nextErrors)
    setFormError('')
    if (hasErrors(nextErrors)) return
    const role = values.accountType === 'contributor' ? 'CONTRIBUTOR' : 'SEEKER'
    setSubmitting(true)
    try {
      const user = await register({
        fullName: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role,
      })
      navigate(homeFor(user.role), { replace: true })
    } catch (error) {
      setFormError(apiError(error, 'Registration failed. Try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-navy">Create your account</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Choose a role. Your account is saved and you are signed in.</p>
      <form onSubmit={submit} noValidate className="mt-8 space-y-4">
        <Input label="Full name" name="name" autoComplete="name" value={values.name} onChange={update} error={errors.name} />
        <Input label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={update} error={errors.email} />
        <Input label="Phone number" name="phone" type="tel" autoComplete="tel" inputMode="numeric" value={values.phone} onChange={update} error={errors.phone} hint="10 digits. Checked on this form. It is not stored with the account yet." />
        <Input label="Password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={values.password} onChange={update} error={errors.password} end={passwordToggle} hint="At least 8 characters." />
        <Input label="Confirm password" name="confirm" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={values.confirm} onChange={update} error={errors.confirm} />
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">Account type</legend>
          <div className="grid gap-3">
            {roles.map((role) => {
              const selected = values.accountType === role.value
              return (
                <label key={role.value} className={`cursor-pointer rounded-2xl border bg-white p-4 ${selected ? 'border-accent ring-2 ring-accent/20' : 'border-line'}`}>
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="accountType"
                      value={role.value}
                      checked={selected}
                      onChange={update}
                      className="h-4 w-4 accent-accent"
                    />
                    <span className="text-sm font-semibold text-navy">{role.title}</span>
                  </span>
                  <span className="mt-2 block pl-6 text-sm leading-6 text-muted">{role.text}</span>
                </label>
              )
            })}
          </div>
          {errors.accountType && <p className="mt-1.5 text-xs text-danger">{errors.accountType}</p>}
        </fieldset>
        {formError && <p className="text-sm text-danger">{formError}</p>}
        <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Creating account' : 'Create account'}</Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already have an account? <Link to="/login" className="font-semibold text-navy">Login</Link>
      </p>
    </div>
  )
}
