// One place that talks to the backend. All other files call apiRequest().

export const TOKEN_KEY = 'shift_manager_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

// An error that carries the HTTP status and the list of messages from the server
export class ApiError extends Error {
  status: number
  details: string[]

  constructor(message: string, status: number, details: string[] = []) {
    super(message)
    this.status = status
    this.details = details
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  // Send the login token with every request (if we have one)
  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new ApiError('Cannot reach the server. Please try again later.', 0)
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    // The token is no longer valid (expired): forget it and tell the app to log out
    if (response.status === 401 && token) {
      removeToken()
      window.dispatchEvent(new Event('auth-expired'))
    }
    // An answer without our JSON usually means the backend is switched off
    // (the Vite proxy then replies with a plain 5xx error).
    const fallbackMessage =
      response.status >= 500
        ? 'The server is not available right now. Please try again later.'
        : 'Request failed.'
    throw new ApiError(data?.message ?? fallbackMessage, response.status, data?.errors ?? [])
  }

  return data as T
}

// Turns any error into a list of messages that we can show to the user
export function getErrorMessages(error: unknown): string[] {
  if (error instanceof ApiError) {
    return error.details.length > 0 ? error.details : [error.message]
  }
  return ['Something went wrong. Please try again.']
}
