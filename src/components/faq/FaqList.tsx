import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import type { FaqItem } from '../../data/content'
import { Collapse } from '../motion/Collapse'

interface FaqListProps {
  items: FaqItem[]
}

export function FaqList({ items }: FaqListProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const idPrefix = useId()

  return (
    <div className="faq">
      {items.map((item, index) => {
        const isOpen = openIndex === index
        const panelId = `${idPrefix}-${index}`
        return (
          <div key={item.question} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
            <h3 className="faq-question">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
              >
                {item.question}
                <ChevronDown size={18} aria-hidden="true" className="chevron" />
              </button>
            </h3>
            <Collapse open={isOpen} id={panelId}>
              <div className="faq-answer">
                <p>{item.answer}</p>
                {item.link && (
                  <a className="read" href={item.link.href}>
                    {item.link.label} →
                  </a>
                )}
              </div>
            </Collapse>
          </div>
        )
      })}
    </div>
  )
}
