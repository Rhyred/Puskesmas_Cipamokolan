import { ZoomIn } from 'lucide-react'
import { motion } from 'motion/react'
import type { MediaItem } from '../../data/mediaSeed'

interface PosterGalleryProps {
  items: MediaItem[]
  onSelectPoster: (item: MediaItem) => void
}

export function PosterGallery({ items, onSelectPoster }: PosterGalleryProps) {
  if (items.length === 0) return null

  return (
    <div className="ga-poster-grid">
      {items.map((poster, index) => {
        const imageSrc = poster.thumbnail_url || poster.media_url || '/placeholder.svg'
        return (
          <motion.button
            key={poster.id}
            type="button"
            className="ga-poster-card"
            onClick={() => onSelectPoster(poster)}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.99 }}
            aria-label={`Perbesar poster ${poster.title}`}
          >
            <div className="ga-poster-thumb">
              <img
                src={imageSrc}
                alt={poster.title}
                loading="lazy"
                onError={event => {
                  event.currentTarget.src = '/placeholder.svg'
                }}
              />
              <span className="ga-poster-zoom-pill" aria-hidden="true">
                <ZoomIn size={16} />
                <span>Perbesar</span>
              </span>
            </div>
            <div className="ga-poster-caption">
              <span className="ga-cat-pill">{poster.category}</span>
              <h3>{poster.title}</h3>
            </div>
          </motion.button>
        )
      })}
    </div>
  )
}
