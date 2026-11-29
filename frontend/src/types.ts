// Shapes of the data that the backend sends us.

export interface User {
  id: number
  name: string
  email: string
}

// A shift as the backend sends it (duration and earnings are calculated by the server)
export interface Shift {
  id: number
  shiftDate: string // "2026-11-10"
  startTime: string // "22:00"
  endTime: string // "06:00"
  endsNextDay: boolean // true for night shifts
  hourlyRate: number
  durationMinutes: number
  durationHours: number
  baseEarnings: number
}

// What the form sends when we add or change a shift
export interface ShiftInput {
  shiftDate: string
  startTime: string
  endTime: string
  hourlyRate: number
}

export interface Stats {
  totalShifts: number
  totalMinutes: number
  totalHours: number
  totalEarnings: number
}
