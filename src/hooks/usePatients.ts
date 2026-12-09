import useSWR, { mutate } from 'swr'
import { SEED_PATIENTS } from '../data/seed'
import { isPatientList, type Patient } from '../lib/patients'

const PATIENTS_KEY = 'ph_patients'

function readStoredPatients(): Patient[] {
  try {
    const raw = window.localStorage.getItem(PATIENTS_KEY)
    if (!raw) return SEED_PATIENTS
    const parsed: unknown = JSON.parse(raw)
    return isPatientList(parsed) ? parsed : SEED_PATIENTS
  } catch {
    return SEED_PATIENTS
  }
}

export function usePatients(): Patient[] {
  const { data } = useSWR(PATIENTS_KEY, readStoredPatients, {
    fallbackData: SEED_PATIENTS,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
  })
  return data
}

export function savePatients(patients: Patient[]): void {
  void mutate(PATIENTS_KEY, patients, { revalidate: false })
  try {
    window.localStorage.setItem(PATIENTS_KEY, JSON.stringify(patients))
  } catch {
    // Storage can be full or disabled; the in-memory SWR cache still reflects the change.
  }
}

export function resetPatients(): void {
  try {
    window.localStorage.removeItem(PATIENTS_KEY)
  } catch {
    // Nothing persisted to clear when storage is unavailable.
  }
  void mutate(PATIENTS_KEY, SEED_PATIENTS, { revalidate: false })
}
