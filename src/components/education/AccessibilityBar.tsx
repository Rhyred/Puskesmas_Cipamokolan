import { Square, Volume2 } from 'lucide-react'
import { motion } from 'motion/react'

interface SpeechStatusBarProps {
  isSpeaking: boolean
  onStopSpeech: () => void
  ttsSupported: boolean
}

export function AccessibilityBar({
  isSpeaking,
  onStopSpeech,
  ttsSupported,
}: SpeechStatusBarProps) {
  return (
    <section className="ga-a11y-status-bar" aria-label="Status pembaca materi">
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
