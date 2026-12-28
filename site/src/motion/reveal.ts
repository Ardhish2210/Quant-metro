import { isStill } from './still'

let observer: IntersectionObserver | undefined

// Use as a ref. The element fades in the first time it is scrolled into view.
export function reveal(node: HTMLElement | null) {
  if (!node || node.dataset.reveal === 'shown' || typeof IntersectionObserver === 'undefined' || isStill()) return
  observer ??= new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      ;(target as HTMLElement).dataset.reveal = 'shown'
      observer!.unobserve(target)
    }
  }, { rootMargin: '0px 0px -8% 0px' })
  node.dataset.reveal = 'waiting'
  observer.observe(node)
  return () => observer!.unobserve(node)
}
