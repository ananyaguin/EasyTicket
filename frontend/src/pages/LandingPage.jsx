import { Ticket } from 'lucide-react'

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Ticket className="mb-6 h-12 w-12" aria-hidden="true" />
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">EasyTicket</h1>
      <p className="mt-3 text-lg text-slate-600">Smart Journey Discovery Platform</p>
    </main>
  )
}
