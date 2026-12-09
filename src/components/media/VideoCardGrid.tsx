import { Clock, MessageCircle, Play, Sparkles } from 'lucide-react'
import { motion } from 'motion/react'
import { buildWhatsAppUrl } from '../../data/clinic'
import type { MediaItem } from '../../data/mediaSeed'
import { getYouTubeThumbnailUrl, getYouTubeWatchUrl } from '../../lib/youtube'

interface VideoCardGridProps {
  items: MediaItem[]
  onSelectVideo: (item: MediaItem) => void
}

function buildVideoShareUrl(item: MediaItem): string {
  const watchUrl = getYouTubeWatchUrl(item.media_url)
  const text = `Yuk tonton video edukasi GARAM-ASIK: "${item.title}" (${item.category}) di sini: ${watchUrl}`
  return buildWhatsAppUrl(text, '')
}

export function VideoCardGrid({ items, onSelectVideo }: VideoCardGridProps) {
  if (items.length === 0) return null

  return (
    <div className="ga-media-grid">
      {items.map((item, index) => {
        const thumb = item.thumbnail_url || getYouTubeThumbnailUrl(item.media_url) || '/placeholder.svg'
        const isInteractive = item.type === 'interactive_video'

        return (
          <motion.article
            key={item.id}
            className="ga-video-item"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ y: -4 }}
          >
            <button
              type="button"
              className="ga-thumb-btn"
              onClick={() => onSelectVideo(item)}
              aria-label={`Putar video ${item.title}`}
            >
              <img
                src={thumb}
                alt={item.title}
                loading="lazy"
                onError={event => {
                  event.currentTarget.src = '/placeholder.svg'
                }}
              />
              <span className="ga-thumb-play" aria-hidden="true">
                <Play size={26} fill="currentColor" />
              </span>
              {item.duration && <span className="ga-thumb-dur">{item.duration}</span>}
              {isInteractive && (
                <span className="ga-thumb-badge">
                  <Sparkles size={14} aria-hidden="true" />
                  <span>{item.checkpoints.length} Kuis</span>
                </span>
              )}
            </button>

            <div className="ga-media-body">
              <div className="ga-media-meta">
                <span className="ga-cat-pill">{item.category}</span>
                {item.duration && (
                  <span className="ga-dur-inline">
                    <Clock size={14} aria-hidden="true" />
                    {item.duration}
                  </span>
                )}
              </div>

              <h3>{item.title}</h3>

              <div className="ga-media-actions">
                <button type="button" className="btn bp-btn ga-card-btn" onClick={() => onSelectVideo(item)}>
                  <Play size={17} aria-hidden="true" />
                  <span>Putar</span>
                </button>
                <a
                  className="btn outline bp-btn ga-card-wa"
                  href={buildVideoShareUrl(item)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Bagikan ${item.title} ke WhatsApp`}
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  <span>Bagikan</span>
                </a>
              </div>
            </div>
          </motion.article>
        )
      })}
    </div>
  )
}
