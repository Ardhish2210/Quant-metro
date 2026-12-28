import { KokoroTTS } from 'kokoro-js'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { phases } from '../../content/lessons.ts'
import { filmScripts } from '../../content/filmScripts.ts'

const rate = 24000
const voice = 'af_heart'
const speed = 0.95
const model = 'onnx-community/Kokoro-82M-v1.0-ONNX'
const cache = new URL('./.cache/', import.meta.url)
mkdirSync(cache, { recursive: true })
let tts

async function speech(text) {
  const digest = createHash('sha256').update(JSON.stringify({ text, model, speed, voice })).digest('hex')
  const url = new URL(`${digest}.pcm`, cache)
  if (existsSync(url)) return readFileSync(url)
  tts ??= await KokoroTTS.from_pretrained(model, { dtype: 'q8', device: 'cpu' })
  const { sampling_rate, audio } = await tts.generate(text, { voice, speed })
  if (sampling_rate !== rate || !audio.length || !audio.every(Number.isFinite) ||
    !audio.some(x => Math.abs(x) > .02)) throw Error(`Bad voice output for: ${text}`)
  const raw = Buffer.alloc(audio.length * 2)
  for (let i = 0; i < audio.length; i++)
    raw.writeInt16LE(Math.round(Math.max(-1, Math.min(1, audio[i])) * 32767), 2 * i)
  const tmp = new URL(`${digest}.tmp`, cache)
  writeFileSync(tmp, raw)
  renameSync(tmp, url)
  return raw
}

for (const [phase, course] of phases.entries()) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(String(phase))) continue
  const clips = []
  const chapters = []
  let duration = 0
  function append(raw) {
    clips.push(raw)
    duration += raw.length / (rate * 2)
  }
  const silence = seconds => append(Buffer.alloc(2 * Math.round(rate * seconds)))
  for (const lesson of course.lessons) {
    const start = duration
    const cues = []
    const sentences = Array.from(new Intl.Segmenter('en', { granularity: 'sentence' })
      .segment(filmScripts[lesson.id]), s => s.segment.trim())
    silence(.32)
    for (const text of sentences) {
      const from = duration
      append(await speech(text))
      if (duration - from < .7 || duration - from > 15) throw Error(`Unexpected duration: ${text}`)
      cues.push({ from, to: duration, text })
      silence(.13)
    }
    silence(.29)
    chapters.push({ id: lesson.id, start, end: duration, cues })
    console.log(`Phase ${phase}: ${lesson.id} through ${duration.toFixed(2)} seconds`)
  }
  if (!(duration >= 120 && duration <= 297)) throw Error(`Phase ${phase}: ${duration.toFixed(2)} seconds out of range`)
  writeFileSync(new URL(`phase-${phase}.pcm`, cache), Buffer.concat(clips))
  writeFileSync(new URL(`phase-${phase}.json`, cache), JSON.stringify({ duration, chapters }))
}
