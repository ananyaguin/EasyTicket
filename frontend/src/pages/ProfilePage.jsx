import { useState } from 'react'
import Button from '../components/Button'
import ConfirmationModal from '../components/ConfirmationModal'
import Input from '../components/Input'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../hooks/useAuth'

const copy = {
  contributor: {
    title: 'Contributor',
    text: 'Can’t travel? Share your cancellation intention and help other travellers discover potential availability.',
  },
  seeker: {
    title: 'Seeker',
    text: 'Looking for a journey? Search routes and discover matching cancellation intentions.',
  },
}

export default function ProfilePage({ role }) {
  const { user } = useAuth()
  const account = copy[role]
  const [updates, setUpdates] = useState(true)
  const [open, setOpen] = useState(false)

  return (
    <div>
      <PageHeader title="My profile" description="These details come from your EasyTicket account." />
      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
          <h2 className="text-lg font-semibold text-ink">Profile information</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input label="Name" name="name" value={user?.fullName ?? ''} readOnly />
            <Input label="Email" name="email" value={user?.email ?? ''} readOnly />
            <Input label="Phone" name="phone" value="Not collected" readOnly />
            <Input label="Account role" name="role" value={account.title} readOnly />
          </div>
        </section>
        <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
          <h2 className="text-lg font-semibold text-ink">Account role</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{account.text}</p>
          <p className="mt-3 text-sm leading-6 text-muted">This login has one role. EasyTicket cannot switch it to the other traveller experience until accounts can hold both.</p>
        </section>
      </div>
      <section className="mt-4 rounded-2xl border border-line bg-card p-5 shadow-card">
        <h2 className="text-lg font-semibold text-ink">Account settings</h2>
        <label className="mt-4 flex items-center gap-3 text-sm text-ink">
          <input type="checkbox" checked={updates} onChange={(event) => setUpdates(event.target.checked)} className="h-4 w-4 accent-accent" />
          Show product updates in this preview
        </label>
        <p className="mt-2 text-xs text-muted">{updates ? 'The checkbox is on for this visit only.' : 'The checkbox is off for this visit only.'}</p>
        <Button variant="outline" className="mt-5" onClick={() => setOpen(true)}>Change password</Button>
      </section>
      <ConfirmationModal
        open={open}
        title="Password change is not connected"
        confirmLabel="Close"
        hideCancel
        onClose={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      >
        This preview does not store a password or send a reset message.
      </ConfirmationModal>
    </div>
  )
}
