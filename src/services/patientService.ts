import { supabase } from '../lib/supabase'
import type { Patient, PatientInput, PatientMonthlyRecap, PatientVisit } from '../lib/patients'

interface PatientSummaryRow {
  id: string
  nik: string | null
  full_name: string
  gender: 'L' | 'P'
  birth_date: string | null
  phone_wa: string | null
  address_rt_rw: string | null
  status: Patient['status']
  next_visit_date: string | null
  last_wa_reminded_at: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  latest_visit_id: string | null
  latest_visit_date: string | null
  latest_visit_created_at: string | null
  latest_systolic: number | null
  latest_diastolic: number | null
  latest_medication_taken: boolean | null
  latest_education_given: boolean | null
  latest_bp_controlled: boolean
  has_monthly_standard_visit: boolean
}

interface MonthlyRecapRow extends PatientMonthlyRecap {}

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.')
  }
  return supabase
}

function fromSummaryRow(row: PatientSummaryRow): Patient {
  const latestVisit: PatientVisit | null =
    row.latest_visit_id &&
    row.latest_visit_date &&
    row.latest_visit_created_at &&
    row.latest_systolic !== null &&
    row.latest_diastolic !== null
      ? {
          id: row.latest_visit_id,
          patient_id: row.id,
          visit_date: row.latest_visit_date,
          systolic: row.latest_systolic,
          diastolic: row.latest_diastolic,
          medication_taken: row.latest_medication_taken ?? false,
          education_given: row.latest_education_given ?? false,
          notes: null,
          created_at: row.latest_visit_created_at,
        }
      : null

  return {
    id: row.id,
    nik: row.nik,
    full_name: row.full_name,
    gender: row.gender,
    birth_date: row.birth_date,
    phone_wa: row.phone_wa,
    address_rt_rw: row.address_rt_rw,
    status: row.status,
    next_visit_date: row.next_visit_date,
    last_wa_reminded_at: row.last_wa_reminded_at,
    created_by: row.created_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
    latest_visit: latestVisit,
    latest_bp_controlled: row.latest_bp_controlled,
    has_monthly_standard_visit: row.has_monthly_standard_visit,
  }
}

export async function getPatients(): Promise<Patient[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('patient_dashboard_summary')
    .select('*')
    .order('full_name', { ascending: true })

  if (error) throw new Error(`Gagal memuat pasien: ${error.message}`)
  return ((data ?? []) as unknown as PatientSummaryRow[]).map(fromSummaryRow)
}

export async function getPatientMonthlyRecap(): Promise<PatientMonthlyRecap[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('patient_monthly_recap')
    .select('month, patients_examined, patients_on_standard, patients_controlled')
    .order('month', { ascending: true })

  if (error) throw new Error(`Gagal memuat rekap kunjungan: ${error.message}`)
  return (data ?? []) as unknown as MonthlyRecapRow[]
}

export async function getPatientVisits(patientId: string): Promise<PatientVisit[]> {
  const { data, error } = await requireSupabase()
    .from('patient_visits')
    .select('id, patient_id, visit_date, systolic, diastolic, medication_taken, education_given, notes, created_at')
    .eq('patient_id', patientId)
    .order('visit_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw new Error(`Gagal memuat riwayat pemeriksaan: ${error.message}`)
  return (data ?? []) as unknown as PatientVisit[]
}

export async function createPatient(patient: PatientInput): Promise<void> {
  const { error } = await requireSupabase().from('patients').insert(patient)
  if (error) throw new Error(`Gagal menyimpan pasien: ${error.message}`)
}

export async function updatePatient(id: string, patch: Partial<PatientInput>): Promise<void> {
  const { error } = await requireSupabase().from('patients').update(patch).eq('id', id)
  if (error) throw new Error(`Gagal memperbarui pasien: ${error.message}`)
}

export async function deletePatient(id: string): Promise<void> {
  const { error } = await requireSupabase().from('patients').delete().eq('id', id)
  if (error) throw new Error(`Gagal menghapus pasien: ${error.message}`)
}

export async function recordPatientVisit(input: {
  patientId: string
  visitDate: string
  systolic: number
  diastolic: number
  medicationTaken: boolean
  educationGiven: boolean
  nextVisitDate: string | null
  notes: string | null
}): Promise<void> {
  const { error } = await requireSupabase().rpc('record_patient_visit', {
    p_patient_id: input.patientId,
    p_visit_date: input.visitDate,
    p_systolic: input.systolic,
    p_diastolic: input.diastolic,
    p_medication_taken: input.medicationTaken,
    p_education_given: input.educationGiven,
    p_next_visit_date: input.nextVisitDate,
    p_notes: input.notes,
  })

  if (error) throw new Error(`Gagal mencatat pemeriksaan: ${error.message}`)
}

export async function recordPatientReminderClick(id: string): Promise<void> {
  const { error } = await requireSupabase().rpc('record_patient_reminder', { p_patient_id: id })
  if (error) throw new Error(`Tautan WhatsApp terbuka, tetapi waktu pengingat gagal disimpan: ${error.message}`)
}
