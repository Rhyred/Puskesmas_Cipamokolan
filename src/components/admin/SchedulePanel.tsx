import { MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { buildWhatsAppUrl } from '../../data/clinic'
import { daysBetween, describeRelativeDays, formatDateId, getJakartaToday, reminderDateFor } from '../../lib/dates'
import type { Patient, Status } from '../../lib/patients'

const STATUS_CLASS: Record<Status, string> = {
  Terjadwal: 'info',
  'Perlu dihubungi': '',
  Dirujuk: 'bad',
  Selesai: 'ok',
}

const DEFAULT_RECIPIENT = 'Bapak/Ibu'
const REMINDER_BODY =
  'ini pengingat untuk melakukan pemeriksaan tekanan darah sesuai jadwal yang telah disepakati. Jika perlu penjadwalan ulang, silakan hubungi petugas Puskesmas melalui kanal resmi. Terima kasih.'

function describeFollowUp(patient: Patient, today: string): string {
  if (patient.status === 'Selesai') return 'Kontrol sudah dijadwalkan ulang'
  const untilReminder = daysBetween(today, reminderDateFor(patient.visitDate))
  const untilVisit = daysBetween(today, patient.visitDate)
  if (untilReminder < 0 && untilVisit >= 0) return 'Pengingat sudah lewat'
  if (untilReminder === 0) return 'Kirim pengingat hari ini'
  if (untilVisit < 0) return 'Kunjungan terlewat'
  return `Pengingat ${describeRelativeDays(untilReminder).toLowerCase()}`
}

interface SchedulePanelProps {
  patients: Patient[]
}

export function SchedulePanel({ patients }: SchedulePanelProps) {
  const today = getJakartaToday()
  const [phone, setPhone] = useState('')
  const [recipientName, setRecipientName] = useState(DEFAULT_RECIPIENT)

  const rows = [...patients].sort((a, b) => a.visitDate.localeCompare(b.visitDate))
  const digits = phone.replace(/\D/g, '')
  const isValidNumber = /^62\d{8,15}$/.test(digits)
  const message = `Halo ${recipientName.trim() || DEFAULT_RECIPIENT}, ${REMINDER_BODY}`

  return (
    <section aria-labelledby="schedule-title">
      <h2 id="schedule-title" className="panel-title">
        Tindak lanjut, pengingat &amp; kunjungan
      </h2>
      <p className="muted">Pengingat dijadwalkan 2 hari sebelum tanggal kunjungan. Diurutkan dari yang paling dekat.</p>

      <div className="tablewrap">
        <table>
          <caption className="sr-only">Jadwal tindak lanjut pasien</caption>
          <thead>
            <tr>
              <th scope="col">Kode</th>
              <th scope="col">Status</th>
              <th scope="col">Tanggal pengingat</th>
              <th scope="col">Tanggal kunjungan</th>
              <th scope="col">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(patient => (
              <tr key={patient.code}>
                <td>
                  <code className="id">{patient.code}</code>
                </td>
                <td>
                  <span className={`status ${STATUS_CLASS[patient.status]}`}>{patient.status}</span>
                </td>
                <td>{formatDateId(reminderDateFor(patient.visitDate))}</td>
                <td>
                  {formatDateId(patient.visitDate)}{' '}
                  <span className="muted">· {describeRelativeDays(daysBetween(today, patient.visitDate))}</span>
                </td>
                <td>{describeFollowUp(patient, today)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card reminder-card">
        <h3 className="ct">Pesan pengingat WhatsApp</h3>
        <p className="muted">
          Demo menyiapkan tautan WhatsApp untuk dikirim manual oleh petugas. Pengiriman otomatis API belum
          dihubungkan.
        </p>
        <div className="formgrid">
          <div>
            <label htmlFor="wa-number">Nomor WhatsApp uji coba (format 62...)</label>
            <input
              id="wa-number"
              inputMode="tel"
              placeholder="62812xxxxxxxx"
              value={phone}
              onChange={event => setPhone(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="wa-name">Nama contoh</label>
            <input id="wa-name" value={recipientName} onChange={event => setRecipientName(event.target.value)} />
          </div>
        </div>
        {digits && !isValidNumber && (
          <p className="bad-t" role="status">
            Masukkan nomor uji coba berformat 62...
          </p>
        )}
        {isValidNumber && (
          <a
            className="btn wa"
            href={buildWhatsAppUrl(message, digits)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={16} aria-hidden="true" />
            Buka WhatsApp dengan pesan siap kirim
          </a>
        )}
      </div>
    </section>
  )
}
