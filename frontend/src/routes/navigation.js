import {
  Bell,
  ClipboardList,
  LayoutDashboard,
  Route,
  ScrollText,
  Search,
  SquarePen,
  UserRound,
  Users,
} from 'lucide-react'

export const contributorNav = [
  { to: '/contributor', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/contributor/discover', label: 'Discover Opportunities', icon: Search },
  { to: '/contributor/journeys', label: 'My Cancellation Intentions', icon: Route },
  { to: '/contributor/activity', label: 'Match activity', icon: ClipboardList },
  { to: '/contributor/notifications', label: 'Notifications', icon: Bell },
  { to: '/contributor/profile', label: 'Profile', icon: UserRound },
]

export const seekerNav = [
  { to: '/seeker', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/seeker/discover', label: 'Discover Opportunities', icon: Search },
  { to: '/seeker/searches', label: 'My Journey Searches', icon: Route },
  { to: '/seeker/matches', label: 'Match activity', icon: ClipboardList },
  { to: '/seeker/notifications', label: 'Notifications', icon: Bell },
  { to: '/seeker/profile', label: 'Profile', icon: UserRound },
]

export const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/intentions', label: 'Intentions', icon: SquarePen },
  { to: '/admin/searches', label: 'Searches', icon: Search },
  { to: '/admin/audit-logs', label: 'Audit log', icon: ScrollText },
]
