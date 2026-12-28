import type { Lesson } from '../../model.ts'

const edge: Lesson[] = [
  {
    id: 'expectancy', phase: 2, lines: [76],
    title: 'What does an average trade earn?',
    hook: 'One trader wins 7 times out of 10 and slowly goes broke. Another loses 6 times out of 10 and makes money. How?',
    story: 'Two friends play ten cricket matches. Rohan scores 30 runs in every match. Sameer gets out for 10 in six of them, and people laugh at him. But in the other four he scores 90. Now add up the season. Rohan has 300 runs, an average of 30. Sameer has 60 + 360 = 420, an average of 42. Sameer failed more often, yet he scored more. How often you do well is only half of the story.',
    explain: [
      'Expectancy is the average result of one trade, if you could take the same kind of trade many times. It joins two facts. One is how often you win. The other is how much you win or lose each time.',
      'Most people look only at how often they win. But many small wins and a few big losses can leave you with less money than you started with. You need both facts together.',
      'Trades come in different sizes, so traders use a unit called R. One R is the amount you planned to lose. If you planned to lose ₹50, then 1R is ₹50. A gain of ₹100 is +2R. A loss of ₹50 is −1R.',
      'Why does this matter? If your average trade loses money, then taking more trades only loses more. Being careful with size cannot repair that.',
    ],
    words: [
      ['Win rate', 'The share of your trades that make money. Four wins in ten is 40%.'],
      ['R', 'The amount you planned to lose on a trade. It is a unit for comparing trades of any size.'],
      ['Risk-reward', 'What you plan to lose next to what you hope to gain, with the risk first. 1:2 means risk 1 to gain 2.'],
      ['Expectancy', 'The average gain or loss of one trade.'],
      ['Break-even win rate', 'How often you must win so that you end with no gain and no loss.'],
      ['Target', 'The price where you plan to sell for a profit.'],
    ],
    steps: [
      ['Write down your 1R', 'Before you buy, you know your entry price and your stop. Multiply the gap between them by the number of shares. That is your planned loss, so it is your 1R. Say it is ₹50. From now on, ₹50 is your measuring stick. It lets you compare a small trade with a big one.'],
      ['Look at the reward', 'Now look at your target. If you would gain ₹100 there, the reward is 2R. People write this as 1:2. The roadmap for this course asks for at least 1:2. But remember that it is only a plan. You may get out early. The price may also jump past your stop.'],
      ['Count how often you win', 'Divide your wins by all your trades. Four wins in ten trades is 40%. Nobody can tell you this number before you trade. You can only estimate it from a long record. A trade that ends at zero still counts as one of the trades.'],
      ['Put the two together', 'Multiply how often you win by how much you win. Do the same for your losses. Then subtract the second answer from the first. With 40% wins of 2R, you get 0.8R. With 60% losses of 1R, you lose 0.6R. What is left is +0.2R for each trade.'],
      ['Take off the costs', 'Every trade pays brokerage, tax and the spread. Take the usual cost away from your average. If 1R is ₹50, then +0.2R is ₹10. If each trade costs you ₹12, you really lose ₹2 a trade. The idea was fine. The costs turned it into a loser.'],
      ['Do not trust a short record', 'Ten trades can go well by luck alone. Bad luck works too. Even with a true average of +0.2R, you would lose money over your first 20 trades about one time in four. So collect many trades taken with the same rules. If you change the rules, start counting again.'],
    ],
    lab: 'paths', tryIt: 'Leave every slider as it is. Win chance % is 40, Win (R) is 2 and Loss (R) is 1. Work out the average yourself, then press “Run 1,000 paths”. The sum says 0.2R a trade, and the runs gave 0.193R. Now set Win chance % to 70, Win (R) to 0.5 and Loss (R) to 1.5. Guess first, then run it again. You win 7 times out of 10, but the average is −0.1R. Look at “60 of your 1,000 futures” and see how many lines end below the start. Then set “Rank by final equity” to 500, the middle result. It ends near 71.',
    formula: 'Expectancy = win rate × average win − loss rate × average loss − average cost',
    formulaWords: 'The win rate is the share of trades that win. The loss rate is the share that lose. Write the average loss as a plain positive number, because the formula already subtracts it. If your wins and losses already include costs, leave out the last part. Otherwise you will count the costs twice.',
    walkthrough: [
      'You plan to lose ₹50, so 1R = ₹50. Your target would earn ₹100, which is 2R.',
      'You win 40% of the time: 0.4 × 2R = 0.8R.',
      'You lose 60% of the time: 0.6 × 1R = 0.6R.',
      'Expectancy: 0.8R − 0.6R = +0.2R. In rupees, that is 0.2 × 50 = ₹10 a trade.',
      'Check it with ten trades: 4 × 100 − 6 × 50 = ₹100. Shared over ten trades, that is ₹10 each.',
      'Now each trade costs ₹12. You are left with 10 − 12 = −₹2 a trade.',
    ],
    example: 'Now meet a trader who wins 70% of the time. Each win is ₹50, which is 1R. But he hates to accept a loss, so he waits and hopes. His losses grow to ₹150 each, or 3R. The sum is 0.7 × 50 − 0.3 × 150 = 35 − 45 = −₹10 a trade. He feels clever seven times out of ten. After 100 trades, he has lost about ₹1,000.',
    deeper: 'How often must you win just to break even? Set the average to zero and solve it. The answer is loss ÷ (win + loss). With wins of 2R and losses of 1R, that is 1 ÷ 3, or about 33%. With wins of 1R, it is 1 ÷ 2, or 50%. With wins of half an R, it is 1 ÷ 1.5, or about 67%. A bigger reward lets you be wrong more often.\n\nSo why not put every target very far away? Because the price reaches a far target less often. The size of your wins and the number of your wins pull against each other. You cannot choose both. That is why you must measure them together.\n\nThe plan and the result can also differ. Suppose you aim for 2R but often get nervous and sell early. Your real average win may be only 1.3R. Now you must win 1 ÷ 2.3, or about 43% of the time, just to break even.\n\nThe average hides the bumps as well. Two rules can both earn 0.2R a trade while one of them swings far more. And the win rate you use is only an estimate from the past. The market can change. The next lessons look at those bumps.',
    code: `# Ten trades. A win makes 100, a loss costs 50, and every trade costs 12.
for wins in [3, 4, 5]:
    outcomes = [100]*wins + [-50]*(10-wins)
    print(wins, "wins in ten. Average after costs:", sum(outcomes)/len(outcomes) - 12)`,
    trap: 'People put the target into the sum, not what they really earned. The plan said 2R, so they write 2R. But they sold early and made 1.2R on average. The answer then looks far better than the truth. Use the average of your real wins and your real losses.',
    realLife: 'Many trading apps show your win rate in big letters. Look for the average win and the average loss beside it, because you need all three. People who sell trading courses may say they win 90% of the time. Ask one question: how big are the losses in the other 10%? If each loss is ten times the size of a win, they are losing money.',
    recap: [
      'Expectancy is the average result of one trade.',
      '1R is the amount you planned to lose.',
      'Winning often is not enough. The size of each win and loss matters too.',
      '40% wins of 2R and 60% losses of 1R give +0.2R a trade.',
      'Take off costs, and use your real results instead of your targets.',
    ],
    scene: { kind: 'bars', labels: ['Wins add', 'Losses take', 'Average trade'], unit: 'R', frames: [
      { say: 'Trader A wins only 4 times in 10, but each win is 2R. Her wins add 0.8R a trade.', values: [0.8, 0, 0.8] },
      { say: 'She loses 6 times in 10, 1R each time. That takes 0.6R. She keeps +0.2R.', values: [0.8, -0.6, 0.2] },
      { say: 'Trader B wins 7 times in 10, but each win is only 1R. His wins add 0.7R.', values: [0.7, 0, 0.7] },
      { say: 'He loses 3 times in 10, but 3R each time. That takes 0.9R. He loses 0.2R a trade.', values: [0.7, -0.9, -0.2] },
    ] },
    quiz: [
      ['You buy at ₹40. Your stop is ₹38 and your target is ₹44. What is the planned risk to reward?', '1:2', '2:1', 'You risk 40 − 38 = ₹2 to gain 44 − 40 = ₹4. The risk comes first, so it is 2:4, which is 1:2. Writing 2:1 would mean you risk twice what you hope to gain.'],
      ['You win ₹1 in 70% of trades and lose ₹3 in the other 30%. What is the average trade?', '−₹0.20', '+₹0.40', '0.7 × 1 − 0.3 × 3 = 0.7 − 0.9 = −0.20. You get +0.40 if you subtract only 0.3 and forget that each loss is ₹3.'],
      ['Two trades win ₹6 each, one loses ₹4 and one ends at zero. What is the average?', '₹2', '₹2.67', 'The total is 12 − 4 = ₹8. You took four trades, so 8 ÷ 4 = ₹2. You get ₹2.67 if you leave out the trade that ended at zero, but it was still a trade.'],
    ],
    recall: 'Make up a trader who loses more often than she wins but still earns money. Show the sum to a friend. Then add a cost per trade that turns her profit into a loss.',
    reading: ['CME: The Mathematics of Trading Success', 'https://www.cmegroup.com/education/courses/trade-and-risk-management/the-mathematics-of-trading-success.html', 'Compare how often you win with how big the wins and losses are.'],
  },
  {
    id: 'drawdown-recovery', phase: 2, lines: [77, 88],
    title: 'Why losses are hard to win back',
    hook: 'You lose half your money. Then you gain 50%. Are you back where you started? No. You are still a quarter short.',
    story: 'Dev climbs a hill of 100 steps. Near the top he slips and slides down to step 50. The slide takes a few seconds. To reach the top again, he must double the height he has left. If he had slipped only to step 90, he would need just ten more steps. The further he slides, the harder the climb. Your money falls and climbs in the same way.',
    explain: [
      'When your account falls, you lose a share of the big amount you had. When it grows again, you gain a share of the small amount you have left. So the same percentage brings back fewer rupees than it took.',
      'Take ₹1,000. A 50% loss takes ₹500, and you have ₹500 left. Now you gain 50%. That is only ₹250, because it is half of ₹500. You have ₹750. To get back to ₹1,000, you need a gain of 100%.',
      'The fall from your highest point is called a drawdown. Everyone who trades has them. Small ones are easy to climb out of. Deep ones can take a very long time, and some never end. So your main job is to keep them small.',
    ],
    words: [
      ['Equity', 'What your whole account is worth right now.'],
      ['Peak', 'The highest value your account has reached so far.'],
      ['Trough', 'The lowest value after that peak.'],
      ['Drawdown', 'How far you are below the peak, as a percentage of the peak.'],
      ['Maximum drawdown', 'The worst drawdown you have ever had.'],
      ['Recovery', 'Getting back to the old peak.'],
    ],
    steps: [
      ['Mark the highest point so far', 'Write down what your account is worth each day. Beside it, keep one more number: the highest value it has ever reached. This is the peak. It can go up or stay the same, but it never goes down. If your account goes ₹1,000, ₹1,200, ₹900, the peak is still ₹1,200.'],
      ['Measure the fall', 'Take the peak and subtract what you have now. Then divide by the peak. From ₹1,200 to ₹900 is a fall of ₹300. And 300 ÷ 1,200 = 25%. That is your drawdown. It does not matter that you started with ₹1,000. You always measure from the highest point.'],
      ['Work out the climb back', 'Now ask how much you must gain from here. You need ₹300, and you have ₹900. So 300 ÷ 900 = about 33%. The fall was 25%, but the climb is 33%. The missing money is the same. You are only dividing it by a smaller number.'],
      ['See how fast it gets worse', 'For small losses, the two numbers are close. A 10% loss needs about 11%. A 20% loss needs 25%. Then it gets steep. A 50% loss needs 100%. A 75% loss needs 300%. A 90% loss needs 900%. One very big loss is far worse than a few small ones.'],
      ['Choose your pause point now', 'Pick a drawdown that makes you stop and think, such as 5% or 10%. Write it in your plan. When you reach it, take no new trades. Look at what happened first. Choose this number on a calm day, because in a bad week you will not think clearly.'],
      ['Do not double up', 'After a loss, a bigger trade feels like the quick way home. It is also the quick way into a deeper hole. If that trade fails too, the climb gets even longer. Keep your usual small risk, or make it smaller. It is slower, but you stay in the game.'],
    ],
    lab: 'paths', tryIt: 'Leave the settings as they are and press “Run 1,000 paths”. The slider “Rank by final equity” starts at 100, so you see one of the weaker paths. Its worst drawdown is 36.84%, from 106 down to 66.95. It needs a gain of 58.34%, and it never gets back. Press “Find recovery” to see a path that did. Then press “Find unrecovered dip” for the worst path of all. It fell 61.97% and needed 162.94%. Stay there, set “Risk per R %” to 1 and run it again. Now the worst path falls only 28.63%.',
    formula: 'Drawdown = (peak − value now) ÷ peak. Gain needed = drawdown ÷ (1 − drawdown).',
    formulaWords: 'For the drawdown, take the highest value so far and subtract what you have now. Divide by the highest value. For the gain you need, divide the drawdown by the part you still have. If you lost 20%, you still have 80%. So 0.20 ÷ 0.80 = 0.25, which is 25%.',
    walkthrough: [
      'Your account has a peak of ₹1,000 and falls to ₹800.',
      'Drawdown: (1,000 − 800) ÷ 1,000 = 0.20, or 20%.',
      'You need ₹200 more and you have ₹800. So 200 ÷ 800 = 25%.',
      'Now a deeper fall, from ₹1,000 to ₹500. The drawdown is 50%.',
      'You need ₹500 more and you have ₹500. So 500 ÷ 500 = 100%.',
      'If you gain only 50%, you have 500 × 1.5 = ₹750. You are still ₹250 short.',
    ],
    example: 'An account goes ₹1,000, ₹1,200, ₹900, ₹1,050 and then ₹1,300. The peak before the fall is ₹1,200, and the low after it is ₹900. So the worst drawdown is 300 ÷ 1,200 = 25%. From ₹900, you need about 33.3% to see ₹1,200 again. At ₹1,300 the account has a new peak, so the drawdown today is zero. But the worst one on your record is still 25%.',
    deeper: 'Losses in a row add up in an uneven way too. Say you lose 10% five times. You do not lose 50%, because each loss is 10% of what is left. You keep 0.9 × 0.9 × 0.9 × 0.9 × 0.9, or about 59% of your money. The drawdown is about 41%, and you need about 69% to get back.\n\nThink about time as well. Suppose you could earn 10% every year, which nobody can promise. After a 20% loss, you would need a little over two years to get back. After a 50% loss, you would need a little over seven. The loss was two and a half times as big, but the wait is about three times as long.\n\nHow often you look can change the answer. If you write down your account only on Fridays, you may miss a deep fall on Wednesday that was gone by Friday. So say how often you measured. Money you add or take out also confuses the sum. If you take out ₹200 to pay a bill, that is not a trading loss. Correct for it first.\n\nA total loss is different from all the others. If you have nothing left, no gain can help you, because any percentage of zero is zero. That is the real reason to keep each trade small. You are protecting your chance to go on.',
    code: `values = [1000, 1200, 900, 1050, 1300]
peak = values[0]   # the highest value so far
worst = 0
for value in values:
    peak = max(peak, value)
    worst = max(worst, 1 - value / peak)
print(f"Maximum drawdown: {worst:.1%}")
print(f"Gain needed from the low point: {worst / (1 - worst):.1%}")`,
    trap: 'Some people take the highest and the lowest value on a chart and subtract. That is wrong if the low came first. An account that climbs from ₹500 to ₹1,000 has no drawdown at all. The peak must come before the fall.',
    realLife: 'A fund’s fact sheet may show a “maximum drawdown”. It is the worst fall for someone who bought at the top. Put your own money into that number. If it says 40%, imagine ₹1,00,000 turning into ₹60,000. Then ask yourself if you could have stayed calm. A fund with a smaller drawdown is often easier to hold on to.',
    recap: [
      'You lose a share of a big number. You win back a share of a smaller one.',
      'A 50% loss needs a 100% gain.',
      'Measure a drawdown from the highest point before the fall.',
      'Small falls are easy to climb out of. Deep ones are not.',
      'Choose your pause point on a calm day, and never double up to win back a loss.',
    ],
    scene: { kind: 'bars', labels: ['You lose', 'You need to gain'], unit: '%', frames: [
      { say: 'Lose 10%, and you need about 11% to get back.', values: [10, 11.11] },
      { say: 'Lose 20%, and you need 25%.', values: [20, 25] },
      { say: 'Lose 50%, and you need 100%. You must double what is left.', values: [50, 100] },
      { say: 'Lose 75%, and you need 300%. This is why you keep losses small.', values: [75, 300] },
    ] },
    quiz: [
      ['Your account grows from ₹100 to ₹150, then falls to ₹120. What is the drawdown?', '20%', '0%, because you are still in profit', 'Measure from the peak: (150 − 120) ÷ 150 = 20%. You are still above your first ₹100, so it may not feel like a fall. But you are ₹30 below your highest point.'],
      ['You lose 10%. What gain brings you back?', 'About 11.11%', 'Exactly 10%', '₹100 falls to ₹90. You need ₹10 more, and 10 ÷ 90 = 11.11%. A gain of 10% gives you only ₹9, so you would have ₹99.'],
      ['Your account reaches a new high. What happens to the maximum drawdown on your record?', 'It stays the same', 'It goes back to zero', 'Your drawdown today is zero, because you are at a new peak. But the maximum is the worst fall you have ever had. A new high does not erase the past.'],
    ],
    recall: 'A friend has lost 40% and wants to trade twice as big to win it back. Show them how much they must gain. Then explain why bigger trades are a bad idea.',
    reading: ['Morningstar: Maximum Drawdown', 'https://www.morningstar.com/investing-terms/maximum-drawdown', 'See how the fall from a high point differs from ordinary ups and downs.'],
  },
]

export default edge
