import { CalendarClock, FileText, Images, LayoutDashboard, LogOut, Users, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { usePatients } from '../../hooks/usePatients'
import { ContentPanel } from './ContentPanel'
import { OverviewPanel } from './OverviewPanel'
import { PatientsPanel } from './PatientsPanel'
import { RecapPanel } from './RecapPanel'
import { SchedulePanel } from './SchedulePanel'

type AdminTab = 'overview' | 'patients' | 'schedule' | 'recap' | 'content'

const ADMIN_TABS: { id: AdminTab; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'patients', label: 'Daftar pasien', icon: Users },
  { id: 'schedule', label: 'Tindak lanjut & jadwal', icon: CalendarClock },
  { id: 'recap', label: 'Rekap monitoring', icon: FileText },
  { id: 'content', label: 'Materi edukasi', icon: Images },
]

interface AdminDashboardProps {
  onLogout: () => void
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview')
  const patients = usePatients()

  return (
    <div className="adminlayout">
      <nav className="side" aria-label="Menu dashboard">
        {ADMIN_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = id === tab
          return (
            <button
              key={id}
              type="button"
              className={`side-button ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setTab(id)}
            >
              {isActive && <motion.span layoutId="admin-tab" className="side-indicator" />}
              <span className="side-label">
                <Icon size={16} aria-hidden="true" />
                {label}
              </span>
            </button>
          )
        })}
      </nav>

      <div className="adminmain">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {tab === 'overview' && <OverviewPanel patients={patients} />}
            {tab === 'patients' && <PatientsPanel patients={patients} />}
            {tab === 'schedule' && <SchedulePanel patients={patients} />}
            {tab === 'recap' && <RecapPanel patients={patients} />}
            {tab === 'content' && <ContentPanel />}
          </motion.div>
        </AnimatePresence>

        <button className="btn outline logout" type="button" onClick={onLogout}>
          <LogOut size={16} aria-hidden="true" />
          Keluar dashboard demo
        </button>
      </div>
    </div>
  )
}
