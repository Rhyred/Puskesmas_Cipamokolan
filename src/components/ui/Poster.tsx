import { motion } from 'motion/react'
import type { PosterContent } from '../../data/content'

export function Poster({ kicker, title, detail, tone }: PosterContent) {
  return (
    <motion.article
      className={`poster tone-${tone}`}
      whileHover={{ y: -5, rotate: -0.4 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      <small>{kicker}</small>
      <strong>{title}</strong>
      <small>{detail}</small>
    </motion.article>
  )
}
