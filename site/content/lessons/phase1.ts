import type { Phase } from '../model.ts'
import charts from './phase1/charts.ts'
import value from './phase1/value.ts'
import contracts from './phase1/contracts.ts'

const phase: Phase = {
  title: 'Market Analysis',
  duration: '6–8 weeks',
  summary: 'Learn to look at a company in three ways. First, read what its price has done on a chart. Next, use its accounts to judge what the business may be worth. Then learn how futures and options work, and what they can cost you. Allow about four weeks for charts, two for company accounts and two for futures and options. Some of the practice can overlap.',
  lessons: [...charts, ...value, ...contracts],
  mission: {
    task: 'Pick three companies. For each one, write one page about the business and one page about its chart. Use the same date for all six pages, then compare them. This is practice on paper, so do not trade.',
    checklist: [
      'Write down the three companies, where your numbers came from and the date you stopped.',
      'Business page: compare profit with free cash flow. Work out P/E, ROE and debt to equity. Say if there is a moat.',
      'Business page: value the company twice, with one guess changed. Say what higher interest rates would do to it.',
      'Chart page: read the latest candle, the trend, and the support and resistance zones. Only then add one indicator and the volume.',
      'Chart page: write down what would prove your view wrong. Remember that random charts can show patterns too.',
      'Compare the two pages. Say where they agree, where they disagree and how far ahead each one looks.',
      'For one company, make up a call option and work out its result at two final prices.',
    ],
    model: 'Here is one made-up company, Mill, at ₹60 a share. Do the same for the other two.\n\nBusiness: Profit is ₹100 lakh and free cash flow is ₹65 lakh, because some customers have not paid and Mill bought machines. With 10 lakh shares, it earns ₹10 a share. P/E is 60 ÷ 10 = 6. ROE is 100 ÷ 300 = 33%. Debt to equity is 150 ÷ 300 = 0.5. I see no moat. If owners get ₹65 lakh a year for ever, then at 10% Mill is worth 65 ÷ 0.10 = ₹650 lakh, or ₹65 a share. At 13% it is ₹500 lakh, or ₹50. Higher rates would hurt.\n\nChart: The trend is up. Resistance is ₹62. Today’s high was ₹63 but the close was ₹60, on low volume. So there is no breakout. A close below support at ₹55 would prove me wrong.\n\nCompare: The chart looks weeks ahead and the value looks years ahead. Neither gives a clear answer.\n\nOption: A ₹60 call costs ₹3. At ₹62 I lose ₹1. At ₹70 I gain ₹7.',
  },
}

export default phase
