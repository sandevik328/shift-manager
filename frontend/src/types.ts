export interface User {
  id: number
  name: string
  email: string
}

export interface Shift {
  id: number
  shiftDate: string
  startTime: string
  endTime: string
  endsNextDay: boolean
  hourlyRate: number
  durationMinutes: number
  durationHours: number
  baseEarnings: number
}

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
