export function homeFor(role) {
  if (role === 'CONTRIBUTOR') return '/contributor'
  if (role === 'SEEKER') return '/seeker'
  if (role === 'ADMIN') return '/admin'
  return '/'
}

export function discoverFor(role) {
  if (role === 'CONTRIBUTOR') return '/contributor/discover'
  if (role === 'SEEKER') return '/seeker/discover'
  return '/discover'
}
