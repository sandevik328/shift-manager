// Small helpers for showing numbers and dates.

// "2026-11" for the current month (the format the backend expects)
export function getCurrentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

// Today's date as "2026-11-29" (the format of <input type="date">)
export function getToday(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

// "2026-11-10" -> "Tue, 10 Nov 2026"
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// "November 2026"
export function getCurrentMonthLabel(): string {
  return new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })
}

// 1234.5 -> "₪1,234.50"
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IL', { style: 'currency', currency: 'ILS' }).format(amount)
}

// 1170 -> "19h 30m"
export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours}h ${String(minutes).padStart(2, '0')}m`
}
