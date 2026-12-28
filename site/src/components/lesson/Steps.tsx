import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import type { Step } from '../../../content/model'
import { useStill } from '../../motion/still'
import Icon from '../Icon'

// The train rides down the line as the learner scrolls, and each stop lights up behind it.
export default function Steps({ steps }: { steps: Step[] }) {
  const still = useStill()
  const list = useRef<HTMLOListElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [stops, setStops] = useState<number[]>([])
  const [passed, setPassed] = useState(-1)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 58%', 'end 58%'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 170, damping: 32 })
  const top = useTransform(smooth, p => `${p * 100}%`)
  const opacity = useTransform(smooth, [0, .03, .96, 1], [0, 1, 1, 0])

  useLayoutEffect(() => {
    const el = list.current!
    const measure = () => setStops([...el.children].map(li => (li as HTMLElement).offsetTop))
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  const length = stops.at(-1) ?? 0
  useMotionValueEvent(scrollYProgress, 'change', p => {
    setPassed(p <= 0 ? -1 : stops.filter(stop => stop <= p * length + 2).length - 1)
  })

  return <div className="steps-line">
    <div ref={track} className="steps-track" data-still={still || undefined} style={{ height: length }} aria-hidden="true">
      {!still && <>
        <motion.i style={{ scaleY: smooth }} />
        <motion.span style={{ top, opacity }}><Icon name="train" size={16} /></motion.span>
      </>}
    </div>
    <ol ref={list}>
      {steps.map(([title, text], i) => <li key={title} data-passed={still || i <= passed || undefined}>
        <h3>{title}</h3><p>{text}</p>
      </li>)}
    </ol>
  </div>
}
