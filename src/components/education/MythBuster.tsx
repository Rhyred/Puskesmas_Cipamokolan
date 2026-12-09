import { ArrowRight, Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { MYTHS } from '../../data/content'
import { CountUp } from '../motion/CountUp'

type AnswerRecord = 'correct' | 'wrong' | null

function getAppreciationMessage(score: number, total: number): string {
  if (score === total) {
    return 'Luar biasa! Anda memahami seluruh fakta penting hipertensi dengan tepat. Terus sebarkan informasi yang benar kepada keluarga dan lingkungan sekitar.'
  }
  if (score >= 3) {
    return 'Bagus sekali! Sebagian besar jawaban Anda sudah tepat. Mari terus terapkan kebiasaan sehat dan konsultasi rutin ke Puskesmas.'
  }
  return 'Terima kasih sudah berpartisipasi! Jangan berkecil hati—penjelasan di kuis ini dapat menjadi pengingat agar kita semakin paham cara mengendalikan darah tinggi.'
}

export function MythBuster() {
  const [index, setIndex] = useState(0)
  const [guessIsFact, setGuessIsFact] = useState<boolean | null>(null)
  const [history, setHistory] = useState<AnswerRecord[]>(() => MYTHS.map(() => null))
  const [completed, setCompleted] = useState(false)

  const total = MYTHS.length
  const myth = MYTHS[index]
  const hasAnswered = guessIsFact !== null
  const isCorrect = guessIsFact === myth.isFact
  const isLast = index === total - 1
  const score = history.filter(item => item === 'correct').length
  const progressPercent = completed ? 100 : Math.round(((index + (hasAnswered ? 1 : 0)) / total) * 100)

  function chooseAnswer(choiceIsFact: boolean) {
    if (hasAnswered) return
    setGuessIsFact(choiceIsFact)
    const outcome: AnswerRecord = choiceIsFact === myth.isFact ? 'correct' : 'wrong'
    setHistory(current => current.map((entry, entryIndex) => (entryIndex === index ? outcome : entry)))
  }

  function handleNext() {
    if (isLast) {
      setCompleted(true)
      return
    }
    setIndex(current => current + 1)
    setGuessIsFact(null)
  }

  function handleRestart() {
    setIndex(0)
    setGuessIsFact(null)
    setHistory(MYTHS.map(() => null))
    setCompleted(false)
  }

  return (
    <section id="kuis-mitos-fakta" className="card myth-buster" aria-labelledby="myth-title">
      <div className="myth-head">
        <span className="tag">Kuis interaktif</span>
        <h2 id="myth-title" className="bp-title">
          Mitos vs. Fakta Hipertensi
        </h2>
        <p className="bp-lead">
          Pilih apakah pernyataan berikut termasuk <strong>Mitos</strong> atau <strong>Fakta</strong> untuk menguji
          pemahaman Anda.
        </p>
      </div>

      <div className="myth-progress-meta" aria-live="polite">
        <span>{completed ? 'Kuis selesai' : `Pertanyaan ${index + 1} dari ${total}`}</span>
        <span>Skor sementara: {score}</span>
      </div>
      <div className="quiz-progress myth-progress" aria-hidden="true">
        <motion.i animate={{ width: `${progressPercent}%` }} transition={{ duration: 0.35, ease: 'easeOut' }} />
      </div>

      <div className="myth-dots" aria-hidden="true">
        {history.map((status, dotIndex) => {
          const stateClass =
            status === 'correct'
              ? 'is-correct'
              : status === 'wrong'
                ? 'is-wrong'
                : !completed && dotIndex === index
                  ? 'is-current'
                  : ''
          return (
            <motion.span
              key={dotIndex}
              className={`myth-dot ${stateClass}`}
              animate={{ scale: !completed && dotIndex === index ? 1.12 : 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            >
              {dotIndex + 1}
            </motion.span>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        {completed ? (
          <motion.div
            key="summary"
            className="myth-summary"
            role="status"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="myth-score-badge"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            >
              <Award size={30} aria-hidden="true" />
              <span>
                Skor Akhir: <CountUp value={score} /> / {total} Benar
              </span>
            </motion.div>
            <p className="myth-appreciation">{getAppreciationMessage(score, total)}</p>
            <motion.button
              className="btn bp-btn"
              type="button"
              onClick={handleRestart}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <RotateCcw size={18} aria-hidden="true" />
              Ulangi Kuis
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <p className="myth-statement">&ldquo;{myth.statement}&rdquo;</p>

            <div className="myth-choices">
              <motion.button
                className={`btn myth-choice ${
                  hasAnswered
                    ? !myth.isFact
                      ? 'is-right'
                      : guessIsFact === false
                        ? 'is-wrong'
                        : 'is-dim'
                    : 'myth-btn-mitos'
                }`}
                type="button"
                onClick={() => chooseAnswer(false)}
                disabled={hasAnswered}
                whileHover={hasAnswered ? undefined : { y: -2, scale: 1.01 }}
                whileTap={hasAnswered ? undefined : { scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 380, damping: 24 }}
              >
                <XCircle size={20} aria-hidden="true" />
                MITOS
              </motion.button>
              <motion.button
                className={`btn myth-choice ${
                  hasAnswered
                    ? myth.isFact
                      ? 'is-right'
                      : guessIsFact === true
                        ? 'is-wrong'
                        : 'is-dim'
                    : 'myth-btn-fakta'
                }`}
                type="button"
                onClick={() => chooseAnswer(true)}
                disabled={hasAnswered}
                whileHover={hasAnswered ? undefined : { y: -2, scale: 1.01 }}
                whileTap={hasAnswered ? undefined : { scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 380, damping: 24 }}
              >
                <CheckCircle2 size={20} aria-hidden="true" />
                FAKTA
              </motion.button>
            </div>

            {hasAnswered && (
              <motion.div
                className={`myth-feedback ${isCorrect ? 'is-correct' : 'is-incorrect'}`}
                role="status"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25 }}
              >
                <p className="myth-feedback-title">
                  <motion.span
                    className="myth-feedback-icon"
                    initial={{ scale: 0.5, rotate: -15 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                  >
                    {isCorrect ? <CheckCircle2 size={22} aria-hidden="true" /> : <XCircle size={22} aria-hidden="true" />}
                  </motion.span>
                  <span>
                    {isCorrect ? 'Benar!' : 'Kurang Tepat.'} Pernyataan ini adalah{' '}
                    <strong>{myth.isFact ? 'FAKTA' : 'MITOS'}</strong>.
                  </span>
                </p>
                <p className="myth-feedback-body">{myth.explanation}</p>
              </motion.div>
            )}

            {hasAnswered && (
              <div className="actions bp-actions">
                <motion.button
                  className="btn bp-btn"
                  type="button"
                  onClick={handleNext}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isLast ? 'Lihat Skor Akhir' : 'Pertanyaan Berikutnya'}
                  <ArrowRight size={18} aria-hidden="true" />
                </motion.button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
