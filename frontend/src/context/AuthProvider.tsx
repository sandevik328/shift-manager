import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './auth-context'
import { fetchCurrentUser, loginUser, registerUser } from '../api/auth'
import { ApiError, TOKEN_KEY, getToken, removeToken, saveToken } from '../api/client'
import type { User } from '../types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(getToken() !== null)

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

  useEffect(() => {
    const handleExpired = () => setUser(null)
    window.addEventListener('auth-expired', handleExpired)
    return () => window.removeEventListener('auth-expired', handleExpired)
  }, [])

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
