import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const source = new URL('../node_modules/pyodide/', import.meta.url)
const dest = new URL('../public/python-runtime/', import.meta.url)
const { version } = createRequire(import.meta.url)('../node_modules/pyodide/package.json')
await mkdir(dest, { recursive: true })
for (const file of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) {
  await copyFile(new URL(file, source), new URL(file, dest))
}
await writeFile(new URL('version.json', dest), JSON.stringify({ version }))
