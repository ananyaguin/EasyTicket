import { ShieldCheck } from 'lucide-react'
import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import Brand from '../components/Brand'
import LoadingState from '../components/LoadingState'

const points = [
  'Match a cancellation intention with a journey search.',
  'Tickets are never resold or transferred here.',
  'Booking stays on an authorised railway channel.',
]

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-navy px-12 py-10 text-white lg:flex">
        <Brand tone="light" />
        <div>
          <p className="text-sm font-medium text-white/70">Smart Journey Discovery Platform</p>
          <h1 className="mt-3 max-w-md text-4xl font-semibold tracking-tight">Find the journey. Keep the booking official.</h1>
          <ul className="mt-8 space-y-4">
            {points.map((point) => (
              <li key={point} className="flex gap-3 text-sm leading-6 text-white/80">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-white/50">Sign in with your EasyTicket account. Railway booking stays on an authorised channel.</p>
      </section>
      <section className="flex flex-col bg-canvas px-4 py-6 sm:px-8">
        <div className="lg:hidden">
          <Brand />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <Suspense fallback={<LoadingState />}>
            <Outlet />
          </Suspense>
        </div>
      </section>
    </div>
  )
}
