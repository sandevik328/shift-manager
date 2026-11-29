import { apiRequest } from './client'
import type { User } from '../types'

interface AuthResponse {
  token: string
  user: User
}

export function registerUser(name: string, email: string, password: string) {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: { name, email, password },
  })
}

export function loginUser(email: string, password: string) {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  })
}

export function fetchCurrentUser() {
  return apiRequest<{ user: User }>('/auth/me')
}
