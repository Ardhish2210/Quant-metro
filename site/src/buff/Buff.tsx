import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import Icon from '../components/Icon'
import { current, useProgress } from '../store/progress'
import type { BuffAnswer, Language } from './knowledge'
import { readPractice } from './practice'
import './buff.css'

const storage = 'quant-metro.buff.language'
const maxQuestion = 400
const questions = {
  en: {
    label: 'Ask Buff a question', hint: 'Ask about a concept or where to find it…', send: 'Send',
    intro: 'Ask me to explain a topic, find the right lesson, or walk you through a simulator feature.',
    scope: 'Answers from Quant Metro. No trade signals. Chat stays in this tab.',
    waiting: 'Looking in the course…', clear: 'Clear chat',
    error: 'I couldn’t load the course guide. Please try asking again.',
    storageError: 'The browser couldn’t save your language preference.',
    starter: ['Where should I start?', 'What is drawdown?', 'How do I use the paper trading simulator?'],
    practice: ['Review my last order', 'What is my P&L?', 'What should I practice next?'],
    snapshot: 'Feed paused. I can read the simulated balances and latest order, not your notes.',
    lesson: 'Explain this lesson',
  },
  hi: {
    label: 'बफ़ से सवाल पूछें', hint: 'विषय या पाठ का नाम लिखें…', send: 'भेजें',
    intro: 'मैं विषय समझा सकता हूँ, सही पाठ ढूँढ सकता हूँ या सिम्युलेटर के इस्तेमाल में मदद कर सकता हूँ।',
    scope: 'जवाब Quant Metro के पाठों पर आधारित हैं। यह ट्रेडिंग की सलाह नहीं है। चैट इसी टैब में रहती है।',
    waiting: 'पाठ्यक्रम में ढूँढ रहा हूँ…', clear: 'चैट मिटाएँ',
    error: 'पाठ्यक्रम नहीं खुल पाया। कृपया फिर से सवाल पूछें।',
    storageError: 'ब्राउज़र आपकी भाषा की पसंद नहीं सहेज पाया।',
    starter: ['मैं कहाँ से शुरू करूँ?', 'ड्रॉडाउन क्या है?', 'पेपर ट्रेडिंग सिम्युलेटर कैसे इस्तेमाल करूँ?'],
    practice: ['मेरा आखिरी ऑर्डर', 'मेरा लाभ या नुकसान', 'अगला अभ्यास क्या है?'],
    snapshot: 'फ़ीड रुकी है। मैं अभ्यास का बैलेंस और आखिरी ऑर्डर देख सकता हूँ, आपके नोट्स नहीं।',
    lesson: 'यह पाठ समझाएँ',
  },
}

type Turn = { id: number; question: string; answer?: BuffAnswer }

function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(storage)
    if (saved === 'en' || saved === 'hi') return saved
  } catch {
    // The automatic language mode also works when storage is disabled.
  }
  return 'auto'
}

export default function Buff() {
  const { pathname } = useLocation()
  const [language, setLanguage] = useState(initialLanguage)
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [storageFailed, setStorageFailed] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const launcher = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const turnId = useRef(0)
  const inflight = useRef(false)
  const previous = useRef('')
  const latest = turns.at(-1)
  const pending = !!latest && !latest.answer
  const locale = language === 'auto' ? latest?.answer?.language ?? 'en' : language
  const words = questions[locale]
  const practicing = pathname === '/labs/simulator'
  const prompts = practicing ? words.practice
    : pathname.startsWith('/learn/') ? [words.lesson, ...words.starter.slice(1)] : words.starter

  const send = useCallback(async (value: string) => {
    const question = value.trim().slice(0, maxQuestion)
    if (!question || inflight.current) return
    const id = ++turnId.current
    const lastQuestion = previous.current
    inflight.current = true
    setInput('')
    setTurns(current => [...current.slice(-11), { id, question }])
    let answer: BuffAnswer
    try {
      const practice = practicing ? readPractice() : undefined
      const { answerQuestion } = await import('./knowledge')
      const resume = current(useProgress.getState().data)
      answer = answerQuestion(question, language, { path: pathname, previous: lastQuestion, resume: resume.id, practice })
      previous.current = question
    } catch (error) {
      console.error('Buff could not answer from the course index.', error)
      const replyLocale = language === 'hi' || (language === 'auto' && /\p{Script=Devanagari}/u.test(question)) ? 'hi' : 'en'
      answer = { language: replyLocale, text: questions[replyLocale].error, sources: [] }
    } finally {
      inflight.current = false
    }
    setTurns(current => current.map(turn => turn.id === id ? { ...turn, answer } : turn))
  }, [language, pathname, practicing])

  useEffect(() => {
    function askBuff(event: Event) {
      if (!(event instanceof CustomEvent)) return
      const detail: unknown = event.detail
      if (typeof detail !== 'object' || detail === null || !('question' in detail) || typeof detail.question !== 'string') return
      setOpen(true)
      if (inflight.current) setInput(detail.question.slice(0, maxQuestion))
      else void send(detail.question)
    }
    window.addEventListener('quant-metro:ask-buff', askBuff)
    return () => window.removeEventListener('quant-metro:ask-buff', askBuff)
  }, [send])

  useEffect(() => {
    const panel = dialog.current
    if (!open || !panel) return
    panel.showModal()
    field.current?.focus()
    return () => panel.close()
  }, [open])

  useEffect(() => {
    if (open && transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight
  }, [open, turns])

  function close() {
    dialog.current?.close()
    setOpen(false)
    launcher.current?.focus()
  }

  function selectLanguage(next: Language) {
    setLanguage(next)
    try {
      localStorage.setItem(storage, next)
      setStorageFailed(false)
    } catch {
      setStorageFailed(true)
    }
  }

  return <>
    <button ref={launcher} type="button" className="buff-launch" aria-label="Ask Buff"
      aria-haspopup="dialog" onClick={() => {
        if (practicing) readPractice()
        setOpen(true)
      }}>
      <Icon name="spark" size={18} /><span>Buff</span>
    </button>
    {open && <dialog ref={dialog} className="buff-chat" aria-labelledby="buff-name"
      onCancel={event => { event.preventDefault(); close() }}>
      <div className="buff-shell" lang={locale}>
        <header className="buff-head">
          <div className="buff-brand">
            <span className="buff-mark"><Icon name="spark" size={22} /></span>
            <div><h2 id="buff-name">Buff</h2><p>{locale === 'hi' ? 'पाठ्यक्रम सहायक' : 'Course guide'}</p></div>
          </div>
          <div className="buff-tools">
            <label>
              <span className="sr-only">Reply language / जवाब की भाषा</span>
              <select value={language} onChange={event => {
                const next = event.currentTarget.value
                if (next === 'auto' || next === 'en' || next === 'hi') selectLanguage(next)
              }}>
                <option value="auto">Auto</option>
                <option value="en" lang="en">English</option>
                <option value="hi" lang="hi">हिन्दी</option>
              </select>
            </label>
            <button type="button" aria-label="Close Buff" onClick={close}><Icon name="close" size={19} /></button>
          </div>
        </header>
        <div ref={transcript} className="buff-thread" role="log" aria-label="Buff conversation" aria-live="polite">
          <p className="buff-intro">{practicing ? words.snapshot : words.intro}</p>
          {turns.map(turn => <div key={turn.id} className="buff-turn">
            <p className="buff-question" dir="auto">{turn.question}</p>
            {turn.answer && <div className="buff-answer" lang={turn.answer.language}>
              <p>{turn.answer.text}</p>
              {turn.answer.sources.length > 0 && <ul>
                {turn.answer.sources.map((source, i) => <li key={`${source.path}-${i}`}>
                  <Link to={source.path} onClick={() => { dialog.current?.close(); setOpen(false) }}>
                    <Icon name="next" size={14} /><span lang="en">{source.title}</span>
                  </Link>
                </li>)}
              </ul>}
            </div>}
          </div>)}
          {pending && <p className="buff-wait"><i aria-hidden="true" />{words.waiting}</p>}
        </div>
        {(!turns.length || practicing) && <div className="buff-prompts">
          {prompts.map(question => <button key={question} disabled={pending} type="button" onClick={() => void send(question)}>{question}</button>)}
        </div>}
        <form className="buff-form" onSubmit={event => { event.preventDefault(); void send(input) }}>
          <input ref={field} value={input} onChange={event => setInput(event.currentTarget.value)} maxLength={maxQuestion}
            autoComplete="off" dir="auto" aria-label={words.label} placeholder={words.hint} />
          <button type="submit" className="primary" disabled={!input.trim() || pending}>
            <Icon name="next" size={16} />{words.send}
          </button>
        </form>
        <footer className="buff-foot">
          <span>{storageFailed ? words.storageError : words.scope}</span>
          {turns.length > 0 && <button type="button" disabled={pending} onClick={() => {
            setTurns([])
            previous.current = ''
            field.current?.focus()
          }}>{words.clear}</button>}
        </footer>
      </div>
    </dialog>}
  </>
}
