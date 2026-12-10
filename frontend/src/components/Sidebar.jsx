import { LogOut } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import Brand from './Brand'

function isItemActive(item, location) {
  const [path, hash = ''] = item.to.split('#')
  if (hash) return location.pathname === path && location.hash === `#${hash}`
  if (item.end) return location.pathname === path
  return location.pathname === path || location.pathname.startsWith(`${path}/`)
}

export default function Sidebar({ items, open, onClose, onLogout }) {
  const location = useLocation()

  return (
    <>
      {open && (
        <button type="button" className="fixed inset-0 z-30 bg-navy/40 lg:hidden" aria-label="Close menu" onClick={onClose} />
      )}
      <aside className={`${open ? 'fixed' : 'hidden'} inset-y-0 left-0 z-40 flex w-72 flex-col bg-navy lg:fixed lg:flex lg:w-64`}>
        <div className="flex h-16 items-center px-5">
          <Brand tone="light" />
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Dashboard">
          {items.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition ${isItemActive(item, location) ? 'bg-accent/15 text-accent' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{item.label}</span>
                {item.badge > 0 && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[10px] font-semibold text-[#090A0E]">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>
        <div className="p-3">
          <button
            type="button"
            onClick={onLogout}
            className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-white/75 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}
