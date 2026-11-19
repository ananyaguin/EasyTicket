import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import Input from '../components/Input'
import { emailError, hasErrors, required } from '../utils/validate'

const empty = { email: '', password: '' }

export default function LoginPage() {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState(empty)
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [ready, setReady] = useState(false)

  function update(event) {
    setReady(false)
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function submit(event) {
    event.preventDefault()
    const nextErrors = {
      email: emailError(values.email),
      password: required(values.password, 'Password'),
    }
    setErrors(nextErrors)
    setReady(!hasErrors(nextErrors))
  }

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-navy">Login</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Use your EasyTicket email. This screen checks the form only.</p>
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
            Password reset is not connected yet. Use the register page if you want to preview an account layout.
          </p>
        )}
        <Button type="submit" className="w-full">Login</Button>
      </form>
      {ready && (
        <div className="mt-4 rounded-xl border border-line bg-white p-4 text-sm leading-6 text-muted">
          <p>The form is valid{remember ? ', including remember me' : ''}. Authentication is not connected, so choose a preview dashboard.</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" to="/contributor" className="flex-1">Contributor preview</Button>
            <Button variant="outline" to="/seeker" className="flex-1">Seeker preview</Button>
          </div>
        </div>
      )}
      <p className="mt-6 text-sm text-muted">
        New to EasyTicket? <Link to="/register" className="font-semibold text-navy">Create an account</Link>
      </p>
    </div>
  )
}
