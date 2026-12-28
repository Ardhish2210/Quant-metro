import ffmpeg from '@ffmpeg-installer/ffmpeg'
import { spawn } from 'node:child_process'
import { pipeline } from 'node:stream/promises'
import { once } from 'node:events'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { phases } from '../../content/lessons.ts'
import { filmScripts } from '../../content/filmScripts.ts'
import { fps, height, painter, width } from './frames.mjs'

const output = new URL('../../public/films/', import.meta.url)
const cache = new URL('./.cache/', import.meta.url)
const metadata = new URL('../../content/films.json', import.meta.url)
mkdirSync(output, { recursive: true })
const catalogue = []
const timestamp = seconds => new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23)

async function render(phase, timeline) {
  const { chapters, duration } = timeline
  const course = phases[phase]
  const paint = painter(phase)
  const base = `phase-${phase}`
  const tmp = new URL(`${base}.mp4`, cache)
  const poster = paint(0, 1, 1, 1, true)
  writeFileSync(new URL(`${base}.jpg`, output), poster.toBuffer('image/jpeg', 90))
  if (process.argv.includes('--posters')) return
  const vtt = chapters.flatMap(c => c.cues.map(({ from, to, text }) =>
    `${timestamp(from)} --> ${timestamp(to)}\n${text}\n`))
  writeFileSync(new URL(`${base}.vtt`, output), `WEBVTT\n\n${vtt.join('\n')}`)
  const child = spawn(ffmpeg.path, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${width}x${height}`, '-r', String(fps), '-i', 'pipe:0',
    '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', fileURLToPath(new URL(`${base}.pcm`, cache)),
    '-metadata', `title=Quant Metro: ${course.title}`, '-c:v', 'libx264', '-preset', 'veryfast',
    '-pix_fmt', 'yuv420p', '-crf', '20', '-g', `${fps * 2}`, '-c:a', 'aac', '-b:a', '80k',
    '-movflags', '+faststart', fileURLToPath(tmp),
  ], { stdio: ['pipe', 'ignore', 'inherit'] })
  const finished = once(child, 'close')
  function* frames() {
    let index = 0
    for (let i = 0; i < Math.ceil(duration * fps); i++) {
      const time = i / fps
      while (index + 1 < chapters.length && time >= chapters[index].end) index++
      const { start, end } = chapters[index]
      const frame = paint(index, (time - start) / (end - start), time - start, end - time)
      yield Buffer.from(frame.data())
    }
  }
  const [[code]] = await Promise.all([finished, pipeline(frames(), child.stdin)])
  if (code !== 0) throw Error(`Video encoder failed on phase ${phase}: ${code}`)
  renameSync(tmp, new URL(`${base}.mp4`, output))
  console.log(`Phase ${phase}: ${chapters.length} chapters, ${duration.toFixed(1)} seconds`)
}

for (const [phase, course] of phases.entries()) {
  const timeline = JSON.parse(readFileSync(new URL(`phase-${phase}.json`, cache), 'utf8'))
  if (timeline.chapters.length !== course.lessons.length || course.lessons.some(({ id }, i) => {
    const chapter = timeline.chapters[i]
    return id !== chapter.id || filmScripts[id] !== chapter.cues.map(c => c.text).join(' ')
  })) throw Error(`Voice track is stale for phase ${phase}; run npm run voice first.`)
  if (process.argv.length === 2 || process.argv.includes('--posters') || process.argv.slice(2).includes(String(phase)))
    await render(phase, timeline)
  catalogue.push({
    duration: Math.ceil(timeline.duration * fps) / fps,
    chapters: timeline.chapters.map(({ id, start }) => ({ id, start: Math.ceil(start * fps) / fps })),
  })
}
writeFileSync(metadata, JSON.stringify(catalogue, null, 2) + '\n')
