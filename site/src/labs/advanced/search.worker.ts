import { search } from './models'

self.onmessage = ({ data }: MessageEvent<Parameters<typeof search>>) => {
  self.postMessage(search(...data))
}
