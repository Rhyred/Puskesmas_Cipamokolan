import { animate } from 'motion/react'
import { useEffect, useRef } from 'react'

interface CountUpProps {
  value: number
  suffix?: string
}

/**
 * Text is written only through the DOM so React never overwrites the in-flight count.
 * It starts at 0 and animates from the previously shown value on every change.
 */
export function CountUp({ value, suffix = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const previous = useRef(0)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const controls = animate(previous.current, value, {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: latest => {
        element.textContent = `${Math.round(latest)}${suffix}`
      },
    })
    previous.current = value
    return () => controls.stop()
  }, [value, suffix])

  return <span ref={ref}>{`0${suffix}`}</span>
}
