import { ArrowLeft, ArrowRight, Check, Square, Volume2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import {
  BP_GUIDE_ROWS,
  CERDIK_STEPS,
  CORE_EDUCATION_TOPICS,
  DASH_COMPARISON,
  type CoreTopicId,
} from '../../data/educationContent'

interface CoreEducationTabsProps {
  speakingId: string | null
  ttsSupported: boolean
  onToggleSpeak: (id: string, text: string) => void
}

export function CoreEducationTabs({ speakingId, ttsSupported, onToggleSpeak }: CoreEducationTabsProps) {
  const [activeId, setActiveId] = useState<CoreTopicId>('silent-killer')
  const [checkedCerdik, setCheckedCerdik] = useState<Record<string, boolean>>({})

  const activeIndex = CORE_EDUCATION_TOPICS.findIndex(topic => topic.id === activeId)
  const activeTopic = CORE_EDUCATION_TOPICS[activeIndex] ?? CORE_EDUCATION_TOPICS[0]
  const ActiveIcon = activeTopic.icon
  const isSpeakingCurrent = speakingId === activeTopic.id
  const selectedCerdikCount = CERDIK_STEPS.filter(step => checkedCerdik[step.letter]).length

  function toggleCerdik(letter: string) {
    setCheckedCerdik(current => ({ ...current, [letter]: !current[letter] }))
  }

  function goToOffset(offset: number) {
    const nextIndex = (activeIndex + offset + CORE_EDUCATION_TOPICS.length) % CORE_EDUCATION_TOPICS.length
    setActiveId(CORE_EDUCATION_TOPICS[nextIndex].id)
  }

  return (
    <section id="materi-inti" className="card ga-core-section" aria-labelledby="ga-core-title">
      <div className="ga-section-head">
        <span className="tag">5 Materi Inti Hipertensi</span>
        <h2 id="ga-core-title" className="bp-title">
          Pelajari Langkah Pengendalian Hipertensi
        </h2>
        <p className="bp-lead">
          Pilih salah satu topik di bawah ini. Anda dapat membaca ringkasannya atau menekan tombol{' '}
          <strong>Dengarkan Materi</strong> untuk mendengarkan penjelasan suara.
        </p>
      </div>

      <div className="ga-tabs" role="tablist" aria-label="Kategori materi inti hipertensi">
        {CORE_EDUCATION_TOPICS.map(topic => {
          const Icon = topic.icon
          const isSelected = topic.id === activeTopic.id
          return (
            <button
              key={topic.id}
              id={`tab-${topic.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls="core-topic-panel"
              className={`ga-tab-btn ${isSelected ? 'is-active' : ''}`}
              onClick={() => setActiveId(topic.id)}
            >
              {isSelected && (
                <motion.span
                  layoutId="core-edu-tab"
                  className="ga-tab-bg"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                />
              )}
              <span className="ga-tab-content">
                <Icon size={18} aria-hidden="true" />
                <span>{topic.tabLabel}</span>
              </span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.article
          key={activeTopic.id}
          id="core-topic-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeTopic.id}`}
          className="ga-topic-panel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          <div className="ga-topic-header">
            <div className="ga-topic-title-wrap">
              <span className="ga-topic-icon" aria-hidden="true">
                <ActiveIcon size={24} />
              </span>
              <div>
                <h3>{activeTopic.title}</h3>
                <p className="ga-topic-subtitle">{activeTopic.subtitle}</p>
              </div>
            </div>

            <motion.button
              type="button"
              className={`btn ga-tts-btn ${isSpeakingCurrent ? 'cta' : 'secondary'}`}
              disabled={!ttsSupported}
              onClick={() => onToggleSpeak(activeTopic.id, activeTopic.ttsText)}
              whileHover={ttsSupported ? { y: -2 } : undefined}
              whileTap={ttsSupported ? { scale: 0.98 } : undefined}
            >
              {isSpeakingCurrent ? <Square size={18} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
              <span>{isSpeakingCurrent ? 'Berhenti Membaca' : 'Dengarkan Materi'}</span>
            </motion.button>
          </div>

          <div className="ga-topic-body">
            {activeTopic.paragraphs.map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}

            {activeTopic.id === 'read-bp' && (
              <div className="tablewrap ga-bp-tablewrap">
                <table className="ga-bp-table">
                  <caption className="sr-only">Panduan klasifikasi angka sistolik dan diastolik</caption>
                  <thead>
                    <tr>
                      <th scope="col">Kategori</th>
                      <th scope="col">Sistolik (Atas)</th>
                      <th scope="col">Diastolik (Bawah)</th>
                      <th scope="col">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BP_GUIDE_ROWS.map(row => (
                      <tr key={row.level} className={`ga-bp-row-${row.level}`}>
                        <td>
                          <span className={`ga-bp-pill ga-pill-${row.level}`}>{row.category}</span>
                        </td>
                        <td>
                          <strong>{row.systolic}</strong>
                        </td>
                        <td>
                          <strong>{row.diastolic}</strong>
                        </td>
                        <td>{row.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTopic.id === 'dash-diet' && (
              <div className="tablewrap ga-bp-tablewrap">
                <table className="ga-dash-table">
                  <caption className="sr-only">Perbandingan makanan yang dibatasi dan dianjurkan</caption>
                  <thead>
                    <tr>
                      <th scope="col">Sebaiknya Dibatasi (Tinggi Natrium)</th>
                      <th scope="col">Dianjurkan (Segar &amp; Kaya Kalium)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DASH_COMPARISON.map(row => (
                      <tr key={row.limit}>
                        <td className="ga-dash-limit">{row.limit}</td>
                        <td className="ga-dash-prefer">{row.prefer}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTopic.id === 'cerdik' && (
              <div className="ga-cerdik-wrap">
                <p className="edu-habit-status" aria-live="polite">
                  Ketuk langkah CERDIK yang sudah atau ingin Anda terapkan hari ini ({selectedCerdikCount} dari{' '}
                  {CERDIK_STEPS.length} dipilih):
                </p>
                <div className="ga-cerdik-grid">
                  {CERDIK_STEPS.map(step => {
                    const isChecked = Boolean(checkedCerdik[step.letter])
                    return (
                      <motion.button
                        key={step.letter}
                        type="button"
                        className={`ga-cerdik-card ${isChecked ? 'is-done' : ''}`}
                        aria-pressed={isChecked}
                        onClick={() => toggleCerdik(step.letter)}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className="ga-cerdik-letter" aria-hidden="true">
                          {isChecked ? <Check size={20} strokeWidth={3} /> : step.letter}
                        </span>
                        <span className="ga-cerdik-text">
                          <strong>{step.title}</strong>
                          <span>{step.description}</span>
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="ga-highlights-box">
              <strong>
                {activeTopic.id === 'read-bp'
                  ? 'Tanda bahaya — segera ke Puskesmas / IGD jika muncul:'
                  : 'Poin penting yang perlu diingat:'}
              </strong>
              <ul>
                {activeTopic.highlights.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            {activeTopic.callout && (
              <div className="callout">
                <b>{activeTopic.callout.label}</b> {activeTopic.callout.text}
              </div>
            )}
          </div>

          <div className="ga-topic-nav">
            <button type="button" className="btn outline bp-btn" onClick={() => goToOffset(-1)}>
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Materi Sebelumnya</span>
            </button>
            <span className="ga-topic-counter">
              Materi {activeIndex + 1} dari {CORE_EDUCATION_TOPICS.length}
            </span>
            <button type="button" className="btn bp-btn" onClick={() => goToOffset(1)}>
              <span>Materi Berikutnya</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </motion.article>
      </AnimatePresence>
    </section>
  )
}
