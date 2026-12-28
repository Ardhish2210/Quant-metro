import { useEffect, useState } from 'react'
import { defaults, drawdown, expectancy, recovery, type simulate } from './math'
import Trace from '../../motion/Trace'
import { Plot } from './ui'
import { fmt, useFields } from './fields'

// Sixty of the thousand paths, from the worst ending to the best.
function Fan({ paths, floor }: { paths: number[][]; floor: number }) {
  const some = Array.from({ length: 60 }, (_, i) => paths[Math.round(i * 999 / 59)])
  const top = Math.max(...some.flat()), low = Math.min(floor, ...some.flat())
  const steps = some[0].length - 1
  const y = (value: number) => 172 - 164 * Math.log(value / low) / Math.log(top / low)
  return <figure className="il-fan">
    <figcaption>60 of your 1,000 futures</figcaption>
    <svg viewBox="0 0 360 180" role="img" aria-label={`Sixty paths. The worst ends at ${fmt(some[0][steps])} and the best at ${fmt(some[59][steps])}.`}>
      <path d={`M4 ${y(100)}h352`} stroke="currentColor" />
      <path d={`M4 ${y(floor)}h352`} stroke="var(--orange)" strokeDasharray="4 4" />
      {some.map((path, i) => <Trace key={i} points={path.map((value, step) => [4 + 352 * step / steps, y(value)])}
        stroke={path[steps] >= 100 ? 'var(--accent)' : 'var(--orange)'} style={{ animationDelay: `${i * 14}ms` }} />)}
    </svg>
    <small>Same rules every time. Only the order and number of wins changed. The solid line is your start, 100. The dashed line is your failure floor.</small>
  </figure>
}

export function Paths() {
  const [v, field] = useFields(defaults)
  const [run, start] = useState<typeof defaults>()
  const [result, finish] = useState<ReturnType<typeof simulate>>()
  const [failed, fail] = useState(false)
  const [{ rank }, choose, set] = useFields({ rank: 100 })
  useEffect(() => {
    if (!run) return
    const worker = new Worker(new URL('./paths.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = e => finish(e.data)
    worker.onerror = () => fail(true)
    worker.postMessage(run)
    return () => worker.terminate()
  }, [run])
  const busy = !!run && !result && !failed
  const path = result?.paths[rank - 1]
  const dd = path && drawdown(path)
  return <>
    <p>Guess the average result before you run it. R is the amount you plan to lose on one trade. Here it is a percentage of the money you have at that moment. The seed fixes the luck, so keep it the same when you compare two settings.</p>
    <div className="il-fields">
      {field('chance','Win chance %',0,100)}
      {field('win','Win (R)',.5,3,.1)}
      {field('loss','Loss (R)',.5,2,.1)}
      {field('risk','Risk per R %',.5,10,.5)}
      {field('floor','Failure floor (start 100)',10,95)}
      {field('trades','Trades',10,250,10)}
      {field('seed','Seed',1,1000)}
    </div>
    <button className="primary" disabled={busy} onClick={() => {
      fail(false); finish(undefined); start({ ...v })
    }}>{busy ? 'Running…' : 'Run 1,000 paths'}</button>
    {failed && <p role="alert">The run failed. Please try again.</p>}
    {run && result && path && dd && <>
      <p role="status">Last run: {run.trades} trades at {run.risk}% risk, {run.chance}% wins, +{run.win}R or −{run.loss}R, seed {run.seed}. The sum says {fmt(expectancy(run.chance/100, run.win, run.loss))}R a trade. The runs gave {fmt(result.average,3)}R.
        {' '}<b>{result.touched}/1,000 ({fmt(result.touched/10)}%)</b> fell to {run.floor} or lower at some point. {result.below} ended there or lower. The lab keeps trading after a path hits the floor.</p>
      <Fan key={JSON.stringify(run)} paths={result.paths} floor={run.floor}/>
      {choose('rank','Rank by final equity (1 = worst)',1,1000)}
      <Plot title="Equity · final values" marks={dd.loss ? [dd.peak,dd.trough] : []} axis={`Trade 0 → ${run.trades}`} series={[
        ['Selected',path], ['Rank 500',result.paths[499]], ['Floor',path.map(() => run.floor)],
      ]}/>
      <p>Worst drawdown {fmt(dd.loss*100)}%: from {fmt(path[dd.peak])} at trade {dd.peak} down to {fmt(path[dd.trough])} at trade {dd.trough}.
        {' '}It takes a gain of {fmt(recovery(dd.loss)*100)}% to get back. {dd.loss === 0 ? 'It never fell.' : dd.restored < 0 ? 'It never got back.' : `It got back at trade ${dd.restored}.`}</p>
      <div className="il-key">
        <button disabled={result.recovered < 0} onClick={() => set({ rank: result.recovered+1 })}>Find recovery</button>
        <button disabled={result.underwater < 0} onClick={() => set({ rank: result.underwater+1 })}>Find unrecovered dip</button>
      </div>
    </>}
  </>
}
