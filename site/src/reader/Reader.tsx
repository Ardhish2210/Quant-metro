import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import { pagePassages, type Passage } from './text'
import { readPage, type Pace, type ReaderState } from './speech'
import './reader.css'

const statusText = {
  loading: 'Preparing the voice', playing: 'Reading', paused: 'Paused', finished: 'Page complete', failed: 'Reader unavailable',
}

export default function Reader() {
  const player = useRef<ReturnType<typeof readPage>>(undefined)
  const button = useRef<HTMLButtonElement>(null)
  const [passages, setPassages] = useState<Passage[]>([])
  const [index, setIndex] = useState(0)
  const [status, setStatus] = useState<ReaderState>('loading')
  const [pace, setPace] = useState<Pace>(92)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(false)
  const passage = passages[index]
  const paused = status === 'paused'
  const active = passage && (status === 'playing' || status === 'loading')

  useEffect(() => {
    const pauseForVideo = (event: Event) => {
      if (event.target instanceof HTMLVideoElement) player.current?.pause()
    }
    const pause = () => player.current?.pause()
    document.addEventListener('play', pauseForVideo, true)
    window.addEventListener('pagehide', pause)
    return () => {
      document.removeEventListener('play', pauseForVideo, true)
      window.removeEventListener('pagehide', pause)
      player.current?.stop()
    }
  }, [])

  function stop() {
    player.current?.stop()
    player.current = undefined
    setExpanded(false)
    setPassages([])
    setError('')
    button.current?.focus()
  }

  function reportFailure(reason: unknown) {
    console.error('Page narration unavailable', reason)
    setStatus('failed')
    setExpanded(true)
    setError('The local voice could not start. Check your connection and browser audio permissions, then retry.')
  }

  function start(list: Passage[], from: number, speed = pace, hold = false) {
    player.current?.stop()
    setPassages(list)
    setIndex(from)
    setError('')
    if (!list.length) {
      setStatus('failed')
      setError('No page text is ready yet. Wait for the page to load, then retry.')
      return
    }
    if (!hold) document.querySelectorAll('video').forEach(v => v.pause())
    setStatus('loading')
    try {
      player.current = readPage(list, from, speed, (state, at, reason) => {
        setIndex(at)
        if (state === 'failed') reportFailure(reason)
        else setStatus(state)
      })
      if (hold) player.current.pause()
    } catch (reason) {
      reportFailure(reason)
    }
  }

  function listen() {
    const root = document.getElementById('main')
    setExpanded(true)
    start(root ? pagePassages(root) : [], 0)
  }

  function toggle() {
    if (active) player.current?.pause()
    else if (paused) {
      document.querySelectorAll('video').forEach(v => v.pause())
      player.current?.resume()
    } else listen()
  }

  return <>
    <button className="listen" type="button" ref={button} aria-label="Listen to this page"
      title="Listen to this page" aria-expanded={expanded} aria-controls={expanded ? 'reader-panel' : undefined}
      onClick={() => passage || error ? setExpanded(!expanded) : listen()}>
      <Icon name="listen" size={18} /><span>Listen</span>
      {active && <i aria-hidden="true" />}
    </button>
    {expanded && <section id="reader-panel" className="reader" aria-label="Page reader"
      onKeyDown={event => { if (event.key === 'Escape') stop() }}>
      <header>
        <div><strong>Read aloud</strong><small>English · Female voice · On device</small></div>
        <button type="button" aria-label="Stop reading" title="Stop reading" onClick={stop}><Icon name="close" size={18} /></button>
      </header>
      {error ? <p role="alert">{error}</p> : passage && <>
        <div className="reader-status" role="status">{statusText[status]} · {index + 1} of {passages.length}</div>
        <progress aria-label="Reading progress" value={index + 1} max={passages.length} />
        <p className="reader-preview">{passage.text}</p>
        <label className="reader-jump">Read from
          <select value={index} onChange={event => start(passages, Number(event.target.value), pace, paused)}>
            {passages.map((p, i) => <option key={i} value={i}>{i + 1}. {p.heading || p.text.slice(0, 40)}</option>)}
          </select>
        </label>
      </>}
      <div className="reader-transport">
        <button type="button" disabled={!passage || !index} aria-label="Previous passage"
          onClick={() => start(passages, index - 1, pace, paused)}>←</button>
        <button type="button" className="reader-toggle" onClick={toggle}>
          <Icon name={active ? 'pause' : 'play'} size={14} />
          {active ? 'Pause' : paused ? 'Resume' : error ? 'Retry' : 'Replay'}
        </button>
        <button type="button" disabled={!passage || index + 1 >= passages.length} aria-label="Next passage"
          onClick={() => start(passages, index + 1, pace, paused)}>→</button>
        <select aria-label="Reading pace" value={pace} onChange={event => {
          const value = Number(event.target.value)
          if (value !== 80 && value !== 92 && value !== 105) return
          setPace(value)
          if (active || paused) start(passages, index, value, paused)
        }}>
          <option value={80}>Slow</option><option value={92}>Steady</option><option value={105}>Brisk</option>
        </select>
      </div>
      <small>Reads the page as it was when you started. Skips private notes, editors and controls.</small>
    </section>}
  </>
}
