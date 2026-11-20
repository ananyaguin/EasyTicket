import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { homeFor } from '../utils/roles'
import Brand from './Brand'
import Button from './Button'
import NotificationBell from './NotificationBell'

const links = [
  { to: '/', label: 'Home', end: true },
  { href: '/#how-it-works', label: 'How It Works' },
  { to: '/journeys', label: 'Browse Journeys' },
]

function itemClass(active) {
  return `rounded-lg px-3 py-2 text-sm font-medium ${active ? 'text-navy' : 'text-muted hover:text-navy'}`
}

export default function Navbar() {
  const location = useLocation()
  const { user } = useAuth()
  const here = `${location.pathname}${location.hash}`
  const [openPath, setOpenPath] = useState('')
  const open = openPath === here
  const accountLink = user
    ? <Button to={homeFor(user.role)}>Dashboard</Button>
    : (
      <>
        <Button variant="ghost" to="/login">Login</Button>
        <Button to="/register">Get Started</Button>
      </>
    )

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Brand />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {links.map((link) => (
            link.href ? (
              <a key={link.label} href={link.href} className={itemClass(false)}>
                {link.label}
              </a>
            ) : (
              <NavLink key={link.label} to={link.to} end={link.end} className={({ isActive }) => itemClass(isActive)}>
                {link.label}
              </NavLink>
            )
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <NotificationBell />
          {accountLink}
        </div>
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line text-navy lg:hidden"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpenPath(open ? '' : here)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav className="space-y-1 border-t border-line px-4 py-3 lg:hidden" aria-label="Mobile">
          {links.map((link) => (
            link.href ? (
              <a key={link.label} href={link.href} className="block rounded-lg px-3 py-3 text-sm font-medium text-navy">
                {link.label}
              </a>
            ) : (
              <NavLink key={link.label} to={link.to} end={link.end} className="block rounded-lg px-3 py-3 text-sm font-medium text-navy">
                {link.label}
              </NavLink>
            )
          ))}
          <div className="px-3 py-2">
            <NotificationBell />
          </div>
          <div className="grid gap-2 pt-2">
            {user ? <Button to={homeFor(user.role)} className="w-full">Dashboard</Button> : (
              <>
                <Button variant="outline" to="/login" className="w-full">Login</Button>
                <Button to="/register" className="w-full">Get Started</Button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
