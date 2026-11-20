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

export default function IntentionFormPage() {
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
      trainNumber: required(values.trainNumber, 'Train number'),
      date: dateError(values.date),
      travelClass: required(values.travelClass, 'Travel class'),
      ticketStatus: required(values.ticketStatus, 'Ticket status'),
      reason: required(values.reason, 'Cancellation reason'),
    }
    if (!nextErrors.to && values.from.trim() && values.from.trim().toLowerCase() === values.to.trim().toLowerCase()) {
      nextErrors.to = 'Origin and destination must be different.'
    }
    setErrors(nextErrors)
    setFormError('')
    if (hasErrors(nextErrors)) return
    setSubmitting(true)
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
      <form onSubmit={submit} noValidate className="mt-6 max-w-3xl space-y-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Source station" name="from" value={values.from} onChange={update} error={errors.from} hint="The station you would have departed from." placeholder="Mumbai Central" />
          <Input label="Destination station" name="to" value={values.to} onChange={update} error={errors.to} hint="The station you would have arrived at." placeholder="New Delhi" />
          <Input label="Train number" name="trainNumber" value={values.trainNumber} onChange={update} error={errors.trainNumber} hint="The number printed on the public timetable." />
          <Input label="Train name" name="trainName" value={values.trainName} onChange={update} hint="Optional. Helpful when the number is easy to mix up." />
          <DatePicker label="Journey date" name="date" value={values.date} onChange={update} error={errors.date} />
          <Select label="Travel class" name="travelClass" value={values.travelClass} onChange={update} error={errors.travelClass} placeholder="Select a class" options={toOptions(travelClasses)} />
          <Select label="Ticket status" name="ticketStatus" value={values.ticketStatus} onChange={update} error={errors.ticketStatus} placeholder="Select a status" options={toOptions(ticketStatuses)} hint="This describes your plan with the railway, not a seat you can hand over." />
          <Select label="Cancellation reason" name="reason" value={values.reason} onChange={update} error={errors.reason} placeholder="Select a reason" options={toOptions(cancellationReasons)} />
        </div>
        <aside className="rounded-xl border border-line bg-canvas px-4 py-3 text-sm leading-6 text-muted">
          Cancellation policy: an intention is not a ticket transfer. Cancel with the railway through an authorised channel. EasyTicket does not collect PNRs, ticket QR codes, or railway account passwords, and it does not promise that a seat will become available. {seatNotice}
        </aside>
        {formError && <p className="text-sm text-danger">{formError}</p>}
        <Button type="submit" disabled={submitting}>{submitting ? 'Saving intention' : 'Submit intention'}</Button>
      </form>
    </div>
  )
}
