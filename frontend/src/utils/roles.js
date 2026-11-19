export function homeFor(role) {
  if (role === 'CONTRIBUTOR') return '/contributor'
  if (role === 'SEEKER') return '/seeker'
  if (role === 'ADMIN') return '/admin'
  return '/'
}
