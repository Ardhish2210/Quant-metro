export const labNames = {
  book: 'Order book', margin: 'Margin call', candle: 'Candle builder',
  indicators: 'Indicator playground', random: 'Real or random?', company: 'Company X-ray',
  options: 'Option builder', sizing: 'Position sizer', paths: 'A thousand futures',
  hacking: 'P-hacking machine', backtest: 'Backtest lab', overfit: 'Overfit meter',
  pairs: 'Pairs lab', hedge: 'Hedging simulator', frontier: 'Frontier lab',
  kelly: 'Kelly lab', leakage: 'Leaky validation', maker: 'Market-maker game',
  slice: 'Order slicer', desk: 'Paper trading desk',
}

export type LabId = keyof typeof labNames
export type BuildId = 'ma' | 'rsi' | 'high' | 'donchian' | 'pairs'
export type Question = [prompt: string, correct: string, distractor: string, explanation: string]
export type Reading = [title: string, url: string, purpose: string]
export type Word = [term: string, meaning: string]
export type Step = [title: string, text: string]
type Span = [from: number, to: number]
type Level = [price: number, shares: number]

// Each lesson has one short animation. A frame is a caption plus the values the picture moves to.
export type Scene =
  | { kind: 'flow'; nodes: string[]; loop?: boolean; frames: { say: string; at: number }[] }
  | { kind: 'bars'; labels: string[]; unit?: '₹' | '%' | 'R' | '×'; frames: { say: string; values: number[] }[] }
  | { kind: 'line'; series: [label: string, points: number[]][]; frames: { say: string; to: number; levels?: [label: string, value: number][]; marks?: [label: string, point: number][] }[] }
  | { kind: 'candle'; ticks: number[]; frames: { say: string; to: number }[] }
  | { kind: 'book'; frames: { say: string; bids: Level[]; asks: Level[] }[] }
  | { kind: 'dots'; labels: string[]; frames: { say: string; counts: number[] }[] }
  | { kind: 'windows'; cells: number; frames: { say: string; train: Span; test: Span; gap?: Span }[] }
  | { kind: 'scatter'; x: string; y: string; points: [x: number, y: number][]; frames: { say: string; show: number; line?: [start: number, slope: number] }[] }
  | { kind: 'grid'; rows: string[]; cols: string[]; frames: { say: string; cells: number[][] }[] }

export interface Lesson {
  id: string
  phase: number
  lines: number[]
  title: string
  hook: string
  explain: string[]
  lab: LabId
  tryIt: string
  formula: string
  example: string
  deeper: string
  code?: string
  build?: BuildId
  trap: string
  quiz: [Question, Question, Question]
  recall: string
  reading: Reading
  story: string
  words: Word[]
  steps: Step[]
  formulaWords: string
  walkthrough: string[]
  realLife: string
  recap: string[]
  scene: Scene
}

// The few facts about a lesson that the map, progress and labs pages need.
export type Stop = Pick<Lesson, 'id' | 'title' | 'phase' | 'lab'>
export interface Outline {
  title: string
  duration: string
  lessons: Stop[]
}

export interface Mission {
  task: string
  checklist: string[]
  model: string
}

export interface Phase {
  title: string
  duration: string
  summary: string
  lessons: Lesson[]
  mission: Mission
}
