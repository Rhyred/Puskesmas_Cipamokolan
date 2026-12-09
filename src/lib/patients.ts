export const STATUSES = ['Terjadwal', 'Perlu dihubungi', 'Dirujuk', 'Selesai'] as const
export type Status = (typeof STATUSES)[number]

export interface Patient {
  code: string
  sex: 'L' | 'P'
  ageGroup: string
  bloodPressure: string
  onStandard: boolean
  status: Status
  visitDate: string
}

export interface MonthlyRecord {
  month: string
  year: number
  target: number
  onStandard: number
  controlled: number
}

export interface PatientSummary {
  total: number
  onStandard: number
  pendingStandard: number
  needsFollowUp: number
  controlled: number
  percentOnStandard: number
}

export interface ImportResult {
  patients: Patient[]
  added: number
  errors: string[]
  total: number
}

type RowResult = { ok: true; patient: Patient } | { ok: false; error: string }

const CONTROL_SYSTOLIC_LIMIT = 140
const CONTROL_DIASTOLIC_LIMIT = 90
const AFFIRMATIVE_PATTERN = /^(ya|y|1|true|sesuai|v|✓)$/i
const PATIENT_CODE_PATTERN = /^[A-Z0-9_-]{2,20}$/
const BLOOD_PRESSURE_PATTERN = /^\d{2,3}\/\d{2,3}$/
const NATIONAL_ID_LIKE_PATTERN = /^\d{10,}$/
const FOLLOW_UP_STATUSES: Status[] = ['Perlu dihubungi', 'Dirujuk']

export function isControlled(bloodPressure: string): boolean {
  const [systolic, diastolic] = bloodPressure.split('/').map(Number)
  return systolic < CONTROL_SYSTOLIC_LIMIT && diastolic < CONTROL_DIASTOLIC_LIMIT
}

export function percentOf(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100)
}

export function summarizePatients(patients: Patient[]): PatientSummary {
  const total = patients.length
  const onStandard = patients.filter(patient => patient.onStandard).length
  return {
    total,
    onStandard,
    pendingStandard: total - onStandard,
    needsFollowUp: patients.filter(patient => FOLLOW_UP_STATUSES.includes(patient.status)).length,
    controlled: patients.filter(patient => isControlled(patient.bloodPressure)).length,
    percentOnStandard: percentOf(onStandard, total),
  }
}

export function isPatientList(value: unknown): value is Patient[] {
  return (
    Array.isArray(value) &&
    value.every(
      item =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Patient).code === 'string' &&
        typeof (item as Patient).visitDate === 'string',
    )
  )
}

export function nextPatientCode(patients: Patient[]): string {
  const highest = Math.max(0, ...patients.map(patient => Number(patient.code.match(/^HT(\d+)$/)?.[1] ?? 0)))
  return `HT${String(highest + 1).padStart(3, '0')}`
}

const normalize = (value: unknown): string => String(value ?? '').trim()

/** Accepts YYYY-MM-DD or D/M/YYYY and returns YYYY-MM-DD, or an empty string when invalid. */
export function parseVisitDate(value: string): string {
  const text = normalize(value)
  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (iso) return `${iso[1]}-${iso[2].padStart(2, '0')}-${iso[3].padStart(2, '0')}`
  const local = text.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/)
  return local ? `${local[3]}-${local[2].padStart(2, '0')}-${local[1].padStart(2, '0')}` : ''
}

export function validatePatientRow(cells: string[], existing: Patient[]): RowResult {
  const fail = (error: string): RowResult => ({ ok: false, error })

  const code = normalize(cells[0]).toUpperCase()
  if (!code) return fail('Kode kosong')
  if (NATIONAL_ID_LIKE_PATTERN.test(code.replace(/\s/g, ''))) return fail('Kode mirip NIK, pakai kode samaran')
  if (!PATIENT_CODE_PATTERN.test(code)) return fail('Kode tidak valid')
  if (existing.some(patient => patient.code === code)) return fail('Kode sudah ada')

  const sex = normalize(cells[1]).toUpperCase()[0]
  if (sex !== 'L' && sex !== 'P') return fail('L/P harus L atau P')

  const bloodPressure = normalize(cells[3]).replace(/\s/g, '')
  if (!BLOOD_PRESSURE_PATTERN.test(bloodPressure)) return fail('TD harus berformat 150/90')

  const visitDate = parseVisitDate(cells[6] ?? '')
  if (!visitDate) return fail('Tanggal kunjungan tidak valid')

  const status = STATUSES.find(item => item.toLowerCase() === normalize(cells[5]).toLowerCase()) ?? 'Terjadwal'
  const ageGroup = normalize(cells[2]).replace(/\s*th$/i, '').replace('-', '–') || '-'

  return {
    ok: true,
    patient: {
      code,
      sex,
      ageGroup,
      bloodPressure,
      onStandard: AFFIRMATIVE_PATTERN.test(normalize(cells[4])),
      status,
      visitDate,
    },
  }
}

/** Splits pasted or exported table text into cells. Supports tab, semicolon, and comma separators. */
export function parseTableText(text: string): string[][] {
  const rows = text
    .split(/\r?\n/)
    .filter(line => line.trim() && !/^sep=/i.test(line.trim()))
    .map(line => {
      const separator = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ','
      return line.split(separator).map(cell => cell.replace(/^"|"$/g, '').trim())
    })
  if (rows.length > 0 && /^kode/i.test(rows[0][0] ?? '')) rows.shift()
  return rows
}

export function importPatientRows(text: string, current: Patient[]): ImportResult {
  const rows = parseTableText(text)
  const errors: string[] = []
  let patients = current
  let added = 0

  rows.forEach((cells, index) => {
    const result = validatePatientRow(cells, patients)
    if (result.ok) {
      patients = [...patients, result.patient]
      added += 1
    } else {
      errors.push(`baris ${index + 1}: ${result.error}`)
    }
  })

  return { patients, added, errors, total: rows.length }
}

export function describeImportResult(result: ImportResult): string {
  if (result.total === 0) return 'Tidak ada data yang bisa dibaca.'
  const skipped = result.errors.length
  const detail = skipped
    ? `, ${skipped} dilewati (${result.errors.slice(0, 4).join('; ')}${skipped > 4 ? '; ...' : ''})`
    : ''
  return `${result.added} pasien ditambahkan${detail}.`
}
