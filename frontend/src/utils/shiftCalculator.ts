// Used ONLY for the live preview in the shift form.
// The real duration and earnings are always calculated and saved by the backend
// (backend/utils/shiftCalculator.js), so both files use the same rules.

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

// If the end time is earlier than the start time, the shift ends the next day
export function calculateDurationMinutes(startTime: string, endTime: string): number {
  const start = timeToMinutes(startTime)
  const end = timeToMinutes(endTime)
  return end > start ? end - start : end + 24 * 60 - start
}

// Counted in whole agorot, exactly like the backend (see the comment there)
export function calculateEarnings(durationMinutes: number, hourlyRate: number): number {
  const rateInAgorot = Math.round(hourlyRate * 100)
  const earningsInAgorot = Math.round((durationMinutes * rateInAgorot) / 60)
  return earningsInAgorot / 100
}
