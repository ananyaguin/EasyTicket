import { Bell, Route, SquarePen } from 'lucide-react'
import Button from '../../components/Button'
import JourneyCard from '../../components/JourneyCard'
import NotificationCard from '../../components/NotificationCard'
import PageHeader from '../../components/PageHeader'
import SampleNotice from '../../components/SampleNotice'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../hooks/useAuth'
import { contributorJourneys, contributorStats, sampleNotifications } from '../../data/sample'

export default function ContributorDashboard() {
  const { user } = useAuth()
  return (
    <div>
      <PageHeader
        title={user ? `Welcome back, ${user.fullName}` : 'Welcome back'}
        description="This is the contributor overview. Counts below come from the sample intentions on this page."
        action={<Button to="/contributor/intentions/new">Submit cancellation intention</Button>}
      />
      <div className="mt-5">
        <SampleNotice />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total submitted intentions" value={String(contributorStats.submitted)} hint="Sample records" icon={SquarePen} />
        <StatCard label="Active intentions" value={String(contributorStats.active)} hint="Not closed" icon={Route} />
        <StatCard label="Matching activity" value={String(contributorStats.matching)} hint="Under review" icon={Bell} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-navy">Recent journeys</h2>
          {contributorJourneys.slice(0, 2).map((journey) => (
            <JourneyCard key={journey.id} journey={journey} />
          ))}
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-navy">Recent notifications</h2>
          {sampleNotifications.slice(0, 3).map((notification) => (
            <NotificationCard key={notification.id} notification={notification} to="/contributor/notifications" />
          ))}
        </section>
      </div>
    </div>
  )
}
