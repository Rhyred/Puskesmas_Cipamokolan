import { Download } from 'lucide-react'
import { downloadCsv } from '../../lib/csv'
import { formatMonthId } from '../../lib/dates'
import { percentOf, type PatientMonthlyRecap } from '../../lib/patients'

interface RecapPanelProps {
  monthlyRecap: PatientMonthlyRecap[]
}

export function RecapPanel({ monthlyRecap }: RecapPanelProps) {
  function exportRecap() {
    downloadCsv('rekap-monitoring.csv', [
      ['Bulan', 'Pasien diperiksa', 'Memenuhi SPM', 'Capaian dari pasien diperiksa (%)', 'TD terkendali'],
      ...monthlyRecap.map(row => [
        `${formatMonthId(row.month)} ${row.month.slice(0, 4)}`,
        row.patients_examined,
        row.patients_on_standard,
        percentOf(row.patients_on_standard, row.patients_examined),
        row.patients_controlled,
      ]),
    ])
  }

  return (
    <section aria-labelledby="recap-title">
      <h2 id="recap-title" className="panel-title">
        Rekapitulasi monitoring
      </h2>
      <p className="muted">
        Rekap dihitung dari riwayat pemeriksaan. Capaian adalah bagian dari pasien yang diperiksa pada bulan itu dan
        memiliki pemeriksaan dengan obat serta edukasi tercatat. Tekanan darah terkendali dihitung dari pemeriksaan
        terakhir setiap pasien pada bulan tersebut (sistolik &lt;140 dan diastolik &lt;90 mmHg).
      </p>
      <div className="actions">
        <button className="btn outline" type="button" onClick={exportRecap} disabled={monthlyRecap.length === 0}>
          <Download size={16} aria-hidden="true" />
          Unduh rekap (CSV)
        </button>
      </div>
      <div className="tablewrap">
        <table>
          <caption className="sr-only">Rekap monitoring bulanan dari riwayat pemeriksaan</caption>
          <thead>
            <tr>
              <th scope="col">Bulan</th>
              <th scope="col">Pasien diperiksa</th>
              <th scope="col">Memenuhi SPM</th>
              <th scope="col">Belum memenuhi</th>
              <th scope="col">Capaian</th>
              <th scope="col">TD terkendali</th>
            </tr>
          </thead>
          <tbody>
            {monthlyRecap.map(row => (
              <tr key={row.month}>
                <td>{formatMonthId(row.month)} {row.month.slice(0, 4)}</td>
                <td>{row.patients_examined}</td>
                <td>{row.patients_on_standard}</td>
                <td>{row.patients_examined - row.patients_on_standard}</td>
                <td>{percentOf(row.patients_on_standard, row.patients_examined)}%</td>
                <td>{row.patients_controlled}</td>
              </tr>
            ))}
            {monthlyRecap.length === 0 && (
              <tr>
                <td colSpan={6}>Belum ada riwayat pemeriksaan.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
