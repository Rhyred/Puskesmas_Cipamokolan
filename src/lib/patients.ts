import { getJakartaToday } from './dates'

export const PATIENT_STATUSES = ['aktif', 'perlu_tindak_lanjut', 'meninggal', 'pindah'] as const
export type PatientStatus = (typeof PATIENT_STATUSES)[number]

export interface PatientInput {
  full_name: string
  nik: string | null
  gender: 'L' | 'P'
  birth_date: string | null
  phone_wa: string | null
  address_rt_rw: string | null
  status: PatientStatus
  next_visit_date: string | null
}

export interface PatientVisit {
  id: string
  patient_id: string
  visit_date: string
  systolic: number
  diastolic: number
  medication_taken: boolean
  education_given: boolean
  notes: string | null
  created_at: string
}

export interface Patient extends PatientInput {
  id: string
  last_wa_reminded_at: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  latest_visit: PatientVisit | null
  latest_bp_controlled: boolean
  has_monthly_standard_visit: boolean
}

export interface PatientSummary {
  total: number
  onStandard: number
  pendingStandard: number
  needsFollowUp: number
  controlled: number
  percentOnStandard: number
}

export interface PatientMonthlyRecap {
  month: string
  patients_examined: number
  patients_on_standard: number
  patients_controlled: number
}

export interface PatientImportResult {
  patients: { lineNumber: number; patient: PatientInput }[]
  errors: string[]
  total: number
}

export const PATIENT_IMPORT_HEADERS = [
  'nama_lengkap',
  'nik',
  'jenis_kelamin',
  'tanggal_lahir',
  'telepon_wa',
  'alamat_rt_rw',
  'status',
  'tanggal_kunjungan_berikutnya',
]

const normalize = (value: string | undefined): string => (value ?? '').trim()
const normalizeHeader = (value: string): string => value.trim().toLowerCase().replace(/[\s-]+/g, '_')

export function percentOf(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100)
}

export function isControlled(systolic: number, diastolic: number): boolean {
  return systolic < 140 && diastolic < 90
}

export function summarizePatients(patients: Patient[]): PatientSummary {
  const activePatients = patients.filter(patient => patient.status === 'aktif' || patient.status === 'perlu_tindak_lanjut')
  const onStandard = activePatients.filter(patient => patient.has_monthly_standard_visit).length
  return {
    total: activePatients.length,
    onStandard,
    pendingStandard: activePatients.length - onStandard,
    needsFollowUp: patients.filter(patient => patient.status === 'perlu_tindak_lanjut').length,
    controlled: activePatients.filter(patient => patient.latest_bp_controlled).length,
    percentOnStandard: percentOf(onStandard, activePatients.length),
  }
}

export function formatPatientStatus(status: PatientStatus): string {
  return {
    aktif: 'Aktif',
    perlu_tindak_lanjut: 'Perlu tindak lanjut',
    meninggal: 'Meninggal',
    pindah: 'Pindah',
  }[status]
}

function isRealIsoDate(value: string): boolean {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return false
  const [, yearText, monthText, dayText] = match
  const date = new Date(Date.UTC(Number(yearText), Number(monthText) - 1, Number(dayText)))
  return (
    date.getUTCFullYear() === Number(yearText) &&
    date.getUTCMonth() === Number(monthText) - 1 &&
    date.getUTCDate() === Number(dayText)
  )
}

function normalizeDate(value: string): string | null {
  const text = value.trim()
  if (!text) return null
  if (isRealIsoDate(text)) return text
  const local = text.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/)
  if (!local) return null
  const iso = `${local[3]}-${local[2].padStart(2, '0')}-${local[1].padStart(2, '0')}`
  return isRealIsoDate(iso) ? iso : null
}

export function normalizeWhatsAppPhone(value: string): string | null {
  const text = value.trim()
  if (!text) return null
  if (!/^[+\d\s().-]+$/.test(text)) return null
  let digits = text.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`
  else if (digits.startsWith('8')) digits = `62${digits}`
  if (!/^628\d{7,12}$/.test(digits)) return null
  return digits
}

export function validatePatientInput(
  cells: string[],
  existing: Patient[],
  seenNiks: Set<string> = new Set(),
): { ok: true; patient: PatientInput } | { ok: false; error: string } {
  const fullName = normalize(cells[0])
  if (!fullName || fullName.length > 200 || /[\r\n]/.test(fullName)) {
    return { ok: false, error: 'Nama wajib diisi, maksimal 200 karakter, dan satu baris' }
  }

  const nikText = normalize(cells[1])
  const nik = nikText || null
  if (nik && !/^\d{16}$/.test(nik)) return { ok: false, error: 'NIK harus 16 digit atau dikosongkan' }
  if (
    nik &&
    (seenNiks.has(nik) || existing.some(patient => patient.nik === nik))
  ) {
    return { ok: false, error: 'NIK sudah tercatat' }
  }

  const gender = normalize(cells[2]).toUpperCase()
  if (gender !== 'L' && gender !== 'P') return { ok: false, error: 'Jenis kelamin harus L atau P' }

  const birthDateText = normalize(cells[3])
  const birthDate = normalizeDate(birthDateText)
  if (birthDateText && !birthDate) return { ok: false, error: 'Tanggal lahir tidak valid' }
  if (birthDate && birthDate > getJakartaToday()) return { ok: false, error: 'Tanggal lahir tidak boleh di masa depan' }

  const phoneText = normalize(cells[4])
  const phone = normalizeWhatsAppPhone(phoneText)
  if (phoneText && !phone) return { ok: false, error: 'Nomor WhatsApp harus berformat 628...' }

  const statusText = normalize(cells[6]) || 'aktif'
  const status = PATIENT_STATUSES.find(value => value === statusText.toLowerCase())
  if (!status) return { ok: false, error: 'Status harus aktif, perlu_tindak_lanjut, meninggal, atau pindah' }

  const nextVisitText = normalize(cells[7])
  const nextVisitDate = normalizeDate(nextVisitText)
  if (nextVisitText && !nextVisitDate) return { ok: false, error: 'Tanggal kunjungan berikutnya tidak valid' }

  return {
    ok: true,
    patient: {
      full_name: fullName,
      nik,
      gender,
      birth_date: birthDate,
      phone_wa: phone,
      address_rt_rw: normalize(cells[5]) || null,
      status,
      next_visit_date: nextVisitDate,
    },
  }
}

function detectDelimiter(header: string): string {
  const counts = [',', ';', '\t'].map(delimiter => ({
    delimiter,
    count: header.split(delimiter).length,
  }))
  return counts.sort((a, b) => b.count - a.count)[0].delimiter
}

interface ParsedRow {
  lineNumber: number
  cells: string[]
}

function parseDelimitedText(text: string): ParsedRow[] {
  const withoutBom = text.replace(/^\uFEFF/, '')
  const hasSeparatorHint = /^sep=.\r?\n/i.test(withoutBom)
  const content = withoutBom.replace(/^sep=.\r?\n/i, '')
  const lineOffset = hasSeparatorHint ? 1 : 0
  const firstLine = content.split(/\r?\n/, 1)[0] ?? ''
  const delimiter = detectDelimiter(firstLine)
  const rows: ParsedRow[] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  let physicalLine = 1
  let rowLine = 1

  for (let index = 0; index < content.length; index += 1) {
    const character = content[index]
    if (character === '"') {
      if (quoted && content[index + 1] === '"') {
        cell += '"'
        index += 1
      } else {
        quoted = !quoted
      }
    } else if (character === delimiter && !quoted) {
      row.push(cell.trim())
      cell = ''
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && content[index + 1] === '\n') index += 1
      row.push(cell.trim())
      if (row.some(value => value !== '')) rows.push({ lineNumber: rowLine + lineOffset, cells: row })
      row = []
      cell = ''
      physicalLine += 1
      rowLine = physicalLine
    } else if ((character === '\n' || character === '\r') && quoted) {
      if (character === '\r' && content[index + 1] === '\n') {
        cell += '\r\n'
        index += 1
      } else {
        cell += character
      }
      physicalLine += 1
    } else {
      cell += character
    }
  }
  if (quoted) throw new Error('CSV memiliki tanda kutip yang tidak berpasangan.')
  row.push(cell.trim())
  if (row.some(value => value !== '')) rows.push({ lineNumber: rowLine + lineOffset, cells: row })
  return rows
}

export function importPatientRows(text: string, existing: Patient[]): PatientImportResult {
  const rows = parseDelimitedText(text)
  if (rows.length === 0) return { patients: [], errors: ['File tidak berisi data.'], total: 0 }

  const headers = rows[0].cells.map(normalizeHeader)
  const expectedHeaders = PATIENT_IMPORT_HEADERS.map(normalizeHeader)
  if (headers.length !== expectedHeaders.length || expectedHeaders.some((header, index) => headers[index] !== header)) {
    return {
      patients: [],
      errors: [`Header CSV harus berurutan: ${PATIENT_IMPORT_HEADERS.join(', ')}`],
      total: Math.max(rows.length - 1, 0),
    }
  }

  const seenNiks = new Set<string>()
  const patients: { lineNumber: number; patient: PatientInput }[] = []
  const errors: string[] = []
  rows.slice(1).forEach(({ lineNumber, cells }) => {
    if (cells.length !== expectedHeaders.length) {
      errors.push(`Baris ${lineNumber}: harus memiliki ${expectedHeaders.length} kolom`)
      return
    }
    const result = validatePatientInput(cells, existing, seenNiks)
    if (!result.ok) {
      errors.push(`Baris ${lineNumber}: ${result.error}`)
      return
    }
    if (result.patient.nik) seenNiks.add(result.patient.nik)
    patients.push({ lineNumber, patient: result.patient })
  })

  return { patients, errors, total: rows.length - 1 }
}

export function patientAgeGroup(birthDate: string | null): string {
  if (!birthDate) return '—'
  const today = getJakartaToday()
  const [year, month, day] = birthDate.split('-').map(Number)
  const [todayYear, todayMonth, todayDay] = today.split('-').map(Number)
  let age = todayYear - year
  if (todayMonth < month || (todayMonth === month && todayDay < day)) age -= 1
  if (age < 40) return '<40'
  if (age >= 70) return '70+'
  return `${Math.floor(age / 10) * 10}–${Math.floor(age / 10) * 10 + 9}`
}

export function currentMonthStart(): string {
  return `${getJakartaToday().slice(0, 7)}-01`
}
