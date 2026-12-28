import { useRef, useState, type MouseEvent } from 'react'
import type { Lesson } from '../../../content/model'
import { burst } from '../../motion/burst'
import { reveal } from '../../motion/reveal'
import { mark, save, useProgress } from '../../store/progress'
import Icon from '../Icon'

export function QuickCheck({ lesson }: { lesson: Lesson }) {
  const passed = useProgress(s => s.data.passed.includes(lesson.id))
  const [order] = useState(() => lesson.quiz.map(([, answer, other]) =>
    Math.random() < 0.5 ? [answer, other] : [other, answer]))
  const [answers, setAnswers] = useState<string[]>([])
  const lamps = useRef<HTMLDivElement>(null)
  const state = (i: number) => !answers[i] ? undefined : answers[i] === lesson.quiz[i][1] ? 'right' : 'wrong'
  const score = lesson.quiz.filter((_, i) => state(i) === 'right').length

  function choose(index: number, choice: string, event: MouseEvent) {
    const next = [...answers]
    next[index] = choice
    setAnswers(next)
    if (choice !== lesson.quiz[index][1] || answers[index] === choice) return
    burst(event.currentTarget, 9)
    if (lesson.quiz.every(([, answer], i) => next[i] === answer)) {
      burst(lamps.current, 34)
      if (!passed) mark('passed', lesson.id)
    }
  }

  return <section ref={reveal} id="check" tabIndex={-1} className="teach-section teach-check">
    <header>
      <h2>Quick check</h2>
      <div ref={lamps} className="teach-lamps" aria-hidden="true">
        {lesson.quiz.map(([prompt], i) => <i key={prompt} data-state={state(i)} />)}
      </div>
    </header>
    <p className="muted">Choose one answer per question. You can change your mind.</p>
    {lesson.quiz.map(([prompt, answer, , reason], i) => (
      <fieldset className="teach-question" key={prompt}>
        <legend>{i + 1}. {prompt}</legend>
        <div className="teach-options">
          {order[i].map(choice => {
            const chosen = answers[i] === choice
            return <button key={choice} type="button" aria-pressed={chosen}
              data-state={chosen ? state(i) : undefined} onClick={event => choose(i, choice, event)}>
              {chosen && <Icon name={choice === answer ? 'check' : 'cross'} size={18} />}{choice}
            </button>
          })}
        </div>
        <div role="status">
          {answers[i] && <p key={answers[i]} className="teach-reason" data-state={state(i)}>
            <strong>{answers[i] === answer ? 'Correct.' : 'Not quite. Try again.'}</strong> {reason}
          </p>}
        </div>
      </fieldset>
    ))}
    <div className="teach-result" role="status">
      {score} / 3 correct · {score === 3 ? 'Check passed!' : passed ? 'Passed previously' : 'Get all three right to earn 5 points'}
    </div>
  </section>
}

export function Note({ id, prompt }: { id: string; prompt: string }) {
  const value = useProgress(s => s.data.notes[id] ?? '')
  const warning = useProgress(s => s.warning)
  return <div className="teach-note">
    <label htmlFor="teach-note">{prompt}</label>
    <textarea id="teach-note" value={value} rows={5} maxLength={12000}
      placeholder="Write in your own words…"
      onChange={event => save({ notes: { ...useProgress.getState().data.notes, [id]: event.target.value } })} />
    <small role="status">{warning || (value ? 'Saved on this device' : 'Notes save automatically on this device.')}</small>
    {value.length > 11500 && <small> · {12000 - value.length} characters left</small>}
  </div>
}

export function Checklist({ items }: { items: string[] }) {
  return <div className="teach-list">
    {items.map(item => <label key={item}><input type="checkbox" />{item}</label>)}
  </div>
}
