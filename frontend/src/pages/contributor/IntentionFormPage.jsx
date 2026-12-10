import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/Button'
import DatePicker from '../../components/DatePicker'
import Input from '../../components/Input'
import PageHeader from '../../components/PageHeader'
import Select from '../../components/Select'
import { cancellationReasons, ticketStatuses, toOptions, travelClasses } from '../../data/options'
import api, { apiError } from '../../services/api'
import { hasErrors, required } from '../../utils/validate'
import { seatNotice } from '../../utils/intentions'

const initial = {
  from: '',
  to: '',
  trainNumber: '',
  trainName: '',
  date: '',
  travelClass: '',
  ticketStatus: '',
  reason: '',
}

const steps = ['Route', 'Journey', 'Review']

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
  if (new Date(`${value}T00:00:00`) <= today) return 'Journey date must be in the future.'
  return ''
}

function trainError(value) {
  const missing = required(value, 'Train number')
  if (missing) return missing
  if (!/\d/.test(value)) return 'Train number must include a digit.'
  return ''
}

export default function IntentionFormPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState(initial)
  const [confirmed, setConfirmed] = useState(false)
  const [confirmError, setConfirmError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(event) {
    const { name, value } = event.target
    setFormError('')
    setValues((current) => ({ ...current, [name]: value }))
  }

  function routeErrors() {
    const next = {
      ...initial,
      from: stationError(values.from, 'Source station'),
      to: stationError(values.to, 'Destination station'),
      date: dateError(values.date),
    }
    if (!next.to && values.from.trim() && values.from.trim().toLowerCase() === values.to.trim().toLowerCase()) {
      next.to = 'Origin and destination must be different.'
    }
    return next
  }

  function journeyErrors() {
    return {
      ...initial,
      trainNumber: trainError(values.trainNumber),
      travelClass: required(values.travelClass, 'Travel class'),
      ticketStatus: required(values.ticketStatus, 'Ticket status'),
      reason: required(values.reason, 'Cancellation reason'),
    }
  }

  function continueForm(event) {
    event.preventDefault()
    const nextErrors = step === 0 ? routeErrors() : journeyErrors()
    setErrors(nextErrors)
    if (step === 1 && !confirmed) {
      setConfirmError('Confirm that this is a cancellation intention before you continue.')
      return
    }
    setConfirmError('')
    if (hasErrors(nextErrors)) return
    setStep((current) => current + 1)
  }

  async function submit(event) {
    event.preventDefault()
    const route = routeErrors()
    const journey = journeyErrors()
    const nextErrors = {
      ...initial,
      from: route.from,
      to: route.to,
      date: route.date,
      trainNumber: journey.trainNumber,
      travelClass: journey.travelClass,
      ticketStatus: journey.ticketStatus,
      reason: journey.reason,
    }
    setErrors(nextErrors)
    if (!confirmed) {
      setConfirmError('Confirm that this is a cancellation intention before you submit.')
      return
    }
    if (hasErrors(nextErrors)) {
      setStep(nextErrors.from || nextErrors.to || nextErrors.date ? 0 : 1)
      return
    }
    setSubmitting(true)
    setFormError('')
    try {
      const response = await api.post('/api/contributor/intentions', {
        originStation: values.from.trim(),
        destinationStation: values.to.trim(),
        journeyDate: values.date,
        trainNumber: values.trainNumber.trim(),
        trainName: values.trainName.trim() || null,
        travelClass: values.travelClass,
        ticketStatus: values.ticketStatus,
        cancellationReason: values.reason,
      })
      navigate(`/contributor/journeys/${response.data.id}`, { replace: true, state: { saved: true } })
    } catch (error) {
      setFormError(apiError(error, 'The intention was not saved.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Submit cancellation intention"
        description="Tell other travellers you may no longer take this journey. Do not enter a PNR, ticket QR code, or railway password."
      />
      <ol className="mt-6 flex flex-wrap gap-2" aria-label="Progress">
        {steps.map((label, index) => (
          <li key={label} className={`rounded-full px-3 py-1 text-xs font-semibold ${index === step ? 'bg-navy text-white' : 'bg-card text-muted'}`}>
            {index + 1}. {label}
          </li>
        ))}
      </ol>
      <form onSubmit={step === 2 ? submit : continueForm} noValidate className="mt-4 max-w-3xl space-y-4 rounded-2xl border border-line bg-card p-5 shadow-card">
        {step === 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Source station" name="from" value={values.from} onChange={update} error={errors.from} hint="The station you would have departed from." placeholder="Mumbai Central" />
            <Input label="Destination station" name="to" value={values.to} onChange={update} error={errors.to} hint="The station you would have arrived at." placeholder="New Delhi" />
            <DatePicker label="Journey date" name="date" value={values.date} onChange={update} error={errors.date} />
          </div>
        )}
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Train number" name="trainNumber" value={values.trainNumber} onChange={update} error={errors.trainNumber} hint="The number printed on the public timetable." />
            <Input label="Train name" name="trainName" value={values.trainName} onChange={update} hint="Optional. Helpful when the number is easy to mix up." />
            <Select label="Travel class" name="travelClass" value={values.travelClass} onChange={update} error={errors.travelClass} placeholder="Select a class" options={toOptions(travelClasses)} />
            <Select label="Ticket status" name="ticketStatus" value={values.ticketStatus} onChange={update} error={errors.ticketStatus} placeholder="Select a status" options={toOptions(ticketStatuses)} hint="This describes your plan with the railway, not a seat you can hand over." />
            <Select label="Cancellation reason" name="reason" value={values.reason} onChange={update} error={errors.reason} placeholder="Select a reason" options={toOptions(cancellationReasons)} />
            <label className="flex items-start gap-3 text-sm leading-6 text-ink sm:col-span-2">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-accent"
                checked={confirmed}
                onChange={(event) => {
                  setConfirmed(event.target.checked)
                  setConfirmError('')
                }}
              />
              <span>I am recording a cancellation intention. This is not a ticket transfer, and EasyTicket will not collect a PNR or booking document.</span>
            </label>
            {confirmError && <p className="text-sm text-danger sm:col-span-2">{confirmError}</p>}
          </div>
        )}
        {step === 2 && (
          <dl className="grid gap-4 sm:grid-cols-2">
            {[
              ['From', values.from],
              ['To', values.to],
              ['Journey date', values.date],
              ['Train', `${values.trainNumber}${values.trainName.trim() ? ` · ${values.trainName.trim()}` : ''}`],
              ['Class', values.travelClass],
              ['Status', values.ticketStatus],
              ['Reason', values.reason],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
                <dd className="mt-1 text-sm font-medium text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <aside className="rounded-xl border border-line bg-canvas px-4 py-3 text-sm leading-6 text-muted">
          An intention is not a ticket transfer. Cancel with the railway through an authorised channel. {seatNotice}
        </aside>
        {formError && <p className="text-sm text-danger">{formError}</p>}
        <div className="flex flex-wrap gap-3">
          {step > 0 && <Button variant="outline" onClick={() => setStep((current) => current - 1)}>Back</Button>}
          <Button type="submit" disabled={submitting}>{step === 2 ? (submitting ? 'Saving intention' : 'Submit intention') : 'Continue'}</Button>
        </div>
      </form>
    </div>
  )
}
