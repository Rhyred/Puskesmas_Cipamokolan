import { Download, Plus, Trash2, Upload } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Fragment, useState, type ChangeEvent } from 'react'
import {
  createPatient,
  deletePatient,
  getPatientVisits,
  recordPatientVisit,
  updatePatient,
} from '../../services/patientService'
import { downloadCsv } from '../../lib/csv'
import { formatDateId } from '../../lib/dates'
import {
  formatPatientStatus,
  importPatientRows,
  isControlled,
  PATIENT_IMPORT_HEADERS,
  PATIENT_STATUSES,
  patientAgeGroup,
  type Patient,
  type PatientImportResult,
  type PatientInput,
  type PatientVisit,
  type PatientStatus,
} from '../../lib/patients'
import { Collapse } from '../motion/Collapse'
import { PatientForm } from './PatientForm'
import { PatientVisitForm } from './PatientVisitForm'

type OpenPanel = 'none' | 'create' | 'edit' | 'visit' | 'import'
type Notice = { tone: 'ok' | 'bad'; text: string }

interface PatientsPanelProps {
  patients: Patient[]
  onRefresh: () => Promise<Patient[] | undefined>
}

export function PatientsPanel({ patients, onRefresh }: PatientsPanelProps) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<PatientStatus | 'all'>('all')
  const [openPanel, setOpenPanel] = useState<OpenPanel>('none')
  const [selectedPatientId, setSelectedPatientId] = useState('')
  const [notice, setNotice] = useState<Notice | null>(null)
  const [pendingImport, setPendingImport] = useState<PatientImportResult | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [historyPatientId, setHistoryPatientId] = useState('')
  const [visitHistory, setVisitHistory] = useState<PatientVisit[]>([])
  const [historyError, setHistoryError] = useState('')
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)

  const normalizedQuery = query.trim().toLocaleLowerCase('id-ID')
  const visible = patients.filter(patient => {
    if (
      normalizedQuery &&
      !patient.full_name.toLocaleLowerCase('id-ID').includes(normalizedQuery) &&
      !(patient.address_rt_rw ?? '').toLocaleLowerCase('id-ID').includes(normalizedQuery)
    ) {
      return false
    }
    return statusFilter === 'all' || patient.status === statusFilter
  })

  function showPanel(panel: OpenPanel, patientId = '') {
    setOpenPanel(current => (current === panel && selectedPatientId === patientId ? 'none' : panel))
    setSelectedPatientId(patientId)
    setNotice(null)
  }

  async function savePatient(input: PatientInput, id?: string) {
    if (id) await updatePatient(id, input)
    else await createPatient(input)
    try {
      await onRefresh()
      setNotice({ tone: 'ok', text: id ? 'Data pasien berhasil diperbarui.' : 'Pasien berhasil ditambahkan.' })
    } catch (error) {
      setNotice({
        tone: 'bad',
        text: `${id ? 'Perubahan pasien tersimpan' : 'Pasien tersimpan'}, tetapi daftar gagal dimuat ulang: ${
          error instanceof Error ? error.message : 'kesalahan tidak diketahui'
        }`,
      })
    }
  }

  async function saveVisit(input: Parameters<typeof recordPatientVisit>[0]) {
    await recordPatientVisit(input)
    try {
      await onRefresh()
      setNotice({ tone: 'ok', text: 'Riwayat pemeriksaan berhasil disimpan.' })
    } catch (error) {
      setNotice({
        tone: 'bad',
        text: `Pemeriksaan tersimpan, tetapi data gagal dimuat ulang: ${
          error instanceof Error ? error.message : 'kesalahan tidak diketahui'
        }`,
      })
    }
  }

  async function loadPatientHistory(patient: Patient) {
    setHistoryPatientId(patient.id)
    setVisitHistory([])
    setHistoryError('')
    setIsLoadingHistory(true)
    try {
      setVisitHistory(await getPatientVisits(patient.id))
    } catch (error) {
      setHistoryError(error instanceof Error ? error.message : 'Riwayat pemeriksaan gagal dimuat.')
    } finally {
      setIsLoadingHistory(false)
    }
  }

  function togglePatientHistory(patient: Patient) {
    if (historyPatientId === patient.id) {
      setHistoryPatientId('')
      setVisitHistory([])
      setHistoryError('')
      return
    }
    void loadPatientHistory(patient)
  }

  async function removePatient(patient: Patient) {
    if (
      !window.confirm(
        `Hapus data ${patient.full_name} beserta seluruh riwayat pemeriksaannya? Tindakan ini tidak dapat dibatalkan.`,
      )
    ) {
      return
    }
    try {
      await deletePatient(patient.id)
    } catch (error) {
      setNotice({ tone: 'bad', text: error instanceof Error ? error.message : 'Data pasien gagal dihapus.' })
      return
    }
    try {
      await onRefresh()
      setNotice({ tone: 'ok', text: 'Data pasien dan riwayat pemeriksaannya dihapus.' })
    } catch (error) {
      setNotice({
        tone: 'bad',
        text: `Data pasien terhapus, tetapi daftar gagal dimuat ulang: ${
          error instanceof Error ? error.message : 'kesalahan tidak diketahui'
        }`,
      })
    }
  }

  async function handleCsvFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    setNotice(null)
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setPendingImport(null)
      setNotice({ tone: 'bad', text: 'Ukuran CSV maksimal 5 MB.' })
      return
    }
    try {
      setPendingImport(importPatientRows(await file.text(), patients))
      setOpenPanel('import')
    } catch (error) {
      setPendingImport(null)
      setNotice({ tone: 'bad', text: error instanceof Error ? error.message : 'File CSV tidak dapat dibaca.' })
    }
  }

  async function importValidatedRows() {
    if (!pendingImport || pendingImport.patients.length === 0) return
    setIsImporting(true)
    const errors = [...pendingImport.errors]
    let imported = 0
    try {
      for (const row of pendingImport.patients) {
        try {
          await createPatient(row.patient)
          imported += 1
        } catch (error) {
          errors.push(`Baris ${row.lineNumber}: ${error instanceof Error ? error.message : 'gagal disimpan'}`)
        }
      }
      if (imported > 0) {
        try {
          await onRefresh()
        } catch (error) {
          errors.push(
            `Data berhasil disimpan, tetapi daftar gagal dimuat ulang: ${
              error instanceof Error ? error.message : 'kesalahan tidak diketahui'
            }`,
          )
        }
      }
      setPendingImport({ ...pendingImport, patients: [], errors })
      setNotice({
        tone: imported > 0 && errors.length === 0 ? 'ok' : 'bad',
        text: `${imported} pasien berhasil diimpor${errors.length ? `; ${errors.length} baris bermasalah` : ''}.`,
      })
    } finally {
      setIsImporting(false)
    }
  }

  function exportPatients() {
    downloadCsv('daftar-pasien.csv', [
      ['Nama', 'Jenis kelamin', 'Tanggal lahir', 'Status', 'Kunjungan berikut', 'TD terakhir', 'SPM bulan ini'],
      ...patients.map(patient => [
        patient.full_name,
        patient.gender,
        patient.birth_date ?? '',
        formatPatientStatus(patient.status),
        patient.next_visit_date ?? '',
        patient.latest_visit ? `${patient.latest_visit.systolic}/${patient.latest_visit.diastolic}` : '',
        patient.has_monthly_standard_visit ? 'Ya' : 'Belum',
      ]),
    ])
  }

  const selectedPatient = patients.find(patient => patient.id === selectedPatientId)

  return (
    <section aria-labelledby="patients-title">
      <h2 id="patients-title" className="panel-title">
        Daftar pasien
      </h2>
      <p className="muted">
        Data tersimpan di Supabase. NIK dan nomor kontak tidak ditampilkan dalam daftar; CSV ekspor juga tidak
        menyertakan keduanya.
      </p>

      <div className="actions">
        <button className="btn" type="button" onClick={() => showPanel('create')}>
          <Plus size={16} aria-hidden="true" />
          Tambah pasien
        </button>
        <label className="btn secondary file-label">
          <Upload size={16} aria-hidden="true" />
          Impor CSV
          <input type="file" accept=".csv,.txt,text/csv,text/plain" hidden onChange={handleCsvFile} />
        </label>
        <button className="btn outline" type="button" onClick={exportPatients}>
          <Download size={16} aria-hidden="true" />
          Unduh CSV
        </button>
      </div>

      <Collapse open={openPanel === 'create'}>
        <PatientForm
          patients={patients}
          onSave={savePatient}
          onCancel={() => {
            setOpenPanel('none')
            setSelectedPatientId('')
          }}
        />
      </Collapse>
      <Collapse open={openPanel === 'edit' && Boolean(selectedPatient)}>
        {selectedPatient && (
          <PatientForm
            key={selectedPatient.id}
            patients={patients}
            patient={selectedPatient}
            onSave={savePatient}
            onCancel={() => {
              setOpenPanel('none')
              setSelectedPatientId('')
            }}
          />
        )}
      </Collapse>
      <Collapse open={openPanel === 'visit' && Boolean(selectedPatient)}>
        {selectedPatient && (
          <PatientVisitForm
            key={`visit-${selectedPatient.id}`}
            patient={selectedPatient}
            onSave={saveVisit}
            onCancel={() => {
              setOpenPanel('none')
              setSelectedPatientId('')
            }}
          />
        )}
      </Collapse>
      <Collapse open={openPanel === 'import' && pendingImport !== null}>
        {pendingImport && (
          <div className="card form-card">
            <h3 className="ct">Pratinjau impor CSV</h3>
            <p className="muted">
              {pendingImport.total} baris dibaca; {pendingImport.patients.length} siap disimpan. Data belum dikirim ke
              database.
            </p>
            {pendingImport.errors.length > 0 && (
              <div className="bad-t" role="alert">
                <b>Periksa baris berikut sebelum menyimpan:</b>
                <ul>
                  {pendingImport.errors.map(error => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
            <p className="muted">
              Header wajib berurutan: {PATIENT_IMPORT_HEADERS.join(', ')}. Kolom opsional boleh dikosongkan.
            </p>
            <div className="actions">
              <button
                className="btn"
                type="button"
                onClick={() => void importValidatedRows()}
                disabled={isImporting || pendingImport.patients.length === 0}
              >
                {isImporting ? 'Menyimpan…' : `Simpan ${pendingImport.patients.length} baris valid`}
              </button>
              <button
                className="btn outline"
                type="button"
                disabled={isImporting}
                onClick={() => {
                  setPendingImport(null)
                  setOpenPanel('none')
                }}
              >
                Batalkan impor
              </button>
            </div>
          </div>
        )}
      </Collapse>

      {notice && (
        <p className={notice.tone === 'ok' ? 'ok-t' : 'bad-t'} role={notice.tone === 'bad' ? 'alert' : 'status'}>
          {notice.text}
        </p>
      )}

      <div className="toolbar">
        <input
          type="search"
          aria-label="Cari nama atau wilayah pasien"
          placeholder="Cari nama atau wilayah"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        <select
          aria-label="Filter status pasien"
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value as PatientStatus | 'all')}
        >
          <option value="all">Semua status</option>
          {PATIENT_STATUSES.map(status => (
            <option key={status} value={status}>
              {formatPatientStatus(status)}
            </option>
          ))}
        </select>
      </div>

      <div className="tablewrap">
        <table>
          <caption className="sr-only">Daftar pasien dan pemeriksaan terakhir</caption>
          <thead>
            <tr>
              <th scope="col">Nama</th>
              <th scope="col">L/P · Usia</th>
              <th scope="col">TD terakhir</th>
              <th scope="col">SPM bulan ini</th>
              <th scope="col">Status</th>
              <th scope="col">Kunjungan berikut</th>
              <th scope="col">Tindakan</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {visible.map(patient => (
                <Fragment key={patient.id}>
                  <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <td>{patient.full_name}</td>
                    <td>
                      {patient.gender} · {patientAgeGroup(patient.birth_date)}
                    </td>
                    <td>
                      {patient.latest_visit
                        ? `${patient.latest_visit.systolic}/${patient.latest_visit.diastolic} mmHg`
                        : 'Belum ada pemeriksaan'}
                      {patient.latest_visit && (
                        <span className={`status ${patient.latest_bp_controlled ? 'ok' : 'bad'}`}>
                          {patient.latest_bp_controlled ? 'Terkendali' : 'Belum terkendali'}
                        </span>
                      )}
                    </td>
                    <td>{patient.has_monthly_standard_visit ? 'Ya' : 'Belum'}</td>
                    <td>
                      <select
                        aria-label={`Status ${patient.full_name}`}
                        value={patient.status}
                        onChange={async event => {
                          const nextStatus = event.target.value as PatientStatus
                          try {
                            await updatePatient(patient.id, { status: nextStatus })
                          } catch (error) {
                            setNotice({
                              tone: 'bad',
                              text: error instanceof Error ? error.message : 'Status pasien gagal diperbarui.',
                            })
                            return
                          }
                          try {
                            await onRefresh()
                            setNotice({ tone: 'ok', text: `Status ${patient.full_name} diperbarui.` })
                          } catch (error) {
                            setNotice({
                              tone: 'bad',
                              text: `Status tersimpan, tetapi daftar gagal dimuat ulang: ${
                                error instanceof Error ? error.message : 'kesalahan tidak diketahui'
                              }`,
                            })
                          }
                        }}
                      >
                        {PATIENT_STATUSES.map(status => (
                          <option key={status} value={status}>
                            {formatPatientStatus(status)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{patient.next_visit_date ? formatDateId(patient.next_visit_date) : 'Belum dijadwalkan'}</td>
                    <td>
                      <div className="actions">
                        <button className="btn outline" type="button" onClick={() => showPanel('visit', patient.id)}>
                          Catat kunjungan
                        </button>
                        <button className="btn outline" type="button" onClick={() => showPanel('edit', patient.id)}>
                          Ubah
                        </button>
                        <button
                          className="btn outline"
                          type="button"
                          disabled={isLoadingHistory && historyPatientId !== patient.id}
                          aria-expanded={historyPatientId === patient.id}
                          onClick={() => togglePatientHistory(patient)}
                        >
                          {historyPatientId === patient.id ? 'Tutup riwayat' : 'Riwayat'}
                        </button>
                        <button
                          className="xbtn"
                          type="button"
                          aria-label={`Hapus ${patient.full_name}`}
                          onClick={() => void removePatient(patient)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                  {historyPatientId === patient.id && (
                    <tr>
                      <td colSpan={7}>
                        <div className="card">
                          <h3 className="ct">Riwayat pemeriksaan — {patient.full_name}</h3>
                          {isLoadingHistory ? (
                            <p className="muted" role="status">Memuat riwayat pemeriksaan…</p>
                          ) : historyError ? (
                            <div>
                              <p className="bad-t" role="alert">{historyError}</p>
                              <button className="btn outline" type="button" onClick={() => void loadPatientHistory(patient)}>
                                Muat ulang riwayat
                              </button>
                            </div>
                          ) : visitHistory.length > 0 ? (
                            <div className="tablewrap">
                              <table>
                                <thead>
                                  <tr>
                                    <th scope="col">Tanggal</th>
                                    <th scope="col">Tekanan darah</th>
                                    <th scope="col">Obat diminum</th>
                                    <th scope="col">Edukasi</th>
                                    <th scope="col">Catatan</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {visitHistory.map(visit => (
                                    <tr key={visit.id}>
                                      <td>{formatDateId(visit.visit_date)}</td>
                                      <td>
                                        {visit.systolic}/{visit.diastolic} mmHg ·{' '}
                                        {isControlled(visit.systolic, visit.diastolic) ? 'Terkendali' : 'Belum terkendali'}
                                      </td>
                                      <td>{visit.medication_taken ? 'Ya' : 'Belum'}</td>
                                      <td>{visit.education_given ? 'Ya' : 'Belum'}</td>
                                      <td>{visit.notes || '—'}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <p className="muted">Belum ada riwayat pemeriksaan.</p>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </AnimatePresence>
            {visible.length === 0 && (
              <tr>
                <td colSpan={7}>Tidak ada data yang cocok.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="muted" aria-live="polite">
        Menampilkan {visible.length} dari {patients.length} pasien.
      </p>
    </section>
  )
}
