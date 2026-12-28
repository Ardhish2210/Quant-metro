import type { Lesson } from '../../model.ts'

const stake: Lesson[] = [
  {
    id: 'position-sizing', phase: 2, lines: [9, 70, 74, 75, 88, 250],
    title: 'How many shares should you buy?',
    hook: 'Two people each buy 100 shares of the same company at the same price. One of them is planning to risk five times as much as the other. How?',
    story: 'Your mother gives you ₹1,000 for the village fair. You want the day to last. So you make a rule: no single game may cost you more than ₹10. A ring toss costs ₹2 a throw, so you can have 5 throws. A shooting game costs ₹5 a shot, so you can have only 2. You did not start with the number of throws. You started with the most you could lose.',
    explain: [
      'Most beginners ask, “How many shares can I afford?” A safer question is, “How much will I lose if I am wrong?” You choose that amount first. The number of shares comes out of a small sum. This is called position sizing.',
      'Two amounts matter, and they are easy to mix up. The money in the trade is what you pay for the shares. The money at risk is what you plan to lose if the trade fails. You can put ₹25,000 into a trade and plan to lose only ₹1,000 of it.',
      'Go back to the two people. Both buy 100 shares at ₹500, so both pay ₹50,000. One plans to get out at ₹490 and risks ₹1,000. The other plans to get out at ₹450 and risks ₹5,000. The exit price made the difference.',
      'Everyone has losing trades. If each loss is small, you can be wrong many times and still have money left to learn with. That is the whole reason for this lesson.',
    ],
    words: [
      ['Position', 'The shares you hold in one trade.'],
      ['Account equity', 'What your whole account is worth now, with gains and losses on open trades counted.'],
      ['Stop', 'The price at which you plan to get out because your idea was wrong.'],
      ['Money at risk', 'The number of shares times the gap between your entry and your stop.'],
      ['1–2% rule', 'Plan to lose no more than 1% or 2% of your account on one trade.'],
      ['Structure', 'Shapes on the chart that matter, such as a recent low.'],
      ['ATR', 'Average true range. It tells you how far a price usually moves in one period, with jumps counted.'],
    ],
    steps: [
      ['Set the most you will lose', 'Look at what your account is worth today, not what you first put in. Take 1% of it. With ₹1,00,000, that is ₹1,000. The rule allows up to 2%, but this is a limit, not a target. You may risk less. You may also skip the trade and risk nothing.'],
      ['Ask what would prove you wrong', 'You buy because you expect something. Find the price that would show it is not happening. That price is your stop. Choose it before you look at how many shares it allows. If you do it the other way round, you will be tempted to pick the stop that lets you buy more.'],
      ['Way one: use the chart', 'Suppose the price fell to ₹483 last week and then bounced. Buyers stepped in there. If it now falls below ₹483, those buyers may have gone. So you put the stop a little lower, at ₹480. This is a structure stop. It sits just past a place that matters on the chart.'],
      ['Way two: use ATR', 'Some shares jump around more than others. A stop that is too close gets hit by an ordinary day. So you measure the usual move. If ATR is ₹10, two ATRs are ₹20. An entry at ₹500 then gives a stop at ₹480. A jumpier share gets a wider stop.'],
      ['Divide and round down', 'Now divide the most you will lose by the loss on one share. Here that is 1,000 ÷ 20 = 50 shares. If the answer is not whole, always round down. Rounding up would take you over your limit. If the answer is below 1, skip the trade.'],
      ['Check that you can pay', 'A close stop can allow a huge number of shares. With a stop at ₹499, you risk only ₹1 a share. The sum then says 1,000 shares, which cost ₹5,00,000. You do not have that. So check the total cost against your cash. Leave some room for fees too.'],
    ],
    lab: 'sizing', tryIt: 'Leave Account ₹ at 100000, Risk % at 1, Entry ₹ at 500 and Stop ₹ at 480. The lab allows 50 shares. Now change Stop ₹ to 460, so the gap is twice as wide. The answer drops to 25 shares, but the “Planned stop loss ₹” bar stays at 1,000. Next, try 490. The sum allows 100 shares, but they cost ₹50,000. The lab says “Reject it”, because Cash cap ₹ is only 30000. Last, keep the stop at 490 and change Account ₹ to 500. You can now lose only ₹5, but one share risks ₹10. The lab tells you to skip the trade.',
    formula: 'Shares = round down (account × risk % ÷ (entry − stop))',
    formulaWords: 'Account is what your whole account is worth now. Risk % is the small part of it you are ready to lose. Multiply them to get the most you will lose. Entry is your buying price and stop is your exit price if you are wrong. The gap between them is the loss on one share. Divide the first answer by the second and drop any part of a share.',
    walkthrough: [
      'The most you will lose: 1% of ₹1,00,000 = ₹1,000.',
      'The loss on one share: 500 − 480 = ₹20.',
      'The number of shares: 1,000 ÷ 20 = 50.',
      'Money in the trade: 50 × 500 = ₹25,000. That is 25% of your account.',
      'Money at risk: 50 × 20 = ₹1,000. That is 1% of your account.',
    ],
    example: 'Take a smaller account of ₹10,000. You risk 1%, which is ₹100. A share costs ₹50, and a recent low suggests a stop at ₹48. You risk ₹2 a share, so you can buy 100 ÷ 2 = 50 shares. Now use ATR instead. ATR is ₹2, so a stop two ATRs away sits at ₹46. You risk ₹4 a share and can buy only 25. The wider stop gave you fewer shares, not a bigger loss.',
    deeper: 'Why 1% and not 10%? Think of ten losses in a row. If you lose 1% of what is left each time, you still have about 90% of your money. If you lose 10% each time, you have only about 35%. The rule does not make a trade good. It keeps a bad run from ending your account.\n\nA stop is a plan, not a promise. Say you hold 50 shares with a stop at ₹480. Bad news comes out at night, and the share opens at ₹450. You get out near ₹450 and lose 50 × 50 = ₹2,500, not ₹1,000. This jump is called a gap. It is one more reason to keep the planned loss small.\n\nYou can put costs into the sum. Say fees for buying and selling are ₹40 in all. You also expect to lose about 50 paise a share to slippage. Take the ₹40 away first, which leaves ₹960. Add the 50 paise to the ₹20 gap. Now 960 ÷ 20.50 = 46.8, so you buy 46 shares, not 50.\n\nSome contracts do not work like shares. Each point of price may be worth a fixed sum, such as ₹25. A stop 20 points away then risks 20 × 25 = ₹500 on one contract. With ₹1,000 to risk, you can hold two. One last warning: if the entry and the stop are the same, the sum divides by zero. That is a mistake in the plan. It does not mean you can buy without limit.',
    code: `equity, entry, risk = 10000, 50, 0.01
# 48 is the chart stop. 46 is two ATRs away.
for stop in [48, 46]:
    distance = entry - stop
    if distance > 0:
        # Take the smaller of: what the risk allows, what the cash allows
        shares = min(int(equity*risk/distance), int(equity/entry))
        print("Stop:", stop, "Shares:", shares, "Money at risk:", shares*distance)`,
    trap: 'You want more shares, so you move the stop closer. The sum now allows more, and the risk still looks like 1%. But the stop no longer sits where your idea is wrong. A normal wobble can throw you out. Let the chart or ATR choose the stop, and let the stop choose the number of shares.',
    realLife: 'When you buy in a broker app, look at the order page. It shows the number of shares and the money you need. Those tell you the money in the trade. They do not tell you the money at risk. Work that out yourself and write it down before you press Buy. In trading firms, people often have limits on how much they may lose. The idea is the same.',
    recap: [
      'First decide how much you can lose. Then work out the shares.',
      'Money in the trade and money at risk are two different things.',
      'Put the stop where your idea is wrong, using the chart or ATR.',
      'A wider stop means fewer shares, for the same planned loss.',
      'A price jump can still cost you more than you planned.',
    ],
    scene: { kind: 'bars', labels: ['Your account', 'Money in the trade', 'Money at risk'], unit: '₹', frames: [
      { say: 'You have ₹1,00,000. You will risk 1% of it, which is ₹1,000.', values: [100000, 0, 1000] },
      { say: 'Entry ₹500, stop ₹480. You buy 50 shares for ₹25,000.', values: [100000, 25000, 1000] },
      { say: 'Stop at ₹460 instead. Now you buy only 25 shares. The risk is the same.', values: [100000, 12500, 1000] },
      { say: 'Stop at ₹490. The sum allows 100 shares. The cost jumps, but not the risk.', values: [100000, 50000, 1000] },
    ] },
    quiz: [
      ['Your account is worth ₹20,000 and you follow a 1% limit. What does the limit mean?', 'You plan to lose at most ₹200', 'You buy shares worth at most ₹200', '1% of 20,000 is 200. The limit is about the loss at your stop. It is easy to think it limits what you spend, but the shares can cost much more than ₹200.'],
      ['You can lose ₹100 in all. Each share risks ₹6. How many shares can you buy?', '16', '17', '100 ÷ 6 = 16.67, and you round down. Sixteen shares risk ₹96. Seventeen risk ₹102, which is over the limit. Normal rounding would give 17, so it is a common slip.'],
      ['ATR doubles, so your stop is now twice as far away. What happens to the number of shares?', 'It is cut to about half', 'It doubles', 'Each share now risks twice as much, so only half as many fit the same limit. “Double the stop, double the shares” sounds neat, but it would make your loss four times as big.'],
    ],
    recall: 'Explain to a friend how you decide the number of shares, in the right order: the stop, the most you will lose, the sum, and the cash check. Use your own numbers.',
    reading: ['CME: Proper Position Size', 'https://www.cmegroup.com/education/courses/trade-and-risk-management/proper-position-size.html', 'See how the distance to a stop becomes an amount of money for contracts of different sizes.'],
  },
]

export default stake
