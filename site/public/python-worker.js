import { loadPyodide } from './python-runtime/pyodide.mjs'

const indexURL = new URL('./python-runtime/', self.location.href).href

self.onmessage = async ({ data: code }) => {
  const lines = []
  let length = 0
  function print(line) {
    if (length > 50000) return
    lines.push(line.slice(0, 50000 - length))
    length += line.length + 1
    if (length > 50000) lines.push('[Output truncated]')
  }
  try {
    const meta = await fetch(`${indexURL}version.json`)
    if (!meta.ok) throw new Error('Python assets unavailable. Restart the site with npm run dev.')
    const { version } = await meta.json()
    const py = await loadPyodide({
      indexURL, packageBaseUrl: `https://cdn.jsdelivr.net/pyodide/v${version}/full/`,
      stdout: print, stderr: print, env: { MPLBACKEND: 'Agg' },
    })
    await py.loadPackagesFromImports(code, { messageCallback: message => self.postMessage({ message }) })
    if (/\bmatplotlib\b/.test(code)) {
      py.runPython('import matplotlib.pyplot as plt\nplt.show = lambda: None')
    }
    const result = await py.runPythonAsync(code)
    if (result != null) print(String(result))
    const plots = py.runPython(`
import sys, json, io, base64
def _qm_figures():
    if 'matplotlib.pyplot' not in sys.modules:
        return []
    import matplotlib.pyplot as plt
    images = []
    for number in plt.get_fignums()[:4]:
        buf = io.BytesIO()
        plt.figure(number).savefig(buf, format='png', dpi=105, bbox_inches='tight')
        images.append(base64.b64encode(buf.getvalue()).decode())
    return images
json.dumps(_qm_figures())`)
    self.postMessage({ output: lines.join('\n') || 'Finished.', plots: JSON.parse(plots) })
  } catch (error) {
    self.postMessage({ error: [...lines, String(error)].join('\n') })
  }
}
