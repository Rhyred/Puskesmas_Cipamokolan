import { buildWhatsAppUrl, CLINIC, WA_GREETING } from '../../data/clinic'
import { Reveal } from '../motion/Reveal'

export function SiteFooter() {
  return (
    <footer className="sitefoot">
      <div className="sf-in">
        <Reveal>
          <p className="sf-name">
            <b>{CLINIC.brandName}</b> · {CLINIC.brandFullName}
          </p>
          <p>Platform edukasi dan pengendalian hipertensi resmi untuk masyarakat wilayah {CLINIC.name}, Kota Bandung.</p>
          <p>
            Informasi di situs ini bersifat edukatif dan tidak menggantikan pemeriksaan, diagnosis, atau pengobatan
            oleh tenaga kesehatan. Data pasien tidak ditampilkan di halaman publik.
          </p>
          <a className="sf-link" href="#admin">
            Masuk petugas
          </a>
        </Reveal>
        <nav aria-label="Menu footer">
          <h2 className="sf-heading">Menu</h2>
          <a href="#education">Edukasi GARAM-ASIK</a>
          <a href="#ngaliwet">Ngaliwet Sehat</a>
          <a href="#quiz">Kuis</a>
          <a href="#layanan">Jadwal &amp; Kontak</a>
          <a href="#faq">Tanya Jawab (FAQ)</a>
        </nav>
        <div>
          <h2 className="sf-heading">Informasi Resmi Puskesmas</h2>
          <p>
            <b>{CLINIC.name}</b>
            <br />
            {CLINIC.address}
          </p>
          <p>
            <b>Jadwal Poli Umum / PTM:</b>
            <br />
            Sen–Kam 07.30–13.30
            <br />
            Jum 07.30–14.00 · Sab 07.30–12.00
          </p>
          <p>
            <b>Kontak Darurat:</b> {CLINIC.emergencyContact}
          </p>
          <a className="sf-link" href={buildWhatsAppUrl(WA_GREETING)} target="_blank" rel="noopener noreferrer">
            WhatsApp Petugas: {CLINIC.phoneDisplay}
          </a>
          <a className="sf-link" href={CLINIC.mapsUrl} target="_blank" rel="noopener noreferrer">
            Lihat di peta
          </a>
        </div>
      </div>
    </footer>
  )
}
