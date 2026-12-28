import { lazy, Suspense } from 'react'
import type { BuildId, LabId } from '../../content/model'
import { review } from '../store/progress'
import OrderBook from './order-book/OrderBook'

const Intro = lazy(() => import('./intro/Intro'))
const Advanced = lazy(() => import('./advanced/Advanced'))
const Desk = lazy(() => import('./desk/Desk'))
const Backtest = lazy(() => import('../engine/Backtest'))

function content(id: LabId, build?: BuildId) {
  switch (id) {
    case 'book': return <OrderBook />
    case 'backtest': return <Backtest build={build} />
    case 'desk': return <Desk onReview={review} />
    case 'margin': case 'candle': case 'indicators': case 'random':
    case 'company': case 'options': case 'sizing': case 'paths':
      return <Intro id={id} />
    default: return <Advanced id={id} />
  }
}

export default function Lab({ id, build }: { id: LabId; build?: BuildId }) {
  return <Suspense key={id} fallback={<p role="status">Loading lab…</p>}>{content(id, build)}</Suspense>
}
