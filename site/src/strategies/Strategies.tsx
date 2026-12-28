import { useState, type CSSProperties } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { strategies, type Strategy } from '../../content/strategies'
import Icon from '../components/Icon'
import PythonCell from '../components/PythonCell'
import ScenePlayer from '../components/scene/Scene'
import { burst } from '../motion/burst'
import { reveal } from '../motion/reveal'
import Backtest from '../engine/Backtest'
import './strategies.css'

const fields = ['family', 'difficulty', 'data', 'period'] as const
const labels = { family: 'Family', difficulty: 'Difficulty', data: 'Data', period: 'Holding period' }
const families = [...new Set(strategies.map(s => s.family))]
const colours = ['var(--accent)', 'var(--cyan)', 'var(--copper)', 'var(--violet)']

const familyStyle = (family: string) => ({ '--route': colours[families.indexOf(family) % colours.length] } as CSSProperties)

// A small drawing of how each family tries to earn.
const shapes: Record<string, string> = {
  'Trend following': 'M3 31L14 25L22 28L36 15L44 19L61 4',
  Breakout: 'M3 28L10 21L18 28L26 21L34 27L40 21L61 4',
  Momentum: 'M3 32Q38 31 61 4',
  'Mean reversion': 'M3 18Q10 -2 18 18T33 18T48 18T61 12',
  'Statistical arbitrage': 'M3 13Q18 0 32 13T61 13M3 23Q18 36 32 23T61 23',
  Carry: 'M3 32H13V26H25V20H37V14H49V8H61',
  Volatility: 'M3 18L10 15L16 21L24 11L32 26L42 5L52 32L61 7',
  Factor: 'M7 33V25M19 33V20M31 33V15M43 33V10M55 33V4',
  'Event and calendar': 'M3 27H28V9L37 12L47 6L61 8',
  Portfolio: 'M3 5Q24 5 35 18H61M3 31Q24 31 35 18M3 18H35',
  'Market making': 'M3 8H61M3 28H61M12 28V8M27 8V28M42 28V8M55 8V28',
  'Machine learning': 'M32 3V11L15 21L7 33M15 21L24 33M32 11L49 21L40 33M49 21L57 33',
}
function Shape({ family }: { family: string }) {
  return <svg className="st-shape" viewBox="0 0 64 36" aria-hidden="true"><path pathLength="1" d={shapes[family]} /></svg>
}

function Library() {
  const [params, setParams] = useSearchParams()
  const visible = strategies.filter(s => fields.every(k => !params.get(k) || params.get(k) === s[k])
    && (!params.has('build') || s.build))
  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return <>
    <header className="st-mast">
      <div className="eyebrow">{families.length} families · {strategies.filter(s => s.build).length} full backtests</div>
      <h1>Strategy library</h1>
      <p>Pick a rule, change one input and see where the idea breaks.</p>
      <Shape family="Statistical arbitrage" />
    </header>
    <section className="panel st-filter-panel" aria-label="Filter strategies">
      <div className="st-filters">
        {fields.map(k => <label key={k}>{labels[k]}
          <select value={params.get(k) || ''} onChange={e => update(k, e.target.value)}>
            <option value="">All</option>
            {[...new Set(strategies.map(s => s[k]))].map(v => <option key={v}>{v}</option>)}
          </select>
        </label>)}
      </div>
      <div className="st-tools">
        <label><input type="checkbox" checked={params.has('build')}
          onChange={e => update('build', e.target.checked ? '1' : '')}/> Full backtests only</label>
        <strong role="status">{visible.length} of {strategies.length} strategies</strong>
        <button onClick={() => setParams({}, { replace: true })}>Reset filters</button>
      </div>
      {!visible.length && <p>No strategies match. Try removing a filter.</p>}
    </section>
    {families.map((family, index) => {
      const group = visible.filter(s => s.family === family)
      return group.length > 0 && <section ref={reveal} key={family} className="st-line" style={familyStyle(family)}>
        <header><span aria-hidden="true">{String(index + 1).padStart(2, '0')} / {families.length}</span><h2>{family}</h2><Shape family={family} /></header>
        <div className="st-entries">{group.map(s => <Link key={s.id} className="st-stop" to={{ pathname: `/strategies/${s.id}`, search: params.toString() }}>
          <div>
            <strong>{s.title}</strong>{s.build && <small>Backtest</small>}
            <div className="muted">{s.idea}</div>
          </div>
          <div>{s.difficulty} · {s.period}<div className="muted">{s.data}</div></div>
          <span aria-hidden="true">→</span>
        </Link>)}</div>
      </section>
    })}
  </>
}

const fmt = (n: number) => Number(n.toFixed(3)).toString()

function Experiment({ experiment: e }: Pick<Strategy, 'experiment'>) {
  const [x, setX] = useState(e.start)
  const [sample, setSample] = useState<number>()
  const values = Array.from({ length: e.max - e.min + 1 }, (_, i) => e.calculate(e.min + i))
  const low = Math.min(...values)
  const high = Math.max(...values)
  const px = (n: number) => 66 + 274 * (n - e.min) / (e.max - e.min)
  const py = (n: number) => 145 - 128 * (n - low) / (high - low)
  const y = e.calculate(x)
  const change = y - e.calculate(e.start)
  const ticks = [high, low < 0 && high > 0 ? 0 : (low + high) / 2, low]
  return <section className="panel st-experiment">
    <div className="eyebrow">Simulated data · One input at a time</div>
    <h2>Try the formula</h2>
    <div className="st-sim">
      <svg viewBox="0 0 360 178" role="img" aria-label={`${e.output} against ${e.input}. Range ${fmt(low)} to ${fmt(high)}.`}>
        {ticks.map(t => <g key={t}>
          <text x="59" y={py(t) + 4} textAnchor="end">{fmt(t)}</text>
          <line x1="66" x2="340" y1={py(t)} y2={py(t)} stroke={t === 0 ? 'currentColor' : 'var(--border)'}/>
        </g>)}
        {[e.min, Math.round((e.max + e.min) / 2), e.max].map(t =>
          <text key={t} x={px(t)} y="169" textAnchor="middle">{t}</text>)}
        <polyline pathLength="1" fill="none" stroke="var(--accent)" strokeWidth="3"
          points={values.map((v, i) => `${px(i + e.min)},${py(v)}`).join(' ')}/>
        <path d={`M66 ${py(y)} H${px(x)} V145`} fill="none" stroke="currentColor" strokeDasharray="4 3"/>
        <circle cx={px(x)} cy={py(y)} r="6" stroke="var(--bg)" strokeWidth="2" fill="currentColor"/>
      </svg>
      <div>
        <output htmlFor="st-input">{e.output}: <b>{fmt(y)}</b>
          <span className="muted">
            {change !== 0 && <strong style={{color: change > 0 ? 'var(--blue)' : 'var(--orange)'}}>{change > 0 ? '↑' : '↓'} </strong>}
            {fmt(change)} vs starting value
          </span>
        </output>
        <label htmlFor="st-input">{e.input}: <b>{x}</b></label>
        <input id="st-input" type="range" min={e.min} max={e.max} value={x}
          onChange={event => setX(event.target.valueAsNumber)}/>
        <div className="st-tools">
          <button onClick={() => setX(e.start)}>Reset to {e.start}</button>
          <button className="primary" onClick={() => setSample(x)}>Python at x = {x}</button>
        </div>
      </div>
    </div>
    {sample !== undefined && <>
      <h3>Python · x = {sample}</h3>
      <p>Compare the result with {fmt(e.calculate(sample))}. Loading a new input replaces your edits.</p>
      <PythonCell key={sample} code={`# ${e.input}\nx = ${sample}\n${e.python}`}/>
    </>}
  </section>
}

function Check({ check: [prompt, correct, other, why] }: Pick<Strategy, 'check'>) {
  const [answer, choose] = useState<string>()
  const choices = prompt.length % 2 ? [correct, other] : [other, correct]
  const state = (choice: string) => choice !== answer ? undefined : choice === correct ? 'right' : 'wrong'
  return <section ref={reveal} className="panel">
    <h2>Quick check</h2>
    <p>{prompt}</p>
    <div className="st-tools">
      {choices.map(choice => <button key={choice} className="st-choice" aria-pressed={answer === choice} data-state={state(choice)}
        onClick={event => { choose(choice); if (choice === correct) burst(event.currentTarget, 18) }}>
        {answer === choice && <Icon name={choice === correct ? 'check' : 'cross'} size={18} />}{choice}</button>)}
    </div>
    <div role="status">{answer && <p><strong>{answer === correct ? 'Correct.' : 'Not quite.'}</strong> {why}</p>}</div>
  </section>
}

function Detail({ strategy: s }: { strategy: Strategy }) {
  return <article className="st-detail" style={familyStyle(s.family)}>
    <header className="st-hero">
      <Shape family={s.family} />
      <div className="eyebrow">{s.family} · {s.difficulty}</div>
      <h1>{s.title}</h1>
      <p>{s.idea}</p>
      <div className="muted">Holding period: {s.period} · Data: {s.data}</div>
    </header>
    <div className="st-two">
      {s.story && <section className="st-story"><h2>Picture this</h2><p>{s.story}</p></section>}
      <section>
        <h2>Why might it work?</h2>
        {s.why.map(text => <p key={text}>{text}</p>)}
      </section>
    </div>
    {s.scene && <ScenePlayer scene={s.scene} title="Watch one trade" />}
    <section>
      <h2>The rules</h2>
      <ol className="st-rules">{s.steps.map(([title, text]) => <li ref={reveal} key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
      <p className="muted">{s.period === 'Intraday'
        ? 'Unless a rule says otherwise, act on the next bar.'
        : 'Unless a rule says otherwise, decide after the close and trade at the next open.'} You will not always get the price you saw when you decided.</p>
    </section>
    <section ref={reveal}>
      <h2>The sum behind it</h2>
      <p className="st-formula">{s.formula}</p>
      {s.formulaWords && <p><strong>In words:</strong> {s.formulaWords}</p>}
      {s.walkthrough && <><h3>Work it out</h3>
        <ol className="st-walk">{s.walkthrough.map(line => <li key={line}>{line}</li>)}</ol></>}
    </section>
    <Experiment experiment={s.experiment}/>
    {s.build && <section className="panel"><h2>Test it on past prices</h2><Backtest build={s.build}/></section>}
    <section ref={reveal} className="st-limits">
      <div><h2>When it fails</h2><p>{s.failure}</p></div>
      <div><h2>What it costs</h2><p>{s.costs}</p></div>
      <div><h2>Common mistake</h2><p>{s.mistake}</p></div>
    </section>
    <Check check={s.check}/>
    <section>
      <h2>Read more</h2>
      <a href={`https://en.wikipedia.org/wiki/${s.source}`}>Wikipedia · {s.source.replaceAll('_', ' ')}</a>
      <p className="muted">This link explains the idea. The rules and numbers on this page are made up for teaching. They do not show that the strategy makes money, and they are not advice.</p>
    </section>
  </article>
}

export default function Strategies() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const strategy = strategies.find(s => s.id === id)
  return <div className="st-page">
    {!id ? <Library/> : <>
      <Link className="st-return" to={{ pathname: '/strategies', search: params.toString() }}>← Strategy library</Link>
      {strategy ? <Detail key={id} strategy={strategy}/> : <h1>Strategy not found</h1>}
    </>}
  </div>
}
