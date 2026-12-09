import { Square, Type, Volume2 } from 'lucide-react'
import { motion } from 'motion/react'
import type { TextScale } from '../../data/educationContent'

interface AccessibilityBarProps {
  textScale: TextScale
  onChangeScale: (scale: TextScale) => void
  isSpeaking: boolean
  onStopSpeech: () => void
  ttsSupported: boolean
}

const SCALE_OPTIONS: { value: TextScale; label: string; ariaLabel: string }[] = [
  { value: 'sm', label: 'A-', ariaLabel: 'Ukuran teks standar nyaman (16 piksel)' },
  { value: 'md', label: 'A', ariaLabel: 'Ukuran teks sedang besar (18 piksel)' },
  { value: 'lg', label: 'A+', ariaLabel: 'Ukuran teks ekstra besar untuk lansia (20 piksel)' },
]

export function AccessibilityBar({
  textScale,
  onChangeScale,
  isSpeaking,
  onStopSpeech,
  ttsSupported,
}: AccessibilityBarProps) {
  return (
    <section className="ga-a11y-bar" aria-label="Pengaturan aksesibilitas halaman edukasi">
      <div className="ga-a11y-group">
        <span className="ga-a11y-label">
          <Type size={18} aria-hidden="true" />
          <span>Ukuran Teks:</span>
        </span>
        <div className="ga-scale-buttons" role="group" aria-label="Pilih ukuran teks">
          {SCALE_OPTIONS.map(option => {
            const isActive = option.value === textScale
            return (
              <motion.button
                key={option.value}
                type="button"
                className={`ga-scale-btn ${isActive ? 'is-active' : ''}`}
                aria-pressed={isActive}
                aria-label={option.ariaLabel}
                onClick={() => onChangeScale(option.value)}
                whileTap={{ scale: 0.96 }}
              >
                {option.label}
              </motion.button>
            )
          })}
        </div>
      </div>

      <div className="ga-a11y-status">
        {isSpeaking ? (
          <motion.button
            type="button"
            className="btn outline ga-stop-tts"
            onClick={onStopSpeech}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileTap={{ scale: 0.97 }}
          >
            <Square size={16} aria-hidden="true" />
            <span>Hentikan Suara Materi</span>
          </motion.button>
        ) : (
          <span className="ga-a11y-tip">
            <Volume2 size={18} aria-hidden="true" />
            <span>
              {ttsSupported
                ? 'Tekan tombol "Dengarkan Materi" pada tiap kartu untuk audio Bahasa Indonesia.'
                : 'Fitur audio suara tidak didukung di browser ini.'}
            </span>
          </span>
        )}
      </div>
    </section>
  )
}
