import { Download } from 'lucide-react'
import { MONTHLY_HISTORY } from '../../data/seed'
import { downloadCsv } from '../../lib/csv'
import { formatMonthId, getJakartaToday } from '../../lib/dates'
import { percentOf, summarizePatients, type Patient } from '../../lib/patients'

interface RecapRow {
  label: string
  target: number
  onStandard: number
  controlled: number
}

interface RecapPanelProps {
  patients: Patient[]
}

export function RecapPanel({ patients }: RecapPanelProps) {
  const today = getJakartaToday()
  const summary = summarizePatients(patients)
  const rows: RecapRow[] = [
    ...MONTHLY_HISTORY.map(record => ({
      label: `${record.month} ${record.year}`,
      target: record.target,
      onStandard: record.onStandard,
      controlled: record.controlled,
    })),
    {
      label: `${formatMonthId(today)} ${today.slice(0, 4)} (berjalan)`,
      target: summary.total,
      onStandard: summary.onStandard,
      controlled: summary.controlled,
    },
  ]

  function exportRecap() {
    downloadCsv('rekap-monitoring.csv', [
      ['Bulan', 'Sasaran', 'Dilayani sesuai standar', 'Belum', 'Capaian (%)', 'TD terkendali'],
      ...rows.map(row => [
        row.label,
        row.target,
        row.onStandard,
        row.target - row.onStandard,
        percentOf(row.onStandard, row.target),
        row.controlled,
      ]),
    ])
  }

  return (
    <section aria-labelledby="recap-title">
      <h2 id="recap-title" className="panel-title">
        Rekapitulasi monitoring
      </h2>
      <p className="muted">
        Rekap bulanan jumlah sasaran, pelayanan sesuai standar, dan tekanan darah terkendali (kurang dari 140/90
        mmHg). Bulan berjalan dihitung dari data di dashboard.
      </p>
      <div className="actions">
        <button className="btn outline" type="button" onClick={exportRecap}>
          <Download size={16} aria-hidden="true" />
          Unduh rekap (CSV)
        </button>
      </div>
      <div className="tablewrap">
        <table>
          <caption className="sr-only">Rekap monitoring bulanan</caption>
          <thead>
            <tr>
              <th scope="col">Bulan</th>
              <th scope="col">Sasaran</th>
              <th scope="col">Dilayani sesuai standar</th>
              <th scope="col">Belum</th>
              <th scope="col">Capaian</th>
              <th scope="col">TD terkendali</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.label} className={index === rows.length - 1 ? 'cur' : undefined}>
                <td>{row.label}</td>
                <td>{row.target}</td>
                <td>{row.onStandard}</td>
                <td>{row.target - row.onStandard}</td>
                <td>{percentOf(row.onStandard, row.target)}%</td>
                <td>{row.controlled}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
