import { useRef, useState, type CSSProperties } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { books, formulas, glossary, quotes, resources } from '../../content/reference'
import { ratePeriod, rates, rateSource } from '../../content/rates'
import { lessonPath, lessons, lines, missionPath, pad, phasePath, phases } from '../../content/course'
import { burst } from '../motion/burst'
import Count from '../motion/Count'
import { reveal } from '../motion/reveal'
import { current, decode, save, score, streak, today, useProgress } from '../store/progress'
import type { Progress as Snapshot } from '../store/progress'
import './study.css'

const tabs = {
  glossary: 'Glossary', formulas: 'Formulas', books: 'Books',
  resources: 'Resources', sources: 'Sources & licences',
}
const entries = {
  glossary, formulas, books, resources,
  sources: [
    ['European Central Bank ECB USD per EUR euro reference rates', ratePeriod, '2026-12-27', rateSource],
    ...quotes.map(q => Object.values(q)),
  ],
}
const math = formulas.map(([, expression]) => katex.renderToString(expression, { throwOnError: false }))
const normalise = (text: string) => text.toLowerCase().normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/[–—-]/g, ' ').replace(/[’']/g, '')

function Source({ index }: { index: number }) {
  if (!index) return <article className="panel">
    <span className="eyebrow">Real data · {rates.length} observations</span>
    <h3><a href={rateSource}>European Central Bank · Euro reference rates</a></h3>
    <p>{ratePeriod} · How many US dollars one euro was worth each day, oldest day first. The numbers are exactly
      as published, with no gaps filled in. They are official reference values, not prices you could trade at.</p>
    <a href="https://www.ecb.europa.eu/services/disclaimer/html/index.en.html">ECB reuse terms</a>
    {' · '}Accessed 2026-12-27
  </article>
  const q = quotes[index - 1]
  return <figure className="panel">
    <span className="eyebrow">Quotation · {q.term}</span>
    <blockquote cite={q.url}>{q.text}</blockquote>
    <figcaption>
      <cite><a href={q.url}>{q.title}</a></cite> · {q.author}<br />
      <a href={q.licenceUrl}>{q.licence}</a> · Accessed {q.date}
    </figcaption>
  </figure>
}

export function Reference() {
  const { section } = useParams()
  const active = section && Object.hasOwn(tabs, section) ? section as keyof typeof tabs : 'glossary'
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const search = (q: string) => setParams(q ? { q } : {}, { replace: true, preventScrollReset: true })
  const results = entries[active].map((row, i) => ({ row, i }))
    .filter(({ row }) => normalise(row.join(' ')).includes(normalise(query.trim())))
  const letters = [...new Set(results.map(({ row }) => row[0][0]))]
  return <div className="study study-reference">
    <header className="st-between">
      <div><span className="eyebrow">Study room</span><h1>Reference</h1></div>
      <Link className="action" to="/cards">Practise flashcards →</Link>
    </header>
    <nav className="st-tabs" aria-label="Reference sections">
      {Object.entries(tabs).map(([key, label]) =>
        <Link key={key} aria-current={active === key ? 'page' : undefined}
          to={`/reference/${key}${query ? `?q=${encodeURIComponent(query)}` : ''}`}>{label}</Link>)}
    </nav>
    <div className="st-between st-index">
      <h2>{tabs[active]}</h2>
      <div className="st-search">
        <input type="search" aria-label={`Search ${tabs[active]}`} placeholder={`Search ${tabs[active].toLowerCase()}`}
          value={query} onChange={e => search(e.target.value)} />
        <span role="status">{results.length} / {entries[active].length}</span>
      </div>
    </div>
    {!results.length ? <div className="panel st-between">No matches in this section.
      <button onClick={() => search('')}>Clear search</button></div> : <>
      {active === 'glossary' && <nav aria-label="Jump to letter" className="st-letters">
        {letters.map(letter => <Link key={letter} to={{ search: params.toString(), hash: `#terms-${letter}` }}>{letter}</Link>)}
      </nav>}
      {active === 'books' && <p>Read the first 12 in order, or pick an extra one by topic. Each link searches WorldCat, a library catalogue, so you can find a copy.</p>}
      {active === 'resources' && <p>These sites teach more on each topic. Some need an account, and some charge for extras.</p>}
      {active === 'sources' && <p>Each block below has its own licence, which covers only that block. We link to books and other sites. We do not copy them.</p>}
      <div className={`st-list st-${active}`}>
        {results.map(({ row: [title, value, detail], i }, n) => {
          if (active === 'sources') return <Source key={i} index={i} />
          if (active === 'glossary') {
            const first = results[n - 1]?.row[0][0] !== title[0]
            return <article ref={reveal} key={title} id={first ? `terms-${title[0]}` : undefined} tabIndex={first ? -1 : undefined}>
              <span aria-hidden="true">{first && title[0]}</span><h3>{title}</h3><p>{value}</p>
            </article>
          }
          if (active === 'formulas') return <article ref={reveal} key={title} className="panel">
            <h3>{title}</h3>
            <div className="st-math" tabIndex={0} role="region" aria-label={`${title} formula`}
              dangerouslySetInnerHTML={{ __html: math[i] }} />
            <p>{detail}</p>
          </article>
          return <article key={title}>
            <span className="eyebrow">{active === 'books' && (i < 12 ? 'Core ' : 'Extra ')}{pad(i + 1)}</span>
            <h3><a href={value}>{title} ↗</a></h3><p>{detail}</p>
          </article>
        })}
      </div>
    </>}
  </div>
}

function download(data: Snapshot) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  link.download = 'quant-metro-progress-v1.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

function Backup({ data }: { data: Snapshot }) {
  const [pending, setPending] = useState<Snapshot>()
  const [message, setMessage] = useState('')
  async function load(file: File) {
    setMessage('Reading backup…')
    setPending(undefined)
    try {
      setPending(decode(await file.text()))
      setMessage('')
    } catch {
      setMessage('Could not read this file as a Quant Metro v1 progress backup. Nothing changed.')
    }
  }
  return <section className="panel st-copy">
    <h2>Back up your progress</h2>
    <p>Your progress is saved only in this browser. Export it before you clear your browser data or change devices.
      Keep the file private, because it includes your notes.</p>
    <div className="st-controls">
      <button onClick={() => download(data)}>Export progress</button>
      <label>Import progress
        <input type="file" accept=".json,application/json" disabled={message === 'Reading backup…'}
          onChange={e => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) void load(file)
          }} />
      </label>
    </div>
    <div role="status">{message}</div>
    {pending && <div className="st-confirm">
      <h3>Replace local progress?</h3>
      <p>This backup contains {pending.done.length} completed lessons, {score(pending)} points and {Object.keys(pending.notes).length} notes.
        It will replace everything you have here: progress, notes, cards and settings. You cannot undo this.</p>
      <div className="st-controls">
        <button onClick={() => setPending(undefined)}>Cancel</button>
        <button onClick={() => {
          save(pending, false, true)
          setPending(undefined)
          setMessage(useProgress.getState().warning || 'Progress imported and saved in this browser.')
        }}>Confirm and replace progress</button>
      </div>
    </div>}
    <p><strong>Your paper trades have their own backup.</strong> Open the <Link to="/labs/desk">paper trading desk</Link> and
      export them there. Load that file on the desk too, not here.</p>
    <p>The <Link to="/labs/simulator">practice terminal</Link> is separate. Export its transaction and journal report before closing the tab.
      That report is for review, not for restoring the session.</p>
  </section>
}

function Ring({ share }: { share: number }) {
  return <svg className="st-ring" viewBox="0 0 120 120" role="img" aria-label={`${Math.round(share * 100)}% of the lessons done`}>
    <circle cx="60" cy="60" r="50" /><circle cx="60" cy="60" r="50" pathLength="1" style={{ strokeDashoffset: 1 - share }} />
    <text x="60" y="69" textAnchor="middle">{Math.round(share * 100)}%</text>
  </svg>
}

export function Progress() {
  const data = useProgress(s => s.data)
  const next = current(data)
  const notes = Object.entries(data.notes).filter(([, text]) => text.trim())
  return <div className="study study-progress">
    <header className="st-between">
      <div><span className="eyebrow">Your journey · This browser</span><h1>Progress</h1></div>
      <Link className="action" to="/cards">Review flashcards →</Link>
    </header>
    <section className="panel st-telemetry">
      <div className="st-top">
        <Ring share={data.done.length / lessons.length} />
        <div className="st-stats">
          <div><strong><Count from={0} value={data.done.length} />/{lessons.length}</strong>Lessons complete</div>
          <div><strong><Count from={0} value={data.days.length} /></strong>Days you studied</div>
          <div><strong><Count from={0} value={streak(data.days)} /></strong>Day streak</div>
          <div><strong><Count from={0} value={score(data)} /></strong>Points</div>
        </div>
      </div>
      <details><summary>How days and points work</summary>
        <p>You can rest for one day and keep your streak. Rest days do not add to it.</p>
        <p>Lessons: {data.done.length} × 10 · Checks passed: {data.passed.length} × 5 · Missions: {data.missions.length} × 20
          {' · '}Days you reviewed your journal: {data.reviews.length} × 5 · Days you followed your plan: {data.discipline.length} × 5.
          You never earn points for profit or for trading more.</p>
      </details>
    </section>
    <div className="st-between"><h2>By phase</h2>
      <Link to={lessonPath(next)}>{data.done.includes(next.id) ? 'Revisit' : 'Study'}: {next.title} →</Link>
    </div>
    <div className="st-phases">
      {phases.map((phase, i) => {
        const count = phase.lessons.filter(l => data.done.includes(l.id)).length
        const mission = data.missions.includes(i)
        return <details key={i} ref={reveal} style={{ '--route': lines[i], '--share': count / phase.lessons.length } as CSSProperties}>
          <summary>
            <span className="st-line" style={{ background: lines[i] }}>{pad(i)}</span>
            <strong>{phase.title}</strong>
            <span>{count}/{phase.lessons.length} lessons · Mission {mission ? 'complete' : 'open'}</span>
          </summary>
          <Link to={phasePath(i)}>Phase overview →</Link>
          {phase.lessons.map(l => <div className="st-between" key={l.id}>
            <Link to={lessonPath(l)}>{l.title}</Link>
            <span>{data.done.includes(l.id) ? 'Complete' : 'Open'} · {data.passed.includes(l.id) ? 'Check passed' : 'Check pending'}</span>
          </div>)}
          <Link to={missionPath(i)}>{mission ? 'Review' : 'Open'} phase {i} mission →</Link>
        </details>
      })}
    </div>
    <section className="panel">
      <h2>Notes ({notes.length})</h2>
      {!notes.length && <p>Write a note in a <Link to={lessonPath(next)}>lesson</Link> or mission to see it here.</p>}
      {notes.map(([id, text]) => {
        const lesson = lessons.find(l => l.id === id)
        const phase = Number(id.slice('mission-'.length))
        return <article className="st-note" key={id}>
          <Link to={lesson ? lessonPath(lesson) : missionPath(phase)}>
            {lesson?.title ?? `Phase ${phase} mission · ${phases[phase].title}`} →
          </Link>
          <p>{text}</p>
        </article>
      })}
    </section>
    <Backup data={data} />
  </div>
}

function dayLabel(day: number) {
  return Math.abs(day) <= 100000000
    ? new Date(day * 86400000).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })
    : 'a future date'
}

export function Cards() {
  const cards = useProgress(s => s.data.cards)
  const [revealed, setRevealed] = useState(false)
  const [notice, setNotice] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const now = today()
  const due = glossary.filter(([term]) => (cards[term] ?? now) <= now)
    .sort(([a], [b]) => (cards[a] ?? Infinity) - (cards[b] ?? Infinity))
  const [term, definition] = due[0] ?? []
  const next = Math.min(...Object.values(cards).filter(day => day > now))
  function rate(days: number, button: Element) {
    if (days > 1) burst(button, 12)
    const date = today() + days
    save({ cards: { ...cards, [term]: date } }, true)
    setNotice(`${term} returns on ${dayLabel(date)}.`)
    setRevealed(false)
    heading.current?.focus()
  }
  return <div className="study st-narrow study-cards">
    <header className="st-between">
      <div><span className="eyebrow">Glossary practice</span><h1>Flashcards</h1></div>
      <Link to="/progress">Your progress →</Link>
    </header>
    <div className="st-between st-deck-status">
      <strong>{due.length} ready now</strong>
      <span>{glossary.length - due.length} scheduled · {glossary.length} total</span>
    </div>
    <section key={`${term}-${revealed}`} className="panel st-card" data-side={revealed ? 'back' : 'front'}>
      <span className="eyebrow">{!term ? 'Deck complete' : cards[term] ? 'Review' : 'New term'}</span>
      <h2 ref={heading} tabIndex={-1}>{term ?? 'All caught up'}</h2>
      {!term ? <p>Next review: {dayLabel(next)}.</p> : revealed ? <>
        <p>{definition}</p>
        <div className="st-controls">
          <button autoFocus onClick={event => rate(1, event.currentTarget)}>Hard · Tomorrow</button>
          <button onClick={event => rate(7, event.currentTarget)}>Easy · In 7 days</button>
        </div>
      </> : <>
        <p className="muted">Say what it means in your own words first. Then check.</p>
        <button className="primary" onClick={() => setRevealed(true)}>Show answer</button>
      </>}
    </section>
    <div role="status">{notice}</div>
    <p>Cards you have seen before come first, then new ones. You can stop at any time and come back later, or <Link to="/reference">browse the glossary</Link>.</p>
  </div>
}

export function About() {
  return <div className="study st-narrow st-copy study-about">
    <header><span className="eyebrow">About</span><h1>Quant Metro</h1>
      <p>Learn how markets work, test your own ideas and practise with pretend money.
        Follow the <Link to="/">metro map</Link> in order, or get on at any station.</p>
    </header>
    <section className="panel">
      <h2>Education only</h2>
      <p>Nothing here tells you what to buy or sell. The site is not connected to any broker.
        Tests on past prices can look better than real trading. No result here promises you a profit.</p>
      <p><strong>No real money before Phase 6.</strong> Even then, the <Link to={phasePath(6)}>readiness checklist</Link> is
        practice. It is not permission to trade. You can lose money.</p>
    </section>
    <section>
      <h2>Practice and Buff</h2>
      <p>The <Link to="/labs/simulator">trading terminal</Link> simulates prices, fills and fees. It never sends a real order.
        Closing the tab ends that practice session.</p>
      <p>Buff looks up course material locally and uses built-in explanations in English and Hindi.
        Some answers point to English lessons. Follow the links to check the source.
        In Practice, Buff can read the simulated account and latest order but not your journal.
        Your conversation is not saved after a reload.</p>
    </section>
    <section>
      <h2>Listen and watch</h2>
      <p>Choose Listen in the top bar to hear the page in English. The female voice runs on your device
        with <a href="./reader/NOTICE">SVOX Pico</a>. Pause, pick a passage or change the reading pace.
        The reader skips private notes and code editors.</p>
      <p>Each phase ends with an animated recap. The <Link to="/videos">video library</Link> collects all nine,
        with English captions, transcripts and chapter links. The films use the course illustrations and an
        AI narration generated with <a href="https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX">Kokoro</a>.</p>
    </section>
    <section>
      <h2>Your privacy</h2>
      <p>You need no account, and nobody tracks you. Your progress, settings and notes stay in this browser. Files you open here
        are never sent anywhere. Clearing your browser data can erase your work, so <Link to="/progress">export a backup</Link> first.</p>
      <p>Other sites have their own privacy rules. Do not type private things in the search boxes, because they show up in the page address.</p>
      <p>Python runs inside your browser. Some libraries, such as pandas, are downloaded from jsDelivr when you use them.
        Run only code that you understand. Your code changes are not saved when you leave the page.</p>
    </section>
    <section>
      <h2>Data and credits</h2>
      <p>The labs use made-up prices, your own files, or real exchange rates from the European Central Bank (ECB)
        ({ratePeriod}). The ECB gives one price per working day, not every trade.</p>
      <p>See <Link to="/reference/sources">sources and licences</Link> for the data and quotations from the CFTC and QuantEcon.</p>
      <p>The charts and pictures were drawn for this site, with help from <a href="https://d3js.org/">D3</a>.
        Python in the browser uses <a href="https://pyodide.org/">Pyodide</a>.</p>
    </section>
  </div>
}
