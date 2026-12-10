export const CLINIC = {
  brandName: 'GARAM-ASIK',
  brandFullName: 'Gerakan Ramah Edukasi & Aksi Kendalikan Hipertensi',
  name: 'Puskesmas Cipamokolan',
  address:
    'Jl. Cipamokolan No.71, RT.04/RW.08, Cipamokolan, Kec. Rancasari, Kota Bandung, Jawa Barat 40292, Indonesia',
  poliScheduleSummary: 'Poli Umum & PTM: Senin–Kamis 07.30–13.30, Jumat 07.30–14.00, Sabtu 07.30–12.00',
  emergencyContact: '119 (PSC / Ambulans Darurat) atau IGD Terdekat',
  phoneDisplay: '0821-9107-1094',
  whatsappNumber: '6282191071094',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Puskesmas+Cipamokolan+Jl.+Cipamokolan+No.71+Rancasari+Bandung',
} as const

export const WA_GREETING = 'Halo petugas Puskesmas Cipamokolan, saya ingin bertanya tentang layanan hipertensi.'

export function buildWhatsAppUrl(message: string, number: string = CLINIC.whatsappNumber): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export interface OpeningHours {
  openMinute: number
  closeMinute: number
}

const WEEKDAY_HOURS: OpeningHours = { openMinute: 7 * 60 + 30, closeMinute: 13 * 60 + 30 }

/** Keyed by Date#getDay(): 0 is Minggu. `null` means closed all day. */
export const OPENING_HOURS: Record<number, OpeningHours | null> = {
  0: null,
  1: WEEKDAY_HOURS,
  2: WEEKDAY_HOURS,
  3: WEEKDAY_HOURS,
  4: WEEKDAY_HOURS,
  5: { openMinute: 7 * 60 + 30, closeMinute: 14 * 60 },
  6: { openMinute: 7 * 60 + 30, closeMinute: 12 * 60 },
}

export interface ScheduleRow {
  dayIndex: number
  label: string
  hours: string
}

export const SCHEDULE_ROWS: ScheduleRow[] = [
  { dayIndex: 1, label: 'Senin', hours: '07.30 – 13.30' },
  { dayIndex: 2, label: 'Selasa', hours: '07.30 – 13.30' },
  { dayIndex: 3, label: 'Rabu', hours: '07.30 – 13.30' },
  { dayIndex: 4, label: 'Kamis', hours: '07.30 – 13.30' },
  { dayIndex: 5, label: 'Jumat', hours: '07.30 – 14.00' },
  { dayIndex: 6, label: 'Sabtu', hours: '07.30 – 12.00' },
  { dayIndex: 0, label: 'Minggu', hours: 'Tutup' },
]

export const REGISTRATION_SCHEDULE = [
  { label: 'Senin–Kamis', hours: '07.30–12.00' },
  { label: 'Jumat–Sabtu', hours: '07.30–11.00' },
] as const

export const GROUP_EXERCISE_SCHEDULE = 'Minggu ke-3 setiap bulan, hari Selasa, pukul 07.00–08.00'
