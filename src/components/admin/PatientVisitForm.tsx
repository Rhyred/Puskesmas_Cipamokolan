import { useState, type FormEvent } from 'react'
import { getJakartaToday } from '../../lib/dates'
import type { Patient } from '../../lib/patients'

interface PatientVisitFormProps {
  patient: Patient
  onSave: (input: {
    patientId: string
    visitDate: string
    systolic: number
    diastolic: number
    medicationTaken: boolean
    educationGiven: boolean
    nextVisitDate: string | null
    notes: string | null
  }) => Promise<void>
  onCancel: () => void
}

export function PatientVisitForm({ patient, onSave, onCancel }: PatientVisitFormProps) {
  const [visitDate, setVisitDate] = useState(getJakartaToday())
  const [systolic, setSystolic] = useState('')
  const [diastolic, setDiastolic] = useState('')
  const [medicationTaken, setMedicationTaken] = useState(true)
  const [educationGiven, setEducationGiven] = useState(true)
  const [nextVisitDate, setNextVisitDate] = useState(patient.next_visit_date ?? '')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const systolicValue = Number(systolic)
    const diastolicValue = Number(diastolic)
    if (!visitDate) {
      setError('Tanggal pemeriksaan wajib diisi.')
      return
    }
    if (!Number.isInteger(systolicValue) || systolicValue < 50 || systolicValue > 300) {
      setError('Sistolik harus berupa angka 50–300 mmHg.')
      return
    }
    if (!Number.isInteger(diastolicValue) || diastolicValue < 30 || diastolicValue > 200) {
      setError('Diastolik harus berupa angka 30–200 mmHg.')
      return
    }

    setIsSaving(true)
    setError('')
    try {
      await onSave({
        patientId: patient.id,
        visitDate,
        systolic: systolicValue,
        diastolic: diastolicValue,
        medicationTaken,
        educationGiven,
        nextVisitDate: nextVisitDate || null,
        notes: notes.trim() || null,
      })
      onCancel()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Pemeriksaan gagal disimpan.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3 className="ct">Catat kunjungan: {patient.full_name}</h3>
      <div className="formgrid">
        <div>
          <label htmlFor="visit-date">Tanggal pemeriksaan</label>
          <input id="visit-date" type="date" required value={visitDate} onChange={event => setVisitDate(event.target.value)} />
        </div>
        <div>
          <label htmlFor="visit-systolic">Sistolik (mmHg)</label>
          <input
            id="visit-systolic"
            type="number"
            min="50"
            max="300"
            required
            value={systolic}
            onChange={event => setSystolic(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="visit-diastolic">Diastolik (mmHg)</label>
          <input
            id="visit-diastolic"
            type="number"
            min="30"
            max="200"
            required
            value={diastolic}
            onChange={event => setDiastolic(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="visit-next-date">Jadwal kontrol berikutnya</label>
          <input
            id="visit-next-date"
            type="date"
            value={nextVisitDate}
            onChange={event => setNextVisitDate(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="visit-medication">Kepatuhan minum obat</label>
          <select
            id="visit-medication"
            value={medicationTaken ? 'true' : 'false'}
            onChange={event => setMedicationTaken(event.target.value === 'true')}
          >
            <option value="true">Ya</option>
            <option value="false">Belum</option>
          </select>
        </div>
        <div>
          <label htmlFor="visit-education">Edukasi diberikan</label>
          <select
            id="visit-education"
            value={educationGiven ? 'true' : 'false'}
            onChange={event => setEducationGiven(event.target.value === 'true')}
          >
            <option value="true">Ya</option>
            <option value="false">Belum</option>
          </select>
        </div>
        <div>
          <label htmlFor="visit-notes">Catatan (opsional)</label>
          <textarea id="visit-notes" rows={3} value={notes} onChange={event => setNotes(event.target.value)} />
        </div>
      </div>
      <div className="actions">
        <button className="btn" type="submit" disabled={isSaving}>
          {isSaving ? 'Menyimpan…' : 'Simpan kunjungan'}
        </button>
        <button className="btn outline" type="button" onClick={onCancel} disabled={isSaving}>
          Batal
        </button>
      </div>
      {error && (
        <p className="bad-t" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
