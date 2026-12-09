import { ClipboardPaste, Download, Eraser, Plus, RotateCcw, Trash2, Upload } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState, type ChangeEvent } from 'react'
import { resetPatients, savePatients } from '../../hooks/usePatients'
import { downloadCsv } from '../../lib/csv'
import { formatDateId, reminderDateFor } from '../../lib/dates'
import {
  describeImportResult,
  importPatientRows,
  isControlled,
  STATUSES,
  type ImportResult,
  type Patient,
  type Status,
} from '../../lib/patients'
import { Collapse } from '../motion/Collapse'
import { PasteImport } from './PasteImport'
import { PatientForm } from './PatientForm'

type StandardFilter = 'all' | 'yes' | 'no'
type OpenPanel = 'none' | 'form' | 'paste'
type Notice = { tone: 'ok' | 'bad'; text: string }

interface PatientsPanelProps {
  patients: Patient[]
}

export function PatientsPanel({ patients }: PatientsPanelProps) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all')
  const [standardFilter, setStandardFilter] = useState<StandardFilter>('all')
  const [openPanel, setOpenPanel] = useState<OpenPanel>('none')
  const [notice, setNotice] = useState<Notice | null>(null)

  const normalizedQuery = query.trim().toUpperCase()
  const visible = patients.filter(patient => {
    if (normalizedQuery && !patient.code.includes(normalizedQuery)) return false
    if (statusFilter !== 'all' && patient.status !== statusFilter) return false
    if (standardFilter === 'all') return true
    return (standardFilter === 'yes') === patient.onStandard
  })

  function togglePanel(panel: Exclude<OpenPanel, 'none'>) {
    setOpenPanel(current => (current === panel ? 'none' : panel))
  }

  function updatePatient(code: string, patch: Partial<Patient>) {
    savePatients(patients.map(patient => (patient.code === code ? { ...patient, ...patch } : patient)))
  }

  function removePatient(code: string) {
    if (window.confirm(`Hapus pasien ${code}?`)) savePatients(patients.filter(patient => patient.code !== code))
  }

  function importFromText(text: string): ImportResult {
    const result = importPatientRows(text, patients)
    if (result.added > 0) savePatients(result.patients)
    return result
  }

  async function handleCsvFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const result = importFromText(await file.text())
    setNotice({
      tone: result.added > 0 && result.errors.length === 0 ? 'ok' : 'bad',
      text: describeImportResult(result),
    })
  }

  function exportPatients() {
    downloadCsv('daftar-pasien.csv', [
      ['Kode', 'L/P', 'Kelompok usia', 'TD terakhir', 'Sesuai standar', 'Status tindak lanjut', 'Tanggal pengingat', 'Tanggal kunjungan'],
      ...patients.map(patient => [
        patient.code,
        patient.sex,
        patient.ageGroup,
        patient.bloodPressure,
        patient.onStandard ? 'Ya' : 'Belum',
        patient.status,
        reminderDateFor(patient.visitDate),
        patient.visitDate,
      ]),
    ])
  }

  function clearAll() {
    if (!window.confirm('Kosongkan semua pasien? Unduh salinan dulu bila perlu.')) return
    savePatients([])
    setNotice({ tone: 'ok', text: 'Daftar pasien dikosongkan.' })
  }

  function restoreSample() {
    if (!window.confirm('Kembalikan ke data contoh? Data yang kamu tambahkan akan hilang.')) return
    resetPatients()
    setNotice({ tone: 'ok', text: 'Data contoh dipulihkan.' })
  }

  return (
    <section aria-labelledby="patients-title">
      <h2 id="patients-title" className="panel-title">
        Daftar pasien
      </h2>
      <p className="muted">
        Pasien ditampilkan berdasarkan kode identifikasi, tanpa nama. Gunakan kode samaran, jangan nama atau NIK.
      </p>

      <div className="actions">
        <button
          className="btn"
          type="button"
          aria-expanded={openPanel === 'form'}
          onClick={() => togglePanel('form')}
        >
          <Plus size={16} aria-hidden="true" />
          Tambah pasien
        </button>
        <button
          className="btn secondary"
          type="button"
          aria-expanded={openPanel === 'paste'}
          onClick={() => togglePanel('paste')}
        >
          <ClipboardPaste size={16} aria-hidden="true" />
          Tempel dari Excel
        </button>
        <label className="btn outline file-label">
          <Upload size={16} aria-hidden="true" />
          Impor CSV
          <input type="file" accept=".csv,.txt" hidden onChange={handleCsvFile} />
        </label>
        <button className="btn outline" type="button" onClick={exportPatients}>
          <Download size={16} aria-hidden="true" />
          Unduh Excel (CSV)
        </button>
        <button className="btn outline" type="button" onClick={clearAll}>
          <Eraser size={16} aria-hidden="true" />
          Kosongkan
        </button>
        <button className="btn outline" type="button" onClick={restoreSample}>
          <RotateCcw size={16} aria-hidden="true" />
          Data contoh
        </button>
      </div>

      <Collapse open={openPanel === 'form'}>
        <PatientForm patients={patients} onSave={savePatients} />
      </Collapse>
      <Collapse open={openPanel === 'paste'}>
        <PasteImport onImport={importFromText} />
      </Collapse>

      {notice && (
        <p className={notice.tone === 'ok' ? 'ok-t' : 'bad-t'} role="status">
          {notice.text}
        </p>
      )}
      <p className="muted">
        Data tersimpan di browser perangkat ini saja, bukan di server. Gunakan Unduh Excel untuk menyimpan salinan.
      </p>

      <div className="toolbar">
        <input
          type="search"
          aria-label="Cari kode pasien"
          placeholder="Cari kode, mis. HT004"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        <select
          aria-label="Filter status"
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value as Status | 'all')}
        >
          <option value="all">Semua status</option>
          {STATUSES.map(status => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter pelayanan"
          value={standardFilter}
          onChange={event => setStandardFilter(event.target.value as StandardFilter)}
        >
          <option value="all">Semua pelayanan</option>
          <option value="yes">Sesuai standar</option>
          <option value="no">Belum sesuai standar</option>
        </select>
      </div>

      <div className="tablewrap">
        <table>
          <caption className="sr-only">Daftar pasien sasaran</caption>
          <thead>
            <tr>
              <th scope="col">Kode</th>
              <th scope="col">L/P · Usia</th>
              <th scope="col">TD terakhir</th>
              <th scope="col">Sesuai standar</th>
              <th scope="col">Status tindak lanjut</th>
              <th scope="col">Kunjungan berikut</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {visible.map(patient => {
                const controlled = isControlled(patient.bloodPressure)
                return (
                  <motion.tr key={patient.code} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <td>
                      <code className="id">{patient.code}</code>
                    </td>
                    <td>
                      {patient.sex} · {patient.ageGroup} th
                    </td>
                    <td>
                      {patient.bloodPressure}{' '}
                      <span className={`status ${controlled ? 'ok' : ''}`}>{controlled ? 'Terkendali' : 'Tinggi'}</span>
                    </td>
                    <td>
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={patient.onStandard}
                          onChange={event => updatePatient(patient.code, { onStandard: event.target.checked })}
                        />
                        {patient.onStandard ? 'Ya' : 'Belum'}
                      </label>
                    </td>
                    <td>
                      <select
                        aria-label={`Status tindak lanjut ${patient.code}`}
                        value={patient.status}
                        onChange={event => updatePatient(patient.code, { status: event.target.value as Status })}
                      >
                        {STATUSES.map(status => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      {formatDateId(patient.visitDate)}{' '}
                      <button
                        className="xbtn"
                        type="button"
                        aria-label={`Hapus pasien ${patient.code}`}
                        onClick={() => removePatient(patient.code)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </td>
                  </motion.tr>
                )
              })}
            </AnimatePresence>
            {visible.length === 0 && (
              <tr>
                <td colSpan={6}>Tidak ada data yang cocok.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="muted" aria-live="polite">
        Menampilkan {visible.length} dari {patients.length} pasien sasaran.
      </p>
    </section>
  )
}
