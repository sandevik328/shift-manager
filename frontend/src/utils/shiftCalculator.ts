function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function calculateDurationMinutes(startTime: string, endTime: string): number {
  const start = timeToMinutes(startTime)
  const end = timeToMinutes(endTime)
  return end > start ? end - start : end + 24 * 60 - start
}

export function calculateEarnings(durationMinutes: number, hourlyRate: number): number {
  const rateInAgorot = Math.round(hourlyRate * 100)
  const earningsInAgorot = Math.round((durationMinutes * rateInAgorot) / 60)
  return earningsInAgorot / 100
}
