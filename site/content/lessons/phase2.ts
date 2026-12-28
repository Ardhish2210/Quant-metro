import type { Phase } from '../model.ts'
import stake from './phase2/stake.ts'
import edge from './phase2/edge.ts'
import survival from './phase2/survival.ts'
import mind from './phase2/mind.ts'

const phase: Phase = {
  title: 'Risk Management & Psychology',
  duration: '3–4 weeks',
  summary: 'Learn how to stay in the game. First, decide how much one trade may lose and how many shares that allows. Next, see what an average trade earns and why big losses are hard to win back. Then learn how several trades can fail together, and how a losing streak can end your journey. Last, spot the feelings that push you to break rules, and write a one-page plan. Use only pretend money here.',
  lessons: [...stake, ...edge, ...survival, ...mind],
  mission: {
    task: 'Write your own trading plan on one page and put today’s date on it. Then test it on two pretend trades: one that your rules accept and one that they reject. Show the sums for both. If you find a question your page cannot answer, add the missing rule before you go on.',
    checklist: [
      'Write when you buy, when you sell, and what you do if an order does not fill.',
      'Work out the number of shares from your equity, your stop and your costs. Then work out what an average trade might earn.',
      'Set the most you can lose on one trade, on one related group and on the whole account. Say whether you may borrow.',
      'Choose a drawdown that makes you pause, a rule for starting again and a failure floor. Check them against a losing streak.',
      'Name one mind trap and the habit you will use against it. Pick a review day and write down every choice.',
    ],
    model: 'Version 1, pretend money, equity ₹1,00,000. I buy when a new quote beats each of the last five. I cancel unfilled orders at the next quote. I sell at my stop, my target or after ten quotes. If the price jumps past my stop, I sell at once. Limits: 1% a trade, 2% a group, 4% in total, ₹30,000 a share. No borrowing.\n\nAccepted: a tea share. Entry ₹250, stop ₹240, target ₹270, costs ₹40. (1,000 − 40) ÷ 10 = 96 shares, costing ₹24,000. A full loss is ₹1,000. A full win is 96 × 20 − 40 = ₹1,880. If I win 40% of the time, I average 0.4 × 1,880 − 0.6 × 1,000 = ₹152. That 40% is a guess to test. Rejected: a third bank share risking ₹900. My two bank trades already risk ₹2,000, so the group is full.\n\nI pause for a week at a 5% drawdown, then risk 0.5% for ten trades. Six full losses leave about ₹94,148, so I pause well above my ₹80,000 floor. After any loss I wait 30 minutes, to avoid revenge trading. I note every choice and review on Fridays.',
  },
}

export default phase
