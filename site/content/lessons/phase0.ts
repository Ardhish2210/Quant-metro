import type { Phase } from '../model.ts'
import trading from './phase0/trading.ts'
import investing from './phase0/investing.ts'

const phase: Phase = {
  title: 'Foundations of Markets & Money',
  duration: '2–3 weeks',
  summary: 'Start from zero. Learn why a share has two prices, who handles your order and what you really own when you buy. Then see how borrowing, short selling and small costs can hurt you. Last, learn how money grows and how to judge a result fairly. Use only pretend money here.',
  lessons: [...trading, ...investing],
  mission: {
    task: 'Watch the market open for two weeks. Then teach a friend three ideas without looking at your notes: the spread, trading with borrowed money, and short selling. Finish by showing how costs and the market index change what a profit means. Use pretend money only.',
    checklist: [
      'Open a paper-trading account, which uses pretend money. Do not add real money.',
      'Watch the first 20 minutes of each market day for two weeks. Write down the bid, the ask and the time.',
      'Show your friend the two prices of a share, and what a quick buy and sell costs.',
      'Show how a loan makes a loss bigger, and what a short seller owes.',
      'Take one pretend trade. Subtract the costs, then compare your return with a market index.',
    ],
    model: 'The spread: the bid is ₹99.90 and the ask is ₹100.10. I buy one share and sell it at once. I pay ₹100.10 and get ₹99.90, so I lose 20 paise. Borrowing: I have ₹50 and borrow ₹50 to buy one share at ₹100. It falls to ₹90. I still owe ₹50, so I have ₹40 left. The share fell 10%, but I lost ₹10 of my ₹50. That is 20%. Short selling: I borrow a share and sell it for ₹100. I owe a share, not ₹100. The price rises to ₹110. I pay ₹110 to buy one back, so I lose ₹10 before fees. Costs and the index: I put in ₹1,000 of pretend money and gain ₹80. Costs take ₹20, so I keep ₹60. That is 6%. The index made 7% over the same dates. I made money, but I was 1 percentage point behind the market.',
  },
}

export default phase
