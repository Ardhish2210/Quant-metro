import { Link } from 'react-router'
import { lessonPath } from '../../../content/course'
import { Candles } from './Candles'
import { money, type Account } from './engine'
import type { Market } from './feed'

export function MarketView({ account, market, select }: {
  account: Account; market: Market; select: (index: number) => void
}) {
  const { bids, asks, prices, mark } = market
  const max = Math.max(1, ...[...bids, ...asks].map(l => l.qty))
  const change = mark - prices.at(-2)!
  return <div className="sim-stack">
    <section className="sim-card sim-stack sim-quotes">
      <div className="sim-watch">
        {account.markets.map((m, i) => <button key={m.symbol} aria-pressed={market === m}
          onClick={() => select(i)}>{m.symbol}<b>{money(m.mark)}</b></button>)}
      </div>
      <div className="sim-row">
        <h2>{market.symbol} · {money(mark)}</h2>
        <span className={change < 0 ? 'sim-down' : 'sim-up'}>{change > 0 && '+'}{money(change)} last tick</span>
      </div>
      <Candles key={market.symbol} prices={prices} tick={account.tick}
        cost={market.shares ? market.basis / market.shares : undefined} />
      <nav className="sim-row qm-chart-lessons" aria-label="Chart lessons">
        <Link to={lessonPath({ id: 'candlesticks' })}>Reading candles</Link>
        <Link to={lessonPath({ id: 'trend-momentum' })}>Moving averages &amp; RSI</Link>
        <Link to={lessonPath({ id: 'range-volume' })}>ATR &amp; Bollinger bands</Link>
      </nav>
    </section>
    <section className="sim-card sim-stack sim-depth" tabIndex={-1}>
      <div className="sim-row">
        <h2>Market depth</h2>
        <span>Spread <b>{asks.length && bids.length ? money(asks[0].price - bids[0].price) : '—'}</b></span>
      </div>
      <div className="sim-pair">
        {[bids, asks].map((levels, i) => <div key={i} className={i ? 'sim-down' : 'sim-up'}>
          <div className="sim-row">{i ? 'Ask' : 'Bid'}<span>Shares</span></div>
          {levels.map(level => <div key={level.price} className="sim-row sim-level">
            <i style={{ width: `${100 * level.qty / max}%` }} />
            <b>{money(level.price)}</b><b>{level.qty}</b>
          </div>)}
          {!levels.length && 'Empty until next tick'}
        </div>)}
      </div>
      <p>Try buying more than the best ask offers. Compare the fills with that first price.</p>
    </section>
  </div>
}
