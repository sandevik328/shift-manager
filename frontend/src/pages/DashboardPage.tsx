import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ErrorAlert from '../components/ErrorAlert'
import StatsRow from '../components/StatsRow'
import { fetchStats } from '../api/shifts'
import { getErrorMessages } from '../api/client'
import { useAuth } from '../context/auth-context'
import { getCurrentMonth, getCurrentMonthLabel } from '../utils/format'
import type { Stats } from '../types'

export default function DashboardPage() {
  const { user } = useAuth()
  const [monthStats, setMonthStats] = useState<Stats | null>(null)
  const [allTimeStats, setAllTimeStats] = useState<Stats | null>(null)
  const [errors, setErrors] = useState<string[]>([])

  // Runs once, when the page opens: load both sets of statistics
  useEffect(() => {
    let isCancelled = false

    Promise.all([fetchStats(getCurrentMonth()), fetchStats()])
      .then(([month, allTime]) => {
        if (isCancelled) return
        setMonthStats(month)
        setAllTimeStats(allTime)
      })
      .catch((error) => {
        if (!isCancelled) setErrors(getErrorMessages(error))
      })

    // Cleanup: ignore the answer if the user already left the page
    return () => {
      isCancelled = true
    }
  }, [])

  return (
    <>
      <div className="mb-4">
        {/* text-break: a very long name without spaces wraps instead of breaking the layout */}
        <h1 className="h3 fw-bold mb-1 text-break">Hello, {user?.name}</h1>
        <p className="text-secondary mb-0">Here is an overview of your work.</p>
      </div>

      <ErrorAlert messages={errors} />

      {monthStats && allTimeStats ? (
        <>
          <StatsRow title={`This month (${getCurrentMonthLabel()})`} stats={monthStats} />
          <StatsRow title="All time" stats={allTimeStats} />

          {allTimeStats.totalShifts === 0 && (
            <div className="empty-state">
              <p className="mb-3">You have no shifts yet.</p>
              <Link to="/shifts" className="btn btn-primary">
                Add your first shift
              </Link>
            </div>
          )}
        </>
      ) : (
        errors.length === 0 && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )
      )}
    </>
  )
}
