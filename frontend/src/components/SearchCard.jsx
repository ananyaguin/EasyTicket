import Button from './Button'
import StatusBadge from './StatusBadge'
import { formatSubmitted, searchNotice, statusLabel } from '../utils/searches'

export default function SearchCard({ search }) {
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-navy">{search.originStation} → {search.destinationStation}</h2>
          <p className="mt-1 text-sm text-muted">{search.journeyDate} · {search.travelClass}</p>
        </div>
        <StatusBadge status={statusLabel(search.status)} />
      </div>
      <p className="mt-3 text-xs text-muted">{searchNotice}</p>
      <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">Submitted {formatSubmitted(search.createdAt)}</p>
        <Button variant="outline" to={`/seeker/searches/${search.id}`}>View Details</Button>
      </div>
    </article>
  )
}
