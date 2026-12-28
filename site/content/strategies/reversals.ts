import type { Strategy } from '../strategies.ts'
import { average, path } from './path.ts'

// One day of five-minute prices. The first is the open and the last is just after 15:20.
const gapDay = [242, 244, ...path([[2, 244.5], [30, 248.6], [50, 246], [74, 241]], .4)]

// 100 × ln(A ÷ B). The first 59 days only feed the 60-day average.
const logRatio = path([[0, 50], [65, 50], [67, 60], [78, 67], [96, 52], [102, 50]], 1.2)

const reversals: Strategy[] = [
  {
    id: 'rsi', title: 'RSI(2)', family: 'Mean reversion',
    difficulty: 'Intermediate', period: 'Days', data: 'Daily closes', build: 'rsi',
    idea: 'Buy a share after two or three days of heavy falls. Sell it once the price has bounced.',
    story: 'A mango seller must catch the evening train home. He still has two crates left, so he cuts the price again and again. The mangoes are as sweet as they were at noon. A patient buyer waits for the lowest price, then buys. But sometimes the price is low because the fruit has gone bad. The buyer cannot always tell. A share that has fallen fast gives you the same puzzle.',
    why: [
      'Some sellers are in a hurry. A fund may have to pay back its investors this week. It sells even when the price is poor. That can push the price down for a few days. When the rush ends, the price may come back up.',
      'The seller on the other side may not be in a hurry at all. They may know that the company is in trouble. Then the low price is fair, and it can go lower. When you buy, you take the risk that the fall is real news.',
    ],
    steps: [
      ['Split each day into gain or loss', 'Take today’s closing price and subtract yesterday’s. A rise is a gain, and that day’s loss is zero. A fall is a loss, and that day’s gain is zero. Write a loss as a plain positive number. A fall of ₹8 is a loss of 8.'],
      ['Start the two averages', 'You need two daily changes to begin. Average the two gains. Then average the two losses. Now you have one average gain and one average loss.'],
      ['Update them each evening', 'Add the old average to today’s number and divide by 2. Do this once for gains and once for losses. Today counts for half. Older days fade away but never fully vanish. This method is called Wilder smoothing.'],
      ['Turn them into one score', 'The score is called the relative strength index, or RSI. It runs from 0 to 100. Near 0 means recent moves were almost all falls. Near 100 means they were almost all rises. The (2) in the name means it looks at about two days.'],
      ['Buy below 10, sell above 70', 'If RSI is below 10, buy at the next open. If it is above 70, sell at the next open. Exactly 10 or exactly 70 does nothing.'],
      ['In between, change nothing', 'From 10 to 70, keep what you have. If you own the share, stay in. If you hold cash, stay out. Do the same if the price has not moved at all, because then there is no score to read.'],
    ],
    formula: 'RSI = 100 × G ÷ (G + L)',
    formulaWords: 'G is the average gain and L is the average loss. Add them to get the total movement. RSI is the share of that movement that was upward, out of 100. If there are gains and no losses, RSI is 100. In the chart below, L stays at ₹9 and you move G.',
    walkthrough: [
      'Yesterday the average gain was ₹2 and the average loss was ₹10. Today the share falls ₹8.',
      'New average gain: (2 + 0) ÷ 2 = ₹1. New average loss: (10 + 8) ÷ 2 = ₹9.',
      'RSI = 100 × 1 ÷ (1 + 9) = 10. The rule needs a score below 10, so you do not buy.',
      'If the average gain were ₹0, RSI would be 100 × 0 ÷ 9 = 0. That is below 10, so you buy.',
      'If the average gain were ₹21, RSI would be 2,100 ÷ 30 = 70. You still hold. At ₹22 it is 2,200 ÷ 31 = 70.97, so you sell.',
    ],
    scene: { kind: 'line', series: [['Price', [100, 101, 100.5, 102, 101, 102.5, 102, 99, 96, 94, 91, 89, 90, 93, 95]]], frames: [
      { say: 'The price is calm. RSI stays between 10 and 90, and you hold cash.', to: 7 },
      { say: 'Two hard falls. RSI drops to 5.06, which is below 10.', to: 9 },
      { say: 'You buy the next day at ₹94.', to: 10, marks: [['Buy', 10]] },
      { say: 'The fall goes on to ₹89. You are down ₹5 a share, and the rule has no stop.', to: 12, marks: [['Buy', 10]] },
      { say: 'The price bounces to ₹93 and RSI jumps to 75.36. That is your signal to sell.', to: 14, marks: [['Buy', 10]] },
      { say: 'You sell the next day at ₹95. You made ₹1 a share before costs, after being ₹5 down.', to: 15, marks: [['Buy', 10], ['Sell', 15]] },
    ] },
    experiment: {
      input: 'Average gain (₹)', min: 0, start: 1, max: 36, output: 'RSI',
      calculate: x => 100*x/(x+9),
      python: `gain, loss = x, 9
rsi = 100*gain/(gain+loss)
print(rsi, "enter" if rsi < 10 else "exit" if rsi > 70 else "unchanged")`,
    },
    failure: 'The worst case is a share that falls day after day. RSI can stay near zero the whole time, so a low score does not mean the fall is over. This rule has no stop, a price where you give up and sell, so one long slide can wipe out many small wins. The limits of 10 and 70 were picked for teaching, not because they are proven to work.',
    costs: 'Trades often last only a few days, so each gain is small. You pay brokerage, tax and slippage, which means getting a worse price than you expected. A few paise of slippage on each side can eat a small bounce.',
    mistake: 'Many people sell as soon as RSI is back at 50, because 50 looks normal. This rule waits for a score above 70. If you change the exit, you are testing a different strategy.',
    check: ['You own the share. RSI is exactly 70 tonight. What do you do?', 'Hold', 'Sell', 'The rule sells only when RSI is above 70. Exactly 70 is not above it. It is tempting to sell because the number looks like the target.'],
    source: 'Relative_strength_index',
  },
  {
    id: 'bollinger', title: 'Bollinger reversion', family: 'Mean reversion',
    difficulty: 'Beginner', period: 'Days', data: 'Daily closes',
    idea: 'Buy a share when its price falls far below its usual range. Sell when it is back at its recent average.',
    story: 'Your bus to work takes about 40 minutes. Most days it is four minutes faster or slower. One day it takes 55. You do not plan for 55 minutes from now on. You guess that something odd happened, and that tomorrow will be closer to 40. But if a bridge has closed, the slow trip is the new normal. This strategy makes the same guess about a share price.',
    why: [
      'Sometimes a big holder must sell at once, perhaps to repay a loan. There may not be enough buyers that day. The price can then drop further than it usually does. Buyers who can wait give that seller quick cash. They hope the price returns to normal later.',
      'The person selling to you may be right. The company may have lost a large customer, so its shares are now worth less. In that case the old average is out of date. You are waiting for a price that may not come back.',
    ],
    steps: [
      ['Find the usual price', 'Take the last 20 closing prices before today. Add them up and divide by 20. This average is called the mean. Leave today out, so that today’s fall does not change what you call usual.'],
      ['Find the usual distance', 'See how far each of those 20 closes was from the mean. Square each distance, which means multiply it by itself. Average the 20 squares, then take the square root. The result is the standard deviation. We will call it the spread, because it shows how spread out the prices were.'],
      ['Draw the buying line', 'Multiply the spread by 2 and take it away from the mean. If today’s close is below that line, buy at the next open. A close exactly on the line is not enough.'],
      ['Work out a new mean each day', 'Every evening, drop the oldest close and add the next one. The mean moves a little each day. So your selling target moves too.'],
      ['Sell at the mean', 'When a close is at or above the latest mean, sell at the next open. Again, use the 20 closes before that day.'],
      ['Skip a frozen price', 'If all 20 closes were the same, the spread is zero. Do not buy, because you cannot divide by zero.'],
    ],
    formula: 'Distance = (close − mean) ÷ spread. Buy below −2. Sell at 0 or above.',
    formulaWords: 'Take today’s close and subtract the usual price. Then divide by the usual distance. The answer says how many “usual distances” away you are. A minus sign means below the mean. Some books write this distance with the symbol σ, said “sigma”. In the chart below, the mean stays at ₹100 and the spread at ₹4. You move today’s close.',
    walkthrough: [
      'A tiny example of spread: two closes, ₹96 and ₹104. The mean is ₹100 and each one is ₹4 away.',
      'The squares are 16 and 16. Their average is 16, and the square root of 16 is 4. So the spread is ₹4.',
      'The buying line is 100 − 2 × 4 = ₹92.',
      'Today’s close is ₹90. The distance is (90 − 100) ÷ 4 = −2.5. That is below −2, so you buy.',
      'If the close were ₹92, the distance would be −8 ÷ 4 = −2. That is on the line, so you wait.',
    ],
    scene: { kind: 'line', series: [
      ['Price', [100, 103.33, 105.38, 105.38, 103.33, 100, 96.67, 94.62, 94.62, 96.67, 90, 89, 86, 84, 85, 88, 91, 93, 95, 94]],
      ['Mean of the 20 closes before', [100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 99.5, 98.78, 97.81, 96.75, 95.83, 95.23, 94.95, 94.86, 94.88]],
    ], frames: [
      { say: 'The price moves around ₹100. The spread is ₹4, so the buying line is ₹92.', to: 10, levels: [['Buy below', 92]] },
      { say: 'The price closes at ₹90, below the line. You buy the next day at ₹89.', to: 12, levels: [['Buy below', 92]], marks: [['Buy', 12]] },
      { say: 'It falls to ₹84. You are ₹5 down. The mean is sinking too.', to: 14, marks: [['Buy', 12]] },
      { say: 'The price reaches the mean. But the mean is now about ₹95, not ₹100.', to: 19, marks: [['Buy', 12]] },
      { say: 'You sell the next day at ₹94. You made ₹5 before costs. You had hoped for ₹11.', to: 20, marks: [['Buy', 12], ['Sell', 20]] },
    ] },
    experiment: {
      input: 'Close (₹)', min: 84, start: 90, max: 116, output: 'Distance (in spreads)',
      calculate: x => (x-100)/4,
      python: `z = (x-100)/4
print(z, "enter" if z < -2 else "exit" if z >= 0 else "wait")`,
    },
    failure: 'The worst case is bad news that lasts, such as a big drop in profit. The price stays low, and each low close pulls the mean down. In the end the price can meet the mean far below where you bought. The rule then sells at a loss.',
    costs: 'You pay the ask, which is the lowest price a seller will take. When others rush to sell, it can be far above the last price you saw. When you test this rule, buy at the ask and not at the last price.',
    mistake: 'People hear “two spreads away” and think a bounce is almost sure. The number only tells you how unusual today’s price is. It does not tell you the chance of a bounce.',
    check: ['The mean is ₹100 and the spread is ₹4. Today’s close is ₹92. Do you buy?', 'No', 'Yes', 'The buying line is 100 − 8 = ₹92. The close is on the line, not below it. It is tempting to buy because ₹92 looks low enough, but the rule needs less than ₹92.'],
    source: 'Bollinger_Bands',
  },
  {
    id: 'reversal', title: 'Short-term reversal', family: 'Mean reversion',
    difficulty: 'Intermediate', period: 'Days', data: 'Multiple price series',
    idea: 'Each evening, find the share that fell most today. If the fall is big enough, own it for one day.',
    story: 'Three friends play cricket every Sunday. Today Asha is out for 2, far below her usual score. You guess that she had one bad day and will do better next week. Often a very bad day is partly bad luck. But suppose she has hurt her wrist. Then next Sunday may be just as bad. This strategy backs the share that had the worst day and hopes it was only bad luck.',
    why: [
      'A fund may need cash because its investors want their money back. It may sell a share that is easy to trade, even if nothing is wrong with the company. All that selling in one day can push the price too low. The buyer is taking on shares that someone had to sell quickly.',
      'The seller may also be selling for a good reason. The company may have warned that its profit will be poor. Many people need more than one day to react to news like that. If so, the price can fall again tomorrow, while you own the share.',
    ],
    steps: [
      ['Measure each share’s day', 'The rule watches three shares, A, B and C. After the market shuts, work out how much each one moved today, in percent. This is its one-day return.'],
      ['Use adjusted prices', 'A dividend is cash that a company pays to its shareholders. When it is paid out, the share price usually drops by about that much. The owner has not lost that money. Adjusted prices correct for this, and for a split, where one share is cut into several.'],
      ['Pick the worst one', 'Line up the three returns and take the lowest. If two shares tie, take the one whose name comes first in the alphabet. A fixed tie rule stops you from picking the one you like.'],
      ['Check that the fall is big enough', 'Buy only if the worst return is below −3%. A fall of exactly 3% does not count. If no share fell that far, stay in cash.'],
      ['Buy, wait one day, sell', 'Buy at the next open. Sell at the open after that. If you buy on Tuesday morning, you sell on Wednesday morning, whether you are up or down.'],
      ['Then look again', 'After Wednesday’s market shuts, start again from the first step. You never own two shares at once.'],
    ],
    formula: 'Worst return = min(A, B, C). Buy that share if the worst return < −3%.',
    formulaWords: 'The word min means “the smallest of these”. A fall is a minus number, so the biggest fall is the smallest number. The sign < means “is lower than”. In the chart below, B is fixed at −2% and C at +1%. You move A and see which return is the worst.',
    walkthrough: [
      'A closed at ₹200 yesterday and ₹192 today. Its return is (192 − 200) ÷ 200 = −4%.',
      'B moved −2% and C moved +1%. The lowest of −4, −2 and +1 is −4.',
      '−4% is below −3%, so you buy A at the next open. Say that price is ₹193.',
      'Good case: the open after that is ₹195. You make 2 ÷ 193 = about 1.04%.',
      'Bad case: that open is ₹188. You lose 5 ÷ 193 = about 2.59%.',
      'Now suppose A had risen 6%. The worst would be B at −2%. That is not below −3%, so you skip the day.',
    ],
    scene: { kind: 'bars', labels: ['A today', 'B today', 'C today', 'Your trade'], unit: '%', frames: [
      { say: 'The market shuts. A fell 4%, B fell 2% and C rose 1%.', values: [-4, -2, 1, 0] },
      { say: 'A is the worst and is below −3%. You buy it next morning at ₹193. One day later it opens at ₹195.', values: [-4, -2, 1, 1.04] },
      { say: 'Suppose buying and selling costs 0.3%. Your 1.04% gain shrinks to 0.74%.', values: [-4, -2, 1, 0.74] },
      { say: 'But bad news may still be spreading. If it opens at ₹188, you lose 2.59% before costs.', values: [-4, -2, 1, -2.59] },
    ] },
    experiment: {
      input: 'Share A’s return (%)', min: -10, start: -4, max: 6, output: 'Worst return (%)',
      calculate: x => Math.min(x,-2),
      python: `worst = min(x, -2, 1)
print(worst, "buy" if worst < -3 else "skip")`,
    },
    failure: 'A profit warning can start a fall that lasts for days. You buy after the first bad day and own the share through the second. The rule also picks the worst share, so it often picks the one with real bad news.',
    costs: 'You may buy and sell every two days, so costs come round very often. Include the taxes charged on each trade, brokerage and the gap between buying and selling prices. You also own the share overnight, when news can move the price before you can act.',
    mistake: 'A share pays a ₹4 dividend and its price drops from ₹100 to ₹96. A beginner sees a 4% crash and buys, but the owner still has ₹96 plus ₹4. Always use adjusted prices.',
    check: ['A fell 5% and B fell 4% today. Can you buy both?', 'No, only A', 'Yes, both', 'The rule buys only the single worst share. Both falls are below −3%, so it is tempting to buy both. But B is not the worst, so you leave it.'],
    source: 'Contrarian_investing',
  },
  {
    id: 'gap', title: 'Gap fade', family: 'Mean reversion',
    difficulty: 'Intermediate', period: 'Intraday', data: 'Five-minute bars',
    idea: 'A share opens much lower than it closed yesterday. Buy only if it starts to recover, and sell the same day.',
    story: 'A chai stall opens at six. Overnight, ten regulars sent messages to cancel their orders. The first few minutes look terrible. The owner does not order more milk yet. He watches the first five minutes. If new people start to walk in, he puts another pot on. If nobody comes, he waits. By closing time he clears the counter, however the day went.',
    why: [
      'The market is shut at night, but people still make decisions. Many may decide to sell before morning. Their orders all arrive at the open and push the first price down. Once those orders are filled, calmer buyers may step in. The price can then climb back a little.',
      'The people selling at the open may have read real news. Perhaps the company lost a court case at night. Then the lower price is the correct one, and there is nothing to recover. You are betting that they sold in a rush, and you may be wrong.',
    ],
    steps: [
      ['Measure the gap', 'The gap is the jump between yesterday’s closing price and today’s first price. Work it out in percent of yesterday’s close. Use an adjusted close, which is corrected for dividends and share splits. Otherwise a dividend can look like a fall.'],
      ['Ask for a gap of 2% or more', 'The open must be at least 2% below yesterday’s close. Exactly 2% is enough. If the gap is smaller, do nothing today.'],
      ['Wait for the first five minutes', 'Look at the price at the end of the first five minutes. It must be higher than the opening price. This is your small sign of recovery. If it is equal or lower, skip the day.'],
      ['Buy in the next five minutes', 'You know the five-minute price only when those minutes are over. So you buy at the start of the next five. You cannot go back and buy at the open.'],
      ['Sell at the target or at 15:20', 'Check the price at the end of every five minutes. If it has reached yesterday’s close, the gap is filled, and you sell. If that never happens, sell at 15:20 Indian time. In both cases your order fills in the next five minutes. You own nothing overnight.'],
    ],
    formula: 'Gap (%) = 100 × (open ÷ previous close − 1). Buy if the gap is −2% or lower and the first five-minute close > the open.',
    formulaWords: 'Divide today’s first price by yesterday’s last price. Take away 1 and multiply by 100. A minus answer means the share opened lower. In the chart below, yesterday’s close stays at ₹250. You move the open and watch the gap.',
    walkthrough: [
      'Yesterday’s close was ₹250. Today opens at ₹242, which is ₹8 lower.',
      'Gap = 100 × (242 ÷ 250 − 1) = −3.2%. That is lower than −2%, so the first test passes.',
      'After five minutes the price is ₹244. That is above ₹242, so the second test passes. You buy next.',
      'Suppose it had opened at ₹245. The gap is exactly −2%, which is enough. But ₹244 is below ₹245, so you skip.',
      'Suppose it had opened at ₹246. The gap is only −1.6%. You skip without waiting for the five minutes.',
    ],
    scene: { kind: 'line', series: [['Price every five minutes', gapDay]], frames: [
      { say: 'Yesterday closed at ₹250. Today opens at ₹242, a gap of −3.2%.', to: 1, levels: [['Yesterday', 250]] },
      { say: 'After five minutes the price is ₹244. It is above the open, so you will buy.', to: 2, levels: [['Yesterday', 250]] },
      { say: 'You buy in the next five minutes at ₹244.26. You could not have bought at ₹242.', to: 3, levels: [['Yesterday', 250]], marks: [['Buy', 3]] },
      { say: 'The price climbs to ₹248.77. It stops ₹1.23 short of the target, so you stay in.', to: 31, levels: [['Yesterday', 250]], marks: [['Buy', 3]] },
      { say: 'It slides back. At 15:20 you must sell, and you get ₹241.28. You lose ₹2.98 a share.', to: 75, levels: [['Yesterday', 250]], marks: [['Buy', 3], ['Sell', 75]] },
    ] },
    experiment: {
      input: 'Open (₹)', min: 230, start: 242, max: 260, output: 'Gap (%)',
      calculate: x => (x-250)/2.5,
      python: `gap = (x-250)/250 * 100
first_close = 244
print(gap, gap <= -2 and first_close > x)`,
    },
    failure: 'It loses when the bad news is real. The first five minutes may show a small rise, and then the selling starts again. The rule has no early exit for a loss. You wait until 15:20 even if the price keeps falling.',
    costs: 'In the first minutes of the day, the gap between buying and selling prices can be wide. You pay part of that gap when you buy and again when you sell. You also pay brokerage and tax for a trade that lasts one day at most.',
    mistake: 'Many people test this rule as if they had bought at the opening price. At the open, nobody knows how the first five minutes will end. Use the next price after them.',
    check: ['Yesterday closed at ₹250. Today opens at ₹243. After five minutes the price is ₹242. Do you buy?', 'Skip', 'Buy', 'The gap is −2.8%, so the first test passes. But ₹242 is below the open of ₹243, so there is no recovery. It is tempting to buy because the share is cheaper, but you need both tests.'],
    source: 'Gap_(chart_pattern)',
  },
  {
    id: 'pairs', title: 'Cointegrated pairs', family: 'Statistical arbitrage',
    difficulty: 'Advanced', period: 'Weeks', data: 'Multiple price series', build: 'pairs',
    idea: 'Two similar shares usually move together. When one gets unusually expensive against the other, bet that the gap will shrink.',
    story: 'Two brothers walk to school each morning. One may run ahead and the other may stop to look at a dog. But they share one umbrella, so they never drift far apart for long. If you see a big gap between them, you expect it to close. You do not know who will move. The front one may slow down, or the back one may catch up. Then one day they quarrel, and the gap stays.',
    why: [
      'Two companies may sell similar things and face the same costs. So their share prices may tend to stay in step. Then a fund has to sell one of them in a hurry. Its price drops against the other, even though the two businesses have not changed. You step in and wait for the prices to meet again.',
      'The fund on the other side may know something. One company may have lost its best customer for good. Then the old link is broken. We assume here that someone has already picked a pair that stays in step. The proper word is cointegrated. These rules do not test that, and it may stop being true.',
    ],
    steps: [
      ['Compare the two prices', 'Each evening, divide the price of A by the price of B. If A is ₹200 and B is ₹100, the ratio is 2. Then press the “ln” key on a calculator. This gives the natural log of the ratio, or log ratio. Here it is 0.69.'],
      ['See why we use the log', 'If A costs twice as much as B, the ratio is 2. If A costs half as much, it is 0.5. Those are equally big differences, but 2 and 0.5 are not equally far from 1. Their logs are 0.69 and −0.69. Now both are equally far from zero. Equal prices give a log of 0.'],
      ['Find out how unusual today is', 'Take the last 60 log ratios, including today’s. Find their average. Then find their standard deviation, which is the usual distance from that average. Your z-score is today’s distance from the average, divided by the usual distance. A z-score of 2 means twice the usual distance. If the usual distance is zero, skip the day.'],
      ['Open both sides', 'If z is 2 or more, A is expensive against B. Short A and buy B. To short means to borrow shares, sell them, and buy them back later. You gain if they get cheaper. If z is −2 or less, do the opposite: buy A and short B. Trade at the next open.'],
      ['Use equal money, not equal shares', 'Put the same number of rupees on each side at the start. Then, if both shares rise by the same percent, one side gains about what the other loses. Keep the same number of shares until you close.'],
      ['Close both sides together', 'When z gets back to zero, or passes it to the other side, close both trades at the next open. Until then, stay in. The rule has no stop, so a growing gap does not get you out.'],
    ],
    formula: 'z = (log ratio − 60-day average) ÷ 60-day standard deviation. Log ratio = ln(A ÷ B).',
    formulaWords: 'Take today’s log ratio, subtract the usual one, and divide by the usual distance. In the chart below, the average stays at 0.50 and the usual distance at 0.05. You move the log ratio. The slider shows it times 100, so 62 means 0.62. In real use, all three numbers change every day. The 60 days and the limit of 2 are teaching choices. Other numbers would give other trades.',
    walkthrough: [
      'A costs ₹185.89 and B costs ₹100. The ratio is 1.8589, and its log is 0.62.',
      'z = (0.62 − 0.50) ÷ 0.05 = 2.4. That is above 2, so you short A and buy B.',
      'Put ₹10,000 on each side. You short 10,000 ÷ 185.89 = about 53.8 shares of A. You buy 100 shares of B.',
      'Good case: B stays at ₹100 and the log ratio returns to 0.50. A is then ₹164.87. You gain 53.8 × 21.02 = about ₹1,131.',
      'Bad case: B stays at ₹100 but the log ratio grows to 0.70. A is then ₹201.38. You lose 53.8 × 15.49 = about ₹833.',
    ],
    scene: { kind: 'line', series: [
      ['Log ratio × 100', logRatio.slice(59)],
      ['60-day average', average(logRatio, 60)],
    ], frames: [
      { say: 'The log ratio stays close to its 60-day average. There is nothing to do.', to: 7 },
      { say: 'A gets expensive against B. The line jumps to 54.69 and z is 4.45, far above 2.', to: 8 },
      { say: 'You short A and buy B the next day. The line is already at 61.20.', to: 9, marks: [['Open', 9]] },
      { say: 'The gap grows to 67.54. You are losing money, and the rule tells you to wait.', to: 19, marks: [['Open', 9]] },
      { say: 'The line drops below its average, so z is below zero. You close both sides the next day.', to: 35, marks: [['Open', 9], ['Close', 35]] },
    ] },
    experiment: {
      input: 'Log ratio × 100', min: 30, start: 62, max: 70, output: 'z-score',
      calculate: x => (x-50)/5,
      python: `from math import log, exp
A, B = 100*exp(x/100), 100
z = round((log(A/B)-.50)/.05, 8)
print(z, "short A" if z >= 2 else "long A" if z <= -2 else "no new entry")`,
    },
    failure: 'It loses when the link breaks. If another company offers to buy A, its price can jump and stay high, so the gap never closes. There is a quieter danger too. The 60-day average slowly moves towards the new gap, so z can reach zero while you are still losing money.',
    costs: 'You pay for four trades: two to open and two to close. You also pay a fee to borrow the shares you short. If those shares pay a dividend while you are short, you owe that money to the lender.',
    mistake: 'Beginners trade the same number of shares on each side. If A costs ₹200 and B costs ₹100, that puts twice as much money on A. Match the rupees instead.',
    check: ['A costs ₹200 and B costs ₹100. You buy 10 shares of B. How many shares of A do you short?', '5', '10', 'Ten shares of B cost ₹1,000. Five shares of A are also worth ₹1,000, so the two sides match. Ten of each looks fair, but it puts ₹2,000 on A and only ₹1,000 on B.'],
    source: 'Cointegration',
  },
  {
    id: 'kalman', title: 'Kalman-filter pairs', family: 'Statistical arbitrage',
    difficulty: 'Advanced', period: 'Days', data: 'Multiple price series',
    idea: 'Guess one share’s price from another’s. Trade when the guess is far wrong, and improve the guess a little every day.',
    story: 'Your grandmother cooks for 20 guests. She plans one cup of rice for each, so 20 cups. Today they eat 24. She does not jump to a new rule after one meal. Perhaps they were just hungry. She moves her guess up a little, to 1.1 cups each. If they keep eating more, she keeps moving it. This strategy guesses a share price in the same way.',
    why: [
      'Two shares can be linked, and a rush of orders can push one of them out of line for a while. But the link itself can also change slowly as the companies change. A trader who uses last year’s link may trade at the wrong size. This method keeps the link fresh.',
      'The person on the other side may think the link has changed for good. If they are right, the price will not come back to your guess. Your guess will move to the price instead. The trade can then end with a loss.',
    ],
    steps: [
      ['Guess A from B', 'Multiply the price of B by a number called β, said “beta”. That is your guess for the price of A. If B is ₹20 and β is 1, you guess ₹20 for A. If β is 1.5, you guess ₹30. This β is also your hedge ratio: how many shares of B to trade for each share of A.'],
      ['Set the starting numbers', 'Start with β = 1. You are not sure about it, so keep a second number, P, for your doubt. Start P at 0.01. Each day, before you do anything else, add 0.0001 to P. The link may have shifted overnight. Also allow for daily noise of about ₹2, which has a variance of 2 × 2 = 4.'],
      ['Measure the surprise first', 'The error is the real price of A minus your guess. Compare it with the usual size of an error. To get that, work out B × B × P + 4 and take the square root. Do this before you change β. Otherwise the new price has already helped to make the guess.'],
      ['Trade only a big surprise', 'If the error is more than twice its usual size, A looks expensive. Short one share of A and buy β shares of B. To short is to sell borrowed shares and buy them back later. If the error is below minus twice the usual size, buy one A and short β shares of B.'],
      ['Then learn from today', 'Move β part of the way towards today’s price. The gain, K, decides how far. More doubt gives a bigger K. More noise gives a smaller one. After you learn, your doubt P gets smaller. The exact sums are below.'],
      ['Close when the error changes sign', 'Keep updating β each day, but do not change the number of shares you hold. If you started when A was above the guess, close when it is below. If it was below, close when it is above. Close both sides together.'],
    ],
    formula: 'Error e = A − β × B. Variance V = B × B × P + 4. Gain K = P × B ÷ V. New β = β + K × e. New P = (1 − K × B) × P.',
    formulaWords: 'The error is how wrong the guess was. The square root of V is the usual size of an error. K turns the error into a small change in β. A Kalman filter is the name for this loop of guess, compare and correct. In the chart below, B is ₹20 and it is the first day. You move the price of A and watch the new β. We picked the starting numbers to keep the sums small. Real shares would need their own.',
    walkthrough: [
      'Day one: β is 1 and B is ₹20, so you guess ₹20 for A. The doubt P is 0.01 + 0.0001 = 0.0101.',
      'V = 20 × 20 × 0.0101 + 4 = 8.04. Its square root is about 2.84, so a usual error is ₹2.84.',
      'A is really ₹24. The error is ₹4, and 4 ÷ 2.84 = about 1.4. That is less than 2, so you do not trade.',
      'Now learn. K = 0.0101 × 20 ÷ 8.04 = about 0.0251. New β = 1 + 0.0251 × 4 = about 1.10.',
      'Your doubt shrinks. New P = (1 − 0.0251 × 20) × 0.0101 = about 0.005.',
      'If A had been ₹26, the error would be ₹6, about 2.1 times the usual size. You would short one A and buy one B, because β was 1 before you learned.',
    ],
    scene: { kind: 'line', series: [
      ['Price of A', [20, 20.5, 19.6, 20.3, 26, 26.5, 27.2, 28, 28.6, 29, 28.8, 29.2, 29, 28.7, 28.9, 28.6, 28.4, 28.5, 28.2, 28, 27.8, 27.7, 27.6, 27.5, 27.4, 27.3, 27.2]],
      ['Your guess for A', [20, 20, 20.17, 20.02, 20.08, 21.16, 22.01, 22.77, 23.48, 24.12, 24.71, 25.18, 25.63, 25.99, 26.28, 26.55, 26.76, 26.92, 27.08, 27.19, 27.27, 27.32, 27.36, 27.38, 27.39, 27.39, 27.39]],
    ], frames: [
      { say: 'B stays at ₹20 all the time. Your guess for A stays near ₹20, and so does A.', to: 4 },
      { say: 'A jumps to ₹26. The guess was ₹20.08. The error is 2.68 times its usual size.', to: 5 },
      { say: 'The next day you short A at ₹26.50 and buy one B. You hope A comes back down.', to: 6, marks: [['Short A', 6]] },
      { say: 'A does not come back. Your guess learns, and climbs towards the price.', to: 12, marks: [['Short A', 6]] },
      { say: 'The guess, ₹27.39, is now above A at ₹27.30. The error has changed sign.', to: 26, marks: [['Short A', 6]] },
      { say: 'You buy A back the next day at ₹27.20. You lose ₹0.70 before costs. B earned nothing.', to: 27, marks: [['Short A', 6], ['Close', 27]] },
    ] },
    experiment: {
      input: 'A price (₹)', min: 10, start: 24, max: 30, output: 'Updated β',
      calculate: x => 1+.202*(x-20)/8.04,
      python: `B, beta, P = 20, 1, .01 + .0001
e = x - beta*B
V = B*B*P + 4
K = P*B/V
beta, P = beta + K*e, (1-K*B)*P
print(beta, "prior surprise", e/V**.5)`,
    },
    failure: 'It loses when your guess moves to the price instead of the price moving to your guess. The error then shrinks to zero without any profit. A guess that learns too fast does this often. A guess that learns too slowly keeps using an old link.',
    costs: 'You pay to open and close two shares, and there is a fee to borrow the one you short. A new β each day does not mean you must trade each day. If you did adjust your shares daily, you would pay the gap between buying and selling prices every time.',
    mistake: 'Do not update β first and measure the error after. The new β has already seen today’s price, so the error looks smaller than it was. Always guess, then compare, then learn.',
    check: ['A new price for A arrives. When do you measure the surprise?', 'Before you update β', 'After you update β', 'The old β made the guess, so the old β must be tested. Using the new β feels more up to date, but it has already used the answer.'],
    source: 'Kalman_filter',
  },
  {
    id: 'pca', title: 'PCA residuals', family: 'Statistical arbitrage',
    difficulty: 'Advanced', period: 'Days', data: 'Multiple price series',
    idea: 'Take away the move that all the shares made together. Then buy the share that still looks too low, and hold it for one day.',
    story: 'It is a foggy morning and every train is late. Most are about 30 minutes late, but yours is 50 minutes late. The fog explains 30 of those minutes. The other 20 belong to your train alone. If you want to know what is wrong with your train, look at the 20 and not at the 50. This strategy does the same with shares. It removes the fog and studies what is left.',
    why: [
      'A big investor may sell a whole basket of shares at once. All of them drop together, and that tells you little about any single one. On the same day, someone else may be forced to sell just one share. That share drops more than the rest. The extra drop may fade when the forced selling ends.',
      'The seller of that one share may have a good reason. The company may have lost a big order. Then the extra drop is fair, and it will not fade. The sums can show you that a share is lower than the group. They cannot show you why.',
    ],
    steps: [
      ['Remove each share’s usual day', 'Collect the last 120 daily returns for each share. A return is the day’s move in percent. Find each share’s own average and subtract it from its returns. This is called centring. If A usually gains 0.1% and today falls 3.9%, its centred move is −4 points.'],
      ['Find the shared move', 'Look for the pattern that explains the most movement in those 120 days. It is often “all the shares go up or down together”. The method that finds it is principal component analysis, or PCA. It gives each share a weight, which says how strongly it joins in. Use only days before today.'],
      ['See how much of today was shared', 'Multiply each share’s centred move today by its weight, and add up the answers. That is the size of the shared move. Multiply it by a share’s weight to get that share’s part. With two shares of equal weight, each part is just the average of the two moves.'],
      ['Find the leftover', 'Take a share’s centred move and subtract its shared part. What remains is the leftover move. The proper name is residual. It is the part of the day that belongs to that share alone.'],
      ['Pick the lowest leftover', 'Find the most negative leftover. Buy that share only if it is below −2 points. If two shares tie, take the one whose ticker, or short market name, comes first in the alphabet.'],
      ['Hedge and hold one day', 'For each ₹100 of that share you buy, short its shared part. To short means to sell borrowed shares and buy them back later. For two equal shares, that is ₹50 of A and ₹50 of B. You end up with ₹50 of A bought and ₹50 of B shorted. Trade at the next open and close one open later.'],
    ],
    formula: 'Leftover = r − v × (v · r)',
    formulaWords: 'Here r is the list of today’s centred moves, and v is the list of weights. The dot means multiply each pair and add up the answers. The squares of the weights always add up to 1. In the chart below, B moves +2 points and both weights are equal. You move A and watch how much of it is left over.',
    walkthrough: [
      'A’s centred move today is −4 points. B’s is +2 points. Their weights are equal, at about 0.7071 each.',
      'Multiply and add: 0.7071 × (−4) + 0.7071 × 2 = about −1.414. This is the size of the shared move.',
      'A’s part is 0.7071 × (−1.414) = −1 point. You get the same from the average: (−4 + 2) ÷ 2 = −1.',
      'A’s leftover is −4 − (−1) = −3 points. That is below −2, so you buy A and hedge.',
      'B’s leftover is 2 − (−1) = +3 points. It is not negative, so you do not pick B.',
      'Now suppose both had moved −4. The shared part is −4 and the leftover is 0. A fell just as far, but there is no trade.',
    ],
    scene: { kind: 'bars', labels: ['A’s move', 'B’s move', 'Shared part', 'A’s leftover'], unit: '%', frames: [
      { say: 'Compared with a usual day, A fell 4 points and B rose 2.', values: [-4, 2, 0, 0] },
      { say: 'The two shares have equal weights. The shared part is their average, −1.', values: [-4, 2, -1, 0] },
      { say: 'Take −1 away from −4. A has −3 left over. You buy ₹50 of A and short ₹50 of B.', values: [-4, 2, -1, -3] },
      { say: 'You hold for one day. A falls 3% more and B stays flat. Your ₹50 of A loses ₹1.50.', values: [-3, 0, -1.5, -1.5] },
    ] },
    experiment: {
      input: 'A’s centred move (points)', min: -10, start: -4, max: 10, output: 'A’s leftover (points)',
      calculate: x => (x-2)/2,
      python: `from math import atan2, cos, sin
train = [(-2,-2), (2,2), (1,-1), (-1,1)]
# Principal direction for two centred columns
angle = 0.5 * atan2(2*sum(a*b for a,b in train),
                    sum(a*a-b*b for a,b in train))
u, v = cos(angle), sin(angle)
projection = u*x + v*2
print(x-u*projection, "hedged weights", (1-u*u, -u*v))`,
    },
    failure: 'It loses when the extra drop was deserved. Bad news about one company looks just like a forced sale in these sums. The shared pattern can also change. Then the weights from the last 120 days no longer fit, and your hedge does not protect you.',
    costs: 'With many shares, the hedge is many small orders, and you pay brokerage and part of the price gap on each. You also pay a fee to borrow every share you short. The next day you pay to trade them all again when you close.',
    mistake: 'Do not find the weights from all your data and then test on the same days. That lets the rule see the future. On each day, use only the 120 days before it.',
    check: ['A and B have equal weights. Both have a centred move of +2 points today. What is A’s leftover?', '0', '+2', 'The shared part is the average of 2 and 2, which is 2. Take it away and nothing is left. It is tempting to say +2, but that is A’s whole move and not the part that is its own.'],
    source: 'Principal_component_analysis',
  },
  {
    id: 'etf', title: 'ETF arbitrage', family: 'Statistical arbitrage',
    difficulty: 'Advanced', period: 'Intraday', data: 'Fund basket & quotes',
    idea: 'A fund that trades like a share can cost more than the shares inside it. A special firm can earn that difference.',
    story: 'A shop sells a fruit hamper for ₹565. You add up the fruit inside, and it costs ₹500 in the market. The box and ribbon cost ₹40 more. So anyone who can make that exact hamper keeps ₹25. But the shop accepts hampers only from two approved suppliers. You can see the ₹25, but you cannot earn it. This strategy is about those suppliers.',
    why: [
      'An exchange-traded fund, or ETF, holds a basket of shares. You can buy and sell its units on the exchange, like a share. Some buyers want the whole basket at once and do not mind paying a little extra. When many of them arrive together, the fund’s price can rise above the cost of its shares.',
      'Who sells to them? Often it is an authorised participant. This is a firm that has an agreement with the fund to swap baskets of shares for new units. The buyer is not foolish. They get the whole basket in one quick trade, and that may be worth the extra few paise.',
    ],
    steps: [
      ['Price the basket', 'Look at every share in the fund. Take the ask, which is the lowest price a seller will accept now. Add up what it costs to buy enough of each share for one fund unit. This is the basket ask.'],
      ['Price the fund', 'Look at the fund’s bid. This is the highest price a waiting buyer will pay for one unit now. You need the bid because you want to sell. Do not use the last traded price.'],
      ['Take away the costs', 'Subtract the basket ask from the fund bid. Then subtract ₹0.40 a unit for costs. If nothing is left, stop here.'],
      ['Check again for a full block', 'New units are made only in large blocks. When the next prices arrive, do the sum again for a full block. Make sure there are enough shares on offer, and enough buyers for the fund. If the answer is no longer above zero, skip it.'],
      ['Trade both sides together', 'Buy the basket and sell the fund at the same moment. Then hand the basket to the fund and receive new units. Use those units to deliver what you sold. These rules do not cover the opposite case, where the fund is cheaper than its basket.'],
      ['See why you probably cannot do this', 'You have no agreement with the fund, so you cannot turn a basket into units. A block needs a lot of money. You must also trade many shares at once, and other firms use fast computers. Without the swap, you would only be hoping that the two prices meet.'],
    ],
    formula: 'Left over per unit = fund bid − basket ask − costs',
    formulaWords: 'Start with what you can sell one unit for. Take away what its shares cost to buy, and then the other costs. The chart below uses paise, and ₹1 is 100 paise. The basket stays at 10,000 paise and the costs at 40. You move the fund bid.',
    walkthrough: [
      'The fund bid is 10,065 paise, which is ₹100.65. The basket ask is ₹100.',
      'The difference is 100.65 − 100 = ₹0.65.',
      'Take away costs: 0.65 − 0.40 = ₹0.25 a unit. That is above zero, so you check again on the next prices.',
      'Say a block is 10,000 units. You would make 10,000 × 0.25 = ₹2,500. But the basket costs 10,000 × 100 = ₹10,00,000.',
      'If the fund bid were ₹100.40, the sum would be 0.40 − 0.40 = ₹0. The fund still looks expensive, but you skip.',
    ],
    scene: { kind: 'bars', labels: ['Fund bid', 'Basket ask', 'Other costs', 'Left over'], frames: [
      { say: 'The bars show paise above ₹100. Buyers offer ₹100.65 for a fund unit. Its shares cost ₹100.', values: [65, 0, 0, 0] },
      { say: 'Costs take 40 paise. That leaves 25 paise, so you wait for the next prices.', values: [65, 0, 40, 25] },
      { say: 'The bid slips to ₹100.60. There are still 20 paise left. You send both orders.', values: [60, 0, 40, 20] },
      { say: 'The fund sells at once. But the shares fill late and cost ₹100.30. You lose 10 paise a unit.', values: [60, 30, 40, -10] },
    ] },
    experiment: {
      input: 'Fund bid (paise)', min: 9900, start: 10065, max: 10150, output: 'Left over per unit (paise)',
      calculate: x => x-10040,
      python: `edge = x - 10000 - 40
print(edge, "recheck" if edge > 0 else "skip")`,
    },
    failure: 'It loses when one side fills and the other does not. A price on your screen may be old. By the time your order arrives, some of the shares may cost more. You have already sold the fund, so you must buy them anyway.',
    costs: 'The fund charges a fee to create new units. You also pay interest on the money used to buy the basket. A large order can also push up the price of every share in the basket while you buy.',
    mistake: 'Funds publish a value for each unit at the end of the day. People compare the live price with it and see a free gain, but nobody has offered to trade at that value. Use prices that people are bidding and asking now.',
    check: ['Who can hand a basket of shares to the fund and get new units?', 'An authorised participant', 'Anyone who owns the fund', 'You need an agreement with the fund to create units. Owning some units feels like enough, but it only lets you hold them or sell them to someone else.'],
    source: 'Exchange-traded_fund',
  },
  {
    id: 'currency', title: 'Currency carry', family: 'Carry',
    difficulty: 'Intermediate', period: 'Months', data: 'FX rates & yields',
    idea: 'Borrow money where interest is low and save it in another currency where interest is high. Keep the difference, unless that currency falls.',
    story: 'Meena borrows ₹10,000 from her aunt, who asks for very little interest. She lends it to a cousin abroad, who pays her much more. Each month she keeps the difference. But the cousin pays her back in his own country’s money. One month that money loses value against the rupee. The interest arrives on time, yet Meena cannot repay her aunt in full. This trade works in the same way.',
    why: [
      'People in some countries pay more to borrow than people in others. Savers there earn more too. If exchange rates did not move, you could borrow in the cheap place, save in the costly place and keep the difference. This difference is called carry. You earn it just by letting time pass.',
      'The borrower on the other side pays you more for a reason. Their currency may lose value, and you are the one who takes that risk. High interest may be a sign that people already expect a fall. If they are right, the fall can cost you more than all the interest you earned.',
    ],
    steps: [
      ['Compare two yearly rates', 'On the last day of each month, find two numbers. One is the interest you would earn on a deposit in the foreign currency. The other is the interest you would pay to borrow at home. Both are simple yearly rates, which means there is no interest on interest.'],
      ['Ask for a gap of more than 2 points', 'Subtract the borrowing rate from the deposit rate. If the answer is more than 2 percentage points, go ahead. If it is exactly 2 or less, stay out this month.'],
      ['Borrow, change and deposit', 'Borrow money at home. Change it into the foreign currency on the same day. Put it in a deposit that lasts one month.'],
      ['Change it back and repay', 'When the month ends, take out the deposit with its interest. Change it into your own currency at that day’s rate. Repay the loan with its interest. What is left is yours. If there is not enough, you pay the rest from your own pocket.'],
      ['Decide again', 'Look at the two rates again at the month end. Repeat only if the gap is still more than 2 points.'],
    ],
    formula: 'Left over per ₹100 = 100 × [(1 + 0.09 ÷ 12) × (1 + currency change ÷ 100) − (1 + 0.03 ÷ 12)]',
    formulaWords: 'The first part is your deposit after one month at 9% a year, changed back into rupees. The last part is your loan after one month at 3% a year. You divide by 12 because a year has 12 months. In the chart below, both rates stay fixed. You move the value of the foreign currency. A minus number means each foreign unit buys fewer rupees.',
    walkthrough: [
      'These rates are made up. You borrow ₹100 at 3% a year. One month costs 3 ÷ 12 = 0.25%, so you owe ₹100.25.',
      'You deposit it at 9% a year. One month earns 9 ÷ 12 = 0.75%, so you have the value of ₹100.75.',
      'If the exchange rate does not move, you keep 100.75 − 100.25 = ₹0.50.',
      'If the foreign currency falls 1%, you get 100.75 × 0.99 = ₹99.74. After you repay ₹100.25, you are ₹0.51 down.',
      'If it falls 6%, you get about ₹94.70 and lose about ₹5.55. That is 11 months of ₹0.50 gone in one month.',
      'If it rises 1%, you get about ₹101.76 and keep about ₹1.51. Most of that came from the currency, not the interest.',
    ],
    scene: { kind: 'bars', labels: ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Total'], unit: '₹', frames: [
      { say: 'You borrow ₹100 for a month. The currency does not move, and you keep ₹0.50.', values: [0.5, 0, 0, 0, 0.5] },
      { say: 'You do it twice more. Three calm months give you ₹1.50. It feels like easy money.', values: [0.5, 0.5, 0.5, 0, 1.5] },
      { say: 'In month 4 the foreign currency falls 6%. You lose about ₹5.55.', values: [0.5, 0.5, 0.5, -5.55, -4.05] },
      { say: 'You are ₹4.05 down. You would need more than eight calm months to get back to zero.', values: [0.5, 0.5, 0.5, -5.55, -4.05] },
    ] },
    experiment: {
      input: 'Foreign currency change (%)', min: -6, start: -1, max: 6, output: 'Left over per ₹100 (₹)',
      calculate: x => 100*(1.0075*(1+x/100)-1.0025),
      python: `deposit = 100*(1+.09/12)*(1+x/100)
debt = 100*(1+.03/12)
print(deposit-debt)`,
    },
    failure: 'It loses when the foreign currency falls by more than the interest you earn. In the example, a fall of only about 0.5% in a month takes everything. A fall like that can come quickly. The pattern can fool you, because many small gains may come before one large loss.',
    costs: 'Use the rate that you would really pay to borrow, not the one in the news. You also change money twice, and the dealer keeps a small gap each time. Two gaps of 0.25% would use up the whole ₹0.50.',
    mistake: 'People see 9% and 3% and expect 6% now. That is for a full year. One month gives only 6 ÷ 12 = 0.5%, and only if the exchange rate stays still.',
    check: ['You hold a deposit in a foreign currency. That currency falls against the rupee. What happens to you?', 'It hurts you', 'It helps you', 'Each unit of the deposit now buys fewer rupees, but your loan in rupees is still the same size. A cheaper currency sounds like a bargain, but you already own it.'],
    source: 'Carry_trade',
  },
  {
    id: 'roll', title: 'Futures roll yield', family: 'Carry',
    difficulty: 'Intermediate', period: 'Months', data: 'Futures curve',
    idea: 'Agree today on a lower price for a later delivery. If the market price does not fall, the gap becomes your gain.',
    story: 'Onions cost ₹100 a sack today. A farmer’s crop will be ready in two months, and he fears that prices will drop. A restaurant owner offers him ₹96 a sack now, for onions in two months. He says yes, because he can plan his year. If onions still cost ₹100 then, she saves ₹4 a sack. If they cost ₹90, she must still pay ₹96. She has taken over his worry.',
    why: [
      'A futures contract is a promise to buy or sell something later at a price agreed today. Producers such as farmers and miners may sell these contracts to fix their income. They may accept a little less than today’s price for that safety. The buyer may earn the difference, in return for taking the risk.',
      'The producer on the other side is not making a mistake. They are paying for certainty, much like paying for insurance. The lower price may also mean that many people expect prices to fall. If they are right, your contract loses money.',
    ],
    steps: [
      ['Find two contracts', 'Futures for the same thing end on different dates. The day a contract ends is its expiry. The one that ends soonest is called the front contract. The one after it is the next contract. Write down both prices.'],
      ['Check them on the right day', 'Do this five trading days before the front contract ends. This is your roll date. To roll means to leave the contract that is ending and move to a later one.'],
      ['Buy only if the next one is cheaper', 'If the next contract costs less than the front one, buy one next contract. If it costs the same or more, stay in cash until the following roll date.'],
      ['Hold it and wait', 'As a contract gets close to its end, its price moves towards the price of the real thing on that day. This is called convergence. If prices stay where they are, your cheaper contract slowly climbs. If prices fall, it has a lower price to meet.'],
      ['Close it at the next roll date', 'Five trading days before your contract ends, sell it. Then compare the new front and next contracts, and decide again. You sell before the very end, so a small part of the climb may still be missing.'],
    ],
    formula: 'Possible gain (%) = 100 × (front ÷ next − 1)',
    formulaWords: 'Divide the price of the front contract by the price of the next one. Take away 1 and multiply by 100. This is what you would gain if the next contract climbed all the way to today’s front price. It is an “if”, not a forecast. In the chart below, the front stays at ₹100 and you move the next contract.',
    walkthrough: [
      'The front contract is ₹100 and the next one is ₹96. The next one is cheaper, so you buy it.',
      'If it climbs to ₹100, you gain ₹4. As a percent, 100 × (100 ÷ 96 − 1) = about 4.17%.',
      'If the market falls and it ends at ₹90, you lose 96 − 90 = ₹6. That is 6 ÷ 96 = 6.25%.',
      'Now suppose the next contract costs ₹104. The sum gives 100 × (100 ÷ 104 − 1) = about −3.85%. You stay in cash.',
    ],
    scene: { kind: 'grid', rows: ['Market at ₹100', 'Market at ₹110', 'Market at ₹90'], cols: ['You bought at', 'It ends at', 'You make'], frames: [
      { say: 'The front contract is ₹100. The next one is ₹96, so you buy it. Three things could happen.', cells: [[96, 96, 0], [96, 96, 0], [96, 96, 0]] },
      { say: 'If the market is still at ₹100, your contract climbs to ₹100. You make ₹4.', cells: [[96, 100, 4], [96, 96, 0], [96, 96, 0]] },
      { say: 'If the market rises to ₹110, you make ₹14. Only ₹4 of it came from the cheaper contract.', cells: [[96, 100, 4], [96, 110, 14], [96, 96, 0]] },
      { say: 'If the market falls to ₹90, you lose ₹6. The ₹4 head start was not enough.', cells: [[96, 100, 4], [96, 110, 14], [96, 90, -6]] },
    ] },
    experiment: {
      input: 'Next contract (₹)', min: 85, start: 96, max: 115, output: 'Gain if it reaches ₹100 (%)',
      calculate: x => 100*(100/x-1),
      python: `front = 100
print(100*(front/x-1), "long next" if x < front else "cash")`,
    },
    failure: 'It loses when the whole market falls. The cheaper contract gives you a small head start, and nothing more. In the example, any final price below ₹96 is a loss. A few months of small gains can go in one bad month.',
    costs: 'Each roll needs two trades: one to sell the old contract and one to buy the new one. You pay brokerage, and the gap between buying and selling prices, on both. You must also keep a deposit with the broker, called margin, which could have earned interest somewhere else.',
    mistake: 'You sell the old contract at ₹100 and buy the new one at ₹96. It feels as if you just earned ₹4, but you only swapped one contract for another. Any gain comes later, and only if the price of the new contract rises.',
    check: ['The front contract is ₹100 and you buy the next one at ₹96. Are you sure to make ₹4?', 'No', 'Yes', 'Your contract will move towards the market price on its last day, and nobody knows that price today. It is tempting to say yes because the ₹4 gap is there on the screen.'],
    source: 'Roll_yield',
  },
  {
    id: 'basis', title: 'Cash-futures basis', family: 'Carry',
    difficulty: 'Advanced', period: 'Months', data: 'Spot, futures & funding',
    idea: 'Buy something today and lock in a higher price for later. Check that the gap covers the cost of keeping it.',
    story: 'A neighbour needs a steel cupboard for a wedding in three months. She signs a paper today to buy one from you for ₹10,600. You can buy it now for ₹10,000. You must borrow the money, which costs ₹200, and pay ₹100 to store it. So you should keep ₹300. The price is fixed, so you do not care what cupboards cost in three months. You only need to last until the wedding.',
    why: [
      'Some buyers want to gain from a rising price, but they do not want to pay for the whole thing now. A futures contract lets them fix a price today and pay later. They may pay a little extra for that. The extra goes to someone who can buy the goods now, store them and wait.',
      'The buyer on the other side is paying you to use your money and your storage. That may be a fair price. If the gap looks too large, ask what you have missed. There may be a cost you forgot, or a real chance that you cannot hold on until the end.',
    ],
    steps: [
      ['Find a matching pair', 'The price of the real thing today is called the spot price. A future is a promise to trade it at a fixed price on a set date. Pick a future that ends with real delivery of the goods. Do this when 90 days are left.'],
      ['Add up the cost of waiting', 'Work out the interest on the money you borrow for the full 90 days. Fix that rate now, so it cannot rise later. Then add the cost of storage. Together these are called the cost of carry.'],
      ['Compare', 'Subtract the spot price from the futures price. This gap is called the basis or premium. If it is bigger than the cost of carry, there is something left over. If it is equal or smaller, stop.'],
      ['Check the next price, then trade both', 'Wait for the next price reading and do the sum again. If it still works, buy one lot of the goods and sell one future at the same time. A lot is the fixed amount that one contract covers. The two amounts must match.'],
      ['Hold and deliver', 'Keep the goods until the contract ends. Then hand them over and receive the price you fixed. These rules assume the goods pay you nothing while you hold them. A share that pays a dividend would need a different sum.'],
    ],
    formula: 'Left over = future − spot − interest − storage',
    formulaWords: 'Start with the price you will receive. Take away what you pay for the goods, the interest for 90 days and the storage. In the chart below, spot is ₹100, interest is ₹2 and storage is ₹1. You move the futures price. It must be above ₹103 before anything is left.',
    walkthrough: [
      'Spot is ₹100 and the future is ₹106. The gap is 106 − 100 = ₹6.',
      'The cost of waiting is 2 + 1 = ₹3.',
      'Left over: 6 − 3 = ₹3 a unit. You buy the goods and sell the future.',
      'Suppose the price is ₹130 at the end. The goods gained ₹30 and the future lost 130 − 106 = ₹24. After ₹3 of costs, you keep 30 − 24 − 3 = ₹3.',
      'Suppose it is ₹80. The goods lost ₹20 and the future gained 106 − 80 = ₹26. You keep 26 − 20 − 3 = ₹3.',
      'If the future had been ₹102, the gap would be only ₹2. That is ₹1 less than your costs, so you skip.',
    ],
    scene: { kind: 'grid', rows: ['Ends at ₹130', 'Ends at ₹80', 'Forced out early'], cols: ['Goods', 'Future', 'Costs', 'Total'], frames: [
      { say: 'You buy goods at ₹100 and sell a future at ₹106. Interest and storage cost ₹3.', cells: [[0, 0, -3, -3], [0, 0, -3, -3], [0, 0, -3, -3]] },
      { say: 'If the price ends at ₹130, the goods gain ₹30 and the future loses ₹24. You keep ₹3.', cells: [[30, -24, -3, 3], [0, 0, -3, -3], [0, 0, -3, -3]] },
      { say: 'If it ends at ₹80, the future gains ₹26 and the goods lose ₹20. You still keep ₹3.', cells: [[30, -24, -3, 3], [-20, 26, -3, 3], [0, 0, -3, -3]] },
      { say: 'Halfway, goods are ₹120 and the future is ₹125. You cannot pay the ₹19 your broker needs.', cells: [[30, -24, -3, 3], [-20, 26, -3, 3], [20, -19, -3, -2]] },
      { say: 'You must close early. The goods gained only ₹20. After all ₹3 of costs, you lose ₹2.', cells: [[30, -24, -3, 3], [-20, 26, -3, 3], [20, -19, -3, -2]] },
    ] },
    experiment: {
      input: 'Futures sale (₹)', min: 95, start: 106, max: 112, output: 'Left over per unit (₹)',
      calculate: x => x-103,
      python: `spot, finance, storage = 100, 2, 1
print(x - spot - finance - storage)`,
    },
    failure: 'The main danger is running out of cash before the end. If the price rises, the future loses money and your broker asks for that cash, which is a margin call. Your goods have gained too, but you cannot spend that gain while they sit in storage. If you cannot pay, you are forced out early and may lose.',
    costs: 'The sum above leaves out some costs. You may have to pay for transport, for delivery and for trading both the goods and the future. Another ₹3 of costs would leave you with nothing.',
    mistake: 'People check the price and forget to check the goods. The contract names the quality, the place and the amount it will accept. Check all three before you trade, because you cannot deliver goods that do not match.',
    check: ['Spot is ₹100, and it costs ₹3 to hold the goods until delivery. The future is ₹102. Do you trade?', 'No', 'Yes', 'The gap is ₹2 and the costs are ₹3, so you would lose ₹1 a unit. It is tempting to say yes because the future is above the spot price, but it must be above ₹103.'],
    source: 'Cash_and_carry_arbitrage',
  },
]

export default reversals
