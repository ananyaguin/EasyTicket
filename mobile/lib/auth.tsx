import * as SecureStore from 'expo-secure-store'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, setTokenReader } from './api'

export type Role = 'CONTRIBUTOR' | 'SEEKER' | 'ADMIN'

export type Account = {
  id: number
  fullName: string
  email: string
  role: Role
}

type AuthValue = {
  user: Account | null
  ready: boolean
  seenIntro: boolean
  login: (email: string, password: string) => Promise<Account>
  register: (payload: { fullName: string, email: string, password: string, role: Role }) => Promise<Account>
  logout: () => Promise<void>
  finishIntro: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)
const tokenKey = 'easyticket.token'
const introKey = 'easyticket.intro'

async function read(key: string) {
  return SecureStore.getItemAsync(key)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Account | null>(null)
  const [ready, setReady] = useState(false)
  const [seenIntro, setSeenIntro] = useState(false)

  useEffect(() => {
    setTokenReader(() => read(tokenKey))
    let active = true
    Promise.all([read(tokenKey), read(introKey)])
      .then(async ([token, intro]) => {
        if (!active) return
        setSeenIntro(intro === '1')
        if (!token) return
        const account = await api<Account>('/api/auth/me')
        if (active) setUser(account)
      })
      .catch(async () => {
        await SecureStore.deleteItemAsync(tokenKey)
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [])

  const value = useMemo<AuthValue>(() => ({
    user,
    ready,
    seenIntro,
    async login(email, password) {
      const response = await api<{ token: string, user: Account }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      await SecureStore.setItemAsync(tokenKey, response.token)
      setUser(response.user)
      return response.user
    },
    async register(payload) {
      const response = await api<{ token: string, user: Account }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      await SecureStore.setItemAsync(tokenKey, response.token)
      setUser(response.user)
      return response.user
    },
    async logout() {
      try {
        await api('/api/auth/logout', { method: 'POST' })
      } catch {
        // The device session still ends if the token is already expired.
      }
      await SecureStore.deleteItemAsync(tokenKey)
      setUser(null)
    },
    async finishIntro() {
      await SecureStore.setItemAsync(introKey, '1')
      setSeenIntro(true)
    },
  }), [ready, seenIntro, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('AuthProvider is missing')
  return value
}
