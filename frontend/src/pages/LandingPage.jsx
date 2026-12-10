import { Bell, Compass, Route, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import DatePicker from '../components/DatePicker'
import Input from '../components/Input'
import LoadingState from '../components/LoadingState'
import OpportunityCard from '../components/OpportunityCard'
import Select from '../components/Select'
import { toOptions, travelClasses } from '../data/options'
import { useAuth } from '../hooks/useAuth'
import api from '../services/api'
import { discoverFor } from '../utils/roles'
import { matchNotice, statusLabel } from '../utils/matches'

const steps = [
  { title: 'Record an intention', text: 'A contributor enters the route, date, train, and class they can no longer use. No PNR or ticket file is collected.' },
  { title: 'Save a search', text: 'A seeker saves the same kind of journey. EasyTicket compares it with active intentions.' },
  { title: 'Get a notice', text: 'When they overlap, both people see a potential match. The seat still has to be checked on an authorised railway channel.' },
]

const benefits = [
  { icon: Compass, title: 'One place to look', text: 'Search by origin, destination, date, and class instead of browsing a catalogue of trains.' },
  { icon: Route, title: 'Both sides of the journey', text: 'Contributors share plans to cancel. Seekers watch for those plans on their own routes.' },
  { icon: Bell, title: 'A notice, not a booking', text: 'Notifications say a cancellation intention exists. They do not confirm a seat or move a ticket.' },
  { icon: ShieldCheck, title: 'Your booking stays with the railway', text: 'EasyTicket does not resell confirmed tickets or ask for railway passwords.' },
]

const questions = [
  { q: 'Is a match a confirmed seat?', a: 'No. A match means a contributor has recorded a cancellation intention for the same route, date, and class as a saved search.' },
  { q: 'Can I take someone else’s ticket?', a: 'No. Ordinary confirmed tickets are not transferred between strangers here. Book or cancel through an authorised railway channel.' },
  { q: 'Why is the discover list sometimes empty?', a: 'There is no public board of other people’s journeys. Opportunities appear from the searches and intentions on the signed-in account.' },
  { q: 'Can one login do both jobs today?', a: 'Not yet. Each account has one role. Using both experiences needs a later change to the account model.' },
]

function RecentOpportunities({ user, ready }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const canRead = user?.role === 'SEEKER' || user?.role === 'CONTRIBUTOR'
  if (ready && !canRead && loading) setLoading(false)

  useEffect(() => {
    if (!ready || !canRead) return undefined
    let active = true
    const path = user.role === 'SEEKER' ? '/api/seeker/matches' : '/api/contributor/matches'
    api.get(path)
      .then((response) => {
        if (!active) return
        const list = Array.isArray(response.data) ? response.data : []
        setRows(user.role === 'CONTRIBUTOR' ? list.filter((item) => item.matchCount > 0) : list)
      })
      .catch(() => {
        if (active) setRows([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [ready, canRead, user])

  if (!ready) return <LoadingState label="Loading opportunities" cards />
  if (!user || user.role === 'ADMIN') {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-card px-6 py-10">
        <h3 className="text-lg font-semibold text-ink">Opportunities stay on your account</h3>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          EasyTicket does not publish sample trains or a live railway board. Sign in as a seeker to see intentions that overlap your saved searches.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button to="/register?role=seeker">Create a seeker account</Button>
          <Button variant="outline" to="/discover">Open discover</Button>
        </div>
      </div>
    )
  }
  if (loading) return <LoadingState label="Loading opportunities" cards />
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-card px-6 py-10">
        <h3 className="text-lg font-semibold text-ink">No overlap on this account yet</h3>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{matchNotice}</p>
        <div className="mt-5">
          <Button to={discoverFor(user.role)}>Search a route</Button>
        </div>
      </div>
    )
  }
  return (
    <div className="space-y-4">
      {rows.slice(0, 3).map((item) => (
        <OpportunityCard
          key={item.id || item.intentionId}
          origin={item.originStation}
          destination={item.destinationStation}
          date={item.journeyDate}
          travelClass={item.travelClass}
          trainNumber={item.trainNumber}
          trainName={item.trainName}
          badge={user.role === 'SEEKER' ? statusLabel(item.status) : 'Potential'}
          note={matchNotice}
          updated="Loaded from your account."
          to={user.role === 'SEEKER' ? `/seeker/matches/${item.id}` : `/contributor/journeys/${item.intentionId}`}
        />
      ))}
    </div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()
  const { user, ready } = useAuth()
  const [query, setQuery] = useState({ from: '', to: '', date: '', travelClass: '' })

  function update(event) {
    setQuery((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function search(event) {
    event.preventDefault()
    const next = new URLSearchParams()
    if (query.from.trim()) next.set('from', query.from.trim())
    if (query.to.trim()) next.set('to', query.to.trim())
    if (query.date) next.set('date', query.date)
    if (query.travelClass) next.set('class', query.travelClass)
    const suffix = next.toString()
    navigate(`${discoverFor(user?.role)}${suffix ? `?${suffix}` : ''}`)
  }

  return (
    <div>
      <section className="relative min-h-[88vh] overflow-hidden bg-canvas text-white">
        <img src="/images/tracks.svg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/75 to-transparent" />
        <div className="relative mx-auto grid min-h-[88vh] max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Cancellation intentions</p>
            <h1 className="mt-4 max-w-xl text-5xl font-semibold tracking-tight text-ink sm:text-6xl lg:text-7xl">Your next journey starts here.</h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-muted sm:text-lg">
              Discover railway cancellation intentions and stay updated on matching travel opportunities.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to={discoverFor(user?.role)}>Explore opportunities</Button>
              <Button variant="outline" to="/register?role=contributor">Create cancellation intention</Button>
            </div>
          </div>
          <form onSubmit={search} className="rounded-[28px] border border-white/10 bg-card/90 p-5 text-ink shadow-card backdrop-blur-xl sm:p-6">
            <h2 className="text-lg font-semibold text-ink">Search a journey</h2>
            <p className="mt-1 text-sm text-muted">A match is a cancellation intention, not a confirmed seat.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Input label="Origin" name="from" value={query.from} onChange={update} placeholder="Mumbai Central" />
              <Input label="Destination" name="to" value={query.to} onChange={update} placeholder="New Delhi" />
              <DatePicker label="Journey date" name="date" value={query.date} onChange={update} />
              <Select label="Travel class" name="travelClass" value={query.travelClass} onChange={update} placeholder="Any class" options={toOptions(travelClasses)} />
            </div>
            <Button type="submit" className="mt-4 w-full">Discover</Button>
          </form>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-semibold tracking-tight text-ink">How it works</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <article key={step.title} className="rounded-2xl border border-line bg-card p-5 shadow-card">
              <p className="text-sm font-semibold text-accent">0{index + 1}</p>
              <h3 className="mt-3 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-ink">Recent matching opportunities</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">These cards use the signed-in account’s matches. Empty means no overlap was returned, not that a train was invented.</p>
            </div>
            <Button variant="outline" to={discoverFor(user?.role)}>Discover opportunities</Button>
          </div>
          <div className="mt-8">
            <RecentOpportunities user={user} ready={ready} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-semibold tracking-tight text-ink">Why travellers use EasyTicket</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {benefits.map((item) => (
            <article key={item.title} className="rounded-2xl border border-line bg-card p-5 shadow-card">
              <item.icon className="h-5 w-5 text-accent" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="faq" className="border-t border-line bg-card">
        <div className="mx-auto max-w-3xl px-4 py-16">
          <h2 className="text-3xl font-semibold tracking-tight text-ink">Questions</h2>
          <div className="mt-6 divide-y divide-line rounded-2xl border border-line">
            {questions.map((item) => (
              <details key={item.q} className="group px-5 py-4">
                <summary className="cursor-pointer text-sm font-semibold text-ink">{item.q}</summary>
                <p className="mt-2 text-sm leading-6 text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
