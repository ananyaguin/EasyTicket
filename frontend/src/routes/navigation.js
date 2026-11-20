import {
  Bell,
  ClipboardList,
  LayoutDashboard,
  Route,
  Search,
  SquarePen,
  UserRound,
} from 'lucide-react'

export const contributorNav = [
  { to: '/contributor', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/contributor/intentions/new', label: 'Submit Cancellation Intention', icon: SquarePen },
  { to: '/contributor/journeys', label: 'My Journeys', icon: Route },
  { to: '/contributor/activity', label: 'Matching Activity', icon: ClipboardList },
  { to: '/contributor/notifications', label: 'Notifications', icon: Bell },
  { to: '/contributor/profile', label: 'My Profile', icon: UserRound },
]

export const seekerNav = [
  { to: '/seeker', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/seeker/search', label: 'New Search', icon: SquarePen },
  { to: '/journeys', label: 'Browse Journeys', icon: Search },
  { to: '/seeker/searches', label: 'My Searches', icon: Route },
  { to: '/seeker/matches', label: 'Matches', icon: ClipboardList },
  { to: '/seeker/requests', label: 'My Requests', icon: ClipboardList },
  { to: '/seeker/notifications', label: 'Notifications', icon: Bell },
  { to: '/seeker/profile', label: 'My Profile', icon: UserRound },
]

export const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin#users', label: 'Users', icon: UserRound },
  { to: '/admin#intentions', label: 'Intentions', icon: SquarePen },
  { to: '/admin#activity', label: 'Activity', icon: ClipboardList },
]
