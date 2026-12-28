import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { readFileSync } from 'node:fs'
import { lines, pad } from '../../content/course.ts'
import { phases } from '../../content/lessons.ts'
import { drawDiagram } from './diagram.mjs'

export const fps = 20
export const width = 1280, height = 720
const ink = '#0a1112', paper = '#eef9f4', muted = '#abc5bf', grid = '#304443'
const clamp = n => Math.min(1, Math.max(0, n))
const ease = n => 1 - (1 - clamp(n)) ** 3

for (const [name, alias, weights] of [
  ['atkinson-hyperlegible', 'Atkinson', [400, 700]],
  ['barlow-condensed', 'Barlow', [700]],
  ['jetbrains-mono', 'JetBrains', [400, 700]],
]) {
  for (const weight of weights) {
    const url = new URL(`../../node_modules/@fontsource/${name}/files/${name}-latin-${weight}-normal.woff2`, import.meta.url)
    if (!GlobalFonts.register(readFileSync(url), alias)) throw Error(`Could not load ${name}`)
  }
}

export function painter(phase) {
  const course = phases[phase]
  const accent = lines[phase]
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext('2d')
  ctx.textBaseline = 'middle'
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  function label(text, x, y, font, color = paper, maxWidth = width) {
    ctx.font = font
    ctx.fillStyle = color
    ctx.fillText(text, x, y, maxWidth)
  }
  function wrap(text, font, w) {
    ctx.font = font
    const rows = ['']
    for (const word of text.split(' ')) {
      const line = `${rows.at(-1)} ${word}`.trim()
      if (ctx.measureText(line).width <= w || !rows.at(-1)) rows[rows.length - 1] = line
      else rows.push(word)
    }
    return rows
  }
  function paragraph(text, x, y, w, font, step, color) {
    for (const line of wrap(text, font, w)) {
      label(line, x, y, font, color, w)
      y += step
    }
  }
  const mono = 'bold 20px JetBrains'
  const title = 'bold 62px Barlow'
  const smallTitle = 'bold 52px Barlow'
  const panel = createCanvas(width, height)
  rect(0, 0, width, height, ink)
  const glow = ctx.createRadialGradient(1044, 60, 40, 1044, 60, 670)
  glow.addColorStop(0, `${accent}20`)
  glow.addColorStop(1, `${accent}00`)
  rect(0, 0, width, height, glow)
  for (let i = 12; i < width; i += 36)
    for (let j = 12; j < height; j += 36) rect(i, j, 2, 2, '#adb9b512')
  rect(48, 90, 1184, 1, grid)
  rect(48, 36, 9, 32, accent)
  label('QUANT METRO', 73, 52, 'bold 30px Barlow')
  label(`PHASE ${pad(phase)}   /   ${course.title.toUpperCase()}`, 270, 53, mono, accent, 795)
  label('RECAP', 1162, 53, mono, muted)
  rect(591, 135, 642, 422, grid)
  rect(592, 136, 640, 420, '#0e1b1c')
  rect(591, 135, 54, 3, accent)
  rect(1179, 554, 54, 3, accent)
  panel.getContext('2d').drawImage(canvas, 0, 0)
  const titles = course.lessons.map(l => {
    const fits = wrap(l.title, title, 498).length <= 3
    return { font: fits ? title : smallTitle, step: fits ? 66 : 56 }
  })

  function paint(index, progress, elapsed, left, poster = false) {
    const lesson = course.lessons[index]
    const n = course.lessons.length
    ctx.drawImage(panel, 0, 0)
    ctx.save()
    const enter = ease(elapsed / .56)
    ctx.globalAlpha = .3 + .7 * enter
    ctx.translate(-28 * (1 - enter), 0)
    label(poster ? `${n} TOPICS   /   ANIMATED REVIEW` : `LESSON ${pad(index + 1)}   /   ${pad(n)}`, 48, 155, mono, muted)
    const { font, step } = titles[index]
    paragraph(poster ? course.title : lesson.title, 48, 225, 498, font, step, paper)
    rect(48, 412, 80 * enter, 4, accent)
    if (poster) {
      label('Course summary', 48, 474, 'bold 36px Atkinson', accent)
      label('Narrated  /  Closed captions', 48, 526, '20px JetBrains', muted)
    } else {
      const takeaway = lesson.recap[0].replaceAll('₹', 'Rs ')
      paragraph(takeaway, 48, 458, 488, '26px Atkinson', 35, muted)
    }
    ctx.restore()

    ctx.save()
    ctx.translate(592, 136)
    const p = clamp((progress - .06) / .84)
    // Let integer states settle so the learner can read actual values between transitions.
    const intervals = lesson.scene.frames.length - 1
    const stage = p * intervals
    const target = (Math.floor(stage) + clamp((stage % 1) / .72)) / intervals
    drawDiagram(ctx, lesson.scene, target, accent)
    ctx.restore()
    label('SIMULATED EXAMPLE', 591, 601, '18px JetBrains', muted)
    const w = 1184 / n
    for (let i = 0; i < n; i++) {
      rect(48 + w * i, 658, w - 6, 5, i < index ? accent : grid)
    }
    rect(48 + w * index, 658, (w - 6) * progress, 5, accent)
    const x = 48 + w * index + (w - 6) * progress
    ctx.beginPath()
    ctx.arc(x, 660, 8, 0, Math.PI * 2)
    ctx.fillStyle = accent
    ctx.fill()
    if (!poster && left < .22) rect(0, 0, width, height, `rgba(10,17,18,${.85 * (1 - left / .22)})`)
    return canvas
  }
  return paint
}
