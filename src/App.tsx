import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useEffect, useState, type ReactElement } from 'react'
import { AccessibilitySidebar } from './components/layout/AccessibilitySidebar'
import { SiteFooter } from './components/layout/SiteFooter'
import { SiteHeader } from './components/layout/SiteHeader'
import { WhatsAppFab } from './components/layout/WhatsAppFab'
import { useHashRoute } from './hooks/useHashRoute'
import type { PageId } from './lib/pages'
import { AdminPage } from './pages/AdminPage'
import { EducationPage } from './pages/EducationPage'
import { FaqPage } from './pages/FaqPage'
import { HomePage } from './pages/HomePage'
import { MediaPage } from './pages/MediaPage'
import { NgaliwetPage } from './pages/NgaliwetPage'
import { QuizPage } from './pages/QuizPage'
import { ServicePage } from './pages/ServicePage'
import type { TextScale } from './data/educationContent'

const PAGES: Record<PageId, () => ReactElement> = {
  home: HomePage,
  education: EducationPage,
  ngaliwet: NgaliwetPage,
  media: MediaPage,
  quiz: QuizPage,
  layanan: ServicePage,
  faq: FaqPage,
  admin: AdminPage,
}

export default function App() {
  const page = useHashRoute()
  const PageView = PAGES[page]
  const [textScale, setTextScale] = useState<TextScale>('md')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [page])

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        Lewati ke konten
      </a>
      <SiteHeader current={page} />
      <div className={`site-content site-scale-${textScale}`}>
        <main id="main" className="wrap">
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <PageView />
            </motion.div>
          </AnimatePresence>
        </main>
        <SiteFooter />
      </div>
      <AccessibilitySidebar textScale={textScale} onChangeScale={setTextScale} />
      <WhatsAppFab />
    </MotionConfig>
  )
}
