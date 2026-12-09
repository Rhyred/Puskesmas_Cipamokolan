import { Activity, BookOpen, HeartPulse } from 'lucide-react'
import { motion } from 'motion/react'
import { CLINIC } from '../../data/clinic'
import { HERO_KEY_NUMBERS } from '../../data/educationContent'

interface GaramAsikHeroProps {
  onScrollToCalculator: () => void
  onScrollToMaterials: () => void
}

export function GaramAsikHero({ onScrollToCalculator, onScrollToMaterials }: GaramAsikHeroProps) {
  return (
    <section className="ga-hero" aria-labelledby="ga-hero-title">
      <div className="ga-hero-main">
        <motion.span
          className="ga-badge"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <HeartPulse size={16} aria-hidden="true" />
          <span>Portal Edukasi Puskesmas • Kendali Hipertensi Mandiri</span>
        </motion.span>

        <motion.h1
          id="ga-hero-title"
          className="ga-hero-title"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06 }}
        >
          GARAM-ASIK: <span>Edukasi Seru Biar Tensi Nggak Bikin Pilu</span>
        </motion.h1>

        <motion.p
          className="ga-hero-expansion"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          {CLINIC.brandFullName} — {CLINIC.name}
        </motion.p>

        <motion.p
          className="ga-hero-sub"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
        >
          Mengendalikan tekanan darah tinggi dan takaran garam harian tidak harus rumit. Pelajari langkah praktis,
          cek status tensi Anda dalam hitungan detik, dan uji pemahaman lewat kuis interaktif bersama keluarga.
        </motion.p>

        <motion.div
          className="ga-hero-actions"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18 }}
        >
          <motion.button
            type="button"
            className="btn cta bp-btn"
            onClick={onScrollToCalculator}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Activity size={20} aria-hidden="true" />
            Cek Status Tensi Sekarang
          </motion.button>
          <motion.button
            type="button"
            className="btn outline bp-btn"
            onClick={onScrollToMaterials}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <BookOpen size={20} aria-hidden="true" />
            Mulai Belajar Materi
          </motion.button>
        </motion.div>
      </div>

      <div className="ga-stats-grid" aria-label="Ringkasan angka kunci hipertensi">
        {HERO_KEY_NUMBERS.map((item, index) => (
          <motion.article
            key={item.label}
            className="ga-stat-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 + index * 0.08 }}
            whileHover={{ y: -4 }}
          >
            <strong className="ga-stat-value">{item.value}</strong>
            <span className="ga-stat-label">{item.label}</span>
            <p className="ga-stat-detail">{item.detail}</p>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
