import type { Phase } from '../model.ts'
import ideas from './phase5/ideas.ts'
import proof from './phase5/proof.ts'
import reality from './phase5/reality.ts'
import strategies from './phase5/strategies.ts'

const phase: Phase = {
  title: 'Strategy design and backtesting',
  duration: '8–10 weeks',
  summary: 'Turn an idea into a rule that anyone can follow. Learn how a test can fool you, then add real costs and rough markets. Build five strategies on paper. Finish with an honest report on two of them, including the parts you would like to hide.',
  lessons: [...ideas, ...proof, ...reality, ...strategies],
  mission: {
    task: 'Pick two of your five builds: moving averages, RSI(2), 52-week high, Donchian channel or pairs. Test both in the Backtest lab. Then write a one-page report that says what worked, what broke and what you tried. Use no real money.',
    checklist: [
      'Before you run anything, write down the two rules, the data, the seed, the costs and your loss limit.',
      'For each rule, copy the net return, buy and hold, the worst drop and the closed trades. Do this for both periods.',
      'Raise only the slippage and run again. Say if the result survives.',
      'Say where each rule fails. Mark what you saw as a fact and the reason as a guess.',
      'List every run you made. Say if there are too few trades to judge. Then plan one new test with the same rules.',
    ],
    model: 'These numbers are made up. They come from the lab’s Changing regimes data, Seed 42. Fees are 5 bp and slippage is 3 bp. My loss limit is a 20% drop. Each test period starts with ₹1,00,000. Holding returned 27.9% in the first period and −18.9% in the test.\n\nMoving averages made 2.3%, then lost 27.9%. That leaves ₹72,100. The gap to holding is −27.9 + 18.9 = −9 points. The worst drops were 34.8% and 28.2%, so it broke my limit twice. My guess is that it sells too late when prices turn. It closed only 5 test trades, too few to judge. With slippage at 15 bp, the test loss grows to 28.8%.\n\nRSI(2) lost 34.8%, then made 2.8%, or ₹1,02,800. It beat holding by 2.8 + 18.9 = 21.7 points in the test. But its first drop was 37.2%, so it also failed. My guess is that it keeps buying in a long fall. At 15 bp, the test gain becomes a 2% loss. I made four runs and show them all. Both rules stay on paper. Next, I will run the same rules on a new seed.',
  },
}

export default phase
