import { useEffect, useState } from 'react'
import { Ban, Bell, CalendarClock, Route, SquarePen } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import JourneyCard from '../../components/JourneyCard'
import LoadingState from '../../components/LoadingState'
import NotificationCard from '../../components/NotificationCard'
import OpportunityCard from '../../components/OpportunityCard'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../hooks/useAuth'
import { refreshNotifications, useUnreadCount } from '../../hooks/useUnreadCount'
import api, { apiError } from '../../services/api'
import { countsFor, formatSubmitted, seatNotice, toCard } from '../../utils/intentions'
import { matchNotice } from '../../utils/matches'

export default function ContributorDashboard() {
  const { user } = useAuth()
  const unread = useUnreadCount()
  const [intentions, setIntentions] = useState([])
  const [matches, setMatches] = useState([])
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function apply(intentionResponse, matchResponse, noteResponse) {
    setIntentions(intentionResponse.data)
    setMatches(matchResponse.data)
    setNotes(noteResponse.data)
  }

  function load() {
    setLoading(true)
    setError('')
    Promise.all([
      api.get('/api/contributor/intentions'),
      api.get('/api/contributor/matches'),
      api.get('/api/notifications'),
    ])
      .then(([intentionResponse, matchResponse, noteResponse]) => apply(intentionResponse, matchResponse, noteResponse))
      .catch((requestError) => setError(apiError(requestError, 'Could not load your overview.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    Promise.all([
      api.get('/api/contributor/intentions'),
      api.get('/api/contributor/matches'),
      api.get('/api/notifications'),
    ])
      .then(([intentionResponse, matchResponse, noteResponse]) => {
        if (!active) return
        apply(intentionResponse, matchResponse, noteResponse)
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

  const counts = countsFor(intentions)

  return (
    <div>
      <PageHeader
        title={user ? `Welcome back, ${user.fullName}` : 'Welcome back'}
        description={`${seatNotice} This login records intentions. Journey searches need a seeker account.`}
        action={<Button to="/contributor/intentions/new">Submit cancellation intention</Button>}
      />
      {loading && <div className="mt-5"><LoadingState label="Loading your intentions" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-card p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {!loading && !error && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total intentions" value={String(counts.total)} hint="Saved to your account" icon={SquarePen} />
            <StatCard label="Active intentions" value={String(counts.active)} hint="Journey date still ahead" icon={Route} />
            <StatCard label="Withdrawn intentions" value={String(counts.withdrawn)} hint="Kept, not deleted" icon={Ban} />
            <StatCard label="Expired intentions" value={String(counts.expired)} hint="Journey date has passed" icon={CalendarClock} />
            <Link to="/contributor/notifications" className="block">
              <StatCard label="Unread notifications" value={String(unread)} hint="Potential matches, not seats" icon={Bell} />
            </Link>
          </div>
          <section className="mt-6 flex flex-wrap gap-3">
            <Button to="/contributor/intentions/new">Record an intention</Button>
            <Button variant="outline" to="/contributor/discover">Discover opportunities</Button>
            <Button variant="outline" to="/contributor/notifications">Notifications</Button>
          </section>
          <section className="mt-6 space-y-4">
            <h2 className="text-lg font-semibold text-ink">Matching opportunities</h2>
            {matches.filter((item) => item.matchCount > 0).length === 0 ? (
              <EmptyState title="No overlapping searches" description={matchNotice} action={<Button to="/contributor/activity">Open match activity</Button>} />
            ) : matches.filter((item) => item.matchCount > 0).slice(0, 3).map((item) => (
              <OpportunityCard
                key={item.intentionId}
                origin={item.originStation}
                destination={item.destinationStation}
                date={item.journeyDate}
                travelClass={item.travelClass}
                trainNumber={item.trainNumber}
                trainName={item.trainName}
                badge="Potential"
                note={`${item.matchCount} saved search${item.matchCount === 1 ? '' : 'es'} overlap this intention. ${matchNotice}`}
                to={`/contributor/journeys/${item.intentionId}`}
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
            <h2 className="text-lg font-semibold text-ink">Active cancellation intentions</h2>
            {intentions.filter((item) => item.status === 'ACTIVE').length === 0 ? (
              <EmptyState
                title="No active intentions"
                description="When you record a journey you can no longer take, it will appear here."
                action={<Button to="/contributor/intentions/new">Submit cancellation intention</Button>}
              />
            ) : intentions.filter((item) => item.status === 'ACTIVE').slice(0, 3).map((intention) => (
              <JourneyCard key={intention.id} journey={toCard(intention)} />
            ))}
          </section>
        </>
      )}
    </div>
  )
}
