import type { CSSProperties } from 'react'
import { Link, useParams } from 'react-router'
import { labGoals, lessonPath, lessons, pad } from '../../content/course'
import { labNames, type LabId } from '../../content/model'
import Icon from '../components/Icon'
import Lab from '../labs/Lab'
import { reveal } from '../motion/reveal'
import './labs-page.css'

const groups: [string, LabId[]][] = [
  ['Markets & analysis', ['book', 'margin', 'candle', 'indicators', 'company', 'random']],
  ['Risk & practice', ['sizing', 'paths', 'desk', 'kelly']],
  ['Strategy testing', ['backtest', 'hacking', 'overfit', 'pairs', 'leakage']],
  ['Options & portfolios', ['options', 'hedge', 'frontier']],
  ['Inside the market', ['maker', 'slice']],
]
const ids = groups.flatMap(([, list]) => list)
const signals = ['var(--blue)', 'var(--accent)', 'var(--lab-violet)', 'var(--orange)', 'var(--blue)']

function LabSignal() {
  return <svg className="lab-signal" viewBox="0 0 320 100" aria-hidden="true">
    <path d="M0 70H320M0 30H320M40 0V100M100 0V100M160 0V100M220 0V100M280 0V100" />
    <path pathLength="1" d="M0 70H40L62 48H100L125 76L160 30H220L245 52L280 18H320" />
    <rect x="156" y="26" width="8" height="8" /><rect x="276" y="14" width="8" height="8" />
  </svg>
}

export default function Labs() {
  const { id } = useParams()
  const lab = ids.find(k => k === id)
  if (id && !lab) return <div><h1>Lab not found</h1><Link to="/labs">Explore all labs</Link></div>
  if (lab) {
    const related = lessons.filter(l => l.lab === lab)
    return <div className="labs-page single-lab" style={{ '--lab-signal': signals[groups.findIndex(([, list]) => list.includes(lab))] } as CSSProperties}>
      <Link className="lab-return" to="/labs">← All labs</Link>
      <header className="lab-mast">
        <div><div className="eyebrow">Experiment {pad(ids.indexOf(lab) + 1)} / {ids.length}</div>
          <h1>{labNames[lab]}</h1><p>{labGoals[lab]}</p></div>
        <LabSignal />
      </header>
      <div className="panel lab-workbench"><div className="eyebrow">Simulation console</div><Lab id={lab} /></div>
      {!!related.length && <details><summary>Study this lab with a lesson ({related.length})</summary>
        {related.map(l => <p key={l.id}><Link to={lessonPath(l)}>{l.title}</Link></p>)}
      </details>}
    </div>
  }
  return <div className="labs-page labs-directory">
    <header className="lab-mast"><div><span className="eyebrow">{ids.length} experiments</span>
      <h1>Interactive labs</h1><p>Guess what will happen, move a slider and see if you were right. No real money is involved.</p></div>
      <LabSignal />
    </header>
    <section className="lab-flagship" aria-labelledby="lab-practice-title">
      <Icon name="play" size={28} />
      <div>
        <span className="eyebrow">Practice terminal</span>
        <h2 id="lab-practice-title">Paper trading simulator</h2>
        <p>Read the order book, place practice orders and review your risk in a market that moves in real time. All prices and funds are simulated.</p>
      </div>
      <Link to="/labs/simulator" className="action primary">Open simulator <Icon name="next" size={17} /></Link>
    </section>
    {groups.map(([name, list], i) => <section ref={reveal} key={name} className="lab-sector" style={{ '--lab-signal': signals[i] } as CSSProperties}>
      <header><span className="eyebrow" aria-hidden="true">Bay {pad(i + 1)}</span><h2>{name}</h2></header>
      <div className="lab-tiles">{list.map(k => <Link className="lab-tile" key={k} to={`/labs/${k}`}>
        <small aria-hidden="true">{pad(ids.indexOf(k) + 1)}</small>
        <div><strong>{labNames[k]}</strong><span>{labGoals[k]}</span></div><Icon name="next" />
      </Link>)}</div>
    </section>)}
  </div>
}
