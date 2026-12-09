import { ArrowRight } from 'lucide-react'
import { motion } from 'motion/react'
import type { HomeTopic } from '../../data/content'

interface TopicCardProps {
  topic: HomeTopic
}

export function TopicCard({ topic }: TopicCardProps) {
  const Icon = topic.icon
  return (
    <motion.article
      className="card topic-card"
      whileHover={{ y: -5, boxShadow: 'var(--shadow-hover)' }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
    >
      <div className="ico">
        <Icon size={22} aria-hidden="true" />
      </div>
      <span className="tag">{topic.tag}</span>
      <h3>{topic.title}</h3>
      <p>{topic.description}</p>
      <a className="read" href={`#${topic.page}`}>
        {topic.cta}
        <ArrowRight size={14} aria-hidden="true" />
      </a>
    </motion.article>
  )
}
