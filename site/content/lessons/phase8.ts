import type { Phase } from '../model.ts'
import tracks from './phase8/tracks.ts'
import walks from './phase8/walks.ts'
import interviews from './phase8/interviews.ts'
import habits from './phase8/habits.ts'

const phase: Phase = {
  title: 'Specialization & Mastery',
  duration: 'Ongoing',
  summary: 'Look at four paths: swing trading, systematic trading, options income and factor investing. If you want a quant job, three maths lessons and a set of puzzles help you prepare for interviews. Pick one or two paths that fit your time and your nerves. Make one piece of work that someone else can check. Then test it again every year.',
  lessons: [...tracks, ...walks, ...interviews, ...habits],
  mission: {
    task: 'Pick one or two paths and finish one piece of work for each. It can be a swing casebook, a paper trading system that replays, an options stress sheet or a two-page factor mandate. If you want a quant job, make an interview notebook instead. In the notebook, solve one problem from each of the three maths lessons and two puzzles in full. Whatever you choose, add a page for your yearly check. Use pretend money only.',
    checklist: [
      'Say why the path fits your week, and what you will not risk.',
      'Show one full example with every sum. Then show one case where the idea fails or a check stops you.',
      'Name one research paper with its author, date and link. Write what would make you drop your idea.',
      'Save your data and rules. Set a date next year to repeat the old test, then add the new year.',
      'If you change a rule, call it version 2 and keep version 1.',
    ],
    model: 'I choose factor investing. I can give it two hours a week and one weekend every three months. I use ₹1,00,000 of pretend money, with ₹10,000 in each of 10 companies. My score is the average of the value rank and the quality rank. Company C has ranks 80 and 60, so it scores 70. Company D has 90 and 30, so it scores 60. C ranks higher, although D is cheaper.\n\nThis quarter, two companies on my list change. I sell ₹20,000 and buy ₹20,000. At 0.1% a side, that costs ₹40. My check also stopped a mistake. Company E looked good, but its results came out in May. My ranking is dated 31 March, so I cannot use them.\n\nIn a made-up year, I earn ₹9,000 before costs. Four changes cost 4 × 40 = ₹160, so I keep ₹8,840. The index earns ₹10,000. I am ₹1,160 behind. One year is too little to judge. I will stop if I am over ₹15,000 behind after three years. My journal has the paper’s author, date and link. Next January, I repeat version 1 on the saved data. It must give ₹8,840 again. Then I add the new year.',
  },
}

export default phase
