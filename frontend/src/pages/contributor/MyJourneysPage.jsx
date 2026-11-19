import JourneyCard from '../../components/JourneyCard'
import PageHeader from '../../components/PageHeader'
import SampleNotice from '../../components/SampleNotice'
import { contributorJourneys } from '../../data/sample'

export default function MyJourneysPage() {
  return (
    <div>
      <PageHeader title="My journeys" description="Sample cancellation intentions for this contributor preview." />
      <div className="mt-5">
        <SampleNotice />
      </div>
      <div className="mt-4 space-y-4">
        {contributorJourneys.map((journey) => (
          <JourneyCard key={journey.id} journey={journey} />
        ))}
      </div>
    </div>
  )
}
