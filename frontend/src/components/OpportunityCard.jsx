import Button from './Button'
import StatusBadge from './StatusBadge'

export default function OpportunityCard({
  origin,
  destination,
  date,
  travelClass,
  trainNumber,
  trainName,
  badge,
  note,
  updated,
  to,
  actionLabel = 'View details',
}) {
  return (
    <article className="rounded-2xl border border-line bg-card p-5 shadow-card transition hover:border-accent/40">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">{origin} → {destination}</h2>
          <p className="mt-1 text-sm text-muted">
            {date} · {travelClass}
            {trainNumber ? ` · Train ${trainNumber}` : ''}
            {trainName ? ` · ${trainName}` : ''}
          </p>
        </div>
        {badge && <StatusBadge status={badge} />}
      </div>
      {note && <p className="mt-3 text-sm leading-6 text-muted">{note}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-xs text-muted">{updated || 'A cancellation intention, not a confirmed seat.'}</p>
        {to && <Button variant="outline" to={to}>{actionLabel}</Button>}
      </div>
    </article>
  )
}
