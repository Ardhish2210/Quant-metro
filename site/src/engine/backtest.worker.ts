import { run, type Request, type Reply } from './run'

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  let reply: Reply
  try {
    reply = await run(data)
  } catch (e) {
    reply = { error: e instanceof Error ? e.message : 'Could not run this backtest.' }
  }
  self.postMessage(reply)
}
