const base = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080'

let readToken: () => Promise<string | null> = async () => null

export function setTokenReader(reader: () => Promise<string | null>) {
  readToken = reader
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await readToken()
  const headers = new Headers(init.headers)
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`${base}${path}`, { ...init, headers })
  const text = await response.text()
  const body = text ? JSON.parse(text) as { error?: string } : {}
  if (!response.ok) {
    throw new ApiError(response.status, body.error || 'Request failed')
  }
  return body as T
}

export function apiBase() {
  return base
}
