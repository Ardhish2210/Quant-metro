import { useEffect, useRef, useState } from 'react'
import { useInView } from 'motion/react'
import type { Scene } from '../../../content/model'
import { useStill } from '../../motion/still'
import Icon from '../Icon'
import Stage from './Stage'
import './scene.css'

// Long enough to read the caption and watch the picture settle.
const pause = (say: string) => 2400 + say.length * 48

export default function ScenePlayer({ scene, title = 'Watch it happen' }: { scene: Scene; title?: string }) {
  const still = useStill()
  const root = useRef<HTMLElement>(null)
  const visible = useInView(root, { amount: .35 })
  const [at, setAt] = useState(0)
  const [playback, setPlayback] = useState<'auto' | 'paused' | 'full' | 'still'>('auto')
  const playing = still ? playback === 'still' : playback === 'auto' || playback === 'full'
  const last = scene.frames.length - 1
  const running = playing && visible
  const { say } = scene.frames[at]

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => at === last ? setPlayback('paused') : setAt(at + 1), pause(say))
    return () => clearTimeout(timer)
  }, [running, at, last, say])

  function jump(index: number) {
    setPlayback('paused')
    setAt(index)
  }
  function toggle() {
    if (!playing && at === last) setAt(0)
    setPlayback(playing ? 'paused' : still ? 'still' : 'full')
  }

  return <section ref={root} className="scene panel" aria-label={title}>
    <header>
      <h2>{title}</h2>
      <div className="scene-tools">
        <button disabled={at === 0} onClick={() => jump(at - 1)} aria-label="Previous step">←</button>
        <button className="scene-play" onClick={toggle}>
          <Icon name={playing ? 'pause' : at === last ? 'replay' : 'play'} size={17} />
          {playing ? 'Pause' : at === last ? 'Replay' : 'Play'}
        </button>
        <button disabled={at === last} onClick={() => jump(at + 1)} aria-label="Next step">→</button>
      </div>
    </header>
    <div className="scene-body">
      <div className="stage" role="img" aria-label={`Step ${at + 1} of ${last + 1}: ${say}`}>
        <Stage scene={scene} at={at} started={visible || at > 0} />
      </div>
      <ol className="scene-steps">
        {scene.frames.map((frame, i) => <li key={frame.say}>
          <button aria-current={i === at ? 'step' : undefined} data-past={i < at || undefined} onClick={() => jump(i)}>
            <span aria-hidden="true">{i + 1}</span>{frame.say}
            {i === at && running && <i key={at} aria-hidden="true" style={{ animationDuration: `${pause(say)}ms` }} />}
          </button>
        </li>)}
      </ol>
    </div>
  </section>
}
