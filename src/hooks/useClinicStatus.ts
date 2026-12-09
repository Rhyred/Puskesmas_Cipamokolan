import { useEffect, useState } from 'react'
import { OPENING_HOURS, type OpeningHours } from '../data/clinic'

const JAKARTA_TIME_ZONE = 'Asia/Jakarta'
const REFRESH_INTERVAL_MS = 60_000

function readJakartaClock(now: Date): { day: number; minutes: number } {
  const local = new Date(now.toLocaleString('en-US', { timeZone: JAKARTA_TIME_ZONE }))
  return { day: local.getDay(), minutes: local.getHours() * 60 + local.getMinutes() }
}

function describeStatus(hours: OpeningHours | null, minutes: number, isOpen: boolean): string {
  if (isOpen) return 'Buka sekarang'
  if (!hours) return 'Tutup hari ini (Minggu)'
  if (minutes < hours.openMinute) return 'Buka hari ini pukul 07.30'
  return 'Sudah tutup, buka kembali besok'
}

export function useClinicStatus() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), REFRESH_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [])

  const { day, minutes } = readJakartaClock(now)
  const hours = OPENING_HOURS[day]
  const isOpen = hours !== null && minutes >= hours.openMinute && minutes < hours.closeMinute

  return { day, isOpen, label: describeStatus(hours, minutes, isOpen) }
}
