import type { Phase } from '../model.ts'
import chance from './phase4/chance.ts'
import series from './phase4/series.ts'
import projects from './phase4/projects.ts'

const phase: Phase = {
  title: 'Quant foundations',
  duration: '8–10 weeks',
  summary: 'Write your first Python code and use it to ask honest questions about prices. Learn what an average hides, how much to trust an alarm, and how to tell skill from luck. See how prices move over time and move together. Then clean price data, measure returns and risk, and finish three small projects. Allow about four weeks for the statistics and six for Python. The two can overlap. At the end, you join the pieces in one notebook that anyone can check.',
  lessons: [...chance, ...series, ...projects],
  mission: {
    task: 'Build one notebook from an empty page. Use a short list of made-up daily prices for a fund and a market. Show the returns, the money after each day, the risk and what you can fairly say about luck. Then ask someone else to run it from the first cell and check a row by hand.',
    checklist: [
      'At the top, write where the prices came from, the time between them, the cash rate and the costs.',
      'Check the data for missing days, copies and wrong order. Then work out the simple returns.',
      'Show the money after each day, starting with the first amount. Add the average, spread, Sharpe and worst drawdown.',
      'Compare the fund with the market on the same days. Give the correlation and the slope, and do not claim a cause.',
      'Ask how often luck alone would do this well. Then use Bayes to say how much a good start should change your mind.',
      'Mix the fund and the market 60/40 for one day, using weights times returns.',
      'Add your three projects: the moving averages, the 60/40 portfolio and the bell curve check.',
      'Say what the data cannot show, such as whether the gap between two prices will stay steady.',
      'Restart, run every cell in order and get the last amount in a second way.',
    ],
    model: 'Money: My made-up fund closes at 100, 110, 99, 108.90 and 119.79. Cash earns 0% and there are no costs. The returns are +10%, −10%, +10% and +10%. So ₹1,000 becomes ₹1,100, ₹990, ₹1,089 and ₹1,197.90. Check: 1,000 × 119.79 ÷ 100 = ₹1,197.90. The average is 20 ÷ 4 = 5%. The spread is √(300 ÷ 3) = 10%. Daily Sharpe is 5 ÷ 10 = 0.5. The worst drawdown is 990 ÷ 1,100 − 1 = −10%.\n\nMarket: It returns +5%, −3%, +3% and −1%. The slope is 80 ÷ 40 = 2 and the correlation is 80 ÷ √(40 × 300) = 0.73. This does not prove a cause. A 60/40 mix made 0.6 × 10 + 0.4 × 5 = 8% on day 1.\n\nLuck: The fund rose on 3 of 4 days. A fair coin does that well 5 times in 16, or 31%. Suppose 10 of 100 funds have skill and 8 of those start this well. About 28 of the other 90 do too. So the chance of skill is 8 ÷ 36 = 22%. Four days cannot show fat tails or a steady gap. I need more data.',
  },
}

export default phase
