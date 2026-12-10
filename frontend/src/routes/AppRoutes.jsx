import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import Button from '../components/Button'
import ProtectedRoute, { GuestRoute } from '../components/ProtectedRoute'
import AppLayout from '../layouts/AppLayout'
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import { adminNav, contributorNav, seekerNav } from './navigation'

const LandingPage = lazy(() => import('../pages/LandingPage'))
const AboutPage = lazy(() => import('../pages/AboutPage'))
const DiscoverPage = lazy(() => import('../pages/DiscoverPage'))
const LoginPage = lazy(() => import('../pages/LoginPage'))
const RegisterPage = lazy(() => import('../pages/RegisterPage'))
const MatchDetailsPage = lazy(() => import('../pages/MatchDetailsPage'))
const NotificationsPage = lazy(() => import('../pages/NotificationsPage'))
const ProfilePage = lazy(() => import('../pages/ProfilePage'))
const ContributorDashboard = lazy(() => import('../pages/contributor/ContributorDashboard'))
const IntentionFormPage = lazy(() => import('../pages/contributor/IntentionFormPage'))
const IntentionDetailPage = lazy(() => import('../pages/contributor/IntentionDetailPage'))
const MyJourneysPage = lazy(() => import('../pages/contributor/MyJourneysPage'))
const MatchingActivityPage = lazy(() => import('../pages/contributor/MatchingActivityPage'))
const SeekerDashboard = lazy(() => import('../pages/seeker/SeekerDashboard'))
const SearchFormPage = lazy(() => import('../pages/seeker/SearchFormPage'))
const SearchDetailPage = lazy(() => import('../pages/seeker/SearchDetailPage'))
const MySearchesPage = lazy(() => import('../pages/seeker/MySearchesPage'))
const MatchesPage = lazy(() => import('../pages/seeker/MatchesPage'))
const MatchDetailPage = lazy(() => import('../pages/seeker/MatchDetailPage'))
const MyRequestsPage = lazy(() => import('../pages/seeker/MyRequestsPage'))
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'))
const AdminUsersPage = lazy(() => import('../pages/admin/AdminUsersPage'))
const AdminUserDetailPage = lazy(() => import('../pages/admin/AdminUserDetailPage'))
const AdminIntentionsPage = lazy(() => import('../pages/admin/AdminIntentionsPage'))
const AdminSearchesPage = lazy(() => import('../pages/admin/AdminSearchesPage'))
const AdminAuditPage = lazy(() => import('../pages/admin/AdminAuditPage'))

function MissingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <EmptyState
        title="Page not found"
        description="That address is not part of EasyTicket."
        action={<Button to="/">Back to home</Button>}
      />
    </div>
  )
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/journeys" element={<DiscoverPage />} />
            <Route path="/journeys/:id" element={<MatchDetailsPage />} />
          </Route>
          <Route element={<GuestRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute role="CONTRIBUTOR" />}>
            <Route element={<DashboardLayout nav={contributorNav} />}>
              <Route path="/contributor" element={<ContributorDashboard />} />
              <Route path="/contributor/discover" element={<DiscoverPage />} />
              <Route path="/contributor/intentions/new" element={<IntentionFormPage />} />
              <Route path="/contributor/journeys" element={<MyJourneysPage />} />
              <Route path="/contributor/journeys/:id" element={<IntentionDetailPage />} />
              <Route path="/contributor/activity" element={<MatchingActivityPage />} />
              <Route path="/contributor/notifications" element={<NotificationsPage />} />
              <Route path="/contributor/profile" element={<ProfilePage role="contributor" />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute role="SEEKER" />}>
            <Route element={<DashboardLayout nav={seekerNav} />}>
              <Route path="/seeker" element={<SeekerDashboard />} />
              <Route path="/seeker/discover" element={<DiscoverPage />} />
              <Route path="/seeker/search" element={<SearchFormPage />} />
              <Route path="/seeker/searches" element={<MySearchesPage />} />
              <Route path="/seeker/searches/:id" element={<SearchDetailPage />} />
              <Route path="/seeker/matches" element={<MatchesPage />} />
              <Route path="/seeker/matches/:id" element={<MatchDetailPage />} />
              <Route path="/seeker/requests" element={<MyRequestsPage />} />
              <Route path="/seeker/notifications" element={<NotificationsPage />} />
              <Route path="/seeker/profile" element={<ProfilePage role="seeker" />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute role="ADMIN" />}>
            <Route element={<DashboardLayout nav={adminNav} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/users/:id" element={<AdminUserDetailPage />} />
              <Route path="/admin/intentions" element={<AdminIntentionsPage />} />
              <Route path="/admin/searches" element={<AdminSearchesPage />} />
              <Route path="/admin/audit-logs" element={<AdminAuditPage />} />
            </Route>
          </Route>
          <Route path="*" element={<MissingPage />} />
        </Routes>
    </BrowserRouter>
  )
}
