import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import SampleNotice from '../../components/SampleNotice'
import { sampleSearches } from '../../data/sample'

export default function MySearchesPage() {
  return (
    <div>
      <PageHeader title="My searches" description="Sample searches. Each one opens the journey results layout." />
      <div className="mt-5">
        <SampleNotice />
      </div>
      <ul className="mt-4 space-y-3">
        {sampleSearches.map((search) => {
          const params = new URLSearchParams({
            from: search.from,
            to: search.to,
            date: search.date,
            class: search.travelClass,
            passengers: search.passengers,
          })
          return (
            <li key={search.id}>
              <Link to={`/journeys?${params.toString()}`} className="block rounded-2xl border border-line bg-white px-5 py-4 shadow-card hover:border-accent/40">
                <p className="font-semibold text-navy">{search.from} → {search.to}</p>
                <p className="mt-1 text-sm text-muted">{search.date} · {search.travelClass} · {search.passengers} passengers</p>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
