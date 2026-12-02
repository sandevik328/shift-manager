import { useEffect, useState } from 'react'
import ConfirmDeleteModal from '../components/ConfirmDeleteModal'
import ErrorAlert from '../components/ErrorAlert'
import ShiftFormModal from '../components/ShiftFormModal'
import ShiftList from '../components/ShiftList'
import StatsRow from '../components/StatsRow'
import { fetchShifts, fetchStats } from '../api/shifts'
import { getErrorMessages } from '../api/client'
import { getCurrentMonth } from '../utils/format'
import type { Shift, Stats } from '../types'

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

export default function ShiftsPage() {
  const [month, setMonth] = useState(getCurrentMonth())
  const [shifts, setShifts] = useState<Shift[] | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState('')

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [shiftToEdit, setShiftToEdit] = useState<Shift | null>(null)
  const [shiftToDelete, setShiftToDelete] = useState<Shift | null>(null)

  const [reloadCounter, setReloadCounter] = useState(0)

  useEffect(() => {
    if (month !== '' && !MONTH_PATTERN.test(month)) {
      return
    }

    let isCancelled = false
    const monthFilter = month || undefined

    Promise.all([fetchShifts(monthFilter), fetchStats(monthFilter)])
      .then(([loadedShifts, loadedStats]) => {
        if (isCancelled) return
        setShifts(loadedShifts)
        setStats(loadedStats)
        setErrors([])
      })
      .catch((error) => {
        if (!isCancelled) setErrors(getErrorMessages(error))
      })

    return () => {
      isCancelled = true
    }
  }, [month, reloadCounter])

  function reload() {
    setReloadCounter((counter) => counter + 1)
  }

  function openAddForm() {
    setNotice('')
    setShiftToEdit(null)
    setIsFormOpen(true)
  }

  function openEditForm(shift: Shift) {
    setNotice('')
    setShiftToEdit(shift)
    setIsFormOpen(true)
  }

  function openDeleteConfirm(shift: Shift) {
    setNotice('')
    setShiftToDelete(shift)
  }

  function handleSaved(savedShift: Shift) {
    setNotice(shiftToEdit ? 'Shift updated.' : 'Shift added.')
    setIsFormOpen(false)

    const savedMonth = savedShift.shiftDate.slice(0, 7)
    if (month !== '' && savedMonth !== month) {
      setMonth(savedMonth)
    } else {
      reload()
    }
  }

  function handleDeleted() {
    setNotice('Shift deleted.')
    setShiftToDelete(null)
    reload()
  }

  const defaultRate = shifts && shifts.length > 0 ? String(shifts[0].hourlyRate) : ''

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Shifts</h1>
          <p className="text-secondary mb-0">Your work history.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddForm}>
          + Add shift
        </button>
      </div>

      <div className="filter-bar mb-4">
        <label htmlFor="monthFilter" className="form-label mb-0">
          Month
        </label>
        <input
          id="monthFilter"
          type="month"
          className="form-control"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
          placeholder="YYYY-MM"
        />
        {month !== '' && (
          <button type="button" className="btn btn-outline-secondary" onClick={() => setMonth('')}>
            Show all
          </button>
        )}
      </div>

      {notice && (
        <div className="alert alert-success py-2" role="status">
          {notice}
        </div>
      )}
      <ErrorAlert messages={errors} />

      {stats && <StatsRow stats={stats} />}

      {shifts === null ? (
        errors.length === 0 && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )
      ) : shifts.length === 0 ? (
        <div className="empty-state">
          <p className="mb-3">{month ? 'No shifts in this month.' : 'You have no shifts yet.'}</p>
          <button type="button" className="btn btn-primary" onClick={openAddForm}>
            + Add shift
          </button>
        </div>
      ) : (
        <ShiftList shifts={shifts} onEdit={openEditForm} onDelete={openDeleteConfirm} />
      )}

      {isFormOpen && (
        <ShiftFormModal
          shift={shiftToEdit}
          defaultRate={defaultRate}
          onClose={() => setIsFormOpen(false)}
          onSaved={handleSaved}
        />
      )}
      {shiftToDelete && (
        <ConfirmDeleteModal
          shift={shiftToDelete}
          onClose={() => setShiftToDelete(null)}
          onDeleted={handleDeleted}
        />
      )}
    </>
  )
}
