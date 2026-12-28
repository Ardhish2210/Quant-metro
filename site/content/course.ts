import type { LabId, Stop } from './model.ts'
import { outline } from './outline.ts'

export const phases = outline
export const lessons = phases.flatMap(p => p.lessons)
export const lineNames = ['Market basics', 'Market analysis', 'Risk & psychology', 'Paper trading',
  'Quant foundations', 'Strategy design', 'Live trading', 'Advanced quant', 'Choose your path']
export const lines = ['#dbff79', '#88e9f4', '#ffae91', '#c4aeff', '#90efb6', '#f7d58a', '#f3a5cc', '#93b5ff', '#dbe6dd']
export const labGoals: Record<LabId, string> = {
  book: 'Buy and sell in a tiny market. See how a bigger order costs more per share.',
  margin: 'Borrow money to buy shares. Find the fall that takes everything you put in.',
  candle: 'Drag four prices to build a candle and see what it can tell you.',
  indicators: 'See averages, bands, volume, RSI and MACD on one chart. Change how far back they look.',
  random: 'One chart is real and one is made by chance. Can you tell them apart?',
  company: 'Change a company’s sales, costs and debt. Watch its profit, cash and value move.',
  options: 'Pick one or two options and see what they pay at every price.',
  sizing: 'Decide how much you can lose, then find out how many shares to buy.',
  paths: 'Run one set of rules a thousand times. See how lucky and unlucky it can get.',
  hacking: 'Test thousands of coin tossers and crown the “best” one. Then watch it fail.',
  backtest: 'Test five strategies on past prices, with costs. Compare them with doing nothing.',
  overfit: 'Pick the setting that worked best before. See how it does on new data.',
  pairs: 'Watch two linked prices drift apart, and bet on them coming back.',
  hedge: 'Sell shares to cancel the risk of an option. Then keep it balanced as the price moves.',
  frontier: 'Change one guess a little and watch the “best” mix jump.',
  kelly: 'Bet too small, just right and too big. See which one grows your money.',
  leakage: 'See how a model can cheat on its own exam, and how to stop it.',
  maker: 'Be the shopkeeper of the market. Offer two prices and avoid getting stuck with stock.',
  slice: 'Split one huge order into slices and see which way costs less.',
  desk: 'Trade with pretend rupees, write down why, and review your week.',
}

export const pad = (value: number) => String(value).padStart(2, '0')
export const lessonPath = (lesson: Pick<Stop, 'id'>) => `/learn/${lesson.id}`
export const missionPath = (id: number) => `/phase/${id}/mission`
export const phasePath = (id: number) => `/phase/${id}`
export const phaseNumber = (id: string | undefined) => id && /^[0-8]$/.test(id) ? Number(id) : -1
