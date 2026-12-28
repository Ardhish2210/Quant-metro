import createPico from './svoxpico.js'

const encoder = new TextEncoder()

function check(status) {
  if (status !== 0) throw new Error(`Pico status ${status}`)
}

async function resource(name) {
  const response = await fetch(name)
  if (!response.ok) throw new Error(`Cannot load ${name}: ${response.status}`)
  return { name, bytes: new Uint8Array(await response.arrayBuffer()) }
}

async function initialize() {
  const [pico, analysis, signal] = await Promise.all([
    createPico(),
    resource('en-US_ta.bin'),
    resource('en-US_lh0_sg.bin'),
  ])

  // Pico owns its arena for the lifetime of this worker. Reuse the I/O buffers.
  const arenaSize = 2500000
  const bufferSize = 16384
  const arena = pico._malloc(arenaSize)
  const buffer = pico._malloc(bufferSize)
  const input = pico._malloc(1024)
  const voice = pico._malloc(32)
  const out = pico._malloc(4) // one pointer or two int16 outputs
  check(pico._pico_initialize(arena, arenaSize, out))
  const system = pico.HEAPU32[out / 4]
  pico.HEAPU8.set(encoder.encode('English\0'), voice)
  check(pico._pico_createVoiceDefinition(system, voice))
  for (const { name, bytes } of [analysis, signal]) {
    pico.FS.writeFile(name, bytes)
    pico.HEAPU8.set(encoder.encode(name + '\0'), input)
    check(pico._pico_loadResource(system, input, out))
    pico.FS.unlink(name)
    check(pico._pico_getResourceName(system, pico.HEAPU32[out / 4], input))
    check(pico._pico_addResourceToVoiceDefinition(system, voice, input))
  }
  check(pico._pico_newEngine(system, voice, out))
  const engine = pico.HEAPU32[out / 4]

  return (text, speed) => {
    // Leave headroom before Pico quantizes to PCM. Don't accept prosody tags from the page.
    const plain = text.replace(/[<>\0]/g, ' ')
    if (![80, 92, 105].includes(speed)) throw new Error('Invalid reading speed')
    const bytes = encoder.encode(`<speed level="${speed}"><volume level="50">${plain}</volume></speed>\0`)
    if (bytes.length > 1024) throw new Error('Pico passage too long')
    check(pico._pico_resetEngine(engine, 0))
    pico.HEAPU8.set(bytes, input)
    const chunks = []
    let length = 0
    for (let offset = 0; offset < bytes.length;) {
      check(pico._pico_putTextUtf8(engine, input + offset, bytes.length - offset, out))
      const written = pico.HEAPU16[out / 2]
      if (!written) throw new Error('Pico input stalled')
      offset += written

      // Drain signed 16-bit PCM until IDLE (200), including any final samples.
      while (true) {
        const status = pico._pico_getData(engine, buffer, bufferSize, out, out + 2)
        if (status !== 200 && status !== 201) throw new Error(`Pico audio status ${status}`)
        const count = pico.HEAPU16[out / 2] / 2
        if (count) {
          chunks.push(pico.HEAP16.slice(buffer / 2, buffer / 2 + count))
          length += count
        }
        if (status === 200) break
      }
    }
    const samples = new Float32Array(length)
    let index = 0
    for (const chunk of chunks) {
      for (const value of chunk) samples[index++] = value / 32768
    }
    return samples
  }
}

let synthesize
self.onmessage = async ({ data }) => {
  try {
    synthesize ??= await initialize()
    const samples = synthesize(data.text, data.speed)
    self.postMessage(samples, [samples.buffer])
  } catch (error) {
    self.postMessage(String(error))
  }
}
