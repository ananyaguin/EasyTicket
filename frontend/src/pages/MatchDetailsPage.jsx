import { Link, useParams } from 'react-router-dom'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../hooks/useAuth'

export default function MatchDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const ownMatch = user?.role === 'SEEKER' && /^\d+-\d+$/.test(id || '')

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <EmptyState
        title="This link is not a public train listing"
        description="EasyTicket does not publish sample trains or other people’s tickets. A match is a cancellation intention on a seeker’s own saved search."
        action={ownMatch
          ? <Button to={`/seeker/matches/${id}`}>Open this match</Button>
          : <Button to="/discover">Go to discover</Button>}
      />
      <p className="mt-4 text-center text-sm text-muted">
        <Link to="/" className="font-semibold text-accent">Back to home</Link>
      </p>
    </div>
  )
}
