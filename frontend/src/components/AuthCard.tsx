// The white card in the middle of the screen used by the login and register pages.

import type { ReactNode } from 'react'
import { LogoIcon } from './Icons'

interface AuthCardProps {
  title: string
  subtitle: string
  children: ReactNode // the form
  footer: ReactNode // the link to the other page
}

export default function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="text-center mb-4">
          <span className="brand-mark brand-mark-lg mb-3">
            <LogoIcon size={28} />
          </span>
          <h1 className="h3 fw-bold mb-1">{title}</h1>
          <p className="text-secondary mb-0">{subtitle}</p>
        </div>
        {children}
        <p className="text-center text-secondary mt-4 mb-0">{footer}</p>
      </div>
    </div>
  )
}
