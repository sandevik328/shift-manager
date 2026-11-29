// Shows the shifts: cards on phones and tablets, a table on computers (992px and wider).
// Bootstrap classes d-lg-none / d-none d-lg-block decide which one is visible.
// (On a tablet the table is too wide and the Edit/Delete buttons would be cut off.)

import { formatCurrency, formatDate, formatDuration } from '../utils/format'
import type { Shift } from '../types'

interface ShiftListProps {
  shifts: Shift[]
  onEdit: (shift: Shift) => void
  onDelete: (shift: Shift) => void
}

// The small "+1 day" label for night shifts
function NightBadge({ shift }: { shift: Shift }) {
  return shift.endsNextDay ? <span className="badge badge-night ms-2">+1 day</span> : null
}

export default function ShiftList({ shifts, onEdit, onDelete }: ShiftListProps) {
  return (
    <>
      {/* Phones and tablets: one card per shift */}
      <div className="d-lg-none">
        {shifts.map((shift) => (
          <div className="shift-item" key={shift.id}>
            <div className="d-flex justify-content-between align-items-start gap-3">
              <div>
                <div className="fw-semibold">{formatDate(shift.shiftDate)}</div>
                <div className="text-secondary small">
                  {shift.startTime} → {shift.endTime}
                  <NightBadge shift={shift} />
                </div>
              </div>
              <div className="text-end">
                <div className="fw-bold">{formatCurrency(shift.baseEarnings)}</div>
                <div className="text-secondary small">
                  {formatDuration(shift.durationMinutes)} · {formatCurrency(shift.hourlyRate)}/h
                </div>
              </div>
            </div>
            <div className="d-flex gap-2 mt-3">
              <button type="button" className="btn btn-sm btn-outline-secondary flex-fill" onClick={() => onEdit(shift)}>
                Edit
              </button>
              <button type="button" className="btn btn-sm btn-outline-danger flex-fill" onClick={() => onDelete(shift)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Computers: a table */}
      <div className="table-card d-none d-lg-block">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Duration</th>
                <th>Rate</th>
                <th className="text-end">Earnings</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shifts.map((shift) => (
                <tr key={shift.id}>
                  <td className="text-nowrap fw-medium">{formatDate(shift.shiftDate)}</td>
                  <td className="text-nowrap">
                    {shift.startTime} → {shift.endTime}
                    <NightBadge shift={shift} />
                  </td>
                  <td className="text-nowrap">{formatDuration(shift.durationMinutes)}</td>
                  <td className="text-nowrap">{formatCurrency(shift.hourlyRate)}/h</td>
                  <td className="text-end text-nowrap fw-semibold">{formatCurrency(shift.baseEarnings)}</td>
                  <td className="text-end text-nowrap">
                    <button type="button" className="btn btn-sm btn-outline-secondary me-2" onClick={() => onEdit(shift)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onDelete(shift)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
