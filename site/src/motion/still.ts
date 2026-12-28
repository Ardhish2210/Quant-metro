import { useReducedMotion } from 'motion/react'
import { useProgress } from '../store/progress'

// True when the learner has asked for less movement, either on the device or in the footer.
export function useStill() {
  const device = useReducedMotion()
  const chosen = useProgress(s => s.data.still)
  return !!(device || chosen)
}

export const isStill = () => !!useProgress.getState().data.still
  || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
