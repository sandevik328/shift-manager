// One statistics card: icon, small label and a big value.

import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string
  icon: ReactNode
}

export default function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <div className="stat-card h-100">
      <span className="stat-icon">{icon}</span>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  )
}
