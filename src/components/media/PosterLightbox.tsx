import { Download, MessageCircle, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { buildWhatsAppUrl } from '../../data/clinic'
import type { MediaItem } from '../../data/mediaSeed'

interface PosterLightboxProps {
  poster: MediaItem | null
  onClose: () => void
}

const MIN_ZOOM = 1
const MAX_ZOOM = 2.6
const ZOOM_STEP = 0.4

export function PosterLightbox({ poster, onClose }: PosterLightboxProps) {
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    setZoom(1)
  }, [poster?.id])

  useEffect(() => {
    if (!poster) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [poster, onClose])

  const shareUrl = poster
    ? buildWhatsAppUrl(
        `Lihat poster edukasi GARAM-ASIK: "${poster.title}" (${poster.category}) dari Puskesmas Cipamokolan: ${window.location.href}`,
        '',
      )
    : ''

  return (
    <AnimatePresence>
      {poster && (
        <motion.div
          className="ga-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau poster ${poster.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="ga-lightbox-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={event => event.stopPropagation()}
          >
            <div className="ga-lightbox-head">
              <div>
                <span className="ga-cat-pill">{poster.category}</span>
                <h3>{poster.title}</h3>
              </div>
              <button
                type="button"
                className="btn outline ga-lightbox-close"
                onClick={onClose}
                aria-label="Tutup pratinjau poster"
              >
                <X size={20} aria-hidden="true" />
                <span>Tutup</span>
              </button>
            </div>

            <div className="ga-lightbox-viewport">
              <div className="ga-lightbox-canvas" style={{ width: `${Math.round(zoom * 100)}%` }}>
                <img
                  src={poster.media_url}
                  alt={poster.title}
                  onError={event => {
                    event.currentTarget.src = '/placeholder.svg'
                  }}
                />
              </div>
            </div>

            <div className="ga-lightbox-controls">
              <div className="ga-zoom-group" role="group" aria-label="Kontrol perbesaran poster">
                <button
                  type="button"
                  className="btn outline bp-btn"
                  onClick={() => setZoom(current => Math.max(MIN_ZOOM, Number((current - ZOOM_STEP).toFixed(1))))}
                  disabled={zoom <= MIN_ZOOM}
                  aria-label="Perkecil poster"
                >
                  <ZoomOut size={18} aria-hidden="true" />
                  <span>Perkecil</span>
                </button>
                <span className="ga-zoom-label">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  className="btn outline bp-btn"
                  onClick={() => setZoom(current => Math.min(MAX_ZOOM, Number((current + ZOOM_STEP).toFixed(1))))}
                  disabled={zoom >= MAX_ZOOM}
                  aria-label="Perbesar poster"
                >
                  <ZoomIn size={18} aria-hidden="true" />
                  <span>Perbesar</span>
                </button>
                {zoom > 1 && (
                  <button
                    type="button"
                    className="btn secondary bp-btn"
                    onClick={() => setZoom(1)}
                    aria-label="Kembalikan ukuran normal"
                  >
                    <RotateCcw size={17} aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <div className="ga-lightbox-actions">
                <a className="btn bp-btn" href={poster.media_url} download target="_blank" rel="noopener noreferrer">
                  <Download size={18} aria-hidden="true" />
                  <span>Unduh Poster / PDF</span>
                </a>
                <a className="btn wa bp-btn" href={shareUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={18} aria-hidden="true" />
                  <span>Bagikan ke WhatsApp</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
