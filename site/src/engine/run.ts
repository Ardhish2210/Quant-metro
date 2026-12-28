import { rates } from '../../content/rates'
import { parseCSV, simulate, type Regime } from './data'
import { backtest, type Bar, type Settings } from './engine'
import reference from './reference.py?raw'

export type Request = Settings & { source: Regime | 'csv' | 'ecb'; seed: number; file: File | null }
export type Result = Awaited<ReturnType<typeof run>>
export type Reply = Result | { error: string }

export async function run(input: Request) {
  const { build, source, file, seed, fee, slip } = input
  let rows: Bar[]
  if (source === 'ecb') {
    if (build === 'pairs' || build === 'donchian') throw new Error('This strategy needs more than one daily price.')
    rows = rates.map(p => [p, p, p, p, 1, 1])
  } else if (source === 'csv') {
    if (!file) throw new Error('Choose a local CSV to start.')
    if (file.size > 2_000_000) throw new Error('Use a CSV smaller than 2 MB.')
    rows = parseCSV(await file.text(), build)
  } else {
    rows = simulate(source, seed)
  }
  const min = { ma: 75, high: 365, donchian: 32, rsi: 10, pairs: 90 }[build]
  if (rows.length < min) throw new Error(`Use at least ${min} daily prices to allow for warm-up.`)
  const result = backtest(rows, input)
  // Only validated numeric rows, never file text, are embedded in the Python cell.
  const code = `strategy, fee, slip = '${build}', ${fee}, ${slip}

${reference}
def report(rows):
    result = backtest(rows, strategy, fee, slip)
    for period in ['train', 'test']:
        s = result[period]
        print(period, 'net %.2f%%' % (100*s['net']),
              'hold %.2f%%' % (100*s['benchmark']), 'closed', s['count'])

# Daily inputs from this run
report([
${rows.map(row => JSON.stringify(row)).join(',\n')}
])`
  return { ...result, code }
}
