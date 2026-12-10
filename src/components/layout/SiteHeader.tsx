import { HeartPulse, Menu, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { CLINIC } from '../../data/clinic'
import { NAV_ITEMS, type PageId } from '../../lib/pages'

interface SiteHeaderProps {
  current: PageId
}

const SCROLL_THRESHOLD = 20

export function SiteHeader({ current }: SiteHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > SCROLL_THRESHOLD)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className={`topbar${isScrolled ? ' is-scrolled' : ''}`}>
      <nav className="nav" aria-label="Menu utama">
        <a className="brand" href="#home" aria-label={`${CLINIC.brandName}, ke beranda`} onClick={closeMenu}>
          <span className="brandmark" aria-hidden="true">
            <HeartPulse size={22} />
          </span>
          <span>
            {CLINIC.brandName}
            <small>{CLINIC.brandFullName}</small>
          </span>
        </a>
        <ul id="site-menu" className={`navlinks${isMenuOpen ? ' is-open' : ''}`}>
          {NAV_ITEMS.map(item => {
            const isCurrent = item.id === current
            return (
              <li key={item.id}>
                <a href={`#${item.id}`} aria-current={isCurrent ? 'page' : undefined} onClick={closeMenu}>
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
        <button
          type="button"
          className="menu-toggle"
          aria-controls="site-menu"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setIsMenuOpen(open => !open)}
        >
          {isMenuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </nav>
    </header>
  )
}
