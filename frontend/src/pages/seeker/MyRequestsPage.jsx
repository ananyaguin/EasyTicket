import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'

export default function MyRequestsPage() {
  return (
    <div>
      <PageHeader
        title="My requests"
        description="EasyTicket does not send availability requests, reserve seats, or transfer tickets."
      />
      <div className="mt-5">
        <EmptyState
          title="No request list"
          description="Save a search when you want to watch a route. A match only means a cancellation intention overlaps that search. Check the seat on an authorised railway channel."
          action={<Button to="/seeker/searches">View my searches</Button>}
        />
      </div>
    </div>
  )
}
