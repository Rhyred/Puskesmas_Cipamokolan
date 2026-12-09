import type { MonthlyRecord, Patient, Status } from '../lib/patients'

type SeedRow = [code: string, sex: 'L' | 'P', ageGroup: string, bloodPressure: string, onStandard: 0 | 1, status: Status, visitDate: string]

const SEED_ROWS: SeedRow[] = [
  ['HT001', 'L', '50–59', '152/94', 1, 'Selesai', '2026-12-21'],
  ['HT002', 'P', '40–49', '148/92', 0, 'Perlu dihubungi', '2026-12-08'],
  ['HT003', 'P', '60–69', '165/100', 0, 'Perlu dihubungi', '2026-12-07'],
  ['HT004', 'L', '60–69', '138/86', 1, 'Selesai', '2026-12-28'],
  ['HT005', 'P', '50–59', '136/84', 1, 'Terjadwal', '2026-12-10'],
  ['HT006', 'L', '40–49', '156/98', 0, 'Terjadwal', '2026-12-09'],
  ['HT007', 'P', '70+', '170/104', 0, 'Dirujuk', '2026-12-11'],
  ['HT008', 'L', '50–59', '134/84', 1, 'Selesai', '2026-12-30'],
  ['HT009', 'P', '60–69', '138/88', 1, 'Terjadwal', '2026-12-14'],
  ['HT010', 'L', '40–49', '150/96', 0, 'Perlu dihubungi', '2026-12-10'],
  ['HT011', 'P', '50–59', '136/82', 1, 'Selesai', '2026-12-29'],
  ['HT012', 'L', '70+', '160/98', 1, 'Terjadwal', '2026-12-12'],
  ['HT013', 'P', '40–49', '140/88', 1, 'Terjadwal', '2026-12-15'],
  ['HT014', 'L', '60–69', '144/90', 1, 'Selesai', '2026-12-22'],
]

/** Demonstration patients only. Codes are pseudonyms; no names or national IDs. */
export const SEED_PATIENTS: Patient[] = SEED_ROWS.map(
  ([code, sex, ageGroup, bloodPressure, onStandard, status, visitDate]) => ({
    code,
    sex,
    ageGroup,
    bloodPressure,
    onStandard: onStandard === 1,
    status,
    visitDate,
  }),
)

export const MONTHLY_HISTORY: MonthlyRecord[] = [
  { month: 'Jul', year: 2026, target: 10, onStandard: 4, controlled: 1 },
  { month: 'Agu', year: 2026, target: 11, onStandard: 5, controlled: 2 },
  { month: 'Sep', year: 2026, target: 12, onStandard: 6, controlled: 3 },
  { month: 'Okt', year: 2026, target: 13, onStandard: 7, controlled: 3 },
  { month: 'Nov', year: 2026, target: 14, onStandard: 8, controlled: 4 },
]
