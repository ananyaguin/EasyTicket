import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../components/Button'
import ConfirmationModal from '../components/ConfirmationModal'
import EmptyState from '../components/EmptyState'
import SampleNotice from '../components/SampleNotice'
import StatusBadge from '../components/StatusBadge'
import { findJourney } from '../data/sample'

function Fact({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink">{value || '—'}</p>
    </div>
  )
}

export default function MatchDetailsPage() {
  const { id } = useParams()
  const journey = findJourney(id)
  const [open, setOpen] = useState(false)

  if (!journey) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          title="Sample journey not found"
          description="This preview only includes the journeys shown in Browse Journeys."
          action={<Button to="/journeys">Back to journeys</Button>}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/journeys" className="text-sm font-medium text-accent">Back to journeys</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-navy">{journey.trainName}</h1>
          <p className="mt-1 text-sm text-muted">Train {journey.trainNumber}</p>
        </div>
        <StatusBadge status={journey.status} />
      </div>
      <div className="mt-5">
        <SampleNotice />
      </div>
      <section className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <h2 className="text-lg font-semibold text-navy">Journey details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Fact label="From" value={`${journey.from} (${journey.fromCode})`} />
          <Fact label="To" value={`${journey.to} (${journey.toCode})`} />
          <Fact label="Departure" value={journey.depart} />
          <Fact label="Arrival" value={journey.arrive} />
          <Fact label="Duration" value={journey.duration} />
          <Fact label="Date" value={journey.date} />
          <Fact label="Travel class" value={journey.travelClass} />
        </div>
      </section>
      <section className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <h2 className="text-lg font-semibold text-navy">Contributor-submitted information</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Name, phone number, and email are not shown.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Fact label="Ticket status" value={journey.ticketStatus} />
          <Fact label="Cancellation reason" value={journey.reason} />
          <Fact label="Class noted" value={journey.travelClass} />
          <Fact label="Intent status" value={journey.status} />
        </div>
      </section>
      <section className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <h2 className="text-lg font-semibold text-navy">Matching explanation</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          This record appears because a sample contributor noted the same route, date, and class. The status describes the intention only. It does not mean a seat is free, held, or transferable.
        </p>
        <div className="mt-5">
          <Button onClick={() => setOpen(true)}>Request availability</Button>
        </div>
      </section>
      <section className="mt-4 rounded-2xl bg-navy p-5 text-white">
        <h2 className="text-lg font-semibold">Official booking</h2>
        <p className="mt-2 text-sm leading-6 text-white/75">
          Buy, change, or cancel the railway ticket on an authorised railway booking channel. EasyTicket does not complete that booking and does not move a ticket between people.
        </p>
      </section>
      <ConfirmationModal
        open={open}
        title="Request was not sent"
        confirmLabel="Close"
        hideCancel
        onClose={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      >
        Availability requests are not connected yet. This action does not contact a contributor, reserve a seat, or transfer a ticket.
      </ConfirmationModal>
    </div>
  )
}
