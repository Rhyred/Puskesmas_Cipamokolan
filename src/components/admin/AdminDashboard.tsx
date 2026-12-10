import { CalendarClock, FileText, Images, LayoutDashboard, LogOut, RefreshCw, Users, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { usePatientMonthlyRecap, usePatients } from '../../hooks/usePatients'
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
  userId: string
  onLogout: () => Promise<void>
}

export function AdminDashboard({ userId, onLogout }: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview')
  const [logoutError, setLogoutError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const patientState = usePatients(userId)
  const recapState = usePatientMonthlyRecap(userId)

  async function refreshData() {
    const [patients] = await Promise.all([patientState.refresh(), recapState.refresh()])
    return patients
  }

  async function handleLogout() {
    setLogoutError('')
    setIsLoggingOut(true)
    try {
      await onLogout()
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Gagal keluar dari dashboard.')
    } finally {
      setIsLoggingOut(false)
    }
  }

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
        {patientState.isLoading ? (
          <p className="muted" role="status">
            Memuat data pasien…
          </p>
        ) : patientState.error ? (
          <div className="card">
            <p className="bad-t" role="alert">
              {patientState.error.message}
            </p>
            <button className="btn outline" type="button" onClick={() => void patientState.refresh()}>
              <RefreshCw size={16} aria-hidden="true" />
              Muat ulang data
            </button>
          </div>
        ) : (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                {tab === 'overview' && (
                  <OverviewPanel patients={patientState.patients} monthlyRecap={recapState.monthlyRecap} />
                )}
                {tab === 'patients' && (
                  <PatientsPanel patients={patientState.patients} onRefresh={refreshData} />
                )}
                {tab === 'schedule' && (
                  <SchedulePanel patients={patientState.patients} onRefresh={refreshData} />
                )}
                {tab === 'recap' && (
                  <RecapPanel monthlyRecap={recapState.monthlyRecap} />
                )}
                {tab === 'content' && <ContentPanel />}
              </motion.div>
            </AnimatePresence>
            {recapState.error && (
              <p className="bad-t" role="alert">
                Data rekap bulanan tidak dapat dimuat: {recapState.error.message}
              </p>
            )}
          </>
        )}

        {logoutError && (
          <p className="bad-t" role="alert">
            {logoutError}
          </p>
        )}
        <button className="btn outline logout" type="button" onClick={() => void handleLogout()} disabled={isLoggingOut}>
          <LogOut size={16} aria-hidden="true" />
          {isLoggingOut ? 'Keluar…' : 'Keluar'}
        </button>
      </div>
    </div>
  )
}
