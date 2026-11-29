// Asks "Are you sure?" before a shift is deleted for good.

import { useState } from 'react'
import Modal from './Modal'
import ErrorAlert from './ErrorAlert'
import { deleteShift } from '../api/shifts'
import { getErrorMessages } from '../api/client'
import { formatDate } from '../utils/format'
import type { Shift } from '../types'

interface ConfirmDeleteModalProps {
  shift: Shift
  onClose: () => void
  onDeleted: () => void
}

export default function ConfirmDeleteModal({ shift, onClose, onDeleted }: ConfirmDeleteModalProps) {
  const [errors, setErrors] = useState<string[]>([])
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    setErrors([])
    setIsDeleting(true)

    try {
      await deleteShift(shift.id)
      onDeleted()
    } catch (error) {
      setErrors(getErrorMessages(error))
      setIsDeleting(false)
    }
  }

  return (
    <Modal title="Delete shift" onClose={onClose}>
      <div className="modal-body">
        <ErrorAlert messages={errors} />
        <p className="mb-0">
          Do you really want to delete the shift on <strong>{formatDate(shift.shiftDate)}</strong> (
          {shift.startTime} – {shift.endTime})? This cannot be undone.
        </p>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={isDeleting}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={isDeleting}>
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </Modal>
  )
}
