const DAY_MS = 86_400_000
const JAKARTA_TIME_ZONE = 'Asia/Jakarta'
const REMINDER_LEAD_DAYS = 2

/** Today's date in Indonesia (WIB) as YYYY-MM-DD. */
export function getJakartaToday(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: JAKARTA_TIME_ZONE })
}

function toUtcMs(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00Z`)
}

export function daysBetween(fromIsoDate: string, toIsoDate: string): number {
  return Math.round((toUtcMs(toIsoDate) - toUtcMs(fromIsoDate)) / DAY_MS)
}

export function shiftDays(isoDate: string, days: number): string {
  return new Date(toUtcMs(isoDate) + days * DAY_MS).toISOString().slice(0, 10)
}

export function reminderDateFor(visitIsoDate: string): string {
  return shiftDays(visitIsoDate, -REMINDER_LEAD_DAYS)
}

export function formatDateId(isoDate: string): string {
  return new Date(toUtcMs(isoDate)).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatMonthId(isoDate: string): string {
  return new Date(toUtcMs(isoDate)).toLocaleDateString('id-ID', { month: 'short', timeZone: 'UTC' })
}

export function describeRelativeDays(days: number): string {
  if (days === 0) return 'Hari ini'
  if (days < 0) return `${Math.abs(days)} hari lalu`
  return `${days} hari lagi`
}
