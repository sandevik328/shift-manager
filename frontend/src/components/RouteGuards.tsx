// "Guards" decide which pages a visitor may open.

import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/auth-context'

function LoadingScreen() {
  return (
    <div className="d-flex justify-content-center align-items-center min-vh-100">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  )
}

// Pages for logged-in users only. Others are sent to the login page.
export function ProtectedRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

// Login and register pages. Already logged-in users are sent to the dashboard.
export function GuestRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) return <LoadingScreen />
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
