import { useState, type FormEvent } from 'react'
import { getJakartaToday } from '../../lib/dates'
import { nextPatientCode, STATUSES, validatePatientRow, type Patient, type Status } from '../../lib/patients'

const AGE_GROUPS = ['40–49', '50–59', '60–69', '70+']

interface FormState {
  code: string
  sex: 'L' | 'P'
  ageGroup: string
  bloodPressure: string
  onStandard: boolean
  status: Status
  visitDate: string
}

interface PatientFormProps {
  patients: Patient[]
  onSave: (patients: Patient[]) => void
}

export function PatientForm({ patients, onSave }: PatientFormProps) {
  const [form, setForm] = useState<FormState>(() => ({
    code: nextPatientCode(patients),
    sex: 'L',
    ageGroup: AGE_GROUPS[0],
    bloodPressure: '',
    onStandard: false,
    status: 'Terjadwal',
    visitDate: getJakartaToday(),
  }))
  const [notice, setNotice] = useState<{ tone: 'ok' | 'bad'; text: string } | null>(null)

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(current => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = validatePatientRow(
      [form.code, form.sex, form.ageGroup, form.bloodPressure, form.onStandard ? 'Ya' : 'Belum', form.status, form.visitDate],
      patients,
    )
    if (!result.ok) {
      setNotice({ tone: 'bad', text: result.error })
      return
    }
    const next = [...patients, result.patient]
    onSave(next)
    setNotice({ tone: 'ok', text: `Pasien ${result.patient.code} ditambahkan.` })
    setForm(current => ({ ...current, code: nextPatientCode(next), bloodPressure: '' }))
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3 className="ct">Tambah pasien</h3>
      <div className="formgrid">
        <div>
          <label htmlFor="pf-code">Kode pasien</label>
          <input id="pf-code" value={form.code} onChange={event => updateField('code', event.target.value)} />
        </div>
        <div>
          <label htmlFor="pf-sex">L/P</label>
          <select id="pf-sex" value={form.sex} onChange={event => updateField('sex', event.target.value as 'L' | 'P')}>
            <option value="L">L</option>
            <option value="P">P</option>
          </select>
        </div>
        <div>
          <label htmlFor="pf-age">Kelompok usia</label>
          <select id="pf-age" value={form.ageGroup} onChange={event => updateField('ageGroup', event.target.value)}>
            {AGE_GROUPS.map(group => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pf-td">Tekanan darah (mis. 150/90)</label>
          <input
            id="pf-td"
            placeholder="120/80"
            value={form.bloodPressure}
            onChange={event => updateField('bloodPressure', event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="pf-status">Status tindak lanjut</label>
          <select
            id="pf-status"
            value={form.status}
            onChange={event => updateField('status', event.target.value as Status)}
          >
            {STATUSES.map(status => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pf-visit">Kunjungan berikut</label>
          <input
            id="pf-visit"
            type="date"
            value={form.visitDate}
            onChange={event => updateField('visitDate', event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="pf-standard">Sesuai standar</label>
          <select
            id="pf-standard"
            value={form.onStandard ? '1' : '0'}
            onChange={event => updateField('onStandard', event.target.value === '1')}
          >
            <option value="0">Belum</option>
            <option value="1">Ya</option>
          </select>
        </div>
      </div>
      <div className="actions">
        <button className="btn" type="submit">
          Simpan pasien
        </button>
      </div>
      {notice && (
        <p className={notice.tone === 'ok' ? 'ok-t' : 'bad-t'} role="status">
          {notice.text}
        </p>
      )}
    </form>
  )
}
