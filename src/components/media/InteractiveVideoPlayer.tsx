import { CheckCircle2, Clock, ExternalLink, Play, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { MediaCheckpoint, MediaItem } from '../../data/mediaSeed'
import { extractYouTubeId, formatTimestamp, getYouTubeWatchUrl } from '../../lib/youtube'

interface YTPlayerInstance {
  getCurrentTime: () => number
  pauseVideo: () => void
  playVideo: () => void
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  destroy: () => void
}

interface YTGlobal {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: () => void
        onStateChange?: (event: { data: number }) => void
      }
    },
  ) => YTPlayerInstance
  PlayerState?: {
    PLAYING: number
  }
}

declare global {
  interface Window {
    YT?: YTGlobal
    onYouTubeIframeAPIReady?: () => void
  }
}

const YT_API_SRC = 'https://www.youtube.com/iframe_api'
let ytApiPromise: Promise<YTGlobal> | null = null

function loadYouTubeIframeApi(): Promise<YTGlobal> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'))
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT)
  }
  if (ytApiPromise) return ytApiPromise

  ytApiPromise = new Promise<YTGlobal>(resolve => {
    const previousCallback = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.()
      if (window.YT) resolve(window.YT)
    }

    if (!document.querySelector(`script[src="${YT_API_SRC}"]`)) {
      const script = document.createElement('script')
      script.src = YT_API_SRC
      script.async = true
      document.head.appendChild(script)
    }
  })

  return ytApiPromise
}

interface InteractiveVideoPlayerProps {
  item: MediaItem
}

export function InteractiveVideoPlayer({ item }: InteractiveVideoPlayerProps) {
  const playerMountRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayerInstance | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playerReady, setPlayerReady] = useState(false)
  const [activeCheckpoint, setActiveCheckpoint] = useState<MediaCheckpoint | null>(null)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [answeredIds, setAnsweredIds] = useState<Record<string, boolean>>({})
  const titleId = useId()

  const videoId = extractYouTubeId(item.media_url)
  const checkpoints = useMemo(
    () => [...item.checkpoints].sort((a, b) => a.timestamp_seconds - b.timestamp_seconds),
    [item.checkpoints],
  )

  const answeredRef = useRef(answeredIds)
  answeredRef.current = answeredIds
  const activeCheckpointRef = useRef(activeCheckpoint)
  activeCheckpointRef.current = activeCheckpoint
  const checkpointsRef = useRef(checkpoints)
  checkpointsRef.current = checkpoints

  useEffect(() => {
    setAnsweredIds({})
    setActiveCheckpoint(null)
    setSelectedOption(null)
    setIsPlaying(false)
    setPlayerReady(false)

    if (!videoId || !playerMountRef.current) return

    let disposed = false
    let mountNode: HTMLDivElement | null = null

    void loadYouTubeIframeApi().then(YT => {
      if (disposed || !playerMountRef.current) return
      playerMountRef.current.innerHTML = ''
      mountNode = document.createElement('div')
      playerMountRef.current.appendChild(mountNode)

      playerRef.current = new YT.Player(mountNode, {
        videoId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: () => {
            if (!disposed) setPlayerReady(true)
          },
          onStateChange: event => {
            if (disposed) return
            const playingCode = YT.PlayerState?.PLAYING ?? 1
            setIsPlaying(event.data === playingCode)
          },
        },
      })
    })

    return () => {
      disposed = true
      setIsPlaying(false)
      try {
        playerRef.current?.destroy()
      } catch {
        // Ignore teardown errors if player iframe already detached.
      }
      playerRef.current = null
    }
  }, [item.id, videoId])

  useEffect(() => {
    if (!isPlaying) return

    const timer = window.setInterval(() => {
      const player = playerRef.current
      if (!player || activeCheckpointRef.current) return
      const currentTime = player.getCurrentTime()
      const triggered = checkpointsRef.current.find(
        cp => !answeredRef.current[cp.id] && currentTime >= cp.timestamp_seconds,
      )
      if (triggered) {
        player.pauseVideo()
        setSelectedOption(null)
        setActiveCheckpoint(triggered)
      }
    }, 500)

    return () => window.clearInterval(timer)
  }, [isPlaying])

  function handleAnswer(optionIndex: number) {
    if (!activeCheckpoint || selectedOption !== null) return
    setSelectedOption(optionIndex)
    setAnsweredIds(current => ({ ...current, [activeCheckpoint.id]: true }))
  }

  function handleResumeVideo() {
    setActiveCheckpoint(null)
    setSelectedOption(null)
    playerRef.current?.playVideo()
  }

  function handleJumpToCheckpoint(cp: MediaCheckpoint) {
    if (!playerRef.current) return
    setActiveCheckpoint(null)
    setSelectedOption(null)
    playerRef.current.seekTo(Math.max(0, cp.timestamp_seconds - 1), true)
    playerRef.current.playVideo()
  }

  function handleResetCheckpoints() {
    setAnsweredIds({})
    setActiveCheckpoint(null)
    setSelectedOption(null)
    playerRef.current?.seekTo(0, true)
  }

  const answeredCount = checkpoints.filter(cp => answeredIds[cp.id]).length
  const isCorrectChoice = activeCheckpoint !== null && selectedOption === activeCheckpoint.correct_index

  return (
    <section id="spotlight-video" className="card ga-spotlight" aria-labelledby={titleId}>
      <div className="ga-spotlight-head">
        <div className="ga-spotlight-badges">
          <span className="ga-spotlight-pill">
            <Sparkles size={16} aria-hidden="true" />
            <span>Video Interaktif</span>
          </span>
          <span className="ga-cat-pill">{item.category}</span>
          {item.duration && (
            <span className="ga-dur-pill">
              <Clock size={15} aria-hidden="true" />
              <span>{item.duration}</span>
            </span>
          )}
        </div>
        <a
          className="edu-video-link"
          href={getYouTubeWatchUrl(item.media_url)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>YouTube</span>
          <ExternalLink size={15} aria-hidden="true" />
        </a>
      </div>

      <h2 id={titleId} className="bp-title">
        {item.title}
      </h2>

      <div className="ga-player-shell">
        {!playerReady && <div className="skeleton" aria-hidden="true" />}
        <div ref={playerMountRef} className="ga-yt-mount" />

        <AnimatePresence>
          {activeCheckpoint && (
            <motion.div
              className="ga-cp-overlay"
              role="dialog"
              aria-modal="true"
              aria-label="Kuis checkpoint video"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2 }}
            >
              <div className="ga-cp-card">
                <span className="ga-cp-time">
                  {formatTimestamp(activeCheckpoint.timestamp_seconds)} · {activeCheckpoint.label ?? 'Cek Pemahaman'}
                </span>
                <h3>{activeCheckpoint.question}</h3>

                <div className="ga-cp-options">
                  {activeCheckpoint.options.map((option, idx) => {
                    const isAnswered = selectedOption !== null
                    const isRight = idx === activeCheckpoint.correct_index
                    const isChosen = idx === selectedOption
                    const stateClass = isAnswered
                      ? isRight
                        ? 'is-right'
                        : isChosen
                          ? 'is-wrong'
                          : 'is-dim'
                      : ''
                    return (
                      <motion.button
                        key={option}
                        type="button"
                        className={`btn ga-cp-option ${stateClass}`}
                        disabled={isAnswered}
                        onClick={() => handleAnswer(idx)}
                        whileTap={isAnswered ? undefined : { scale: 0.98 }}
                      >
                        {option}
                      </motion.button>
                    )
                  })}
                </div>

                {selectedOption !== null && (
                  <motion.div
                    className={`ga-cp-feedback ${isCorrectChoice ? 'is-ok' : 'is-bad'}`}
                    role="status"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <p>
                      {isCorrectChoice ? (
                        <CheckCircle2 size={20} aria-hidden="true" />
                      ) : (
                        <XCircle size={20} aria-hidden="true" />
                      )}
                      <span>{activeCheckpoint.feedback}</span>
                    </p>
                    <button type="button" className="btn cta bp-btn" onClick={handleResumeVideo}>
                      <Play size={18} aria-hidden="true" />
                      <span>Lanjut Putar Video</span>
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {checkpoints.length > 0 && (
        <div className="ga-timeline-wrap">
          <div className="ga-timeline-head">
            <span className="ga-timeline-title">
              Titik Kuis Interaktif ({answeredCount}/{checkpoints.length} selesai)
            </span>
            {answeredCount > 0 && (
              <button type="button" className="ga-reset-mini" onClick={handleResetCheckpoints}>
                <RotateCcw size={15} aria-hidden="true" />
                <span>Ulangi Kuis Video</span>
              </button>
            )}
          </div>

          <div className="ga-timeline-bar">
            {checkpoints.map(cp => {
              const isDone = Boolean(answeredIds[cp.id])
              const isCurrent = activeCheckpoint?.id === cp.id
              return (
                <button
                  key={cp.id}
                  type="button"
                  className={`ga-cp-pill ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}
                  onClick={() => handleJumpToCheckpoint(cp)}
                  disabled={!playerReady}
                >
                  {isDone ? <CheckCircle2 size={16} aria-hidden="true" /> : <Clock size={16} aria-hidden="true" />}
                  <span>
                    {formatTimestamp(cp.timestamp_seconds)} · {cp.label ?? 'Kuis'}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
