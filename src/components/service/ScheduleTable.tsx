import { motion } from 'motion/react'
import { SCHEDULE_ROWS } from '../../data/clinic'

const CLOSED_LABEL = 'Tutup'

interface ScheduleTableProps {
  today: number
}

export function ScheduleTable({ today }: ScheduleTableProps) {
  return (
    <>
      <div className="tablewrap">
        <table>
          <caption className="sr-only">Jam pelayanan Puskesmas per hari</caption>
          <thead>
            <tr>
              <th scope="col">Hari</th>
              <th scope="col">Jam pelayanan</th>
            </tr>
          </thead>
          <tbody>
            {SCHEDULE_ROWS.map((row, index) => {
              const rowClass = row.dayIndex === today ? 'today' : row.hours === CLOSED_LABEL ? 'closed' : undefined
              return (
                <motion.tr
                  key={row.label}
                  className={rowClass}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                >
                  <td>{row.label}</td>
                  <td>{row.hours}</td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="muted">
        Waktu setempat (WIB). Jadwal dapat berubah pada hari libur; konfirmasi lewat WhatsApp bila perlu.
      </p>
    </>
  )
}
