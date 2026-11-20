import Button from './Button'
import StatusBadge from './StatusBadge'

function TimeBlock({ time, station, code, align = 'start' }) {
  return (
    <div className={align === 'end' ? 'sm:text-right' : ''}>
      {time ? <p className="text-2xl font-semibold tracking-tight text-navy">{time}</p> : null}
      <p className={time ? 'mt-1 text-sm font-medium text-ink' : 'text-sm font-medium text-ink'}>{station}</p>
      {code ? <p className="text-xs text-muted">{code}</p> : null}
    </div>
  )
}

export default function JourneyCard({ journey }) {
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-navy">{journey.trainName}</h2>
          <p className="mt-1 text-sm text-muted">Train {journey.trainNumber}</p>
        </div>
        <div className="text-right">
          <StatusBadge status={journey.status} />
          <p className="mt-1 text-xs text-muted">{journey.notice || 'Not a confirmed seat'}</p>
        </div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center">
        <TimeBlock time={journey.depart} station={journey.from} code={journey.fromCode} />
        <div className="text-sm text-muted sm:px-4 sm:text-center">
          {journey.duration ? <p>{journey.duration}</p> : null}
          {journey.duration ? <div className="my-2 hidden h-px bg-line sm:block" /> : null}
          <p>{journey.date}</p>
        </div>
        <TimeBlock time={journey.arrive} station={journey.to} code={journey.toCode} align="end" />
      </div>
      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Class <span className="font-medium text-ink">{journey.travelClass}</span>
          {journey.submittedAt ? <span> · Submitted {journey.submittedAt}</span> : null}
        </p>
        <Button variant="outline" to={journey.detailsTo || `/journeys/${journey.id}`}>View Details</Button>
      </div>
    </article>
  )
}
