import useSWR, { mutate } from 'swr'
import type { Patient, PatientMonthlyRecap } from '../lib/patients'
import { getPatientMonthlyRecap, getPatients } from '../services/patientService'

const patientsKey = (userId: string) => `admin-patients:${userId}`

export function usePatients(userId: string) {
  const { data, error, isLoading, mutate: revalidate } = useSWR<Patient[]>(patientsKey(userId), getPatients, {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
  })

  return {
    patients: data ?? [],
    error: error as Error | undefined,
    isLoading,
    refresh: () => revalidate(),
  }
}

export function usePatientMonthlyRecap(userId: string) {
  const { data, error, isLoading, mutate: revalidate } = useSWR<PatientMonthlyRecap[]>(
    `admin-monthly-recap:${userId}`,
    getPatientMonthlyRecap,
    { revalidateOnFocus: true, revalidateOnReconnect: true },
  )

  return { monthlyRecap: data ?? [], error: error as Error | undefined, isLoading, refresh: () => revalidate() }
}

export function clearPatientCache(userId: string): void {
  void mutate(patientsKey(userId), undefined, { revalidate: false })
  void mutate(`admin-monthly-recap:${userId}`, undefined, { revalidate: false })
}
