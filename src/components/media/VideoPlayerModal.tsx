import { ExternalLink, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import type { MediaItem } from '../../data/mediaSeed'
import { extractYouTubeId, getYouTubeWatchUrl } from '../../lib/youtube'

interface VideoPlayerModalProps {
  video: MediaItem | null
  onClose: () => void
}

export function VideoPlayerModal({ video, onClose }: VideoPlayerModalProps) {
  useEffect(() => {
    if (!video) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [video, onClose])

  const videoId = video ? extractYouTubeId(video.media_url) : ''
  const embedSrc = videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0` : ''

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          className="ga-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Pemutar video ${video.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="ga-lightbox-panel ga-video-modal"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={event => event.stopPropagation()}
          >
            <div className="ga-lightbox-head">
              <div>
                <span className="ga-cat-pill">{video.category}</span>
                <h3>{video.title}</h3>
              </div>
              <button
                type="button"
                className="btn outline ga-lightbox-close"
                onClick={onClose}
                aria-label="Tutup pemutar video"
              >
                <X size={20} aria-hidden="true" />
                <span>Tutup</span>
              </button>
            </div>

            <div className="edu-video-frame">
              {embedSrc && (
                <iframe
                  src={embedSrc}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              )}
            </div>

            <div className="ga-video-modal-foot">
              <a
                className="btn outline bp-btn"
                href={getYouTubeWatchUrl(video.media_url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink size={18} aria-hidden="true" />
                <span>Buka di YouTube</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
