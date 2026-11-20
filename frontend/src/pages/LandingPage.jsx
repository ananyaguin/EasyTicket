import { Check, Search, ShieldCheck, SquarePen } from 'lucide-react'
import stationPhoto from '../assets/railway-station.jpg'
import Button from '../components/Button'

const steps = [
  { icon: SquarePen, title: 'Record an intention', text: 'A contributor notes a journey they can no longer take. EasyTicket does not collect a PNR, ticket QR code, or railway password.' },
  { icon: Search, title: 'Search a route', text: 'A seeker looks up a route, date, and class to see cancellation intentions that overlap that search.' },
  { icon: ShieldCheck, title: 'Book on the official channel', text: 'A match is only a discovery. The railway ticket is still booked, changed, or cancelled on an authorised railway channel.' },
]

const contributorBenefits = [
  'Share that you no longer plan to travel.',
  'Keep each intention and its status together.',
  'Help someone else notice the same route.',
]

const seekerBenefits = [
  'Search by route, date, and class.',
  'Read an intention without treating it as a free seat.',
  'Continue to the official booking channel yourself.',
]

const features = [
  { title: 'Route search', text: 'A seeker saves a route, date, and class. Overlaps come from active cancellation intentions on that same journey.' },
  { title: 'Clear statuses', text: 'Intentions are active, withdrawn, or expired. Searches are active, cancelled, or expired. None of these means a seat is confirmed.' },
  { title: 'Separate roles', text: 'Contributors record plans. Seekers search. Neither side exchanges a ticket.' },
  { title: 'Private by design', text: 'Match details omit the contributor’s name, phone, and email.' },
]

export default function LandingPage() {
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="text-sm font-semibold text-accent">Smart Journey Discovery Platform</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-navy sm:text-5xl">Your Journey Starts With an Opportunity.</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted">
            Discover matching railway journey opportunities through a smarter, simpler travel platform.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button to="/journeys">Find a journey</Button>
            <Button variant="secondary" to="/register?role=contributor">Share an intention</Button>
          </div>
        </div>
        <figure className="overflow-hidden rounded-3xl border border-line shadow-card">
          <img
            src={stationPhoto}
            alt="Passenger train waiting at a covered station platform"
            className="h-72 w-full object-cover sm:h-[420px]"
          />
        </figure>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-16 md:grid-cols-2">
        <article className="rounded-2xl border border-line bg-white p-6 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">Contributor</p>
          <h2 className="mt-2 text-xl font-semibold text-navy">Can’t travel?</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Can’t travel? Share your cancellation intention and help other travellers discover potential availability.
          </p>
          <Button variant="outline" to="/register?role=contributor" className="mt-6">Start as a contributor</Button>
        </article>
        <article className="rounded-2xl border border-line bg-white p-6 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">Seeker</p>
          <h2 className="mt-2 text-xl font-semibold text-navy">Looking for a journey?</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Looking for a journey? Search routes and discover matching cancellation intentions.
          </p>
          <Button variant="outline" to="/register?role=seeker" className="mt-6">Start as a seeker</Button>
        </article>
      </section>

      <section id="how-it-works" className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-2xl font-semibold tracking-tight text-navy sm:text-3xl">How EasyTicket works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <article key={step.title}>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-canvas text-navy">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Step {index + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold text-navy">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{step.text}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 lg:grid-cols-2">
        <article className="rounded-2xl border border-line bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-navy">Contributor benefits</h2>
          <ul className="mt-4 space-y-3">
            {contributorBenefits.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-6 text-muted">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-2xl border border-line bg-white p-6 shadow-card">
          <h2 className="text-xl font-semibold text-navy">Seeker benefits</h2>
          <ul className="mt-4 space-y-3">
            {seekerBenefits.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-6 text-muted">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-2xl font-semibold tracking-tight text-navy sm:text-3xl">Platform features</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {features.map((feature) => (
            <article key={feature.title} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <h3 className="font-semibold text-navy">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <article className="rounded-3xl bg-navy px-6 py-10 text-white sm:px-10">
          <div className="flex items-start gap-4">
            <ShieldCheck className="h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Trust and safety</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/75">
                EasyTicket does not facilitate ticket resale or transfer between strangers. It matches cancellation intentions with journey searches and directs people to authorised railway booking channels for the actual booking. No railway account password is requested.
              </p>
            </div>
          </div>
        </article>
      </section>
    </div>
  )
}
