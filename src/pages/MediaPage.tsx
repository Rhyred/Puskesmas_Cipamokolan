import {
  ChevronDown,
  Film,
  FolderOpen,
  Image as ImageIcon,
  LayoutGrid,
  Search,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { AccessibilityBar } from '../components/education/AccessibilityBar'
import { DriveGallery } from '../components/media/DriveGallery'
import { InteractiveVideoPlayer } from '../components/media/InteractiveVideoPlayer'
import { PosterGallery } from '../components/media/PosterGallery'
import { PosterLightbox } from '../components/media/PosterLightbox'
import { VideoCardGrid } from '../components/media/VideoCardGrid'
import { VideoPlayerModal } from '../components/media/VideoPlayerModal'
import { Collapse } from '../components/motion/Collapse'
import { Reveal } from '../components/motion/Reveal'
import type { TextScale } from '../data/educationContent'
import { FALLBACK_MEDIA_ITEMS, type MediaItem, type MediaType } from '../data/mediaSeed'
import { useSpeechReader } from '../hooks/useSpeechReader'
import { getPublishedMedia } from '../services/mediaService'

type MediaFilter = 'all' | MediaType

const FILTER_TABS: { id: MediaFilter; label: string; icon: LucideIcon }[] = [
  { id: 'all', label: 'Semua', icon: LayoutGrid },
  { id: 'interactive_video', label: 'Video Interaktif', icon: Sparkles },
  { id: 'video', label: 'Video Edukasi', icon: Film },
  { id: 'poster', label: 'Poster & Leaflet', icon: ImageIcon },
]

export function MediaPage() {
  const [textScale, setTextScale] = useState<TextScale>('md')
  const { isSupported, speakingId, stop } = useSpeechReader()

  const [items, setItems] = useState<MediaItem[]>(FALLBACK_MEDIA_ITEMS)
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<MediaFilter>('all')
  const [query, setQuery] = useState('')
  const [selectedSpotlight, setSelectedSpotlight] = useState<MediaItem | null>(null)
  const [modalVideo, setModalVideo] = useState<MediaItem | null>(null)
  const [lightboxPoster, setLightboxPoster] = useState<MediaItem | null>(null)
  const [driveOpen, setDriveOpen] = useState(false)

  useEffect(() => {
    let active = true
    void getPublishedMedia().then(result => {
      if (!active) return
      setItems(result.items)
      setIsLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const normalizedQuery = query.trim().toLowerCase()

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      if (filter !== 'all' && item.type !== filter) return false
      if (!normalizedQuery) return true
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [items, filter, normalizedQuery])

  const interactiveVideos = useMemo(
    () => items.filter(item => item.type === 'interactive_video'),
    [items],
  )

  const spotlightVideo = useMemo(() => {
    if (selectedSpotlight) return selectedSpotlight
    return interactiveVideos.find(item => item.is_featured) ?? interactiveVideos[0] ?? null
  }, [interactiveVideos, selectedSpotlight])

  const videoCards = useMemo(
    () => filteredItems.filter(item => item.type === 'video' || item.type === 'interactive_video'),
    [filteredItems],
  )

  const posterCards = useMemo(() => filteredItems.filter(item => item.type === 'poster'), [filteredItems])

  function handleSelectVideo(item: MediaItem) {
    if (item.type === 'interactive_video') {
      setSelectedSpotlight(item)
      document.getElementById('spotlight-video')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    setModalVideo(item)
  }

  const showSpotlight =
    spotlightVideo !== null && (filter === 'all' || filter === 'interactive_video') && !normalizedQuery

  return (
    <div className={`ga-edu-root ga-scale-${textScale}`}>
      <section className="ga-hero ga-media-hero" aria-labelledby="media-hero-title">
        <span className="ga-badge">
          <Sparkles size={16} aria-hidden="true" />
          <span>Pojok Media Interaktif • GARAM-ASIK</span>
        </span>
        <h1 id="media-hero-title" className="ga-hero-title">
          Pojok Media <span>GARAM-ASIK</span>
        </h1>
        <p className="ga-hero-sub ga-ngaliwet-sub">
          Video kuis interaktif, video edukasi, dan poster siap perbesar dari Puskesmas Cipamokolan.
        </p>
      </section>

      <AccessibilityBar
        textScale={textScale}
        onChangeScale={setTextScale}
        isSpeaking={speakingId !== null}
        onStopSpeech={stop}
        ttsSupported={isSupported}
      />

      <section className="card ga-filter-bar" aria-label="Filter dan cari materi media">
        <div className="ga-filter-tabs" role="tablist" aria-label="Jenis media">
          {FILTER_TABS.map(({ id, label, icon: Icon }) => {
            const isActive = filter === id
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={isActive}
                className={`ga-tab-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => setFilter(id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="media-filter-pill"
                    className="ga-tab-bg"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  />
                )}
                <span className="ga-tab-content">
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="ga-search-wrap">
          <Search size={18} aria-hidden="true" className="ga-search-icon" />
          <input
            type="search"
            aria-label="Cari judul atau kategori media"
            placeholder="Cari judul atau kategori..."
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
        </div>
      </section>

      {showSpotlight && (
        <Reveal className="section-block ga-block">
          <InteractiveVideoPlayer item={spotlightVideo} />
        </Reveal>
      )}

      {videoCards.length > 0 && (
        <Reveal className="section-block ga-block">
          <section className="card ga-core-section" aria-labelledby="media-videos-title">
            <div className="ga-media-head">
              <div>
                <span className="tag">Tonton &amp; Bagikan</span>
                <h2 id="media-videos-title" className="bp-title">
                  Video Edukasi Hipertensi
                </h2>
              </div>
              {isLoading && <span className="muted">Memuat…</span>}
            </div>
            <VideoCardGrid items={videoCards} onSelectVideo={handleSelectVideo} />
          </section>
        </Reveal>
      )}

      {posterCards.length > 0 && (
        <Reveal className="section-block ga-block">
          <section className="card ga-core-section" aria-labelledby="media-posters-title">
            <div className="ga-media-head">
              <div>
                <span className="tag">Ketuk untuk Memperbesar</span>
                <h2 id="media-posters-title" className="bp-title">
                  Galeri Poster &amp; Leaflet
                </h2>
              </div>
            </div>
            <PosterGallery items={posterCards} onSelectPoster={setLightboxPoster} />
          </section>
        </Reveal>
      )}

      {filteredItems.length === 0 && (
        <div className="card ga-empty-media" role="status">
          <p>Tidak ada materi yang cocok dengan filter atau pencarian saat ini.</p>
          <button
            type="button"
            className="btn outline bp-btn"
            onClick={() => {
              setFilter('all')
              setQuery('')
            }}
          >
            Tampilkan Semua Media
          </button>
        </div>
      )}

      <Reveal className="section-block ga-block">
        <section className="card ga-drive-accordion" aria-labelledby="media-drive-title">
          <button
            type="button"
            className="ga-drive-toggle"
            aria-expanded={driveOpen}
            onClick={() => setDriveOpen(current => !current)}
          >
            <span className="ga-drive-toggle-title">
              <FolderOpen size={20} aria-hidden="true" />
              <span id="media-drive-title">Arsip Drive Puskesmas</span>
            </span>
            <ChevronDown size={20} className={`chevron ${driveOpen ? 'is-rotated' : ''}`} aria-hidden="true" />
          </button>

          <Collapse open={driveOpen}>
            <div className="ga-drive-inner">
              <DriveGallery />
            </div>
          </Collapse>
        </section>
      </Reveal>

      <VideoPlayerModal video={modalVideo} onClose={() => setModalVideo(null)} />
      <PosterLightbox poster={lightboxPoster} onClose={() => setLightboxPoster(null)} />
    </div>
  )
}
