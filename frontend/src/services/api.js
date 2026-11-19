import axios from 'axios'
import { tokenStore } from './tokenStore'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = tokenStore.read()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url ?? ''
    const signingIn = url.includes('/api/auth/login') || url.includes('/api/auth/register')
    if (status === 401 && !signingIn) {
      tokenStore.clear()
      window.dispatchEvent(new Event('easyticket-unauthorized'))
    }
    return Promise.reject(error)
  },
)

export function apiError(error, fallback) {
  const message = error?.response?.data?.error
  return typeof message === 'string' && message.trim() ? message : fallback
}

export default api
