import { useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { lessonPath, lines, pad, phases } from '../../../content/course'
import { filmScripts } from '../../../content/filmScripts'
import films from '../../../content/films.json'
import Icon from '../Icon'
import './recap.css'

function time(seconds: number) {
  return `${Math.floor(seconds / 60)}:${pad(Math.floor(seconds % 60))}`
}

type Props = { phase: number; mode?: 'card' | 'embedded' | 'player' }

export default function Recap({ phase, mode = 'embedded' }: Props) {
  const course = phases[phase]
  const { duration, chapters } = films[phase]
  const player = useRef<HTMLVideoElement>(null)
  const [current, setCurrent] = useState(0)
  const [error, setError] = useState('')
  const path = `${import.meta.env.BASE_URL}films/phase-${phase}`
  const card = mode === 'card'
  const standalone = mode === 'player'
  const title = `Phase ${phase}: ${course.title}`

  function jump(index: number) {
    const video = player.current!
    video.currentTime = chapters[index].start
    setCurrent(index)
    void video.play().catch((reason: unknown) => {
      if (reason instanceof DOMException && reason.name === 'AbortError') return
      setError('Could not start this chapter. Try the video controls or read the transcript.')
    })
  }

  return <section className={`recap recap-${mode}`} style={{ '--film-line': lines[phase] } as CSSProperties}
    aria-label={`Video recap: ${title}`}>
    <div className="recap-heading">
      <div className="eyebrow"><Icon name="video" size={17} /> Phase {pad(phase)} · {card ? 'Recap' : 'Animated recap'}</div>
      <span>{time(duration)} · {chapters.length} topics</span>
    </div>
    {!standalone && <h2>{course.title}</h2>}
    <video ref={player} controls playsInline preload="none" width="1280" height="720"
      aria-label={`${title} animated summary`} poster={`${path}.jpg`} src={`${path}.mp4`}
      onPlay={event => {
        setError('')
        for (const video of document.querySelectorAll('video')) {
          if (video !== event.currentTarget && !video.paused) video.pause()
        }
      }}
      onTimeUpdate={event => {
        const at = event.currentTarget.currentTime
        setCurrent(Math.max(0, chapters.findLastIndex(c => c.start <= at)))
      }}
      onError={() => setError('Video unavailable. You can still read the transcript.')}>
      <track kind="captions" label="English" srcLang="en" src={`${path}.vtt`} />
    </video>
    {error && <p role="alert">{error}</p>}
    {card ? <Link className="recap-full" to={`/videos/${phase}`}>Chapters &amp; transcript <Icon name="next" size={16} /></Link> : <>
      <div className="recap-tools">
        <span>English narration · CC</span>
        <a href={`${path}.mp4`} download>Download MP4</a>
        <Link to="/videos">All videos →</Link>
      </div>
      <details className="recap-chapters" open={standalone}>
        <summary>Jump to a topic</summary>
        <ol>
          {chapters.map((chapter, i) => <li key={chapter.id}>
            <button type="button" aria-current={current === i ? 'step' : undefined} onClick={() => jump(i)}>
              <span>{time(chapter.start)}</span>{course.lessons[i].title}
            </button>
            <Link to={lessonPath(chapter)} aria-label={`Read lesson: ${course.lessons[i].title}`}>Read lesson</Link>
          </li>)}
        </ol>
      </details>
      <details className="recap-transcript" data-reader-skip={standalone ? undefined : ''}>
        <summary>Video transcript</summary>
        {chapters.map(({ id }, i) => <section key={id}>
          <h3>{course.lessons[i].title}</h3><p>{filmScripts[id]}</p>
        </section>)}
      </details>
    </>}
  </section>
}
