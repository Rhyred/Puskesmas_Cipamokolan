import { MessageCircle } from 'lucide-react'
import { motion } from 'motion/react'
import { buildWhatsAppUrl, WA_GREETING } from '../../data/clinic'

export function WhatsAppFab() {
  return (
    <motion.a
      className="wafab"
      href={buildWhatsAppUrl(WA_GREETING)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi petugas via WhatsApp"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.4 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
    >
      <MessageCircle size={18} aria-hidden="true" />
      <span>Hubungi petugas</span>
    </motion.a>
  )
}
