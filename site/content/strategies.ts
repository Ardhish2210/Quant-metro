import type { BuildId, Question, Scene, Step } from './model.ts'
import trends from './strategies/trends.ts'
import reversals from './strategies/reversals.ts'
import options from './strategies/options.ts'
import events from './strategies/events.ts'
import factors from './strategies/factors.ts'
import mixes from './strategies/mixes.ts'

export interface Strategy {
  id: string
  title: string
  family: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  period: 'Intraday' | 'Days' | 'Weeks' | 'Months'
  data: string
  idea: string
  why: string[]
  steps: Step[]
  formula: string
  experiment: {
    input: string
    min: number
    start: number
    max: number
    output: string
    calculate: (x: number) => number
    python: string
  }
  failure: string
  costs: string
  mistake: string
  check: Question
  source: string
  build?: BuildId
  story: string
  formulaWords: string
  walkthrough: string[]
  scene: Scene
}

const families = ['Trend following', 'Breakout', 'Momentum', 'Mean reversion', 'Statistical arbitrage', 'Carry',
  'Volatility', 'Factor', 'Event and calendar', 'Portfolio', 'Market making', 'Machine learning']

export const strategies = [...trends, ...reversals, ...options, ...events, ...factors, ...mixes]
  .sort((a, b) => families.indexOf(a.family) - families.indexOf(b.family))
