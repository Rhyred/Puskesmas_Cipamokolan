import { HeartPulse } from 'lucide-react'
import { motion } from 'motion/react'
import { CLINIC } from '../../data/clinic'
import { NAV_ITEMS, type PageId } from '../../lib/pages'

interface SiteHeaderProps {
  current: PageId
}

export function SiteHeader({ current }: SiteHeaderProps) {
  return (
    <header className="topbar">
      <nav className="nav" aria-label="Menu utama">
        <a className="brand" href="#home" aria-label={`${CLINIC.brandName}, ke beranda`}>
          <span className="brandmark" aria-hidden="true">
            <HeartPulse size={22} />
          </span>
          <span>
            {CLINIC.brandName}
            <small>{CLINIC.brandFullName}</small>
          </span>
        </a>
        <ul className="navlinks">
          {NAV_ITEMS.map(item => {
            const isCurrent = item.id === current
            return (
              <li key={item.id}>
                <a href={`#${item.id}`} aria-current={isCurrent ? 'page' : undefined}>
                  {isCurrent && (
                    <motion.span
                      layoutId="nav-pill"
                      className="nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="nav-label">{item.label}</span>
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}
