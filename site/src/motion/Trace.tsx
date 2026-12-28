import { useLayoutEffect, useRef, type SVGProps } from 'react'
import { animate } from 'motion/react'
import { useStill } from './still'

type Point = [x: number, y: number]
const draw = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join('L')}`

// A chart line that glides to its new shape when the numbers change.
export default function Trace({ points, className = '', ...rest }: { points: Point[] } & Omit<SVGProps<SVGPathElement>, 'points' | 'd'>) {
  const node = useRef<SVGPathElement>(null)
  const shown = useRef(points)
  const still = useStill()
  useLayoutEffect(() => {
    const from = shown.current
    const el = node.current!
    if (still || from.length !== points.length || from.every(([x, y], i) => x === points[i][0] && y === points[i][1])) {
      shown.current = points
      return
    }
    el.setAttribute('d', draw(from))
    const run = animate(0, 1, {
      duration: .32, ease: 'easeOut',
      onUpdate: t => {
        shown.current = points.map(([x, y], i) => [from[i][0] + (x - from[i][0]) * t, from[i][1] + (y - from[i][1]) * t])
        el.setAttribute('d', draw(shown.current))
      },
    })
    return () => run.stop()
  }, [points, still])
  return <path ref={node} d={draw(points)} fill="none" className={`trace ${className}`} {...rest} />
}
