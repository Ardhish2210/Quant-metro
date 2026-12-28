import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import MiniSearch from 'minisearch'
import { labGoals, lessonPath, missionPath, phasePath } from '../../content/course'
import { lessons, phases } from '../../content/lessons'
import { labNames, type LabId } from '../../content/model'
import { strategies } from '../../content/strategies'
import { books, formulas, glossary, quotes, resources } from '../../content/reference'
import Icon from '../components/Icon'

const index = new MiniSearch({
  fields: ['title', 'kind', 'body'], storeFields: ['title', 'kind', 'url'],
  searchOptions: { boost: { title: 5 }, prefix: true, fuzzy: term => term.length >= 6 ? .15 : false, combineWith: 'AND' },
})
const entries: { title: string; body: string; kind: string; url: string }[] = []
function add(kind: string, title: string, url: string, body: string) {
  entries.push({ title, body, kind, url })
}
phases.forEach((phase, i) => {
  add('Phase', phase.title, phasePath(i), phase.summary)
  add('Video', `Phase ${i} recap: ${phase.title}`, `/videos/${i}`,
    `Animated video with captions ${phase.lessons.map(l => l.title).join(' ')}`)
  add('Mission', `Phase ${i}: ${phase.title}`, missionPath(i), phase.mission.task)
})
for (const l of lessons) add('Lesson', l.title, lessonPath(l),
  [l.hook, l.story, ...l.explain, ...(l.words ?? []).flat(), ...(l.steps ?? []).flat(), l.formula, ...(l.walkthrough ?? []),
    l.example, l.trap, l.realLife, ...(l.recap ?? []), l.deeper, l.recall, l.reading[0]].join(' '))
for (const s of strategies) add('Strategy', s.title, `/strategies/${s.id}`, [s.family, s.idea, s.story, ...s.why, ...s.steps.flat(), s.failure, s.costs, s.mistake].join(' '))
for (const [id, title] of Object.entries(labNames)) add('Lab', title, `/labs/${id}`, labGoals[id as LabId])
for (const [kind, data] of Object.entries({ glossary, formulas, books, resources })) {
  for (const [title, ...body] of data) add(kind, title, `/reference/${kind}?q=${encodeURIComponent(title)}`, body.join(' '))
}
for (const q of quotes) add('Source', q.term, `/reference/sources?q=${encodeURIComponent(q.term)}`, `${q.title} ${q.author} ${q.text}`)
add('Practice', 'Review flashcards', '/cards', 'Recall glossary terms')
add('Videos', 'Video library', '/videos', 'Animated phase summaries course films chapters captions transcripts')
add('Lab', 'Paper trading simulator', '/labs/simulator', 'Real-time paper trading synthetic market order book risk practice')
add('Progress', 'Study notes and backups', '/progress', 'Import export progress')
index.addAll(entries.map((entry, id) => ({ ...entry, id })))

export default function Search({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const hits = query.trim() ? index.search(query.trim()).slice(0, 30) : [
    entries.find(e => e.url === '/learn/spread')!, entries.find(e => e.url === '/labs/backtest')!,
    entries.find(e => e.url === '/labs/simulator')!, entries.find(e => e.url === '/cards')!,
  ]
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} onCancel={close} aria-label="Search course" className="course-search"
    onClick={e => { if (e.target === e.currentTarget) close() }}>
    <div>
      <form onSubmit={e => {
        e.preventDefault()
        if (hits.length) { navigate(hits[0].url); close() }
      }}>
        <Icon name="search" />
        <input autoFocus type="search" value={query} onChange={e => setQuery(e.target.value)}
          aria-label="Search lessons, strategies and more" placeholder="Search lessons, strategies and more" />
        <button onClick={close} type="button" aria-label="Close search"><Icon name="close" /></button>
      </form>
      <div className="results">
        <div className="eyebrow" role="status">{!query.trim() ? 'Quick links' : hits.length ? 'Top results' : 'No matching results'}</div>
        {hits.map(({ kind, title, url }) => <Link key={`${kind}-${url}`} to={url} onClick={close}>
          <span>{title}</span><small>{kind}</small>
        </Link>)}
      </div>
    </div>
  </dialog>
}
