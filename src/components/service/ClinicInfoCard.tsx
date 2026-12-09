import { MapPin, MessageCircle } from 'lucide-react'
import { buildWhatsAppUrl, CLINIC, WA_GREETING } from '../../data/clinic'

interface ClinicInfoCardProps {
  isOpen: boolean
  statusLabel: string
}

export function ClinicInfoCard({ isOpen, statusLabel }: ClinicInfoCardProps) {
  return (
    <article className="card info">
      <span className={`open ${isOpen ? 'on' : ''}`} role="status">
        {statusLabel}
      </span>
      <h3>{CLINIC.name}</h3>
      <p>
        <b>Alamat</b>
        {CLINIC.address}
      </p>
      <p>
        <b>WhatsApp petugas</b>
        {CLINIC.phoneDisplay}
      </p>
      <div className="actions">
        <a className="btn wa" href={buildWhatsAppUrl(WA_GREETING)} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} aria-hidden="true" />
          Chat WhatsApp petugas
        </a>
        <a className="btn outline" href={CLINIC.mapsUrl} target="_blank" rel="noopener noreferrer">
          <MapPin size={16} aria-hidden="true" />
          Buka peta
        </a>
      </div>
    </article>
  )
}
