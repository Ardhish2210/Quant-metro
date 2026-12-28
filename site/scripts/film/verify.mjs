import ffprobe from '@ffprobe-installer/ffprobe'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { phases } from '../../content/lessons.ts'
import { filmScripts } from '../../content/filmScripts.ts'

const films = JSON.parse(readFileSync(new URL('../../content/films.json', import.meta.url), 'utf8'))
assert.equal(films.length, phases.length)
for (const [i, course] of phases.entries()) {
  const path = ext => fileURLToPath(new URL(`../../public/films/phase-${i}.${ext}`, import.meta.url))
  const { streams, format } = JSON.parse(execFileSync(ffprobe.path, [
    '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path('mp4'),
  ], { encoding: 'utf8' }))
  const duration = Number(format.duration)
  assert.ok(duration >= 120 && duration <= 300 && Math.abs(duration - films[i].duration) < .12)
  const video = streams.find(s => s.codec_type === 'video')
  const audio = streams.find(s => s.codec_type === 'audio')
  assert.equal(video.codec_name, 'h264')
  assert.equal(video.width, 1280)
  assert.equal(video.height, 720)
  assert.equal(audio.codec_name, 'aac')
  assert.ok(Math.abs(Number(audio.duration) - Number(video.duration)) < .15)
  assert.deepEqual(films[i].chapters.map(c => c.id), course.lessons.map(l => l.id))
  const captions = readFileSync(path('vtt'), 'utf8').trim().split('\n\n')
  assert.equal(captions.shift(), 'WEBVTT')
  const text = []
  let end = 0
  for (const cue of captions) {
    const [timing, line] = cue.split('\n')
    const [start, stop] = timing.split(' --> ').map(t => Date.parse(`1970-01-01T${t}Z`) / 1000)
    assert.ok(start >= end && start < stop && stop <= duration && line)
    text.push(line)
    end = stop
  }
  assert.equal(text.join(' '), course.lessons.map(l => filmScripts[l.id]).join(' '))
  assert.ok(duration - end < 1)
  for (const ext of ['mp4', 'jpg']) {
    execFileSync(ffmpeg.path, ['-v', 'error', '-xerror', '-i', path(ext), '-f', 'null', '-'], { stdio: 'inherit' })
  }
  console.log(`Phase ${i}: ${duration.toFixed(2)}s, ${films[i].chapters.length} topics, ${captions.length} captions`)
}
