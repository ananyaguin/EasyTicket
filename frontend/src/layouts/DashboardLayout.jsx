import { Menu } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import ConfirmationModal from '../components/ConfirmationModal'
import LoadingState from '../components/LoadingState'
import NotificationBell from '../components/NotificationBell'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../hooks/useAuth'
import { useUnreadCount } from '../hooks/useUnreadCount'
import useHashScroll from '../hooks/useHashScroll'

export default function DashboardLayout({ nav }) {
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const navigate = useNavigate()
  const { logout } = useAuth()
  const unread = useUnreadCount()
  const items = nav.map((item) => (item.to.endsWith('/notifications') ? { ...item, badge: unread } : item))
  useHashScroll()

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar items={items} open={open} onClose={() => setOpen(false)} onLogout={() => setLeaving(true)} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-canvas/80 px-4 backdrop-blur-xl">
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line text-ink lg:hidden"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="font-semibold text-ink lg:hidden">EasyTicket</p>
          <div className="ml-auto">
            <NotificationBell />
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <Suspense fallback={<LoadingState />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <ConfirmationModal
        open={leaving}
        title="Log out?"
        confirmLabel={signingOut ? 'Signing out' : 'Log out'}
        cancelLabel="Stay"
        onClose={() => setLeaving(false)}
        onConfirm={async () => {
          setSigningOut(true)
          navigate('/', { replace: true })
          await logout()
        }}
      >
        This ends your session on this device. You will need to sign in again.
      </ConfirmationModal>
    </div>
  )
}
