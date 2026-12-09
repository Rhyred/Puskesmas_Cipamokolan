import { ArrowRight } from 'lucide-react'
import { HomeHero } from '../components/home/HomeHero'
import { TopicCard } from '../components/home/TopicCard'
import { Reveal } from '../components/motion/Reveal'
import { HOME_TOPICS } from '../data/content'

export function HomePage() {
  return (
    <>
      <HomeHero />

      <section className="section" aria-labelledby="topics-title">
        <Reveal>
          <div className="sectionhead">
            <div>
              <h2 id="topics-title">Jelajahi informasi</h2>
              <p>Pilih topik yang ingin kamu pelajari hari ini.</p>
            </div>
          </div>
        </Reveal>
        <div className="grid">
          {HOME_TOPICS.map((topic, index) => (
            <Reveal key={topic.title} delay={index * 0.08}>
              <TopicCard topic={topic} />
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal className="banner light">
        <div>
          <h2>Jadwal pelayanan Puskesmas</h2>
          <p>Senin–Sabtu. Cek jam buka dan hubungi petugas lewat WhatsApp.</p>
        </div>
        <a className="btn" href="#layanan">
          Lihat jadwal
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </Reveal>

      <Reveal className="banner">
        <div>
          <h2>Sudah tahu fakta tentang hipertensi?</h2>
          <p>Uji pengetahuanmu lewat kuis singkat.</p>
        </div>
        <a className="btn light" href="#quiz">
          Mulai kuis
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </Reveal>
    </>
  )
}
