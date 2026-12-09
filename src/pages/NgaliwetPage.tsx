import { Soup, Square, Utensils, Volume2 } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { AccessibilityBar } from '../components/education/AccessibilityBar'
import { Reveal } from '../components/motion/Reveal'
import { FOOD_TIPS, NGALIWET_CLOSING_TEXT, NGALIWET_PLATE_PORTIONS } from '../data/content'
import type { TextScale } from '../data/educationContent'
import { useSpeechReader } from '../hooks/useSpeechReader'

const PLATE_TTS_TEXT =
  'Aturan Piring Ngaliwet Aman Tensi. Isi 50 persen piring dengan lalapan dan sayur segar seperti timun, selada, kemangi, atau labu siam rebus. Isi 25 persen dengan nasi liwet aromatik tanpa penyedap berlebih. Dan isi 25 persen dengan lauk rendah garam seperti ikan bakar, ayam panggang, tahu, atau tempe. Ingat: ngaliwet sehat bukan menghilangkan kebersamaan, melainkan menjaga orang tersayang tetap sehat.'

export function NgaliwetPage() {
  const [textScale, setTextScale] = useState<TextScale>('md')
  const { isSupported, speakingId, toggleSpeak, stop } = useSpeechReader()

  return (
    <div className={`ga-edu-root ga-scale-${textScale}`}>
      <section className="ga-hero ga-ngaliwet-hero" aria-labelledby="ngaliwet-hero-title">
        <motion.span
          className="ga-badge"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Soup size={16} aria-hidden="true" />
          <span>Edukasi Budaya Lokal • GARAM-ASIK</span>
        </motion.span>

        <motion.h1
          id="ngaliwet-hero-title"
          className="ga-hero-title"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          Ngaliwet Tetap Asyik, <span>Garam Lebih Bijak</span>
        </motion.h1>

        <motion.p
          className="ga-hero-sub ga-ngaliwet-sub"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          Kebersamaan makan bareng tidak perlu hilang—cukup atur pilihan lauk, sambal, dan takaran bumbu agar tensi
          tetap aman.
        </motion.p>
      </section>

      <AccessibilityBar
        textScale={textScale}
        onChangeScale={setTextScale}
        isSpeaking={speakingId !== null}
        onStopSpeech={stop}
        ttsSupported={isSupported}
      />

      <Reveal className="section-block ga-block">
        <section className="card ga-core-section" aria-labelledby="ngaliwet-tips-title">
          <div className="ga-section-head">
            <span className="tag">4 Tips Ngaliwet Ramah Tensi</span>
            <h2 id="ngaliwet-tips-title" className="bp-title">
              Pilih Lauk &amp; Bumbu yang Lebih Bijak
            </h2>
            <p className="bp-lead">
              Langkah praktis saat ngaliwet bareng keluarga atau tetangga agar masakan tetap sedap tanpa kelebihan garam.
            </p>
          </div>

          <div className="ga-ngaliwet-grid">
            {FOOD_TIPS.map((tip, index) => {
              const Icon = tip.icon
              const isSpeakingTip = speakingId === tip.id
              return (
                <motion.article
                  key={tip.id}
                  className={`ga-tip-card ga-tip-${tip.badgeTone}`}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: index * 0.06 }}
                  whileHover={{ y: -3 }}
                >
                  <div className="ga-tip-top">
                    <span className="ga-topic-icon" aria-hidden="true">
                      <Icon size={22} />
                    </span>
                    <span className={`ga-tip-badge ga-tip-badge-${tip.badgeTone}`}>{tip.badgeLabel}</span>
                  </div>

                  <h3>{tip.title}</h3>
                  <p>{tip.description}</p>

                  <motion.button
                    type="button"
                    className={`btn ga-tip-tts ${isSpeakingTip ? 'cta' : 'secondary'}`}
                    disabled={!isSupported}
                    onClick={() => toggleSpeak(tip.id, tip.ttsText)}
                    whileHover={isSupported ? { y: -1 } : undefined}
                    whileTap={isSupported ? { scale: 0.98 } : undefined}
                  >
                    {isSpeakingTip ? (
                      <Square size={17} aria-hidden="true" />
                    ) : (
                      <Volume2 size={19} aria-hidden="true" />
                    )}
                    <span>{isSpeakingTip ? 'Berhenti' : 'Dengarkan'}</span>
                  </motion.button>
                </motion.article>
              )
            })}
          </div>
        </section>
      </Reveal>

      <Reveal className="section-block ga-block">
        <section className="card ga-core-section" aria-labelledby="ngaliwet-plate-title">
          <div className="ga-topic-header">
            <div className="ga-topic-title-wrap">
              <span className="ga-topic-icon" aria-hidden="true">
                <Utensils size={24} />
              </span>
              <div>
                <span className="tag">Panduan Porsi Cepat</span>
                <h2 id="ngaliwet-plate-title" className="bp-title">
                  Aturan Piring Ngaliwet Aman Tensi
                </h2>
              </div>
            </div>

            <motion.button
              type="button"
              className={`btn ga-tts-btn ${speakingId === 'ngaliwet-plate' ? 'cta' : 'secondary'}`}
              disabled={!isSupported}
              onClick={() => toggleSpeak('ngaliwet-plate', PLATE_TTS_TEXT)}
              whileHover={isSupported ? { y: -2 } : undefined}
              whileTap={isSupported ? { scale: 0.98 } : undefined}
            >
              {speakingId === 'ngaliwet-plate' ? (
                <Square size={18} aria-hidden="true" />
              ) : (
                <Volume2 size={20} aria-hidden="true" />
              )}
              <span>{speakingId === 'ngaliwet-plate' ? 'Berhenti Membaca' : 'Dengarkan Panduan'}</span>
            </motion.button>
          </div>

          <div className="ga-plate-bar" role="img" aria-label="Proporsi piring: 50% lalapan, 25% nasi liwet, 25% lauk">
            {NGALIWET_PLATE_PORTIONS.map(portion => (
              <motion.div
                key={portion.id}
                className={`ga-plate-seg ga-plate-${portion.id}`}
                style={{ width: `${portion.percent}%` }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              >
                <span>{portion.percent}%</span>
              </motion.div>
            ))}
          </div>

          <div className="ga-plate-grid">
            {NGALIWET_PLATE_PORTIONS.map(portion => (
              <div key={portion.id} className={`ga-plate-card ga-plate-${portion.id}`}>
                <strong className="ga-plate-pct">{portion.percent}%</strong>
                <h3>{portion.title}</h3>
                <p>{portion.detail}</p>
              </div>
            ))}
          </div>

          <div className="callout ga-ngaliwet-closing">
            <b>Pesan utama:</b> {NGALIWET_CLOSING_TEXT}
          </div>
        </section>
      </Reveal>
    </div>
  )
}
