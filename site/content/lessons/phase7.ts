import type { Phase } from '../model.ts'
import pricing from './phase7/pricing.ts'
import swings from './phase7/swings.ts'
import blends from './phase7/blends.ts'
import bets from './phase7/bets.ts'
import models from './phase7/models.ts'
import markets from './phase7/markets.ts'

const phase: Phase = {
  title: 'Advanced Quant',
  duration: '4–6 months',
  summary: 'Learn how options get their prices and how to mix strategies in one account. Test what a machine has learned, trade big orders with care, and look for the hidden forces that move many shares. You start each idea with small numbers. The examples are for learning. They are not forecasts.',
  lessons: [...pricing, ...swings, ...blends, ...bets, ...models, ...markets],
  mission: {
    task: 'Plan one practice account that mixes two strategies: momentum and a pair trade. Your question is simple. After costs, does the mix give more return for each unit of risk than either strategy alone? Write the plan and do the sums on paper. Then say what result would make you drop the idea. An honest “no” is a good answer.',
    checklist: [
      'Write down your rules, costs and limits first. Lock away the newest prices for one final test.',
      'Work out the Sharpe ratio (extra return ÷ risk) for each strategy and for the mix. Use the same dates for all.',
      'Do the mix again with a high correlation, in case the two strategies start to fall together.',
      'Count how many pairs you searched, and how many could look good by luck.',
      'Work out the cost of one big order, including the shares you did not get.',
      'Say how a machine learning model may help, and how you will stop it from seeing the future.',
      'Price one option that limits a loss. Name one factor that could hurt both strategies.',
    ],
    model: 'These numbers are made up for practice. After costs, momentum earns 8% above cash with 10% risk, so its Sharpe is 0.80. The pair trade earns 6% with 10% risk, so 0.60. I put half in each. The return is 7%. With zero correlation, risk is √(5² + 5²) = 7.07%, and the Sharpe is 0.99. The mix wins. At a correlation of 0.8, risk is 9.49% and the Sharpe is 0.74. Now momentum alone wins.\n\nI want 6% risk, so I invest 6 ÷ 7.07 = 85% and keep 15% in cash. I searched 45 pairs. At a 5% false alarm rate, about 2 could be luck. One order for 100 shares at ₹50 cost ₹38 extra, or 0.76%. A model may only skip trades, and it learns from finished past trades. If a win makes ₹3 and a loss costs ₹2, I need a win chance above 2 ÷ 5 = 40%. A ₹100 put costs ₹4. If the share falls from ₹100 to ₹80, I lose ₹4 instead of ₹20. A market crash could hurt both strategies.\n\nThis is only arithmetic. I will drop the mix if it does not beat both strategies on the locked prices.',
  },
}

export default phase
