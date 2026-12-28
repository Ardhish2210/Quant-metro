import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useStill } from '../../motion/still'
import Icon from '../Icon'

// Shows how far down the lesson you are.
export default function ReadingLine() {
  const still = useStill()
  const { scrollYProgress } = useScroll()
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 34 })
  const progress = still ? scrollYProgress : smooth
  const left = useTransform(progress, p => `calc(14px + (100% - 28px) * ${Math.min(1, Math.max(0, p))})`)
  return <div className="reading-line" aria-hidden="true">
    <motion.i style={{ scaleX: progress }} />
    <motion.span style={{ left }}><Icon name="train" size={15} /></motion.span>
  </div>
}
