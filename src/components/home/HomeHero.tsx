import { ArrowRight, HeartPulse } from 'lucide-react'
import { motion } from 'motion/react'

export function HomeHero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      >
        <span className="eyebrow">GARAM-ASIK · Puskesmas Cipamokolan</span>
        <h1 id="hero-title">
          Tekanan darah terjaga, <span>hidup lebih bermakna.</span>
        </h1>
        <p>
          Gerakan Ramah Edukasi &amp; Aksi Kendalikan Hipertensi. Kenali hipertensi, atur takaran garam harian, dan cek
          status tensi mandiri bersama keluarga.
        </p>
        <div className="heroactions">
          <motion.a className="btn cta" href="#education" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            Buka Edukasi GARAM-ASIK
            <ArrowRight size={16} aria-hidden="true" />
          </motion.a>
          <motion.a className="btn secondary" href="#quiz" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            Coba kuis hipertensi
          </motion.a>
        </div>
      </motion.div>
      <div className="heroart" aria-hidden="true">
        <motion.span
          className="float one"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
          transition={{
            opacity: { delay: 0.35, duration: 0.4 },
            scale: { delay: 0.35, duration: 0.4 },
            y: { delay: 0.8, duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          Cek tekanan darah rutin
        </motion.span>
        <motion.div
          className="heart-wrap"
          animate={{ y: [0, -10, 0], scale: [1, 1.05, 1, 1.03, 1] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <HeartPulse size={120} strokeWidth={1.5} />
        </motion.div>
        <motion.span
          className="float two"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1, y: [0, 5, 0] }}
          transition={{
            opacity: { delay: 0.55, duration: 0.4 },
            scale: { delay: 0.55, duration: 0.4 },
            y: { delay: 1.0, duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          Sehat dimulai dari peduli
        </motion.span>
      </div>
    </section>
  )
}
