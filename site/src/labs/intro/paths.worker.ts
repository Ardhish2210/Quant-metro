import { simulate, type defaults } from './math'

self.onmessage = (event: MessageEvent<typeof defaults>) => {
  self.postMessage(simulate(event.data))
}
