import { MessageCircle } from 'lucide-react'
import { FaqList } from '../components/faq/FaqList'
import { PageIntro } from '../components/layout/PageIntro'
import { Reveal } from '../components/motion/Reveal'
import { buildWhatsAppUrl, WA_GREETING } from '../data/clinic'
import { FAQ_ITEMS } from '../data/content'

export function FaqPage() {
  return (
    <>
      <PageIntro
        tag="Tanya jawab"
        title="Pertanyaan yang sering muncul"
        description="Jawaban singkat untuk membantu memahami hipertensi. Untuk kondisi pribadi, konsultasikan dengan tenaga kesehatan."
      />

      <FaqList items={FAQ_ITEMS} />

      <Reveal className="card cta-card">
        <h2 className="ct">Masih ada pertanyaan?</h2>
        <p>Hubungi petugas Puskesmas melalui WhatsApp pada jam pelayanan. Jangan mengirimkan data kesehatan pribadi melalui halaman publik ini.</p>
        <a className="btn wa" href={buildWhatsAppUrl(WA_GREETING)} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} aria-hidden="true" />
          Hubungi petugas via WhatsApp
        </a>
      </Reveal>
    </>
  )
}
