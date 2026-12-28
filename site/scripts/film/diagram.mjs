const light = '#eef9f4', muted = '#abc5bf', grid = '#304443'
const cyan = '#88e9f4', copper = '#ffae91', violet = '#c4aeff'
const clamp = n => Math.max(0, Math.min(1, n))
const lerp = (a, b, t) => a + (b - a) * t
const fmt = n => String(+n.toFixed(2))
const ascii = s => String(s).replaceAll('₹', 'Rs ').replaceAll('×', 'x')
  .replaceAll('−', '-').replaceAll('’', "'").replaceAll('°', 'deg ')

function scale(values, start, end) {
  const min = Math.min(...values), range = Math.max(...values) - min
  return v => lerp(start, end, range ? (v - min) / range : 0.5)
}

function tools(ctx) {
  function text(s, x, y, width, color = light, size = 22, align = 'center', mono = false) {
    ctx.font = `bold ${size}px ${mono ? 'JetBrains' : 'Atkinson'}`
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(ascii(s), x, y, width)
  }
  function rect(x, y, w, h, color, opacity = 1) {
    const alpha = ctx.globalAlpha
    ctx.globalAlpha *= opacity
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
    ctx.globalAlpha = alpha
  }
  function stroke(x, y, u, v, color = grid, width = 2, dashed = false) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(u, v)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    if (dashed) ctx.setLineDash([7, 7])
    ctx.stroke()
    if (dashed) ctx.setLineDash([])
  }
  function dot(x, y, r, color) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fillStyle = color
    ctx.fill()
  }
  return { ctx, text, rect, stroke, dot }
}

export function drawDiagram(ctx, scene, progress, accent = cyan) {
  const pos = clamp(progress) * (scene.frames.length - 1)
  const i = Math.floor(pos), f = pos - i
  const a = scene.frames[i], b = scene.frames[i + 1] ?? a
  const t = f * f * (3 - 2 * f)
  const mix = (x, y) => lerp(x, y, t)
  ctx.save()
  try {
    ctx.beginPath()
    ctx.rect(12, 12, 616, 396)
    ctx.clip()
    ctx.textBaseline = 'middle'
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.setLineDash([])
    const render = { bars, flow, grid: table, book, windows, dots, line, scatter, candle }
    render[scene.kind]({ ...tools(ctx), scene, a, b, t, mix, accent, colors: [accent, cyan, violet, copper, light] })
  } finally {
    ctx.restore()
  }
}

function bars({ scene, a, b, mix, accent, text, rect, stroke }) {
  const values = scene.frames.flatMap(frame => frame.values)
  const x = scale([0, ...values], 20, 620)
  const step = Math.min(124, 386 / scene.labels.length)
  const height = Math.min(38, step * 0.35)
  const first = 210 - step * scene.labels.length / 2
  scene.labels.forEach((label, i) => {
    const value = mix(a.values[i], b.values[i])
    const color = value < 0 ? copper : accent
    const y = first + (i + 0.5) * step
    const amount = scene.unit === '₹' ? `Rs ${fmt(value)}` : fmt(value) + (scene.unit ?? '')
    text(label, 20, y - height / 2 - 5, 388, light, 24, 'left')
    text(amount, 620, y - height / 2 - 5, 198, color, 23, 'right', true)
    rect(20, y + 7, 600, height, grid, 0.65)
    rect(x(0), y + 7, x(value) - x(0), height, color)
    stroke(x(0), y + 4, x(0), y + height + 10, muted)
  })
}

function table({ scene, a, b, mix, accent, text, rect, stroke }) {
  const left = scene.cols.length === 4 ? 174 : 206
  const w = (624 - left) / scene.cols.length
  const h = Math.min(110, 312 / scene.rows.length)
  const top = 246 - h * scene.rows.length / 2
  const values = scene.frames.flatMap(f => f.cells.flat())
  const intensity = scale([0, ...values.map(Math.abs)], 0, 1)
  scene.cols.forEach((label, j) => {
    const lines = label.split(/, (?=IV|%)/)
    lines.forEach((s, k) => text(s, left + w * (j + 0.5),
      top - 36 + (k - (lines.length - 1) / 2) * 23, w - 10, muted, 21))
  })
  scene.rows.forEach((label, i) => {
    const y = top + i * h
    stroke(18, y, 622, y)
    text(label, 18, y + h / 2, left - 28, light, 22, 'left')
    scene.cols.forEach((_, j) => {
      const value = mix(a.cells[i][j], b.cells[i][j])
      const color = value < 0 ? copper : accent
      const x = left + j * w
      rect(x + 3, y + 5, w - 6, h - 10, color, 0.035 + intensity(Math.abs(value)) * 0.21)
      text(fmt(value), x + w / 2, y + h / 2, w - 14, value ? color : muted, 25, 'center', true)
    })
  })
}

function book({ scene, a, b, mix, accent, text, rect, stroke }) {
  const peak = Math.max(...scene.frames.flatMap(f => [...f.bids, ...f.asks].map(row => row[1])))
  const best = []
  for (const [j, side] of ['bids', 'asks'].entries()) {
    const color = j ? copper : accent
    const x = 18 + j * 314
    text(j ? 'Asks' : 'Bids', x + 145, 40, 280, color, 28)
    text('Price', x + 12, 83, 120, muted, 20, 'left')
    text('Shares', x + 278, 83, 120, muted, 20, 'right')
    const h = 228 / a[side].length
    a[side].forEach(([p, q], i) => {
      const price = mix(p, b[side][i][0])
      const size = Math.round(mix(q, b[side][i][1]))
      if (size) best[j] ??= price
      const y = 104 + h * i
      const w = 290 * size / peak
      rect(x, y, 290, h - 8, grid, 0.42)
      rect(x + (j ? 0 : 290 - w), y, w, h - 8, color, 0.24)
      text(price.toFixed(2), x + 12, y + h / 2 - 4, 145, size ? light : muted, 24, 'left', true)
      text(size, x + 278, y + h / 2 - 4, 100, size ? color : muted, 25, 'right', true)
    })
  }
  stroke(18, 347, 622, 347)
  if (best[0] != null && best[1] != null)
    text(`Spread   ${(best[1] - best[0]).toFixed(2)}`, 320, 378, 580, light, 25)
}

function flow({ scene, a, b, t, mix, accent, text, rect, stroke, dot }) {
  const last = scene.nodes.length - 1
  const pitch = Math.min(112, 320 / last)
  const y = i => 210 + (i - last / 2) * pitch
  const wrap = scene.loop && a.at === last && b.at === 0
  stroke(104, y(0), 104, y(last), grid, 6)
  if (scene.loop) {
    stroke(104, y(last), 42, y(last))
    stroke(42, y(last), 42, y(0))
    stroke(42, y(0), 104, y(0))
    stroke(34, 210, 42, 200, muted, 3)
    stroke(50, 210, 42, 200, muted, 3)
  }
  scene.nodes.forEach((name, i) => {
    const weight = mix(+(i === a.at), +(i === b.at))
    const h = Math.min(72, pitch - 10)
    rect(142, y(i) - h / 2, 438, h, grid, 0.45)
    rect(142, y(i) - h / 2, 438, h, accent, weight * 0.22)
    rect(142, y(i) - h / 2, 6, h, accent, weight)
    dot(104, y(i), 11, grid)
    text(`0${i + 1}`, 190, y(i), 52, weight > 0.5 ? accent : muted, 22, 'center', true)
    text(name, 236, y(i), 330, light, 25, 'left')
  })
  if (wrap) {
    const d = t * (124 + last * pitch)
    dot(104 - Math.min(d, 62, 124 + last * pitch - d),
      y(last) - Math.max(0, Math.min(last * pitch, d - 62)), 11, accent)
  } else {
    dot(104, y(mix(a.at, b.at)), 13, accent)
  }
}

function windows({ scene, a, b, mix, accent, text, rect, stroke }) {
  const groups = [['train', 'Train', accent], ['test', 'Test', cyan]]
  if (scene.frames.some(f => f.gap)) groups.push(['gap', 'Skip', copper])
  const w = 600 / scene.cells
  const x = i => 20 + i * w
  for (let i = 0; i < scene.cells; i++) {
    text(i + 1, x(i + 0.5), 98, w - 3, muted, 19, 'center', true)
  }
  groups.forEach(([key, label, color], j) => {
    const y = 126 + j * 65
    const from = a[key] ?? [b[key]?.[0] ?? 0, b[key]?.[0] ?? 0]
    const to = b[key] ?? [from[0], from[0]]
    const start = mix(from[0], to[0]), end = mix(from[1], to[1])
    for (let i = 0; i < scene.cells; i++) {
      rect(x(i) + 2, y, w - 4, 50, grid, 0.6)
      const left = Math.max(i, start), right = Math.min(i + 1, end)
      if (right > left) rect(x(left) + 2, y, (right - left) * (w - 4), 50, color)
    }
    const cx = 320 + (j - (groups.length - 1) / 2) * 196
    text(`${label}: ${Math.round(end - start)}`, cx, 367, 176, color, 24)
  })
  text('Earlier', 20, 46, 105, light, 22, 'left')
  text('Later', 620, 46, 90, light, 22, 'right')
  stroke(116, 46, 540, 46, muted)
  stroke(529, 38, 540, 46, muted)
  stroke(529, 54, 540, 46, muted)
}

function dots({ scene, a, b, mix, accent, text, dot, stroke }) {
  const total = a.counts.reduce((sum, n) => sum + n, 0)
  const cols = Math.ceil(Math.sqrt(total)), rows = Math.ceil(total / cols)
  const pitch = Math.min(58, 304 / cols)
  const palette = scene.labels.length === 2 ? [accent, copper] : [muted, accent, copper, violet, cyan]
  let start = 0
  scene.labels.forEach((label, j) => {
    const end = start + mix(a.counts[j], b.counts[j])
    const color = palette[j]
    const y = 210 + (j - (scene.labels.length - 1) / 2) * 73
    dot(348, y, 8, color)
    text(label, 366, y, 191, light, 21, 'left')
    text(Math.round(end) - Math.round(start), 622, y, 57, color, 24, 'right', true)
    // Fractional boundaries shrink one category and grow the next in place.
    for (let i = Math.floor(start); i < Math.ceil(end) && i < total; i++) {
      const weight = Math.min(end, i + 1) - Math.max(start, i)
      if (weight <= 0) continue
      const x = 170 + (i % cols - (cols - 1) / 2) * pitch
      const cy = 210 + (Math.floor(i / cols) - (rows - 1) / 2) * pitch
      dot(x, cy, pitch * 0.36 * Math.sqrt(weight), color)
    }
    start = end
  })
  stroke(30, 384, 310, 384)
  text(`${total} total`, 170, 37, 285, muted, 22)
}

// Frame targets count samples, not zero-based indices.
function revealed(points, count) {
  const n = Math.floor(count)
  const seen = points.slice(0, n)
  if (count > n && n < points.length) seen.push(lerp(points[n - 1], points[n], count - n))
  return seen
}

function candle({ scene, a, b, mix, accent, text, stroke, dot, rect }) {
  const { ticks } = scene
  const count = mix(a.to, b.to)
  const seen = revealed(ticks, count)
  const open = ticks[0], close = seen.at(-1)
  const low = Math.min(...seen), high = Math.max(...seen)
  const color = close >= open ? accent : copper
  const x = i => 44 + i * 330 / (ticks.length - 1)
  const y = scale(ticks, 276, 72)
  text('Trade prices', 210, 32, 340, muted, 22)
  text('Candle', 518, 32, 190, muted, 22)
  for (const v of [Math.min(...ticks), open, Math.max(...ticks)]) stroke(30, y(v), 603, y(v))
  seen.forEach((v, i) => {
    const px = x(Math.min(i, count - 1))
    if (i) stroke(x(i - 1), y(seen[i - 1]), px, y(v), cyan, 4)
    dot(px, y(v), 6, cyan)
  })
  stroke(x(count - 1), y(close), 518, y(close), color, 2, true)
  stroke(518, y(low), 518, y(high), color, 5)
  rect(478, Math.min(y(open), y(close)) - 2, 80, Math.abs(y(open) - y(close)) + 4, color)
  ;[open, high, low, close].forEach((v, i) => {
    const cx = 92 + i * 152
    text(['Open', 'High', 'Low', 'Close'][i], cx, 330, 138, muted)
    text(fmt(v), cx, 371, 138, i === 3 ? color : light, 27, 'center', true)
  })
}

function line({ ctx, scene, a, b, mix, colors, text, stroke, dot }) {
  const { series, frames } = scene
  const levels = frames.flatMap(f => f.levels ?? [])
  const marks = new Map(frames.flatMap(f => (f.marks ?? []).map(m => [m[1], m[0]])))
  const lead = series[0][1]
  const count = mix(a.to, b.to)
  const values = [...series.flatMap(([, points]) => points), ...levels.map(l => l[1])]
  const top = 44 + series.length * 32, bottom = marks.size ? 328 : 382
  const right = levels.length ? 437 : 610
  const x = scale([0, lead.length - 1], 109, right)
  const y = scale(values, bottom, top)
  for (let i = 0; i <= 4; i++) {
    const v = lerp(Math.min(...values), Math.max(...values), i / 4)
    stroke(109, y(v), right, y(v))
    text(fmt(v), 95, y(v), 80, muted, 18, 'right', true)
  }
  const alpha = ctx.globalAlpha
  // Pack reference labels in their own gutter, even for adjacent stop prices.
  const before = new Map(a.levels), after = new Map(b.levels)
  const refs = [...new Set([...before.keys(), ...after.keys()])].map(name => {
    const v = mix(before.get(name) ?? after.get(name), after.get(name) ?? before.get(name))
    return { name, v, py: y(v), opacity: mix(+before.has(name), +after.has(name)) }
  }).sort((u, v) => u.py - v.py)
  let prev = top - 56
  refs.forEach(({ name, v, py, opacity }, i) => {
    const cy = Math.min(bottom - 56 * (refs.length - 1 - i), Math.max(prev + 56, py))
    prev = cy
    ctx.globalAlpha = alpha * opacity
    stroke(109, py, right, copper, 2, true)
    stroke(right, py, 462, cy, copper)
    text(name, 472, cy - 12, 150, copper, 20, 'left')
    text(fmt(v), 472, cy + 12, 150, light, 20, 'left', true)
  })
  ctx.globalAlpha = alpha
  series.forEach(([name, points], j) => {
    const color = colors[j], seen = revealed(points, count)
    const cy = 31 + j * 32
    stroke(23, cy, 54, cy, color, 5)
    text(name, 68, cy, 395, light, 22, 'left')
    text(fmt(seen.at(-1)), 617, cy, 144, color, 22, 'right', true)
    seen.forEach((v, i) => {
      const px = x(Math.min(i, count - 1))
      if (i) stroke(x(i - 1), y(seen[i - 1]), px, y(v), color, 4)
      if (i === seen.length - 1) dot(px, y(v), 7, color)
    })
  })
  let slot = 0
  for (const [point, name] of marks) {
    const has = f => +(f.marks?.some(([, p]) => p === point) ?? false)
    ctx.globalAlpha = alpha * mix(has(a), has(b))
    const px = x(point - 1), v = lead[point - 1]
    const w = 600 / marks.size, cx = 20 + w * (slot + 0.5)
    const color = [cyan, copper, violet][slot++]
    stroke(px, y(v), px, 341, color, 2, true)
    stroke(px, 341, cx, 364, color)
    dot(px, y(v), 7, color)
    text(`${name}  ${fmt(v)}`, cx, 386, w - 12, color, 21)
  }
  ctx.globalAlpha = alpha
}

function scatter({ ctx, scene, a, b, t, mix, accent, text, stroke, dot }) {
  const xs = scene.points.map(p => p[0]), ys = scene.points.map(p => p[1])
  const lo = Math.min(...xs), hi = Math.max(...xs)
  for (const { line } of scene.frames) {
    if (line) ys.push(line[0] + line[1] * lo, line[0] + line[1] * hi)
  }
  const x = scale(xs, 96, 595), y = scale(ys, 314, 75)
  text(scene.y, 22, 34, 290, light, 23, 'left')
  text(scene.x, 344, 388, 520, light, 23)
  for (let i = 0; i <= 4; i++) {
    const xv = lerp(lo, hi, i / 4)
    const yv = lerp(Math.min(...ys), Math.max(...ys), i / 4)
    stroke(x(xv), 64, x(xv), 326)
    stroke(85, y(yv), 605, y(yv))
    text(fmt(xv), x(xv), 349, 90, muted, 18, 'center', true)
    text(fmt(yv), 73, y(yv), 58, muted, 18, 'right', true)
  }
  if (a.line || b.line) {
    const from = a.line ?? b.line, to = b.line ?? a.line
    const intercept = mix(from[0], to[0]), slope = mix(from[1], to[1])
    const alpha = ctx.globalAlpha
    ctx.globalAlpha *= a.line && b.line ? 1 : a.line ? 1 - t : t
    stroke(x(lo), y(intercept + slope * lo), x(hi), y(intercept + slope * hi), copper, 4)
    text(`y = ${fmt(slope)}x ${intercept < 0 ? '-' : '+'} ${fmt(Math.abs(intercept))}`,
      616, 34, 280, copper, 20, 'right', true)
    ctx.globalAlpha = alpha
  }
  const count = mix(a.show, b.show)
  scene.points.forEach(([u, v], i) => {
    const radius = 9 * Math.sqrt(clamp(count - i))
    if (radius) dot(x(u), y(v), radius, accent)
  })
}
