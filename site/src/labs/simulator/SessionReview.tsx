import { Link } from 'react-router'
import { lessonPath } from '../../../content/course'
import { capital, money, type Account } from './engine'
import { exportReview, review } from './review'
import './review.css'

function download(account: Account) {
  const blob = new Blob([exportReview(account)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `paper-session-t${account.tick}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function tone(value: number) {
  return value > 0 ? 'sim-up' : value < 0 ? 'sim-down' : ''
}

function amount(value: number | null) {
  return value === null ? 'Unavailable' : money(value)
}

function coaching(r: ReturnType<typeof review>) {
  if (r.slip > 0) return {
    id: 'order-types', title: 'Order types',
    text: `Retained fills cost ${money(r.slip)} beyond the best quotes. Replay with a limit and compare how many shares fill.`,
  }
  if (r.wins && r.losses) return {
    id: 'expectancy', title: 'Expectancy',
    text: 'Compare the size of gains and losses. Would removing the largest move change the sign of your mean?',
  }
  if (r.basis) return {
    id: 'position-sizing', title: 'Position sizing',
    text: 'You still hold shares. Compare the loss at your planned stop with your original risk budget.',
  }
  return {
    id: 'trade-journal', title: 'Trade journal',
    text: r.exits.length ? 'Compare your last exit with the reason you planned to sell.'
      : 'Before entering, record what would make you exit. Check it against the eventual fill.',
  }
}

export function SessionReview({ account }: { account: Account }) {
  const r = review(account)
  const recent = r.exits.slice(0, 6)
  const scale = Math.max(1, ...recent.map(exit => Math.abs(exit.pnl)))
  const lesson = coaching(r)
  return <section className="sim-card sim-stack sim-review" tabIndex={-1} aria-label="Session review">
    <div className="sim-row">
      <h2>Session review</h2>
      <strong>{account.scenario} · T{account.tick}</strong>
    </div>
    <div className="review-grid">
      <div className="sim-stack">
        <dl className="sim-stats">
          <div><dt>Closed sells</dt><dd>{r.exits.length}</dd></div>
          <div><dt>Profitable</dt><dd>{r.profitable === null ? '—' : `${r.profitable.toFixed(1)}%`}</dd></div>
          <div><dt>Mean realized</dt><dd className={tone(r.mean ?? 0)}>{r.mean === null ? '—' : money(r.mean)}</dd></div>
        </dl>
        {recent.length ? <>
          <div className="sim-row">
            <b className="sim-up">{r.wins} profitable</b>
            <b>{r.flat} flat</b>
            <b className="sim-down">{r.losses} losing</b>
          </div>
          <figure>
            <figcaption>Latest {recent.length} by last fill · realized P&amp;L</figcaption>
            {recent.map(exit => <div className="review-exit" key={exit.id}>
              <div>
                <b>#{exit.id} {exit.symbol}</b>
                <p>T{exit.tick} · {exit.qty} sh · {exit.fills} {exit.fills === 1 ? 'fill' : 'fills'}</p>
              </div>
              <div className="review-track" aria-hidden="true">
                <i className={tone(exit.pnl)} style={{
                  width: `${50 * Math.abs(exit.pnl) / scale}%`,
                  left: `${50 + 50 * Math.min(0, exit.pnl) / scale}%`,
                }} />
              </div>
              <b className={tone(exit.pnl)}>{money(exit.pnl)}</b>
            </div>)}
          </figure>
        </> : <p>No verified exits yet. A sell must finish with all executed shares on record.</p>}
        <p>One result per closed sell order, not per fill or round trip. Includes flat exits and partial
          sales with a cancelled remainder. This sample is not a forecast.</p>
        {r.excluded > 0 && <p>Excluded {r.excluded} retained sell groups: still open or missing order or fill history.</p>}
      </div>
      <div className="sim-stack">
        <h3>Session P&amp;L</h3>
        <dl>
          <div><dt>Cash + holdings at mark</dt><dd>{money(account.cash)} + {money(r.marked)}</dd></div>
          <div><dt>Equity</dt><dd>{money(r.value)}</dd></div>
          <div><dt>Starting capital</dt><dd>{money(capital)}</dd></div>
          <div><dt>Realized · all sells</dt><dd>{money(account.realized)}</dd></div>
          <div><dt>Unrealized · mark less basis</dt><dd>{money(r.unrealized)}</dd></div>
          <div className="review-total"><dt>Net · equity less capital</dt><dd className={tone(r.net)}>{money(r.net)}</dd></div>
        </dl>
        <h3>Execution costs</h3>
        <dl>
          <div><dt>Session fees</dt><dd>{money(account.fees)}</dd></div>
          <div><dt>Total slippage</dt><dd>{amount(r.sessionSlip)}</dd></div>
          <div className="review-total"><dt>Fees + slippage</dt><dd>{amount(r.sessionCost)}</dd></div>
        </dl>
        {r.sessionSlip === null && <p>Older fills expired. Latest {account.fills.length} fills only:
          {' '}{money(r.fees)} fees + {money(r.slip)} slippage. Exit history is limited too.</p>}
        <p>Slippage measures depth beyond the best quote at each match, not the spread.
          Fill prices and fees already flow into P&amp;L. Marks aren’t guaranteed exits.</p>
      </div>
    </div>
    <div className="review-practice">
      {lesson.text} <Link to={lessonPath({ id: lesson.id })}>{lesson.title} →</Link>
    </div>
    <div className="sim-row">
      <p>Local JSON · latest 300 fills and 100 journal notes, including your text. Amounts in paise.</p>
      <button type="button" onClick={() => download(account)}>Export transactions &amp; journal</button>
    </div>
  </section>
}
