import { motion } from 'motion/react'
import { MONTHLY_HISTORY } from '../../data/seed'
import { daysBetween, describeRelativeDays, formatDateId, formatMonthId, getJakartaToday, reminderDateFor } from '../../lib/dates'
import { percentOf, STATUSES, summarizePatients, type Patient, type Status } from '../../lib/patients'
import { CountUp } from '../motion/CountUp'
import { TrendChart } from './TrendChart'

const STATUS_COLOR: Record<Status, string> = {
  Terjadwal: '#153b6e',
  'Perlu dihubungi': '#e05212',
  Dirujuk: '#b5473d',
  Selesai: '#0e7f94',
}

interface OverviewPanelProps {
  patients: Patient[]
}

export function OverviewPanel({ patients }: OverviewPanelProps) {
  const today = getJakartaToday()
  const summary = summarizePatients(patients)
  const trend = [
    ...MONTHLY_HISTORY.map(record => ({ label: record.month, value: percentOf(record.onStandard, record.target) })),
    { label: formatMonthId(today), value: summary.percentOnStandard },
  ]
  const upcoming = patients
    .filter(patient => patient.status !== 'Selesai')
    .sort((a, b) => reminderDateFor(a.visitDate).localeCompare(reminderDateFor(b.visitDate)))
    .slice(0, 4)

  return (
    <section aria-labelledby="overview-title">
      <h2 id="overview-title" className="panel-title">
        Ringkasan pelayanan
      </h2>
      <p className="muted">
        Hari ini: <b>{formatDateId(today)}</b> · data tersimpan di browser perangkat ini dan hanya memakai kode
        identifikasi.
      </p>

      <div className="kpis">
        <div className="kpi">
          <b>
            <CountUp value={summary.total} />
          </b>
          <span>Pasien sasaran</span>
        </div>
        <div className="kpi g">
          <b>
            <CountUp value={summary.onStandard} />
          </b>
          <span>Sudah dilayani sesuai standar</span>
        </div>
        <div className="kpi o">
          <b>
            <CountUp value={summary.pendingStandard} />
          </b>
          <span>Belum sesuai standar</span>
        </div>
        <div className="kpi r">
          <b>
            <CountUp value={summary.needsFollowUp} />
          </b>
          <span>Perlu tindak lanjut</span>
        </div>
      </div>

      <div className="card capaian">
        <h3 className="ct">Capaian pelayanan sesuai standar</h3>
        <div
          className="bar"
          role="progressbar"
          aria-label="Capaian pelayanan sesuai standar"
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
          dari pasien sasaran sudah mendapat pelayanan sesuai standar bulan ini.
        </span>
      </div>

      <div className="dgrid">
        <div className="card">
          <h3 className="ct">Grafik perkembangan capaian</h3>
          <p className="muted">Persentase pasien dilayani sesuai standar per bulan</p>
          <TrendChart points={trend} />
        </div>

        <div className="card">
          <h3 className="ct">Status tindak lanjut</h3>
          {STATUSES.map((status, index) => {
            const count = patients.filter(patient => patient.status === status).length
            return (
              <div className="hb" key={status}>
                <span>{status}</span>
                <div>
                  <motion.i
                    style={{ background: STATUS_COLOR[status] }}
                    initial={{ width: 0 }}
                    animate={{ width: `${percentOf(count, summary.total)}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                  />
                </div>
                <b>{count}</b>
              </div>
            )
          })}

          <h3 className="ct upcoming-title">Pengingat terdekat</h3>
          <ul className="mini">
            {upcoming.map(patient => (
              <li key={patient.code}>
                <span>
                  <code className="id">{patient.code}</code> kunjungan {formatDateId(patient.visitDate)}
                </span>
                <span className="muted">
                  {describeRelativeDays(daysBetween(today, reminderDateFor(patient.visitDate)))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
