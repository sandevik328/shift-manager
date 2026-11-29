// The form for adding a new shift or editing an existing one.

import { useState } from 'react'
import type { FormEvent } from 'react'
import Modal from './Modal'
import ErrorAlert from './ErrorAlert'
import { createShift, updateShift } from '../api/shifts'
import { getErrorMessages } from '../api/client'
import { calculateDurationMinutes, calculateEarnings } from '../utils/shiftCalculator'
import { formatCurrency, formatDuration, getToday } from '../utils/format'
import type { Shift } from '../types'

interface ShiftFormModalProps {
  shift: Shift | null // null = we are adding a new shift
  defaultRate: string // suggested hourly rate for a new shift
  onClose: () => void
  onSaved: (savedShift: Shift) => void
}

export default function ShiftFormModal({ shift, defaultRate, onClose, onSaved }: ShiftFormModalProps) {
  const isEditing = shift !== null

  // Start with the values of the shift being edited, or with sensible defaults
  const [shiftDate, setShiftDate] = useState(shift?.shiftDate ?? getToday())
  const [startTime, setStartTime] = useState(shift?.startTime ?? '09:00')
  const [endTime, setEndTime] = useState(shift?.endTime ?? '17:00')
  const [hourlyRate, setHourlyRate] = useState(shift ? String(shift.hourlyRate) : defaultRate)
  const [errors, setErrors] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Live preview, recalculated on every render
  const rate = Number(hourlyRate)
  const canPreview = startTime !== '' && endTime !== '' && startTime !== endTime && rate > 0
  const previewMinutes = canPreview ? calculateDurationMinutes(startTime, endTime) : 0
  const previewEarnings = canPreview ? calculateEarnings(previewMinutes, rate) : 0
  const isNightShift = canPreview && endTime < startTime

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors([])
    setIsSubmitting(true)

    const input = { shiftDate, startTime, endTime, hourlyRate: rate }

    try {
      const savedShift = isEditing ? await updateShift(shift.id, input) : await createShift(input)
      onSaved(savedShift)
    } catch (error) {
      setErrors(getErrorMessages(error))
      setIsSubmitting(false)
    }
  }

  return (
    <Modal title={isEditing ? 'Edit shift' : 'Add shift'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          <ErrorAlert messages={errors} />

          <div className="mb-3">
            <label htmlFor="shiftDate" className="form-label">
              Date
            </label>
            <input
              id="shiftDate"
              type="date"
              className="form-control"
              value={shiftDate}
              onChange={(event) => setShiftDate(event.target.value)}
              min="2000-01-01"
              max="2100-12-31"
              required
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6">
              <label htmlFor="startTime" className="form-label">
                Start time
              </label>
              <input
                id="startTime"
                type="time"
                className="form-control"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                required
              />
            </div>
            <div className="col-6">
              <label htmlFor="endTime" className="form-label">
                End time
              </label>
              <input
                id="endTime"
                type="time"
                className="form-control"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="hourlyRate" className="form-label">
              Hourly rate
            </label>
            <div className="input-group">
              <span className="input-group-text">₪</span>
              <input
                id="hourlyRate"
                type="number"
                className="form-control"
                value={hourlyRate}
                onChange={(event) => setHourlyRate(event.target.value)}
                min="0.01"
                max="1000"
                step="0.01"
                required
              />
              <span className="input-group-text">per hour</span>
            </div>
          </div>

          {/* Preview box */}
          <div className="shift-preview">
            {canPreview ? (
              <>
                <div>
                  <span className="text-secondary">Duration: </span>
                  <strong>{formatDuration(previewMinutes)}</strong>
                  {isNightShift && <span className="badge text-bg-dark ms-2">ends next day</span>}
                </div>
                <div>
                  <span className="text-secondary">Base earnings: </span>
                  <strong>{formatCurrency(previewEarnings)}</strong>
                </div>
              </>
            ) : (
              <span className="text-secondary">Fill in the times and the rate to see the duration and earnings.</span>
            )}
          </div>
          <div className="form-text">If the end time is earlier than the start time, the shift ends the next day.</div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEditing ? 'Save changes' : 'Add shift'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
