import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from '../hooks/useAuth'
import api from '../services/api'
import { tokenStore } from '../services/tokenStore'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(() => !tokenStore.read())

  useEffect(() => {
    let active = true

    function clearSession() {
      tokenStore.clear()
      if (active) setUser(null)
    }

    function onUnauthorized() {
      clearSession()
    }

    window.addEventListener('easyticket-unauthorized', onUnauthorized)
    const token = tokenStore.read()
    if (!token) {
      return () => window.removeEventListener('easyticket-unauthorized', onUnauthorized)
    }

    api.get('/api/auth/me')
      .then((response) => {
        if (active) setUser(response.data)
      })
      .catch(() => {
        clearSession()
      })
      .finally(() => {
        if (active) setReady(true)
      })

    return () => {
      active = false
      window.removeEventListener('easyticket-unauthorized', onUnauthorized)
    }
  }, [])

  const value = useMemo(() => ({
    user,
    ready,
    async login(email, password, remember) {
      const response = await api.post('/api/auth/login', { email, password })
      tokenStore.save(response.data.token, remember)
      setUser(response.data.user)
      return response.data.user
    },
    async register(payload) {
      const response = await api.post('/api/auth/register', payload)
      tokenStore.save(response.data.token, false)
      setUser(response.data.user)
      return response.data.user
    },
    async logout() {
      try {
        await api.post('/api/auth/logout')
      } catch {
        // The local session still ends when the token is already expired or revoked.
      }
      tokenStore.clear()
      setUser(null)
    },
  }), [user, ready])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
