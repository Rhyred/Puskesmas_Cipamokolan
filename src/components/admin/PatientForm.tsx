import { useState, type FormEvent } from 'react'
import { PATIENT_STATUSES, validatePatientInput, type Patient, type PatientInput } from '../../lib/patients'

interface PatientFormProps {
  patients: Patient[]
  patient?: Patient
  onSave: (patient: PatientInput, id?: string) => Promise<void>
  onCancel: () => void
}

interface FormState {
  full_name: string
  nik: string
  gender: 'L' | 'P'
  birth_date: string
  phone_wa: string
  address_rt_rw: string
  status: Patient['status']
  next_visit_date: string
}

const EMPTY_FORM: FormState = {
  full_name: '',
  nik: '',
  gender: 'L',
  birth_date: '',
  phone_wa: '',
  address_rt_rw: '',
  status: 'aktif',
  next_visit_date: '',
}

export function PatientForm({ patients, patient, onSave, onCancel }: PatientFormProps) {
  const [form, setForm] = useState<FormState>(() =>
    patient
      ? {
          full_name: patient.full_name,
          nik: patient.nik ?? '',
          gender: patient.gender,
          birth_date: patient.birth_date ?? '',
          phone_wa: patient.phone_wa ?? '',
          address_rt_rw: patient.address_rt_rw ?? '',
          status: patient.status,
          next_visit_date: patient.next_visit_date ?? '',
        }
      : EMPTY_FORM,
  )
  const [notice, setNotice] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(current => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const existing = patient ? patients.filter(item => item.id !== patient.id) : patients
    const result = validatePatientInput(
      [
        form.full_name,
        form.nik,
        form.gender,
        form.birth_date,
        form.phone_wa,
        form.address_rt_rw,
        form.status,
        form.next_visit_date,
      ],
      existing,
    )
    if (!result.ok) {
      setNotice(result.error)
      return
    }

    setIsSaving(true)
    setNotice('')
    try {
      await onSave(result.patient, patient?.id)
      onCancel()
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Data pasien gagal disimpan.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3 className="ct">{patient ? 'Ubah data pasien' : 'Tambah pasien'}</h3>
      <div className="formgrid">
        <div>
          <label htmlFor="patient-name">Nama lengkap</label>
          <input
            id="patient-name"
            autoComplete="name"
            required
            maxLength={200}
            value={form.full_name}
            onChange={event => updateField('full_name', event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="patient-nik">NIK (opsional, 16 digit)</label>
          <input
            id="patient-nik"
            inputMode="numeric"
            autoComplete="off"
            maxLength={16}
            value={form.nik}
            onChange={event => updateField('nik', event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="patient-gender">Jenis kelamin</label>
          <select
            id="patient-gender"
            value={form.gender}
            onChange={event => updateField('gender', event.target.value as 'L' | 'P')}
          >
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
        </div>
        <div>
          <label htmlFor="patient-birth-date">Tanggal lahir</label>
          <input
            id="patient-birth-date"
            type="date"
            value={form.birth_date}
            onChange={event => updateField('birth_date', event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="patient-phone">WhatsApp (format 628...)</label>
          <input
            id="patient-phone"
            inputMode="tel"
            autoComplete="tel"
            placeholder="62812xxxxxxxx"
            value={form.phone_wa}
            onChange={event => updateField('phone_wa', event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="patient-address">Alamat / RT-RW / Posyandu</label>
          <input
            id="patient-address"
            value={form.address_rt_rw}
            onChange={event => updateField('address_rt_rw', event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="patient-status">Status pasien</label>
          <select
            id="patient-status"
            value={form.status}
            onChange={event => updateField('status', event.target.value as Patient['status'])}
          >
            {PATIENT_STATUSES.map(status => (
              <option key={status} value={status}>
                {status.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="patient-next-visit">Kunjungan berikutnya</label>
          <input
            id="patient-next-visit"
            type="date"
            value={form.next_visit_date}
            onChange={event => updateField('next_visit_date', event.target.value)}
          />
        </div>
      </div>
      <div className="actions">
        <button className="btn" type="submit" disabled={isSaving}>
          {isSaving ? 'Menyimpan…' : patient ? 'Simpan perubahan' : 'Simpan pasien'}
        </button>
        <button className="btn outline" type="button" onClick={onCancel} disabled={isSaving}>
          Batal
        </button>
      </div>
      {notice && (
        <p className="bad-t" role="alert">
          {notice}
        </p>
      )}
    </form>
  )
}
