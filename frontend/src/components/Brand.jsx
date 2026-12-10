import { Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Brand({ tone = 'dark', to = '/' }) {
  const light = tone === 'light'
  return (
    <Link to={to} className={`inline-flex items-center gap-2.5 font-semibold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-accent text-[#090A0E] shadow-[0_0_18px_rgb(183_228_160_/_0.4)]">
        <Ticket className="h-5 w-5" aria-hidden="true" />
      </span>
      EasyTicket
    </Link>
  )
}
