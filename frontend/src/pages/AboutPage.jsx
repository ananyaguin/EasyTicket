import { Link } from 'react-router-dom'

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-sm font-semibold text-accent">About</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink">A notice board for journeys people may give up.</h1>
      <div className="mt-6 space-y-4 text-sm leading-7 text-muted">
        <p>
          EasyTicket connects contributors who intend to cancel a booking with seekers watching the same route, date, and class. When those details overlap, both people get a notification.
        </p>
        <p>
          The notice is a cancellation intention. It is not a confirmed seat, a railway reservation, or a ticket that can be handed to a stranger. Booking and cancellation stay with authorised railway channels.
        </p>
        <p>
          Today each account has one role: contributor, seeker, or administrator. The product is meant to let one person use both traveller experiences later. That needs a change to how accounts are stored, so this version does not pretend a login can switch roles.
        </p>
      </div>
      <p className="mt-8 text-sm">
        <Link to="/#how-it-works" className="font-semibold text-accent">See how it works</Link>
      </p>
    </article>
  )
}
