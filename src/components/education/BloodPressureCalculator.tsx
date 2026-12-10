import {
  Activity,
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  MessageCircle,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useState, type FormEvent } from 'react'
import {
  buildBloodPressureShareUrl,
  classifyBloodPressure,
  DIASTOLIC_MAX,
  DIASTOLIC_MIN,
  SYSTOLIC_MAX,
  SYSTOLIC_MIN,
  validateBloodPressureInput,
  type BloodPressureClassification,
  type BloodPressureLevel,
  type ValidationErrors,
} from '../../lib/bloodPressure'
import { formatDateId, getJakartaToday } from '../../lib/dates'

interface CalculationResult {
  systolic: number
  diastolic: number
  hasSevereSymptoms: boolean
  checkedDate: string
  classification: BloodPressureClassification
}

const SPECTRUM_SEGMENTS: { level: BloodPressureLevel; shortLabel: string; range: string }[] = [
  { level: 'optimal', shortLabel: 'Optimal', range: '<120 / <80' },
  { level: 'normal', shortLabel: 'Normal', range: '120–129 / 80–84' },
  { level: 'high-normal', shortLabel: 'Normal tinggi', range: '130–139 / 85–89' },
  { level: 'stage1', shortLabel: 'Tahap 1', range: '140–159 / 90–99' },
  { level: 'stage2', shortLabel: 'Tahap 2', range: '160–179 / 100–109' },
  { level: 'stage3', shortLabel: 'Tahap 3', range: '≥180 / ≥110' },
]

function renderStatusIcon(level: BloodPressureLevel) {
  switch (level) {
    case 'stage3':
      return <ShieldAlert size={26} aria-hidden="true" />
    case 'stage2':
    case 'stage1':
      return <AlertCircle size={24} aria-hidden="true" />
    case 'high-normal':
      return <Info size={24} aria-hidden="true" />
    case 'normal':
    case 'optimal':
      return <CheckCircle2 size={24} aria-hidden="true" />
  }
}

export function BloodPressureCalculator() {
  const [systolicInput, setSystolicInput] = useState('')
  const [diastolicInput, setDiastolicInput] = useState('')
  const [hasSevereSymptoms, setHasSevereSymptoms] = useState(false)
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [result, setResult] = useState<CalculationResult | null>(null)
  const [copied, setCopied] = useState(false)

  const idPrefix = useId()
  const sysId = `${idPrefix}-sys`
  const diaId = `${idPrefix}-dia`
  const sysErrId = `${idPrefix}-sys-err`
  const diaErrId = `${idPrefix}-dia-err`
  const symptomId = `${idPrefix}-symptoms`

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validation = validateBloodPressureInput(systolicInput, diastolicInput)
    if (!validation.ok) {
      setErrors(validation.errors)
      setResult(null)
      return
    }

    setErrors({})
    setCopied(false)
    const classification = classifyBloodPressure(validation.systolic, validation.diastolic, hasSevereSymptoms)
    setResult({
      systolic: validation.systolic,
      diastolic: validation.diastolic,
      hasSevereSymptoms,
      checkedDate: getJakartaToday(),
      classification,
    })
  }

  function handleReset() {
    setSystolicInput('')
    setDiastolicInput('')
    setHasSevereSymptoms(false)
    setErrors({})
    setResult(null)
    setCopied(false)
  }

  async function handleCopySummary() {
    if (!result) return
    const dateLabel = formatDateId(result.checkedDate)
    const text =
      `Hasil Cek Tensi (${dateLabel}): ${result.systolic}/${result.diastolic} mmHg — ` +
      `${result.classification.label}. Saran: ${result.classification.advice}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      // Clipboard API unavailable in restricted contexts; WhatsApp share remains available.
    }
  }

  const shareUrl = result
    ? buildBloodPressureShareUrl({
        systolic: result.systolic,
        diastolic: result.diastolic,
        hasSevereSymptoms: result.hasSevereSymptoms,
        classification: result.classification,
        checkedDateLabel: formatDateId(result.checkedDate),
      })
    : ''

  return (
    <section id="cek-tensi" className="card bp-calc" aria-labelledby={`${idPrefix}-title`}>
      <span className="tag">Alat bantu cek mandiri</span>
      <h2 id={`${idPrefix}-title`} className="bp-title">
        Cek Tensi Mandiri GARAM-ASIK
      </h2>
      <p className="bp-lead">
        Masukkan angka sistolik (atas) dan diastolik (bawah) untuk mengetahui kategori tekanan darah beserta saran
        langkah berikutnya. Jika keduanya berada di kategori berbeda, hasil mengikuti kategori yang lebih tinggi.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="bp-inputs">
          <div className="bp-field">
            <label htmlFor={sysId}>
              Angka Sistolik / Atas <span className="bp-unit">(mmHg)</span>
            </label>
            <input
              id={sysId}
              type="number"
              inputMode="numeric"
              min={SYSTOLIC_MIN}
              max={SYSTOLIC_MAX}
              placeholder="Contoh: 120"
              value={systolicInput}
              aria-invalid={Boolean(errors.systolic)}
              aria-describedby={errors.systolic ? sysErrId : undefined}
              onChange={event => setSystolicInput(event.target.value)}
            />
            <span className="bp-hint">Rentang valid: {SYSTOLIC_MIN}–{SYSTOLIC_MAX} mmHg</span>
            {errors.systolic && (
              <p id={sysErrId} className="bp-error" role="alert">
                {errors.systolic}
              </p>
            )}
          </div>

          <div className="bp-field">
            <label htmlFor={diaId}>
              Angka Diastolik / Bawah <span className="bp-unit">(mmHg)</span>
            </label>
            <input
              id={diaId}
              type="number"
              inputMode="numeric"
              min={DIASTOLIC_MIN}
              max={DIASTOLIC_MAX}
              placeholder="Contoh: 80"
              value={diastolicInput}
              aria-invalid={Boolean(errors.diastolic)}
              aria-describedby={errors.diastolic ? diaErrId : undefined}
              onChange={event => setDiastolicInput(event.target.value)}
            />
            <span className="bp-hint">Rentang valid: {DIASTOLIC_MIN}–{DIASTOLIC_MAX} mmHg</span>
            {errors.diastolic && (
              <p id={diaErrId} className="bp-error" role="alert">
                {errors.diastolic}
              </p>
            )}
          </div>
        </div>

        <motion.label
          className={`bp-checkbox-card ${hasSevereSymptoms ? 'is-checked' : ''}`}
          htmlFor={symptomId}
          whileTap={{ scale: 0.99 }}
        >
          <input
            id={symptomId}
            type="checkbox"
            checked={hasSevereSymptoms}
            onChange={event => setHasSevereSymptoms(event.target.checked)}
          />
          <span>Saya sedang merasakan pusing berat, nyeri dada, sesak napas, atau pandangan kabur</span>
        </motion.label>

        <div className="actions bp-actions">
          <motion.button
            className="btn cta bp-btn"
            type="submit"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
          >
            <Activity size={20} aria-hidden="true" />
            Cek Status Tekanan Darah
          </motion.button>
          {(systolicInput || diastolicInput || hasSevereSymptoms || result) && (
            <motion.button
              className="btn outline bp-btn"
              type="button"
              onClick={handleReset}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <RotateCcw size={18} aria-hidden="true" />
              Hitung Ulang
            </motion.button>
          )}
        </div>
      </form>

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={`${result.systolic}-${result.diastolic}-${result.hasSevereSymptoms}-${result.classification.level}`}
            className={`bp-result bp-level-${result.classification.level}`}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <div className="bp-result-head">
              <motion.span
                className="bp-badge"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
              >
                {renderStatusIcon(result.classification.level)}
                <span>{result.classification.label}</span>
              </motion.span>
              <span className="bp-reading">
                {result.systolic}/{result.diastolic} mmHg · {formatDateId(result.checkedDate)}
              </span>
            </div>

            <div className="bp-spectrum" aria-label="Posisi kategori tekanan darah">
              {SPECTRUM_SEGMENTS.map(segment => {
                const isActive = segment.level === result.classification.level
                return (
                  <div
                    key={segment.level}
                    className={`bp-seg bp-seg-${segment.level} ${isActive ? 'is-active' : ''}`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="bp-meter-ring"
                        className="bp-seg-ring"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      />
                    )}
                    <span className="bp-seg-label">{segment.shortLabel}</span>
                    <small className="bp-seg-range">{segment.range}</small>
                  </div>
                )
              })}
            </div>

            {result.classification.isEmergency && (
              <motion.p
                className="bp-emergency-note"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <strong>Peringatan Darurat:</strong> Segera kunjungi IGD rumah sakit atau Puskesmas terdekat sekarang
                juga.
              </motion.p>
            )}

            <p className="bp-summary">{result.classification.summary}</p>

            <div className="bp-advice-box">
              <strong>Saran Utama:</strong>
              <p>{result.classification.advice}</p>
            </div>

            <div className="bp-steps">
              <strong>Langkah tindak lanjut yang bisa dilakukan:</strong>
              <ul>
                {result.classification.steps.map(step => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>

            {result.classification.hasLowReadingNote && (
              <p className="bp-low-note">
                <strong>Catatan tambahan:</strong> Angka di bawah 90/60 mmHg tergolong tekanan darah rendah. Jika Anda
                merasa lemas, berkunang-kunang, atau hampir pingsan, segera periksa ke petugas kesehatan.
              </p>
            )}

            <div className="actions bp-actions">
              <motion.a
                className="btn wa bp-btn"
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <MessageCircle size={20} aria-hidden="true" />
                Bagikan Hasil ke WhatsApp
              </motion.a>
              <motion.button
                className="btn outline bp-btn"
                type="button"
                onClick={handleCopySummary}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
                {copied ? 'Ringkasan Tersalin' : 'Salin Hasil'}
              </motion.button>
            </div>

            <p className="bp-disclaimer">
              <strong>Disclaimer medis:</strong> Hasil pengecekan ini bersifat skrining edukatif berdasarkan acuan
              Kemenkes RI / JNC-8 dan tidak menggantikan pemeriksaan maupun diagnosis dokter. Konsultasikan hasil tensi
              Anda dengan petugas Puskesmas Cipamokolan.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
