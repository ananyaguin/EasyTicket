import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import JourneyCard from '../../components/JourneyCard'
import PageHeader from '../../components/PageHeader'
import SampleNotice from '../../components/SampleNotice'
import SearchPanel from '../../components/SearchPanel'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../hooks/useAuth'
import { sampleJourneys, sampleRequests, sampleSearches } from '../../data/sample'

const initial = { from: '', to: '', date: '', travelClass: '', passengers: '1' }

export default function SeekerDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [draft, setDraft] = useState(initial)

  function search(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (draft.from.trim()) params.set('from', draft.from.trim())
    if (draft.to.trim()) params.set('to', draft.to.trim())
    if (draft.date) params.set('date', draft.date)
    if (draft.travelClass) params.set('class', draft.travelClass)
    if (draft.passengers) params.set('passengers', draft.passengers)
    navigate(`/journeys?${params.toString()}`)
  }

  return (
    <div>
      <PageHeader
        title={user ? `Welcome back, ${user.fullName}` : 'Welcome back'}
        description="Search a route, then review sample intentions. Booking still happens on an authorised railway channel."
      />
      <section className="mt-5 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
        <SearchPanel
          values={draft}
          onChange={(name, value) => setDraft((current) => ({ ...current, [name]: value }))}
          onSubmit={search}
        />
      </section>
      <div className="mt-4">
        <SampleNotice />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard label="Recent searches" value={String(sampleSearches.length)} hint="Sample searches" />
        <StatCard label="Matching opportunities" value="2" hint="Shown below" />
        <StatCard label="Request activity" value={String(sampleRequests.length)} hint="None reserve a seat" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold text-navy">Recent searches</h2>
          <ul className="mt-3 space-y-3">
            {sampleSearches.map((searchItem) => {
              const query = new URLSearchParams({
                from: searchItem.from,
                to: searchItem.to,
                date: searchItem.date,
                class: searchItem.travelClass,
                passengers: searchItem.passengers,
              })
              return (
                <li key={searchItem.id}>
                  <Link to={`/journeys?${query.toString()}`} className="block rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-card hover:border-accent/40">
                    <p className="font-medium text-navy">{searchItem.from} → {searchItem.to}</p>
                    <p className="mt-1 text-muted">{searchItem.date} · {searchItem.travelClass} · {searchItem.passengers} passengers</p>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <h2 className="text-lg font-semibold text-navy">Helpful travel information</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            A matching intention means someone recorded a plan to cancel. Check the train on an authorised railway booking channel before you travel. EasyTicket cannot hold a seat for you.
          </p>
        </section>
      </div>
      <section className="mt-6 space-y-4">
        <h2 className="text-lg font-semibold text-navy">Matching opportunities</h2>
        {sampleJourneys.slice(0, 2).map((journey) => (
          <JourneyCard key={journey.id} journey={journey} />
        ))}
      </section>
    </div>
  )
}
