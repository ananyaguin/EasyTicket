import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { homeFor } from '../utils/roles'
import LoadingState from './LoadingState'

export default function ProtectedRoute({ role }) {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) {
    return (
      <div className="min-h-screen bg-canvas">
        <LoadingState />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) return <Navigate to={homeFor(user.role)} replace />
  return <Outlet />
}

export function GuestRoute() {
  const { user, ready } = useAuth()
  if (!ready) return <LoadingState />
  if (user) return <Navigate to={homeFor(user.role)} replace />
  return <Outlet />
}
