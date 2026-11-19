import { Menu } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import ConfirmationModal from '../components/ConfirmationModal'
import LoadingState from '../components/LoadingState'
import Sidebar from '../components/Sidebar'
import useHashScroll from '../hooks/useHashScroll'

export default function DashboardLayout({ nav }) {
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  useHashScroll()

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar items={nav} open={open} onClose={() => setOpen(false)} onLogout={() => setLeaving(true)} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line text-navy"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="font-semibold text-navy">EasyTicket</p>
        </header>
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {location.state?.preview && (
            <p className="mb-5 rounded-xl border border-line bg-white px-4 py-3 text-sm text-muted">
              UI preview. No account was created and nothing was saved.
            </p>
          )}
          <Suspense fallback={<LoadingState />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
      <ConfirmationModal
        open={leaving}
        title="Leave this preview?"
        confirmLabel="Go to home"
        cancelLabel="Stay"
        onClose={() => setLeaving(false)}
        onConfirm={() => navigate('/')}
      >
        Sign-out is not connected yet. This returns you to the EasyTicket home page.
      </ConfirmationModal>
    </div>
  )
}
