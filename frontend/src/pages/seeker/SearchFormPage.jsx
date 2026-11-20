import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/Button'
import DatePicker from '../../components/DatePicker'
import Input from '../../components/Input'
import PageHeader from '../../components/PageHeader'
import Select from '../../components/Select'
import { toOptions, travelClasses } from '../../data/options'
import api, { apiError } from '../../services/api'
import { searchNotice } from '../../utils/searches'
import { hasErrors, required } from '../../utils/validate'

const initial = {
  from: '',
  to: '',
  date: '',
  travelClass: '',
}

function stationError(value, label) {
  const missing = required(value, label)
  if (missing) return missing
  if (value.trim().length < 2 || !/\p{L}/u.test(value)) return 'Enter a valid station name.'
  return ''
}

function dateError(value) {
  const missing = required(value, 'Journey date')
  if (missing) return missing
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (new Date(`${value}T00:00:00`) < today) return 'Journey date must be today or in the future.'
  return ''
}

export default function SearchFormPage() {
  const navigate = useNavigate()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState(initial)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(event) {
    const { name, value } = event.target
    setFormError('')
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    const nextErrors = {
      ...initial,
      from: stationError(values.from, 'Source station'),
      to: stationError(values.to, 'Destination station'),
      date: dateError(values.date),
      travelClass: required(values.travelClass, 'Travel class'),
    }
    if (!nextErrors.to && values.from.trim() && values.from.trim().toLowerCase() === values.to.trim().toLowerCase()) {
      nextErrors.to = 'Origin and destination must be different.'
    }
    setErrors(nextErrors)
    setFormError('')
    if (hasErrors(nextErrors)) return
    setSubmitting(true)
    try {
      const response = await api.post('/api/seeker/searches', {
        originStation: values.from.trim(),
        destinationStation: values.to.trim(),
        journeyDate: values.date,
        travelClass: values.travelClass,
      })
      navigate(`/seeker/searches/${response.data.id}`, { replace: true, state: { saved: true } })
    } catch (error) {
      setFormError(apiError(error, 'The search was not saved.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="New search"
        description="Save the journey you want to watch. This does not book a seat or contact a contributor."
      />
      <form onSubmit={submit} noValidate className="mt-6 max-w-3xl space-y-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Source station" name="from" value={values.from} onChange={update} error={errors.from} placeholder="Mumbai Central" />
          <Input label="Destination station" name="to" value={values.to} onChange={update} error={errors.to} placeholder="New Delhi" />
          <DatePicker label="Journey date" name="date" value={values.date} onChange={update} error={errors.date} />
          <Select label="Travel class" name="travelClass" value={values.travelClass} onChange={update} error={errors.travelClass} placeholder="Select a class" options={toOptions(travelClasses)} />
        </div>
        <aside className="rounded-xl border border-line bg-canvas px-4 py-3 text-sm leading-6 text-muted">
          {searchNotice} EasyTicket does not collect a PNR, ticket QR code, or railway password, and it does not show another traveller’s contact details. Check availability on an authorised railway booking channel.
        </aside>
        {formError && <p className="text-sm text-danger">{formError}</p>}
        <Button type="submit" disabled={submitting}>{submitting ? 'Saving search' : 'Save search'}</Button>
      </form>
    </div>
  )
}
