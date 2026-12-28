import { useEffect, useRef, useState } from 'react'
import './python.css'

type Reply = { message: string } | { output: string; plots: string[] } | { error: string }

function Editor({ code }: { code: string }) {
  const [text, setText] = useState(code)
  const [reply, setReply] = useState<Reply>()
  const active = useRef<Worker | null>(null)
  const running = reply && 'message' in reply
  useEffect(() => () => active.current?.terminate(), [])

  function finish(result?: Reply) {
    active.current?.terminate()
    active.current = null
    setReply(result)
  }

  function run() {
    try {
      const worker = new Worker(new URL('python-worker.js', document.baseURI), { type: 'module' })
      active.current = worker
      setReply({ message: 'Starting Python in this browser…' })
      worker.onmessage = ({ data }: MessageEvent<Reply>) => {
        if (active.current !== worker) return
        if ('message' in data) setReply(data)
        else finish(data)
      }
      worker.onerror = event => {
        if (active.current === worker) finish({ error: event.message || 'Cannot load the Python worker. Reload and try again.' })
      }
      worker.postMessage(text)
    } catch (error) {
      finish({ error: `Unable to start Python: ${String(error)}` })
    }
  }

  return <div className="python-cell">
    <div className="row">
      <strong>Python</strong>
      {running ? <button onClick={() => finish({ output: 'Stopped.', plots: [] })}>Stop</button>
        : <button className="primary" disabled={!text.trim()} onClick={run}>Run code</button>}
      <button onClick={() => { finish(); setText(code) }}>Reset code</button>
    </div>
    <textarea aria-label="Python code" value={text} spellCheck={false} wrap="off"
      rows={Math.min(16, Math.max(4, text.split('\n').length + 1))} readOnly={!!running}
      onChange={e => { setText(e.target.value); setReply(undefined) }} />
    <div role="status">
      {reply && ('message' in reply ? reply.message : 'error' in reply ? <pre role="alert">{reply.error}</pre> :
        <><pre>{reply.output}</pre>{reply.plots.map((plot, i) =>
          <img key={i} src={`data:image/png;base64,${plot}`} alt={`Python plot ${i + 1} from the code above`} />)}</>)}
    </div>
    <small>Every run starts from zero. Only run code you trust. Big libraries such as NumPy are downloaded the first time you use them.</small>
  </div>
}

export default function PythonCell({ code }: { code: string }) {
  return <Editor key={code} code={code} />
}
