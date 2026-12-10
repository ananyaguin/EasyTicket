import { useEffect, useState } from 'react'
import { Ban, Bell, CalendarClock, Route, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import LoadingState from '../../components/LoadingState'
import NotificationCard from '../../components/NotificationCard'
import OpportunityCard from '../../components/OpportunityCard'
import PageHeader from '../../components/PageHeader'
import SearchCard from '../../components/SearchCard'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../hooks/useAuth'
import { refreshNotifications, useUnreadCount } from '../../hooks/useUnreadCount'
import api, { apiError } from '../../services/api'
import { formatSubmitted } from '../../utils/intentions'
import { matchNotice, statusLabel } from '../../utils/matches'
import { countsFor, searchNotice } from '../../utils/searches'

export default function SeekerDashboard() {
  const { user } = useAuth()
  const unread = useUnreadCount()
  const [searches, setSearches] = useState([])
  const [matches, setMatches] = useState([])
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function apply(searchResponse, matchResponse, noteResponse) {
    setSearches(searchResponse.data)
    setMatches(matchResponse.data)
    setNotes(noteResponse.data)
  }

  function load() {
    setLoading(true)
    setError('')
    Promise.all([
      api.get('/api/seeker/searches'),
      api.get('/api/seeker/matches'),
      api.get('/api/notifications'),
    ])
      .then(([searchResponse, matchResponse, noteResponse]) => apply(searchResponse, matchResponse, noteResponse))
      .catch((requestError) => setError(apiError(requestError, 'Could not load your overview.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    Promise.all([
      api.get('/api/seeker/searches'),
      api.get('/api/seeker/matches'),
      api.get('/api/notifications'),
    ])
      .then(([searchResponse, matchResponse, noteResponse]) => {
        if (!active) return
        apply(searchResponse, matchResponse, noteResponse)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load your overview.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const counts = countsFor(searches)

  return (
    <div>
      <PageHeader
        title={user ? `Welcome back, ${user.fullName}` : 'Welcome back'}
        description={`${searchNotice} This login saves searches. Cancellation intentions need a contributor account.`}
        action={<Button to="/seeker/discover">Discover opportunities</Button>}
      />
      {loading && <div className="mt-5"><LoadingState label="Loading your searches" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-card p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {!loading && !error && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total searches" value={String(counts.total)} hint="Saved to your account" icon={Search} />
            <StatCard label="Active searches" value={String(counts.active)} hint="Journey date still open" icon={Route} />
            <StatCard label="Cancelled searches" value={String(counts.cancelled)} hint="Kept, not deleted" icon={Ban} />
            <StatCard label="Expired searches" value={String(counts.expired)} hint="Journey date has passed" icon={CalendarClock} />
            <Link to="/seeker/notifications" className="block">
              <StatCard label="Unread notifications" value={String(unread)} hint="Potential matches, not seats" icon={Bell} />
            </Link>
          </div>
          <section className="mt-6 flex flex-wrap gap-3">
            <Button to="/seeker/discover">Discover opportunities</Button>
            <Button variant="outline" to="/seeker/search">Save a search</Button>
            <Button variant="outline" to="/seeker/notifications">Notifications</Button>
          </section>
          <section className="mt-6 space-y-4">
            <h2 className="text-lg font-semibold text-ink">Matching opportunities</h2>
            {matches.length === 0 ? (
              <EmptyState title="No matching intentions" description={matchNotice} action={<Button to="/seeker/matches">Open match activity</Button>} />
            ) : matches.slice(0, 3).map((item) => (
              <OpportunityCard
                key={item.id}
                origin={item.originStation}
                destination={item.destinationStation}
                date={item.journeyDate}
                travelClass={item.travelClass}
                trainNumber={item.trainNumber}
                trainName={item.trainName}
                badge={statusLabel(item.status)}
                note={matchNotice}
                to={`/seeker/matches/${item.id}`}
              />
            ))}
          </section>
          <section className="mt-6 space-y-3">
            <h2 className="text-lg font-semibold text-ink">Recent notifications</h2>
            {notes.length === 0 ? (
              <p className="text-sm text-muted">No notifications yet.</p>
            ) : notes.slice(0, 3).map((item) => (
              <NotificationCard
                key={item.id}
                to={item.href}
                onRead={item.read ? undefined : (id) => {
                  api.patch(`/api/notifications/${id}/read`).then((response) => {
                    setNotes((current) => current.map((note) => (note.id === id ? response.data : note)))
                    refreshNotifications()
                  }).catch((requestError) => apiError(requestError, 'Could not update that notification.'))
                }}
                notification={{
                  id: item.id,
                  title: item.title,
                  body: item.message,
                  time: formatSubmitted(item.createdAt),
                  unread: !item.read,
                  category: 'Matches',
                  note: item.matchActive ? '' : 'This potential match is no longer active.',
                }}
              />
            ))}
          </section>
          <section className="mt-6 space-y-4">
            <h2 className="text-lg font-semibold text-ink">Saved searches</h2>
            {searches.length === 0 ? (
              <EmptyState
                title="No searches yet"
                description="Save a route when you want to hear about matching cancellation intentions later."
                action={<Button to="/seeker/search">New search</Button>}
              />
            ) : searches.slice(0, 3).map((search) => (
              <SearchCard key={search.id} search={search} />
            ))}
          </section>
        </>
      )}
    </div>
  )
}
