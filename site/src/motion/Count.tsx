import { useLayoutEffect, useRef } from 'react'
import { animate } from 'motion/react'
import { amount, places } from './amount'
import { useStill } from './still'

// A number that counts up or down to its new value. With `from`, it also counts when it first appears.
export default function Count({ value, unit, from: start = value }: { value: number; unit?: string; from?: number }) {
  const node = useRef<HTMLSpanElement>(null)
  const last = useRef(start)
  const still = useStill()
  useLayoutEffect(() => {
    const from = last.current
    last.current = value
    const el = node.current
    if (!el || still || from === value) return
    const digits = Math.max(places(value), places(from))
    el.textContent = amount(from, unit, digits)
    const run = animate(from, value, {
      duration: .8, ease: 'easeOut',
      onUpdate: now => { el.textContent = amount(now, unit, digits) },
      onComplete: () => { el.textContent = amount(value, unit) },
    })
    return () => {
      run.stop()
      el.textContent = amount(value, unit)
    }
  }, [value, unit, still])
  return <span ref={node}>{amount(value, unit)}</span>
}
