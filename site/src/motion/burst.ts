import { lines } from '../../content/course'
import { isStill } from './still'

// A short spray of coloured tickets from the middle of an element.
export function burst(from: Element | null, pieces = 26) {
  if (!from || isStill() || !document.body.animate) return
  const box = from.getBoundingClientRect()
  const layer = document.createElement('div')
  layer.className = 'burst'
  layer.setAttribute('aria-hidden', 'true')
  document.body.append(layer)
  const runs = Array.from({ length: pieces }, (_, i) => {
    const piece = document.createElement('i')
    piece.style.left = `${box.left + box.width / 2}px`
    piece.style.top = `${box.top + box.height / 2}px`
    piece.style.background = lines[i % lines.length]
    if (i % 3 === 0) piece.style.borderRadius = '50%'
    layer.append(piece)
    const angle = Math.PI * (1.08 + Math.random() * .84)
    const power = 90 + Math.random() * 150
    const x = Math.cos(angle) * power
    const y = Math.sin(angle) * power
    const turn = 200 + Math.random() * 540
    return piece.animate([
      { transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 },
      { transform: `translate(${x}px, ${y}px) rotate(${turn / 2}deg)`, opacity: 1, offset: .45, easing: 'ease-in' },
      { transform: `translate(${x * 1.35}px, ${y + 260}px) rotate(${turn}deg)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(.15,.75,.3,1)', fill: 'forwards' }).finished
  })
  void Promise.allSettled(runs).then(() => layer.remove())
}
