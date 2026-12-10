import { ExternalLink, PlayCircle } from 'lucide-react'
import { useState } from 'react'
import { AccessibilityBar } from '../components/education/AccessibilityBar'
import { BloodPressureCalculator } from '../components/education/BloodPressureCalculator'
import { CoreEducationTabs } from '../components/education/CoreEducationTabs'
import { GaramAsikHero } from '../components/education/GaramAsikHero'
import { KaderMediaSection } from '../components/education/KaderMediaSection'
import { Reveal } from '../components/motion/Reveal'
import type { TextScale } from '../data/educationContent'
import { useSpeechReader } from '../hooks/useSpeechReader'

const EDUCATION_VIDEO_ID = 'kHY8paJcJo4'
const EDUCATION_VIDEO_WATCH_URL = `https://youtu.be/${EDUCATION_VIDEO_ID}`
const EDUCATION_VIDEO_EMBED_URL = `https://www.youtube.com/embed/${EDUCATION_VIDEO_ID}?autoplay=1&mute=1&loop=1&playlist=${EDUCATION_VIDEO_ID}&playsinline=1&rel=0`

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function EducationPage() {
  const [textScale, setTextScale] = useState<TextScale>('md')
  const { isSupported, speakingId, toggleSpeak, stop } = useSpeechReader()

  return (
    <div className={`ga-edu-root ga-scale-${textScale}`}>
      <GaramAsikHero
        onScrollToCalculator={() => scrollToSection('cek-tensi')}
        onScrollToMaterials={() => scrollToSection('materi-inti')}
      />

      <Reveal className="card ga-video-card">
        <div className="edu-video-bar">
          <span className="edu-video-pill">
            <PlayCircle size={17} aria-hidden="true" />
            <span>Video Edukasi Hipertensi · Putar Otomatis &amp; Berulang</span>
          </span>
          <a className="edu-video-link" href={EDUCATION_VIDEO_WATCH_URL} target="_blank" rel="noopener noreferrer">
            <span>Buka di YouTube</span>
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
        <div className="edu-video-frame">
          <iframe
            src={EDUCATION_VIDEO_EMBED_URL}
            title="Video edukasi hipertensi GARAM-ASIK"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <p className="edu-video-caption">
          Video diputar otomatis tanpa suara awal agar didukung browser; ketuk ikon speaker pada pemutar video untuk
          mengaktifkan suara.
        </p>
      </Reveal>

      <AccessibilityBar
        textScale={textScale}
        onChangeScale={setTextScale}
        isSpeaking={speakingId !== null}
        onStopSpeech={stop}
        ttsSupported={isSupported}
      />

      <Reveal className="section-block ga-block">
        <CoreEducationTabs speakingId={speakingId} ttsSupported={isSupported} onToggleSpeak={toggleSpeak} />
      </Reveal>

      <Reveal className="section-block ga-block">
        <BloodPressureCalculator />
      </Reveal>

      <Reveal className="section-block ga-block">
        <KaderMediaSection />
      </Reveal>
    </div>
  )
}
