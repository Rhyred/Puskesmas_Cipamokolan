import { Type } from 'lucide-react'
import { useState } from 'react'
import type { TextScale } from '../../data/educationContent'

interface AccessibilitySidebarProps {
  textScale: TextScale
  onChangeScale: (scale: TextScale) => void
}

const SCALE_OPTIONS: { value: TextScale; label: string; ariaLabel: string }[] = [
  { value: 'sm', label: 'A−', ariaLabel: 'Perkecil tampilan' },
  { value: 'md', label: 'A', ariaLabel: 'Ukuran tampilan normal' },
  { value: 'lg', label: 'A+', ariaLabel: 'Perbesar teks dan tampilan' },
]

export function AccessibilitySidebar({ textScale, onChangeScale }: AccessibilitySidebarProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <aside className={`app-a11y-sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Aksesibilitas">
      <button
        className="app-a11y-toggle"
        type="button"
        aria-label="Pengaturan ukuran teks"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(open => !open)}
      >
        <Type size={22} aria-hidden="true" />
      </button>
      <div className="app-a11y-panel">
        <span className="app-a11y-title">Ukuran teks</span>
        <div className="app-a11y-controls" role="group" aria-label="Pilih ukuran teks">
          {SCALE_OPTIONS.map(option => (
            <button
              key={option.value}
              type="button"
              className={`app-a11y-button ${textScale === option.value ? 'is-active' : ''}`}
              aria-label={option.ariaLabel}
              aria-pressed={textScale === option.value}
              onClick={() => {
                onChangeScale(option.value)
                setIsOpen(false)
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
