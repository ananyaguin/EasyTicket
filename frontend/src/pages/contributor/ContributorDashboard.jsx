import { useEffect, useState } from 'react'
import { Ban, Bell, CalendarClock, Route, SquarePen } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import JourneyCard from '../../components/JourneyCard'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../hooks/useAuth'
import { useUnreadCount } from '../../hooks/useUnreadCount'
import api, { apiError } from '../../services/api'
import { countsFor, seatNotice, toCard } from '../../utils/intentions'

export default function ContributorDashboard() {
  const { user } = useAuth()
  const unread = useUnreadCount()
  const [intentions, setIntentions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/contributor/intentions')
      .then((response) => setIntentions(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load your intentions.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/contributor/intentions')
      .then((response) => {
        if (active) setIntentions(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load your intentions.'))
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
        description={seatNotice}
        action={<Button to="/contributor/intentions/new">Submit cancellation intention</Button>}
      />
      {loading && <div className="mt-5"><LoadingState label="Loading your intentions" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-5">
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
          <section className="mt-6 space-y-4">
            <h2 className="text-lg font-semibold text-navy">Recent intentions</h2>
            {intentions.length === 0 ? (
              <EmptyState
                title="No intentions yet"
                description="When you record a journey you can no longer take, it will appear here."
                action={<Button to="/contributor/intentions/new">Submit cancellation intention</Button>}
              />
            ) : intentions.slice(0, 3).map((intention) => (
              <JourneyCard key={intention.id} journey={toCard(intention)} />
            ))}
          </section>
        </>
      )}
    </div>
  )
}
