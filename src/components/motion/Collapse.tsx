import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'

interface CollapseProps {
  open: boolean
  children: ReactNode
  id?: string
}

export function Collapse({ open, id, children }: CollapseProps) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={id}
          className="collapse"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
