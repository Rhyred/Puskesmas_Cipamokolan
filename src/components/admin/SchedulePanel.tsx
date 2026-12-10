import { MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { buildWhatsAppUrl } from '../../data/clinic'
import { daysBetween, describeRelativeDays, formatDateId, getJakartaToday, reminderDateFor } from '../../lib/dates'
import { formatPatientStatus, type Patient } from '../../lib/patients'
import { recordPatientReminderClick } from '../../services/patientService'

const REMINDER_BODY =
  'ini pengingat untuk melakukan pemeriksaan tekanan darah sesuai jadwal yang telah disepakati. Jika perlu penjadwalan ulang, silakan hubungi petugas Puskesmas melalui kanal resmi. Terima kasih.'

interface SchedulePanelProps {
  patients: Patient[]
  onRefresh: () => Promise<Patient[] | undefined>
}

export function SchedulePanel({ patients, onRefresh }: SchedulePanelProps) {
  const today = getJakartaToday()
  const [notice, setNotice] = useState<{ tone: 'ok' | 'bad'; text: string } | null>(null)

  const rows = [...patients]
    .filter(patient => patient.next_visit_date && patient.status !== 'meninggal' && patient.status !== 'pindah')
    .sort((a, b) => (a.next_visit_date ?? '').localeCompare(b.next_visit_date ?? ''))

  async function recordReminderClick(patient: Patient) {
    setNotice(null)
    try {
      await recordPatientReminderClick(patient.id)
    } catch (error) {
      setNotice({ tone: 'bad', text: error instanceof Error ? error.message : 'Waktu pengingat gagal disimpan.' })
      return
    }
    try {
      await onRefresh()
      setNotice({
        tone: 'ok',
        text: `Waktu pengingat untuk ${patient.full_name} tercatat. Pengiriman WhatsApp tetap perlu dikonfirmasi petugas.`,
      })
    } catch (error) {
      setNotice({
        tone: 'bad',
        text: `Waktu pengingat untuk ${patient.full_name} tersimpan, tetapi daftar gagal dimuat ulang: ${
          error instanceof Error ? error.message : 'kesalahan tidak diketahui'
        }`,
      })
    }
  }

  function reminderDescription(patient: Patient): string {
    const visitDate = patient.next_visit_date
    if (!visitDate) return 'Belum ada tanggal kunjungan'
    const untilReminder = daysBetween(today, reminderDateFor(visitDate))
    const untilVisit = daysBetween(today, visitDate)
    if (untilReminder < 0 && untilVisit >= 0) return 'Pengingat sudah lewat'
    if (untilReminder === 0) return 'Kirim pengingat hari ini'
    if (untilVisit < 0) return 'Kunjungan terlewat'
    return `Pengingat ${describeRelativeDays(untilReminder).toLowerCase()}`
  }

  return (
    <section aria-labelledby="schedule-title">
      <h2 id="schedule-title" className="panel-title">
        Tindak lanjut, pengingat &amp; kunjungan
      </h2>
      <p className="muted">
        Jadwal pengingat dihitung 2 hari sebelum kontrol. Tombol WhatsApp membuka pesan siap kirim dan menyimpan waktu
        tombol ditekan; sistem tidak dapat memastikan pesan terkirim.
      </p>

      {notice && (
        <p className={notice.tone === 'ok' ? 'ok-t' : 'bad-t'} role={notice.tone === 'bad' ? 'alert' : 'status'}>
          {notice.text}
        </p>
      )}
      <div className="tablewrap">
        <table>
          <caption className="sr-only">Jadwal tindak lanjut pasien</caption>
          <thead>
            <tr>
              <th scope="col">Pasien</th>
              <th scope="col">Status</th>
              <th scope="col">Tanggal pengingat</th>
              <th scope="col">Kunjungan berikut</th>
              <th scope="col">Terakhir dicatat dihubungi</th>
              <th scope="col">WhatsApp</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(patient => {
              const nextVisitDate = patient.next_visit_date ?? ''
              const message = `Halo ${patient.full_name}, ${REMINDER_BODY}`
              return (
                <tr key={patient.id}>
                  <td>{patient.full_name}</td>
                  <td>{formatPatientStatus(patient.status)}</td>
                  <td>
                    {formatDateId(reminderDateFor(nextVisitDate))}
                    <span className="muted"> · {reminderDescription(patient)}</span>
                  </td>
                  <td>
                    {formatDateId(nextVisitDate)} · {describeRelativeDays(daysBetween(today, nextVisitDate))}
                  </td>
                  <td>
                    {patient.last_wa_reminded_at
                      ? new Date(patient.last_wa_reminded_at).toLocaleString('id-ID')
                      : 'Belum dicatat'}
                  </td>
                  <td>
                    {patient.phone_wa ? (
                      <a
                        className="btn wa"
                        href={buildWhatsAppUrl(message, patient.phone_wa)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => void recordReminderClick(patient)}
                      >
                        <MessageCircle size={16} aria-hidden="true" />
                        Buka &amp; catat
                      </a>
                    ) : (
                      <span className="muted">Nomor belum tersedia</span>
                    )}
                  </td>
                </tr>
              )
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6}>Belum ada pasien aktif dengan jadwal kontrol.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
