import { motion } from 'motion/react'
import { daysBetween, describeRelativeDays, formatDateId, formatMonthId, getJakartaToday, reminderDateFor } from '../../lib/dates'
import {
  formatPatientStatus,
  PATIENT_STATUSES,
  percentOf,
  summarizePatients,
  type Patient,
  type PatientMonthlyRecap,
  type PatientStatus,
} from '../../lib/patients'
import { CountUp } from '../motion/CountUp'
import { TrendChart } from './TrendChart'

const STATUS_COLOR: Record<PatientStatus, string> = {
  aktif: '#153b6e',
  perlu_tindak_lanjut: '#e05212',
  meninggal: '#64748b',
  pindah: '#94a3b8',
}

interface OverviewPanelProps {
  patients: Patient[]
  monthlyRecap: PatientMonthlyRecap[]
}

export function OverviewPanel({ patients, monthlyRecap }: OverviewPanelProps) {
  const today = getJakartaToday()
  const summary = summarizePatients(patients)
  const currentMonth = today.slice(0, 7)
  const currentMonthRecap = monthlyRecap.find(record => record.month.slice(0, 7) === currentMonth)
  const trend = [
    ...monthlyRecap
      .filter(record => record.month.slice(0, 7) !== currentMonth)
      .map(record => ({
        label: formatMonthId(record.month),
        value: percentOf(record.patients_on_standard, record.patients_examined),
      })),
    {
      label: formatMonthId(today),
      value: currentMonthRecap
        ? percentOf(currentMonthRecap.patients_on_standard, currentMonthRecap.patients_examined)
        : summary.percentOnStandard,
    },
  ]
  const upcoming = patients
    .filter(
      patient =>
        patient.next_visit_date &&
        patient.status !== 'meninggal' &&
        patient.status !== 'pindah',
    )
    .sort((a, b) => (a.next_visit_date ?? '').localeCompare(b.next_visit_date ?? ''))
    .slice(0, 4)

  return (
    <section aria-labelledby="overview-title">
      <h2 id="overview-title" className="panel-title">
        Ringkasan pelayanan
      </h2>
      <p className="muted">
        Hari ini: <b>{formatDateId(today)}</b> · diperbarui dari data Supabase.
      </p>

      <div className="kpis">
        <div className="kpi">
          <b>
            <CountUp value={summary.total} />
          </b>
          <span>Pasien aktif sasaran</span>
        </div>
        <div className="kpi g">
          <b>
            <CountUp value={summary.onStandard} />
          </b>
          <span>Sesuai standar bulan ini</span>
        </div>
        <div className="kpi o">
          <b>
            <CountUp value={summary.pendingStandard} />
          </b>
          <span>Belum sesuai standar bulan ini</span>
        </div>
        <div className="kpi r">
          <b>
            <CountUp value={summary.needsFollowUp} />
          </b>
          <span>Perlu tindak lanjut</span>
        </div>
      </div>

      <div className="card capaian">
        <h3 className="ct">Pasien aktif yang dilayani sesuai standar bulan ini</h3>
        <div
          className="bar"
          role="progressbar"
          aria-label="Capaian pasien aktif yang dilayani sesuai standar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summary.percentOnStandard}
        >
          <motion.i
            initial={{ width: 0 }}
            animate={{ width: `${summary.percentOnStandard}%` }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        </div>
        <span className="muted">
          <b>
            {summary.percentOnStandard}% ({summary.onStandard}/{summary.total})
          </b>{' '}
          pasien aktif memiliki pemeriksaan bulan ini dengan obat dan edukasi tercatat.
        </span>
      </div>

      <div className="dgrid">
        <div className="card">
          <h3 className="ct">Rekap pelayanan bulanan</h3>
          <p className="muted">Persentase pasien yang diperiksa bulan tersebut dan memenuhi SPM.</p>
          <TrendChart points={trend} />
        </div>

        <div className="card">
          <h3 className="ct">Status pasien</h3>
          {PATIENT_STATUSES.map((status, index) => {
            const count = patients.filter(patient => patient.status === status).length
            return (
              <div className="hb" key={status}>
                <span>{formatPatientStatus(status)}</span>
                <div>
                  <motion.i
                    style={{ background: STATUS_COLOR[status] }}
                    initial={{ width: 0 }}
                    animate={{ width: `${percentOf(count, patients.length)}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                  />
                </div>
                <b>{count}</b>
              </div>
            )
          })}

          <h3 className="ct upcoming-title">Kunjungan terdekat</h3>
          <ul className="mini">
            {upcoming.map(patient => (
              <li key={patient.id}>
                <span>
                  {patient.full_name} · {formatDateId(patient.next_visit_date ?? '')}
                </span>
                <span className="muted">
                  {describeRelativeDays(daysBetween(today, patient.next_visit_date ?? today))}
                  {' · pengingat '}
                  {formatDateId(reminderDateFor(patient.next_visit_date ?? today))}
                </span>
              </li>
            ))}
            {upcoming.length === 0 && <li className="muted">Belum ada jadwal kunjungan.</li>}
          </ul>
        </div>
      </div>
    </section>
  )
}
