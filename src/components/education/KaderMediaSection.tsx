import { Download, FileText, HeartHandshake, MessageCircle } from 'lucide-react'
import { motion } from 'motion/react'
import { buildWhatsAppUrl, CLINIC } from '../../data/clinic'
import { downloadPrintableGuide, KADER_GUIDES } from '../../data/educationContent'

export function KaderMediaSection() {
  const pageLink = typeof window !== 'undefined' ? window.location.href : 'https://garam-asik.puskesmas.id'
  const shareGroupMessage =
    `Halo Bapak/Ibu dan kader Posyandu! Yuk kenali cara cegah & kendalikan darah tinggi lewat portal *${CLINIC.brandName}* (${CLINIC.brandFullName}) dari ${CLINIC.name}.` +
    `\n\nDi sini bisa baca panduan takaran garam, cek status tensi mandiri, dan ikut kuis Mitos vs Fakta:` +
    `\n${pageLink}`
  const shareGroupUrl = buildWhatsAppUrl(shareGroupMessage, '')

  return (
    <section id="media-kader" className="card ga-kader-section" aria-labelledby="ga-kader-title">
      <div className="ga-section-head">
        <span className="tag">Media &amp; Unduhan Kader / Pasien</span>
        <h2 id="ga-kader-title" className="bp-title">
          Panduan Praktis Siap Cetak &amp; Bagikan
        </h2>
        <p className="bp-lead">
          Unduh lembar panduan siap cetak untuk kegiatan Posyandu/Posbindu atau bagikan portal GARAM-ASIK ke grup
          WhatsApp keluarga.
        </p>
      </div>

      <div className="ga-kader-grid">
        {KADER_GUIDES.map(guide => (
          <motion.article
            key={guide.id}
            className="ga-guide-card"
            whileHover={{ y: -3 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          >
            <div className="ga-guide-icon" aria-hidden="true">
              <FileText size={22} />
            </div>
            <h3>{guide.title}</h3>
            <p>{guide.description}</p>
            <ul>
              {guide.highlights.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <motion.button
              type="button"
              className="btn bp-btn"
              onClick={() => downloadPrintableGuide(guide)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <Download size={18} aria-hidden="true" />
              <span>Unduh Panduan Siap Cetak</span>
            </motion.button>
          </motion.article>
        ))}

        <motion.article
          className="ga-guide-card ga-share-card"
          whileHover={{ y: -3 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        >
          <div className="ga-guide-icon" aria-hidden="true">
            <HeartHandshake size={22} />
          </div>
          <h3>Bagikan GARAM-ASIK ke Grup Warga</h3>
          <p>
            Ajak keluarga, tetangga, dan kader Posyandu ikut memeriksa tekanan darah dan membatasi garam harian bersama.
          </p>
          <ul>
            <li>Cocok dibagikan ke grup WhatsApp RT/RW, keluarga, dan Posbindu</li>
            <li>Mudah dibuka dari HP dengan ukuran teks ramah lansia</li>
          </ul>
          <motion.a
            className="btn wa bp-btn"
            href={shareGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <MessageCircle size={19} aria-hidden="true" />
            <span>Bagikan ke WhatsApp Keluarga/Posyandu</span>
          </motion.a>
        </motion.article>
      </div>
    </section>
  )
}
