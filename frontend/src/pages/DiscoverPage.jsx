import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import Button from '../components/Button'
import DatePicker from '../components/DatePicker'
import EmptyState from '../components/EmptyState'
import Input from '../components/Input'
import LoadingState from '../components/LoadingState'
import OpportunityCard from '../components/OpportunityCard'
import Select from '../components/Select'
import { toOptions, travelClasses } from '../data/options'
import { useAuth } from '../hooks/useAuth'
import api, { apiError } from '../services/api'
import { matchNotice, opportunityMatches, statusLabel } from '../utils/matches'

function readQuery(params) {
  return {
    from: params.get('from') || '',
    to: params.get('to') || '',
    date: params.get('date') || '',
    travelClass: params.get('class') || '',
  }
}

function searchReady(query) {
  return query.from.trim().length >= 2 && query.to.trim().length >= 2 && query.date && query.travelClass
}

function dateProblem(value) {
  if (!value) return ''
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (new Date(`${value}T00:00:00`) < today) return 'Journey date must be today or in the future.'
  return ''
}

export default function DiscoverPage() {
  const { user, ready } = useAuth()
  const [params, setParams] = useSearchParams()
  const searchKey = params.toString()
  const committed = readQuery(params)
  const [draft, setDraft] = useState(committed)
  const [draftKey, setDraftKey] = useState(searchKey)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState('')
  const location = useLocation()
  const embedded = location.pathname.startsWith('/contributor') || location.pathname.startsWith('/seeker')
  const values = draftKey === searchKey ? draft : committed
  if (draftKey !== searchKey) {
    setDraftKey(searchKey)
    setDraft(committed)
  }

  const role = user?.role
  const canRead = role === 'SEEKER' || role === 'CONTRIBUTOR'
  if (ready && !canRead && loading) setLoading(false)

  useEffect(() => {
    if (!ready || !canRead) return undefined
    let active = true
    const path = role === 'SEEKER' ? '/api/seeker/matches' : '/api/contributor/matches'
    api.get(path)
      .then((response) => {
        if (!active) return
        setError('')
        setRows(Array.isArray(response.data) ? response.data : [])
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load opportunities.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [ready, canRead, role, reload])

  const results = rows.filter((item) => opportunityMatches(item, committed))
  const dateError = dateProblem(committed.date)
  const sameStation = committed.from.trim() && committed.from.trim().toLowerCase() === committed.to.trim().toLowerCase()

  function commitSearch(event) {
    event.preventDefault()
    setSaved('')
    const next = new URLSearchParams()
    if (values.from.trim()) next.set('from', values.from.trim())
    if (values.to.trim()) next.set('to', values.to.trim())
    if (values.date) next.set('date', values.date)
    if (values.travelClass) next.set('class', values.travelClass)
    setParams(next)
  }

  async function saveSearch() {
    setSaving(true)
    setSaved('')
    setError('')
    try {
      await api.post('/api/seeker/searches', {
        originStation: committed.from.trim(),
        destinationStation: committed.to.trim(),
        journeyDate: committed.date,
        travelClass: committed.travelClass,
      })
      setSaved('Search saved. EasyTicket will keep it with your account and can notify you when an intention overlaps it.')
      setLoading(true)
      setReload((current) => current + 1)
    } catch (requestError) {
      setError(apiError(requestError, 'The search was not saved.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <section className={embedded ? 'rounded-2xl border border-line bg-card p-5' : 'border-b border-line bg-card'}>
        <div className={embedded ? '' : 'mx-auto max-w-6xl px-4 py-8'}>
          <p className="text-sm font-semibold text-accent">Discover</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Cancellation intentions on your route</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">
            {matchNotice} Train names appear only when the contributor entered them. EasyTicket does not show live railway availability.
          </p>
          <form onSubmit={commitSearch} className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end">
            <Input label="Origin" name="from" value={values.from} onChange={(event) => setDraft((current) => ({ ...current, from: event.target.value }))} placeholder="Mumbai Central" />
            <Input label="Destination" name="to" value={values.to} onChange={(event) => setDraft((current) => ({ ...current, to: event.target.value }))} placeholder="New Delhi" />
            <DatePicker label="Journey date" name="date" value={values.date} onChange={(event) => setDraft((current) => ({ ...current, date: event.target.value }))} />
            <Select label="Travel class" name="travelClass" value={values.travelClass} onChange={(event) => setDraft((current) => ({ ...current, travelClass: event.target.value }))} placeholder="Any class" options={toOptions(travelClasses)} />
            <Button type="submit" className="w-full xl:w-auto">Search</Button>
          </form>
        </div>
      </section>
      <div className={embedded ? 'mt-5 space-y-4' : 'mx-auto max-w-6xl space-y-4 px-4 py-6'}>
        {dateError && <p className="text-sm text-danger">{dateError}</p>}
        {sameStation && <p className="text-sm text-danger">Origin and destination must be different.</p>}
        {saved && <p className="rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink">{saved}</p>}
        {error && (
          <div className="rounded-2xl border border-line bg-card p-5">
            <p className="text-sm text-danger">{error}</p>
            <Button className="mt-4" onClick={() => { setError(''); setLoading(true); setReload((current) => current + 1) }}>Try again</Button>
          </div>
        )}
        {ready && !user && (
          <EmptyState
            title="Sign in to see your opportunities"
            description="EasyTicket does not publish a public list of other people’s journeys. A seeker account can save this route and see cancellation intentions that overlap it."
            action={<Button to="/register?role=seeker">Create a seeker account</Button>}
          />
        )}
        {role === 'ADMIN' && (
          <EmptyState
            title="Discovery is for travellers"
            description="Administrator tools stay in the admin overview. This page does not list private intentions."
            action={<Button to="/admin">Open admin overview</Button>}
          />
        )}
        {role === 'CONTRIBUTOR' && (
          <p className="text-sm leading-6 text-muted">
            This account records cancellation intentions. The cards below are your own active intentions that overlap the search. Seeker names are not shown. Saving a journey search needs a seeker account, which this login cannot switch to yet.
          </p>
        )}
        {loading && <LoadingState label="Loading opportunities" cards />}
        {canRead && !loading && !error && results.length === 0 && (
          <EmptyState
            title="No matching intention yet"
            description={role === 'SEEKER'
              ? 'Nothing in your saved searches overlaps this route right now. Save the search and EasyTicket can tell you if an intention appears later.'
              : 'None of your active intentions overlap this route. Record one if you can no longer take the journey.'}
            action={role === 'SEEKER' ? (
              <Button onClick={saveSearch} disabled={saving || !searchReady(committed) || Boolean(dateError) || Boolean(sameStation)}>
                {saving ? 'Saving search' : 'Save this search'}
              </Button>
            ) : <Button to="/contributor/intentions/new">Record a cancellation intention</Button>}
          />
        )}
        {canRead && !loading && results.map((item) => (
          <OpportunityCard
            key={item.id || item.intentionId}
            origin={item.originStation}
            destination={item.destinationStation}
            date={item.journeyDate}
            travelClass={item.travelClass}
            trainNumber={item.trainNumber}
            trainName={item.trainName}
            badge={role === 'SEEKER' ? statusLabel(item.status) : (item.matchCount > 0 ? 'Potential' : 'Active')}
            note={role === 'SEEKER'
              ? `${item.ticketStatus || 'Intention recorded'}${item.cancellationReason ? ` · ${item.cancellationReason}` : ''}. ${matchNotice}`
              : `${item.matchCount} saved search${item.matchCount === 1 ? '' : 'es'} overlap this intention. ${matchNotice}`}
            updated="Shown from your account. Not a live railway board."
            to={role === 'SEEKER' ? `/seeker/matches/${item.id}` : `/contributor/journeys/${item.intentionId}`}
          />
        ))}
        {role === 'SEEKER' && !loading && results.length > 0 && searchReady(committed) && !dateError && !sameStation && (
          <div className="flex justify-end">
            <Button variant="outline" onClick={saveSearch} disabled={saving}>{saving ? 'Saving search' : 'Save this search too'}</Button>
          </div>
        )}
      </div>
    </div>
  )
}
