import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Input from '../components/Input'
import { useAuth } from '../hooks/useAuth'
import { apiError } from '../services/api'
import { homeFor } from '../utils/roles'
import { emailError, hasErrors, required } from '../utils/validate'

const empty = { email: '', password: '' }

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState(empty)
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(event) {
    setFormError('')
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    const nextErrors = {
      email: emailError(values.email),
      password: required(values.password, 'Password'),
    }
    setErrors(nextErrors)
    setFormError('')
    if (hasErrors(nextErrors)) return
    setSubmitting(true)
    try {
      const user = await login(values.email, values.password, remember)
      const destination = location.state?.from
      const sameRole = destination && destination.startsWith(homeFor(user.role))
      navigate(sameRole ? destination : homeFor(user.role), { replace: true })
    } catch (error) {
      setFormError(apiError(error, 'Login failed. Check the email and password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-navy">Login</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Use the email and password for your EasyTicket account.</p>
      <form onSubmit={submit} noValidate className="mt-8 space-y-4">
        <Input label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={update} error={errors.email} />
        <Input
          label="Password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          value={values.password}
          onChange={update}
          error={errors.password}
          end={(
            <button type="button" className="text-muted" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        />
        <div className="flex items-center justify-between gap-3 text-sm">
          <label className="inline-flex items-center gap-2 text-ink">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="h-4 w-4 accent-accent" />
            Remember me
          </label>
          <button type="button" className="font-medium text-accent" onClick={() => setForgot((value) => !value)}>
            Forgot password
          </button>
        </div>
        {forgot && (
          <p className="rounded-xl bg-white px-3 py-2 text-sm text-muted">
            Password reset is not available yet.
          </p>
        )}
        {formError && <p className="text-sm text-danger">{formError}</p>}
        <Button type="submit" className="w-full" disabled={submitting}>{submitting ? 'Signing in' : 'Login'}</Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        New to EasyTicket? <Link to="/register" className="font-semibold text-navy">Create an account</Link>
      </p>
    </div>
  )
}
