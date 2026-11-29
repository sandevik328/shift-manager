// A row of three cards: number of shifts, hours worked, base earnings.

import StatCard from './StatCard'
import { CalendarIcon, ClockIcon, CoinsIcon } from './Icons'
import { formatCurrency, formatDuration } from '../utils/format'
import type { Stats } from '../types'

interface StatsRowProps {
  stats: Stats
  title?: string
}

export default function StatsRow({ stats, title }: StatsRowProps) {
  return (
    <section className="mb-4">
      {title && <h2 className="h5 fw-semibold mb-3">{title}</h2>}
      {/* Phones: one card per row. Tablets: two small cards, earnings below in full width.
          Computers: three cards in one row. */}
      <div className="row g-3">
        <div className="col-12 col-md-6 col-lg-4">
          <StatCard label="Shifts" value={String(stats.totalShifts)} icon={<CalendarIcon />} />
        </div>
        <div className="col-12 col-md-6 col-lg-4">
          <StatCard label="Hours worked" value={formatDuration(stats.totalMinutes)} icon={<ClockIcon />} />
        </div>
        <div className="col-12 col-lg-4">
          <StatCard label="Base earnings" value={formatCurrency(stats.totalEarnings)} icon={<CoinsIcon />} />
        </div>
      </div>
    </section>
  )
}
