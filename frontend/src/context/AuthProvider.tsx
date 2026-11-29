import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './auth-context'
import { fetchCurrentUser, loginUser, registerUser } from '../api/auth'
import { ApiError, TOKEN_KEY, getToken, removeToken, saveToken } from '../api/client'
import type { User } from '../types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  // If a token is saved in the browser, we must check it before showing any page
  const [isLoading, setIsLoading] = useState<boolean>(getToken() !== null)

  // On startup: if there is a saved token, ask the backend who we are
  useEffect(() => {
    if (getToken() === null) {
      return
    }

    let isCancelled = false
    fetchCurrentUser()
      .then((data) => {
        if (!isCancelled) setUser(data.user)
      })
      .catch((error) => {
        // An expired token (401) is already removed by the API client.
        // A token of a user that no longer exists (404) is removed here.
        // For other errors (for example the server is off) we simply show the login page.
        if (error instanceof ApiError && error.status === 404) {
          removeToken()
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false)
      })

    return () => {
      isCancelled = true
    }
  }, [])

  // The API client announces "auth-expired" when the server rejects our token
  useEffect(() => {
    const handleExpired = () => setUser(null)
    window.addEventListener('auth-expired', handleExpired)
    return () => window.removeEventListener('auth-expired', handleExpired)
  }, [])

  // Another browser tab logged in or out (the saved token changed there).
  // Reload this tab too, otherwise it would show one user's name with another user's data.
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === TOKEN_KEY || event.key === null) {
        window.location.reload()
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  async function login(email: string, password: string) {
    const data = await loginUser(email, password)
    saveToken(data.token)
    setUser(data.user)
  }

  async function register(name: string, email: string, password: string) {
    const data = await registerUser(name, email, password)
    saveToken(data.token)
    setUser(data.user)
  }

  function logout() {
    removeToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
