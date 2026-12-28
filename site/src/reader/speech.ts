import type { Passage } from './text'

export type Pace = 80 | 92 | 105
export type ReaderState = 'loading' | 'playing' | 'paused' | 'finished' | 'failed'
type Update = (state: ReaderState, index: number, error?: unknown) => void

// One worker and at most two audio buffers, even for the entire glossary.
export function readPage(passages: Passage[], start: number, speed: Pace, update: Update) {
  const url = new URL(`${import.meta.env.BASE_URL}reader/worker.js`, document.baseURI)
  const worker = new Worker(url, { type: 'module' })
  const context = new AudioContext()
  let index = start
  let paused = false
  let stopped = false
  let active: AudioBufferSourceNode | undefined
  let ready: AudioBuffer | undefined
  let timer: number | undefined

  function stop() {
    if (stopped) return
    stopped = true
    window.clearTimeout(timer)
    worker.terminate()
    if (active) {
      active.onended = null
      active.stop()
    }
    void context.close()
  }

  function fail(error: unknown) {
    if (stopped) return
    stop()
    update('failed', index, error)
  }

  function request(i: number) {
    timer = window.setTimeout(() => fail(new Error('The voice did not respond.')), 30000)
    worker.postMessage({ text: passages[i].text, speed })
  }

  function advance() {
    if (stopped || active || paused) return
    if (index === passages.length) {
      stop()
      update('finished', index - 1)
      return
    }
    if (!ready) {
      update('loading', index)
      return
    }
    active = context.createBufferSource()
    active.buffer = ready
    ready = undefined
    active.connect(context.destination)
    active.onended = () => {
      active = undefined
      index++
      advance()
    }
    active.start()
    update('playing', index)
    if (index + 1 < passages.length) request(index + 1)
  }

  worker.onerror = e => fail(new Error(e.message || 'Could not load the voice.'))
  worker.onmessageerror = fail
  worker.onmessage = ({ data }) => {
    window.clearTimeout(timer)
    if (!(data instanceof Float32Array) || !data.length) {
      fail(new Error(typeof data === 'string' ? data : 'No speech was generated.'))
      return
    }
    ready = context.createBuffer(1, data.length, 16000)
    ready.getChannelData(0).set(data)
    advance()
  }
  void context.resume().catch(fail)
  request(index)
  return {
    stop,
    pause() {
      if (stopped || paused) return
      paused = true
      void context.suspend().catch(fail)
      update('paused', index)
    },
    resume() {
      if (stopped || !paused) return
      paused = false
      void context.resume().catch(fail)
      if (active) update('playing', index)
      else advance()
    },
  }
}
