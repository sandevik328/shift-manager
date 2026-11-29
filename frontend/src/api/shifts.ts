import { apiRequest } from './client'
import type { Shift, ShiftInput, Stats } from '../types'

// month is optional, format "2026-11". Without it we get everything.
function monthQuery(month?: string): string {
  return month ? `?month=${month}` : ''
}

export async function fetchShifts(month?: string): Promise<Shift[]> {
  const data = await apiRequest<{ shifts: Shift[] }>(`/shifts${monthQuery(month)}`)
  return data.shifts
}

export async function fetchStats(month?: string): Promise<Stats> {
  const data = await apiRequest<{ stats: Stats }>(`/shifts/stats${monthQuery(month)}`)
  return data.stats
}

export async function createShift(input: ShiftInput): Promise<Shift> {
  const data = await apiRequest<{ shift: Shift }>('/shifts', { method: 'POST', body: input })
  return data.shift
}

export async function updateShift(id: number, input: ShiftInput): Promise<Shift> {
  const data = await apiRequest<{ shift: Shift }>(`/shifts/${id}`, { method: 'PUT', body: input })
  return data.shift
}

export async function deleteShift(id: number): Promise<void> {
  await apiRequest<{ message: string }>(`/shifts/${id}`, { method: 'DELETE' })
}
