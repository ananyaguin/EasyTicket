import { useEffect, useState } from 'react'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import LoadingState from '../../components/LoadingState'
import PageHeader from '../../components/PageHeader'
import SearchCard from '../../components/SearchCard'
import api, { apiError } from '../../services/api'
import { searchNotice } from '../../utils/searches'

export default function MySearchesPage() {
  const [searches, setSearches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    setError('')
    api.get('/api/seeker/searches')
      .then((response) => setSearches(response.data))
      .catch((requestError) => setError(apiError(requestError, 'Could not load your searches.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    api.get('/api/seeker/searches')
      .then((response) => {
        if (active) setSearches(response.data)
      })
      .catch((requestError) => {
        if (active) setError(apiError(requestError, 'Could not load your searches.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <PageHeader title="My journey searches" description={searchNotice} />
      {loading && <div className="mt-5"><LoadingState label="Loading your searches" /></div>}
      {error && (
        <div className="mt-5 rounded-2xl border border-line bg-card p-5">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}
      {!loading && !error && searches.length === 0 && (
        <div className="mt-5">
          <EmptyState
            title="No searches yet"
            description="Save a route and date when you want matching information later."
            action={<Button to="/seeker/search">New search</Button>}
          />
        </div>
      )}
      {!loading && !error && searches.length > 0 && (
        <div className="mt-5 space-y-4">
          {searches.map((search) => (
            <SearchCard key={search.id} search={search} />
          ))}
        </div>
      )}
    </div>
  )
}
