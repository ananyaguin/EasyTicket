import { Link } from 'react-router-dom'
import Brand from './Brand'

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Brand tone="light" />
          <p className="mt-4 text-sm leading-6 text-white/70">Cancellation intentions, matched to the journeys people are watching.</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/discover" className="hover:text-white">Discover</Link></li>
            <li><a href="/#how-it-works" className="hover:text-white">How It Works</a></li>
            <li><a href="/#faq" className="hover:text-white">FAQ</a></li>
            <li><Link to="/about" className="hover:text-white">About</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Accounts</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li><Link to="/login" className="hover:text-white">Login</Link></li>
            <li><Link to="/register?role=contributor" className="hover:text-white">Join as a contributor</Link></li>
            <li><Link to="/register?role=seeker" className="hover:text-white">Join as a seeker</Link></li>
            <li><Link to="/admin" className="hover:text-white">Admin</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Trust</h2>
          <p className="mt-3 text-sm leading-6 text-white/70">
            EasyTicket matches cancellation intentions with journey searches. It does not resell or transfer tickets.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/60">
        Actual railway booking happens through authorised railway channels.
      </div>
    </footer>
  )
}
