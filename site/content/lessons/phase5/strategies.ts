import type { Lesson } from '../../model.ts'

const strategies: Lesson[] = [
  {
    id: 'research-build-averages', phase: 5, lines: [130, 138], title: 'Build 1: moving-average crossover',
    build: 'ma', lab: 'backtest',
    hook: 'You will not catch the first day of a rise. You will not catch the last day either. Can the middle be enough?',
    story: 'Meena lives beside a river. One wet morning the water is a little higher. She does not move her goats, because one high morning proves nothing. She marks the level on a post each day. After several days, the recent marks are clearly above the older ones. Now she moves the goats uphill. She acts late, but she has a reason. She moves back only when the recent marks drop below the older ones.',
    explain: [
      'This build is a trend-following rule. The idea in one line: own the share while its recent prices are higher, on average, than its older prices. When that stops being true, sell and hold cash.',
      'Why might it work? A large fund may need weeks to buy all the shares it wants. Its buying can push the price up slowly. You cannot see the fund. You can see the price drifting. So you join late, and you hope the drift goes on.',
      'This is also your first full build. Prices go in, a rule makes a decision, an order fills, and the account is valued. The next four builds use the same path. Only the rule changes.',
    ],
    words: [
      ['Close', 'The last price of the day.'],
      ['Moving average', 'The average of the last few closes. It is worked out again each day.'],
      ['Crossover', 'The moment one average moves from below the other to above it, or back.'],
      ['Long', 'You own the share, so you gain when it rises.'],
      ['Flat', 'You own nothing. Your money is in cash.'],
      ['Warm-up', 'The first days, when there are too few prices to work out the rule.'],
      ['Basis point (bp)', 'One hundredth of 1%. So 8 bp is 0.08%.'],
    ],
    steps: [
      ['Wait for enough prices', 'The slow average needs 50 closes. So the rule does nothing for the first 49 days. After the close on day 50, it can make its first decision. This wait is the warm-up. Buying and holding starts on day 1, so your rule may miss an early rise. That is a fair part of its result.'],
      ['Compare the two averages', 'After each close, take the average of the last 20 closes. Call it the fast average. Take the average of the last 50 closes. Call it the slow one. Both include today. If fast is above slow, you want to be long. If fast is below slow, or equal to it, you want to be flat. The rule never sells short.'],
      ['Trade the next morning', 'You need today’s close to make the decision. By then, today is over. So the order fills at the next open. If your file has only closing prices, it fills at the next close. If you are already long and the rule still says long, do nothing. You buy once, not every day.'],
      ['Read the code', 'The code below is a small copy with averages of 2 and 5 days. “seen” holds only the prices known so far, so the rule cannot peek ahead. “target” is 1 for long and 0 for flat. The “if” line acts only when the target changes. “closes[day]” is the next price, because Python counts from 0.'],
      ['Know what a normal result looks like', 'Expect many small losses and a few large wins. Try Uptrend with Seed 42 and the starting costs. The rule closes 8 trades. In the first 70% of days it makes 186.8%. Buying and holding makes 267.6%. The rule was right about the trend and still came second. It starts late and leaves late.'],
      ['Know when it breaks', 'A sideways market is the enemy. The price rises just enough to make you buy, then falls just enough to make you sell. Try Mean reversion with Seed 42. The rule closes 17 trades and only one makes money. In the first 70% of days it loses 32.7%.'],
    ],
    tryIt: 'Set Strategy to Moving averages, Daily data to Uptrend and Seed to 42. Open Closed trades. The first trade starts on day 51, one day after the warm-up ends. It loses 3.9%. Now change only Daily data to Mean reversion. Compare the number of closed trades. Then compare Net return with Buy & hold in both columns.',
    formula: 'target = 1 if mean(last 20 closes) > mean(last 50 closes), otherwise 0',
    formulaWords: 'Add the last 20 closes and divide by 20. Add the last 50 closes and divide by 50. If the first answer is bigger, the target is 1, which means own the share. If not, the target is 0, which means hold cash.',
    walkthrough: [
      'Use a small copy of the rule, with averages of 2 and 5 days. The last five closes are ₹100, ₹98, ₹97, ₹99 and ₹103.',
      'The fast average is (99 + 103) ÷ 2 = ₹101.',
      'The slow average is (100 + 98 + 97 + 99 + 103) ÷ 5 = 497 ÷ 5 = ₹99.40.',
      '101 is more than 99.40. You were flat, so you order a buy. The next price is ₹105. You buy 100 shares for ₹10,500.',
      'The price climbs to ₹120 and turns down. The fast average drops below the slow one. You sell at the next price, ₹111. You get ₹11,100.',
      'You gain ₹600 before costs. At 0.08% a side, you pay ₹8.40 and ₹8.88. You keep 600 − 17.28 = ₹582.72.',
    ],
    example: 'Now use the real rule. The last 20 closes add up to ₹2,080, so the fast average is ₹104. All 50 add up to ₹5,100, so the slow average is ₹102. Fast is above slow, so a flat account orders a buy. Overnight the price jumps, and the next open is ₹109. You pay ₹109. The jump happened before you owned the share, so you do not earn it.',
    deeper: 'The slow average contains the fast one. The last 20 closes are also part of the last 50. So slow = 0.4 × the recent 20-day average + 0.6 × the average of the 30 days before. That means the rule asks one simple question. Did the last 20 days average more than the 30 days before them?\n\nCheck it with the sums above. The older 30 closes add up to 5,100 − 2,080 = ₹3,020. Their average is about ₹100.67. Then 0.4 × 104 + 0.6 × 100.67 = 41.6 + 60.4 = ₹102. It matches.\n\nThere is nothing magic about 20 and 50. Shorter averages act sooner but switch more often, and each switch costs money. Longer ones are calmer but later. If you try many pairs and keep only the best, you are back to overfitting. Fix the numbers before you look.',
    code: `closes = [104, 103, 101, 100, 98, 97, 99, 103, 105, 109,
          114, 118, 120, 119, 116, 112, 111, 110]
fast, slow = 2, 5   # the lab uses 20 and 50
position = 0

for day in range(slow, len(closes)):
    seen = closes[:day]                    # prices known so far
    fast_avg = sum(seen[-fast:]) / fast
    slow_avg = sum(seen[-slow:]) / slow
    target = 1 if fast_avg > slow_avg else 0
    if target != position:                 # act only on a change
        print("After day", day, "fast", fast_avg, "slow", slow_avg)
        print("  ", "Buy" if target else "Sell", "at the next price:", closes[day])
        position = target`,
    trap: 'Some beginners wait to see the lines cross on the chart before the first trade. On day 50 the fast average may already be above the slow one. That is a valid signal. If you wait for a fresh cross, you are testing a different rule.',
    realLife: 'Open a share chart in most trading apps and you can add moving averages as coloured lines. People will point at a cross and call it a signal. Now you know what to ask. How long are the averages? What price would you really get? What did the rule earn after costs, compared with simply holding?',
    recap: [
      'Own the share while the 20-day average is above the 50-day average.',
      'Decide after the close. Trade at the next open.',
      'The rule enters late and leaves late. It aims for the middle.',
      'Sideways markets cause many small losses.',
      'Always compare the result with buying and holding.',
    ],
    scene: { kind: 'line', series: [
      ['Price', [98, 97, 99, 103, 105, 109, 114, 118, 120, 119, 116, 112, 111, 110]],
      ['2-day average', [99, 97.5, 98, 101, 104, 107, 111.5, 116, 119, 119.5, 117.5, 114, 111.5, 110.5]],
      ['5-day average', [101.2, 99.8, 99, 99.4, 100.4, 102.6, 106, 109.8, 113.2, 116, 117.4, 117, 115.6, 113.6]],
    ], frames: [
      { say: 'The fast average is below the slow one. You stay in cash.', to: 3 },
      { say: 'At a close of ₹103, the fast average (₹101) passes the slow one (₹99.40).', to: 4 },
      { say: 'You buy at the next price, ₹105.', to: 5, marks: [['Buy', 5]] },
      { say: 'The price reaches ₹120 and turns. The rule still says hold.', to: 11, marks: [['Buy', 5]] },
      { say: 'The averages cross back. You sell at the next price, ₹111, for a gain of ₹6 a share.', to: 13, marks: [['Buy', 5], ['Sell', 13]] },
    ] },
    quiz: [
      ['You are long. Both averages are exactly ₹102. What happens next?', 'You sell at the next open', 'You hold until fast is below slow', 'The rule says long only when fast is above slow. Equal is not above, so the target is cash. Holding feels natural because the lines have not crossed yet.'],
      ['You start flat. The rule says long for five days in a row. How many times do you buy?', 'Once', 'Five times', 'Only a change in the target makes a trade. After the first buy you already own the share. Each “long” after that means keep it.'],
      ['The close that gives the signal is ₹104. The next open is ₹109. What price did you pay?', '₹109', '₹104', 'You could decide only after the close, so the next open is your first chance to buy. Using ₹104 gives you a gain you never had.'],
    ],
    recall: 'Tell the full story of one trade. Start with the close on day 50 and end with the value of your account the next evening. Say what you know at each moment.',
    reading: ['backtesting.py quick start', 'https://kernc.github.io/backtesting.py/doc/examples/Quick%20Start%20User%20Guide.html', 'Look at how another tool builds the same rule. Check when its crossover says buy.'],
  },
  {
    id: 'research-build-rebound', phase: 5, lines: [130, 139], title: 'Build 2: buy a sharp fall with RSI(2)',
    build: 'rsi', lab: 'backtest',
    hook: 'The last build bought after a rise. This one buys after a fall. How can both be sensible?',
    story: 'Arjun plays with a rubber band on his desk. He pulls it a little and it goes back. He pulls it further and it snaps back faster. He starts to think that a long pull always means a quick return. Then he pulls once more and the band breaks. It does not come back at all. A sharp fall in a price can end in either of these ways.',
    explain: [
      'This build is a mean-reversion rule. The idea in one line: buy after a sharp fall, then sell after a quick bounce. You are betting that the price went too far and will come part of the way back.',
      'Why might it work? Sometimes a seller needs cash today. That seller accepts a low price just to finish quickly. When the rush ends, the price may recover. If you bought during the rush, you are paid for being patient.',
      'But a price can also fall because of truly bad news. Then there may be no bounce. The rule sees only prices, so it cannot tell a rushed seller from bad news. That is the main danger in this build.',
    ],
    words: [
      ['Mean reversion', 'The idea that a price which moves far from its usual level tends to come back.'],
      ['RSI', 'Relative strength index. A score from 0 to 100 that compares recent gains with recent losses.'],
      ['RSI(2)', 'An RSI with a very short memory, using a period of two days.'],
      ['Smoothing', 'Mixing the old average with today’s number, so that old days fade slowly.'],
      ['Threshold', 'A line that a number must cross before you act.'],
    ],
    steps: [
      ['Split each day into gain or loss', 'Compare today’s close with yesterday’s. If it rose ₹2, the gain is 2 and the loss is 0. If it fell ₹3, the gain is 0 and the loss is 3. Write the loss as a plain size, without a minus sign. Every day gives you these two numbers.'],
      ['Keep two running averages', 'Call the average gain G and the average loss L. Start each one with the simple average of the first two changes. After that, add today’s number to the old average and halve the result. So today counts for half. Yesterday counts for a quarter. Older days fade but never fully vanish. This is called Wilder smoothing.'],
      ['Turn them into a score', 'RSI is G as a share of G + L, times 100. If all recent moves were gains, it is 100. If all were losses, it is 0. If the price has not moved at all, there is nothing to score. The lab then keeps its last decision.'],
      ['Follow two lines, not one', 'Buy when RSI is below 10. Sell when it is above 70. Between them, keep what you have. Exactly 10 is not below 10, so you do not buy. Exactly 70 is not above 70, so you do not sell. As before, decide after the close and trade at the next open.'],
      ['Read the code', '“gain” and “loss” hold the two running averages. “k” is 1 on the first change and 2 after that, so the averages start correctly. “max” keeps the useful side of the change and turns the other side into 0. The two “if” lines are the buy and sell rules. Between 10 and 70 neither one runs, so your position stays the same.'],
      ['Know what a normal result looks like', 'Expect many short trades and many small wins. Try Mean reversion with Seed 42. The rule closes 63 trades. In the first 70% of days it gains 24.6%, while holding loses 8.8%. Set both costs to 0 and the gain becomes 34.0%. Trading this often makes costs a large part of the story.'],
      ['Know when it breaks', 'It breaks when the fall does not stop. There is no stop-loss, so you wait for a bounce while the loss grows. Try Fat tails with Seed 42. One trade runs from day 1,027 to day 1,058 and loses 18.8%. It also does badly in a long rise, because it is in cash most of the time.'],
    ],
    tryIt: 'Set Daily data to Mean reversion and Seed to 42. Note Net return, Closed trades and Worst drop for RSI(2). Change only Strategy to Moving averages and note them again. RSI(2) closes 63 trades and Moving averages closes 17. Now repeat both with Daily data on Uptrend. Which rule wins in each market? Which one pays costs more often?',
    formula: 'G = (previous G + gain) ÷ 2; L = (previous L + loss) ÷ 2; RSI = 100 × G ÷ (G + L)',
    formulaWords: 'G is the running average gain. L is the running average loss, written without a minus sign. Each day, add today’s number to the old one and halve it. Then ask what share of all the recent movement was upward. Multiply by 100 to get the score.',
    walkthrough: [
      'The first three closes are ₹100, ₹101 and ₹100. One gain of 1 and one loss of 1. G = (1 + 0) ÷ 2 = 0.5 and L = (0 + 1) ÷ 2 = 0.5. RSI = 50.',
      'The price falls ₹3 to ₹97. G = (0.5 + 0) ÷ 2 = 0.25. L = (0.5 + 3) ÷ 2 = 1.75. RSI = 100 × 0.25 ÷ 2 = 12.5. That is close, but not below 10.',
      'It falls ₹3 more to ₹94. G = 0.125 and L = 2.375. RSI = 100 × 0.125 ÷ 2.5 = 5. That is a buy signal.',
      'The next open is ₹95, so you buy there. The day closes at ₹96, up ₹2. G = 1.0625 and L = 1.1875. RSI is about 47. You hold.',
      'The next close is ₹98. G = 1.53125 and L = 0.59375. RSI is about 72. That is a sell signal.',
      'The next open is ₹98.50. You sell and gain 98.50 − 95 = ₹3.50 a share before costs.',
    ],
    example: 'You are already long. G is 0.1 and L is 1.9, so RSI is 100 × 0.1 ÷ 2 = 5. Today the price rises ₹1. G becomes (0.1 + 1) ÷ 2 = 0.55. L becomes 1.9 ÷ 2 = 0.95. RSI is 100 × 0.55 ÷ 1.5, which is about 36.7. The price has bounced, but 36.7 is not above 70. You stay long.',
    deeper: 'Why use two lines instead of one? Imagine you bought below 10 and sold above 10. RSI could move from 9 to 11 and back every day. You would trade each time and pay each time. The wide space between 10 and 70 stops that. It also means RSI alone does not tell you your position. You need to know which line was crossed last.\n\nA plain two-day average forgets a day completely once it is three days old. Wilder smoothing keeps a small part of it. So the two methods can give different scores for the same prices. If your RSI does not match an app’s RSI, check this first.\n\nNow think about cost. The lab starts with fees of 5 bp and slippage of 3 bp on each order. That is 0.08% to buy and 0.08% to sell, or about 0.16% for a full trade. Over 63 trades it comes to about 10% of the money traded. A bounce of 1% can pay for that. A bounce of 0.1% cannot.',
    code: `closes = [100, 101, 100, 97, 94, 96, 98, 99, 97, 98]
gain = loss = 0
holding = False

for day in range(1, len(closes)):
    change = closes[day] - closes[day - 1]
    k = 1 if day == 1 else 2               # first change starts the averages
    gain = (gain + max(change, 0)) / k
    loss = (loss + max(-change, 0)) / k
    if day < 2 or gain + loss == 0:
        continue                           # too early, or no movement
    rsi = 100 * gain / (gain + loss)
    if rsi < 10:
        holding = True
    if rsi > 70:
        holding = False
    print("Day", day + 1, "close", closes[day], "RSI", round(rsi, 1),
          "want to hold" if holding else "want cash")`,
    trap: 'You see many wins, so you call the rule safe. In the lab it can win about two trades out of three and still lose money, because a few long falls wipe out many small gains. Look at the worst trade and the worst drop, not only the win rate.',
    realLife: 'Chart apps show RSI as a line below the price. People call a low score “oversold”, as if a rise must follow. It only means that recent losses were bigger than recent gains. The app’s RSI usually has a longer memory than two days, so its number will differ from yours. Check the period in the settings.',
    recap: [
      'Buy when RSI(2) is below 10. Sell when it is above 70.',
      'Between the two lines, keep what you have.',
      'A low RSI means a sharp fall. It does not promise a bounce.',
      'A few long falls can wipe out many small wins.',
      'Frequent trading makes costs very important.',
    ],
    scene: { kind: 'line', series: [['RSI(2)', [50, 12.5, 5, 47.2, 72.1, 81, 35.5, 58.7]]], frames: [
      { say: 'Two falls of ₹3 pull RSI from 50 down to 5. That is below 10.', to: 3, levels: [['Buy below', 10], ['Sell above', 70]], marks: [['Buy signal', 3]] },
      { say: 'The price rises ₹2 and RSI jumps to 47. You hold, because 47 is between the lines.', to: 4, levels: [['Buy below', 10], ['Sell above', 70]], marks: [['Buy signal', 3]] },
      { say: 'Another rise takes RSI to 72. That is above 70, so you sell at the next open.', to: 5, levels: [['Buy below', 10], ['Sell above', 70]], marks: [['Buy signal', 3], ['Sell signal', 5]] },
      { say: 'RSI falls back to the middle. You stay in cash until it drops below 10 again.', to: 7, levels: [['Buy below', 10], ['Sell above', 70]], marks: [['Buy signal', 3], ['Sell signal', 5]] },
    ] },
    quiz: [
      ['You are in cash. RSI is exactly 10. Do you buy?', 'No', 'Yes', 'The rule says below 10. Ten is not below ten. It feels close enough, but a rule must give the same answer every time.'],
      ['You own the share and RSI is 55. What do you do?', 'Keep it', 'Sell, because RSI passed 50', 'You sell only when RSI is above 70. Many people think of 50 as the middle, but this rule has no line there.'],
      ['G is 0.8. Today the price falls. What is the new G?', '0.4', '0', 'Today’s gain is 0, so G = (0.8 + 0) ÷ 2 = 0.4. It halves. It does not go to 0, because the older gains still count a little.'],
    ],
    recall: 'Two friends both see RSI at 40. One owns the share and the other does not, yet both followed the rule. Explain how that can happen.',
    reading: ['StockCharts: relative strength index', 'https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators/relative-strength-index-rsi', 'Compare their smoothing, period and lines with the short version used here.'],
  },
  {
    id: 'research-build-high', phase: 5, lines: [130, 140], title: 'Build 3: momentum near a 52-week high',
    build: 'high', lab: 'backtest',
    hook: 'A share closes at ₹189 two days in a row. On the first day the rule says no. On the second day it says buy. Nothing about the price changed. What did?',
    story: 'Kavya’s best maths score this year is 80. In her latest test she gets 76. It is not a new record, but it is 95% of her best. Her teacher sees a student in good form. Last month she got 60, and nobody said that. The teacher does not ask if 76 is a high mark. She asks how close it is to Kavya’s own best. This build asks the same question about a share.',
    explain: [
      'This build is a momentum rule. The idea in one line: own the share while its price is close to its highest close of the past year. When it drops too far below that high, go to cash.',
      'It can feel wrong to buy near a high. Many people feel that a share near its peak is already too dear. That feeling may be the reason the rule could work. Good news arrives, but buyers hold back because of the old high. So the price may rise slowly instead of all at once.',
      'This is only a possible reason. It is not a promise. A share near its high can also turn and fall the next day. The test must decide, and one good test is not proof.',
    ],
    words: [
      ['Momentum', 'The idea that something which has been strong may stay strong for a while.'],
      ['52-week high', 'The highest price in the past year. Our rule uses the highest close.'],
      ['Trading day', 'A day when the market is open. A year has about 252 of them.'],
      ['Rolling window', 'A fixed number of recent days. Each day a new one enters and the oldest one leaves.'],
      ['Cutoff', 'The lowest close that still counts as close to the high. Here it is 95% of the high.'],
    ],
    steps: [
      ['Collect one year of closes', 'You need 252 closes before the first decision. That is about one year of trading days. The lab has 1,260 days, so the first fifth is only waiting. Remember this when you compare with buying and holding, which starts on day 1.'],
      ['Find the highest close', 'Look at the last 252 closes, including today’s. Pick the biggest. Use closes only. A price that was touched for a minute at noon does not count. Do not use the highest price ever, and do not use the highest price in the whole file. The whole file includes days that have not happened yet.'],
      ['Compare today with that high', 'Take 95% of the highest close. If today’s close is at or above this cutoff, the target is long. If it is below, the target is cash. Exactly 95% counts as close enough. Check again after every close. If the target changes, trade at the next open.'],
      ['Watch old highs leave', 'The window moves forward each day. One day the old peak becomes too old and drops out. The highest close is now a smaller number, so the cutoff falls. A share that failed yesterday can pass today without rising at all. Always write down why a signal changed. Was it the price, or was it the window?'],
      ['Read the code', 'The code uses one price a month and a window of 12, so you can follow it by eye. “window” is the last 12 prices. “high” is the biggest of them. “near” is true when today’s price is at least 95% of it. The program prints a line when “near” changes.'],
      ['Know what a normal result looks like', 'Expect it to stay in during long climbs and sit out long falls. Try Uptrend with Seed 42. In the first 70% of days it makes 145.4%, while holding makes 267.6%. It misses the first year. It also closes 27 trades, because the price often dips below the cutoff and returns.'],
      ['Know when it breaks', 'It breaks when prices rise to a high and then slip back again and again. You buy near the top and sell after each dip. Try Mean reversion with Seed 42. It closes 47 trades and loses 41.6% in the first 70% of days. Buying and holding loses 8.8%.'],
    ],
    tryIt: 'Set Strategy to 52-week high, Daily data to Uptrend and Seed to 42. Open Closed trades. The first trade starts on day 253, right after the 252-day wait. Now change only Daily data to Random walk. The first trade starts on day 292. Closed trades drop from 27 to 12. Compare Net return with Buy & hold in both columns before you decide anything.',
    formula: 'closeness = today’s close ÷ highest of the last 252 closes; long if closeness ≥ 0.95',
    formulaWords: 'Divide today’s close by the highest close of the past year. The answer is 1 on a day with a new high. It is less than 1 on other days. If it is 0.95 or more, own the share. If it is less, hold cash.',
    walkthrough: [
      'The highest close in the window is ₹200. The cutoff is 0.95 × 200 = ₹190.',
      'Today’s close is ₹189. 189 ÷ 200 = 94.5%. That is below 95%, so you stay in cash.',
      'Next day, the ₹200 close is too old and leaves the window. The highest close left is ₹198. The cutoff is 0.95 × 198 = ₹188.10.',
      'The close is ₹189 again. 189 ÷ 198 is about 95.5%. Now it passes. You buy 50 shares at the next open, ₹192, for ₹9,600.',
      'Later the close is ₹186. The high is still ₹198. 186 ÷ 198 is about 93.9%. You sell at the next open, ₹184, for ₹9,200.',
      'You lose ₹400. Costs of 0.08% a side add ₹7.68 and ₹7.36. The total loss is ₹415.04.',
    ],
    example: 'Now a trade that goes well. A share closes at ₹150, its highest close of the year. You buy at the next open, ₹151. It climbs to a new highest close of ₹180. The cutoff has climbed too, to 0.95 × 180 = ₹171. Then the share closes at ₹170, which is below ₹171. You sell at the next open, ₹169. You gain 169 − 151 = ₹18 a share before costs.',
    deeper: 'There is well-known academic research on the 52-week high. It asks a different question from ours. The researchers line up many shares on the same date. They compare the shares that are near their highs with those that are far from them. We take one share and ask when to own it. So a good result in that research does not prove that our rule works.\n\nIf you want to test the version with many shares, you need more data. You need a list of the shares that really existed on each date. If you use today’s list, the companies that failed are missing. That is survivorship bias.\n\nCan closeness ever be more than 1? No. Today’s close is part of the window. If today is the highest, you divide it by itself and get exactly 1. So every new high passes the test.\n\nThe number 95% is a choice. At 99% you would switch far more often. At 80% you would hold through large falls. Pick it before the test, and count every other number you try.',
    code: `# One price a month, so 12 prices make about a year.
prices = [176, 190, 200, 192, 184, 180, 178, 182, 188, 194,
          198, 185, 187, 189, 189, 192, 195, 186, 184]
was_near = False

for month in range(12, len(prices) + 1):
    window = prices[month - 12:month]      # the last 12, with today
    today = window[-1]
    high = max(window)
    near = today >= 0.95 * high
    if near != was_near:
        print("Month", month, "price", today, "high", high,
              "cutoff", round(0.95 * high, 2), "-> buy next" if near else "-> sell next")
    was_near = near`,
    trap: 'Do not take the highest price of the whole file and test every day against it. On day 300 you would be using a high from day 900. The result can look wonderful, but it uses the future. Use only the last 252 closes up to that day.',
    realLife: 'Most share apps show a 52-week high and a 52-week low on each company’s page. Some also list the shares at new highs today. Check how the number is made. Many apps use the highest price touched during a day, and our rule uses closing prices. The two can differ.',
    recap: [
      'Own the share while its close is at least 95% of the highest close in 252 days.',
      'The window includes today, so a new high always passes.',
      'An old high can leave the window and cause a buy signal by itself.',
      'Prices that keep rising and slipping back hurt this rule.',
      'Timing one share is not the same as ranking many shares.',
    ],
    scene: { kind: 'line', series: [['Month-end price', [176, 190, 200, 192, 184, 180, 178, 182, 188, 194, 198, 185, 187, 189, 189, 192, 195, 186, 184]]], frames: [
      { say: 'One point is one month. After 12 months, the highest price is ₹200.', to: 12, levels: [['High', 200], ['95% cutoff', 190]] },
      { say: 'The price is ₹189. The cutoff is ₹190, so you stay in cash.', to: 14, levels: [['High', 200], ['95% cutoff', 190]] },
      { say: 'The ₹200 high is now too old. The cutoff drops to ₹188.10, so ₹189 passes.', to: 15, levels: [['High', 198], ['95% cutoff', 188.1]] },
      { say: 'You buy at the next price, ₹192.', to: 16, levels: [['High', 198], ['95% cutoff', 188.1]], marks: [['Buy', 16]] },
      { say: '₹186 is below the cutoff. You sell at the next price, ₹184, and lose ₹8 a share.', to: 19, levels: [['High', 198], ['95% cutoff', 188.1]], marks: [['Buy', 16], ['Sell', 19]] },
    ] },
    quiz: [
      ['The highest close is ₹200 and today’s close is ₹190. What is the target?', 'Long', 'Cash', '190 ÷ 200 is exactly 95%. The rule says “at least 95%”, so it passes. In some other builds the number must be passed, not just reached, so it is easy to mix them up.'],
      ['Can today’s close be 102% of the highest close in the window?', 'No', 'Yes, on a day with a new high', 'Today is inside the window. On a new high, today is the highest close, so the answer is exactly 100%. You would get 102% only by leaving today out.'],
      ['The close is the same as yesterday, but the rule now says buy. What could have happened?', 'An old high left the window', 'A higher close entered the window', 'When the old peak leaves, the cutoff falls and the same price can pass. A higher close would raise the cutoff and make it harder to pass.'],
    ],
    recall: 'Explain the difference between “which of these 100 shares is nearest its high?” and “is this one share near its high today?” Say which question our rule answers.',
    reading: ['George and Hwang: The 52-Week High and Momentum Investing', 'https://doi.org/10.1111/j.1540-6261.2004.00695.x', 'See how the researchers build groups of many shares, then compare that with our rule for one share.'],
  },
  {
    id: 'research-build-channel', phase: 5, lines: [130, 141], title: 'Build 4: Donchian channel breakout',
    build: 'donchian', lab: 'backtest',
    hook: 'You set a stop at ₹102. The rule obeys it perfectly. You still sell at ₹98. How?',
    story: 'A cow lives in a field with a fence. For weeks she walks up to the fence and turns back. One day she pushes through and keeps walking. The farmer follows, because she may go far. Some days she only leans on the fence and steps back. If he runs out each time, he is tired by evening and has gone nowhere. Prices also lean on their fences.',
    explain: [
      'This build is a breakout rule. The idea in one line: buy when the price closes above its recent range, and leave when it falls back. The recent range is called a channel. Its top is the fence.',
      'Why might it work? Many sellers may be waiting near the old top. Each time the price gets there, they sell and it turns back. If buyers take all those shares, fewer sellers are left. The price may then move up more easily.',
      'Breakouts often fail. So this build also teaches you to plan the exit before the trade starts. You set a stop from the size of the share’s normal daily moves. A jumpy share gets more room. A calm share gets less.',
    ],
    words: [
      ['Donchian channel', 'The highest high and the lowest low of the last few days, drawn as two lines.'],
      ['Breakout', 'A close outside the recent range.'],
      ['True range', 'How far a price really moved in a day, including any jump from the day before.'],
      ['ATR', 'Average true range. The usual size of a daily move, in rupees.'],
      ['Stop', 'A price at which you have already decided to get out.'],
      ['Gap', 'A jump between one day’s close and the next day’s open.'],
      ['Whipsaw', 'You buy, the price turns, you sell at a loss, and then it happens again.'],
    ],
    steps: [
      ['Draw the top fence', 'Take the highest high of the previous 20 days. Leave today out. Why? Today’s close can never be above today’s own high. If today were included, the rule could never buy. When you hold nothing and today’s close is above the fence, order a buy for the next open.'],
      ['Measure a normal day', 'True range is the largest of three distances. Today’s high to today’s low. Yesterday’s close to today’s high. Yesterday’s close to today’s low. The last two catch overnight jumps. ATR is a smooth average of these ranges over 14 days. It tells you how much the share usually moves in a day.'],
      ['Fix your stop', 'Note the ATR on the day of the signal. When you buy, set the stop at your buying price minus 2 × that ATR. Then leave it alone. If the share becomes jumpier later, the stop does not move. It was made once, at the start.'],
      ['Know the two ways out', 'Order a sale if the close is below the lowest low of the previous 10 days. Also order one if the close is at or below your stop. Either one is enough. The 10-day low moves as new days arrive. The stop does not. A low price touched during the day does nothing. Only the close counts.'],
      ['Read the code', 'The code is a small copy. It uses a 4-day fence, a 2-day low and a 3-day ATR. Each row is one day’s open, high, low and close. First it fills yesterday’s order at today’s open. Then it updates the ATR. Last, it checks the rules and leaves an order for tomorrow. That sequence stops it from cheating.'],
      ['Know what a normal result looks like', 'Expect more losers than winners, with a few large wins. Try Changing regimes with Seed 42. In the first 70% of days it closes 12 trades and only 4 make money. It still gains 22.3%. One trade alone made 25.0%. If you had missed that trade, the result would look very different.'],
      ['Know when it breaks', 'Look at the last 30% of days in the same run. It closes nine trades and all nine lose. It loses 33.3%, while holding loses 18.9%. The price kept breaking out and falling back. Each false start lost money on the price and paid costs twice.'],
    ],
    tryIt: 'Set Strategy to Donchian breakout, Daily data to Changing regimes and Seed to 42. Open Closed trades and find the last nine. They all lose. Now change only Slippage from 3 to 20. The rule still closes 21 trades, but In (70%) falls from 22.3% to 17.4%. Out (30%) falls from −33.3% to −35.3%. The signals did not change. Only the cost did.',
    formula: 'Buy: close > highest high of previous 20 days. Stop = buying price − 2 × ATR(14) on the signal day. Sell: close < lowest low of previous 10 days, or close ≤ stop.',
    formulaWords: 'Buy when the day ends above every high of the 20 days before it. Your stop is your buying price minus twice a normal day’s move. Sell when the day ends below every low of the 10 days before it. Also sell when it ends at the stop or lower.',
    walkthrough: [
      'The highest high of the previous 20 days is ₹105. Today closes at ₹106. That is above ₹105, so you order a buy.',
      'Today’s high is ₹106 and its low is ₹103. Yesterday’s close was ₹104. The three distances are 3, 2 and 1. True range is ₹3.',
      'Yesterday’s ATR was ₹3. The new ATR is (13 × 3 + 3) ÷ 14 = 42 ÷ 14 = ₹3.',
      'The next open is ₹108. You buy 50 shares for ₹5,400. Your stop is 108 − 2 × 3 = ₹102.',
      'Some days later the close is ₹102. The 10-day low is ₹100, so that rule is quiet. But ₹102 is at your stop. You order a sale.',
      'Overnight the price drops. The next open is ₹98. You sell for 50 × 98 = ₹4,900.',
      'You lose ₹500, or ₹10 a share, before costs. The stop was only ₹6 below your buying price.',
    ],
    example: 'Here is a trade that works. You buy at ₹108 with the same stop, ₹102. The price climbs for weeks. The lowest low of the previous 10 days climbs behind it and reaches ₹128. Then the share closes at ₹127. That is far above your stop, but it is below ₹128. You sell at the next open, ₹126. You gain 126 − 108 = ₹18 a share before costs.',
    deeper: 'Why measure the jump from yesterday’s close? Suppose yesterday closed at ₹100. Today the share opens high and trades only between ₹104 and ₹106. High minus low is ₹2, so the day looks calm. But the price moved from ₹100 to ₹106. The true range is ₹6. If you ignore the jump, your stop will be too close.\n\nThe ATR needs a start. For the first 14 days it is a plain average of the ranges so far. After that, new ATR = (13 × old ATR + today’s range) ÷ 14. This is the same Wilder smoothing you met in the RSI build, with a longer memory.\n\nThe stop limits your loss only when the price moves in small steps. The order fills at the next open, and that price can be far lower. So “I risk ₹6 a share” is a plan. It is not a promise. Keep each position small enough that a bad jump does not ruin you.',
    code: `# Each row: open, high, low, close
days = [(100, 102, 99, 101), (101, 103, 100, 102), (102, 104, 101, 103),
        (103, 105, 102, 104), (103, 106, 103, 106), (108, 110, 107, 109),
        (109, 110, 105, 107), (106, 107, 101, 102), (98, 100, 97, 99)]
atr = 0
holding = order = False

for i, (open_, high, low, close) in enumerate(days):
    if order != holding:                       # yesterday's order fills now
        print("Day", i + 1, "buy at" if order else "sell at", open_)
        if order:
            stop = open_ - 2 * atr             # uses the signal day's ATR
            print("   stop fixed at", round(stop, 2))
        holding = order
    before = days[i - 1][3] if i else close    # yesterday's close
    true_range = max(high - low, abs(high - before), abs(low - before))
    n = min(i + 1, 3)
    atr = ((n - 1) * atr + true_range) / n
    if i < 4:
        continue                               # still warming up
    top = max(d[1] for d in days[i - 4:i])     # today is left out
    floor = min(d[2] for d in days[i - 2:i])
    if holding and (close < floor or close <= stop):
        order = False
    elif not holding and close > top:
        order = True`,
    trap: 'In a home-made test, it is tempting to write that you sold at ₹102 because the stop was ₹102. You did not. The close gave the signal, and the next open was ₹98. Use the price you could really get, or your losses will look too small.',
    realLife: 'You may see the word “breakout” in market news and chart apps. Ask three questions. A breakout above which days? Did the price close there, or only touch it? Where is the exit? Many charting tools can draw a Donchian channel and an ATR line, so you can check for yourself.',
    recap: [
      'Buy when the close is above the highest high of the previous 20 days.',
      'The stop is 2 × ATR below your buying price, and it stays there.',
      'The 10-day low is a second exit, and it moves each day.',
      'A stop gives a signal. It does not promise a price.',
      'False breakouts can come one after another, and each one costs money.',
    ],
    scene: { kind: 'line', series: [['Price', [101, 103, 102, 104, 103, 106, 108, 109, 107, 105, 104, 102, 98, 99]]], frames: [
      { say: 'Each point is an open or a close. The price stays under the fence at ₹105.', to: 5, levels: [['Fence', 105]] },
      { say: 'A close of ₹106 breaks through. You buy at the next open, ₹108.', to: 7, levels: [['Fence', 105]], marks: [['Buy', 7]] },
      { say: 'Your stop is fixed at 108 − 2 × 3 = ₹102.', to: 8, levels: [['Stop', 102]], marks: [['Buy', 7]] },
      { say: 'The price sinks back. A close of ₹102 reaches the stop, so you order a sale.', to: 12, levels: [['Stop', 102]], marks: [['Buy', 7]] },
      { say: 'The next open is ₹98. You sell there and lose ₹10 a share, not ₹6.', to: 13, levels: [['Stop', 102]], marks: [['Buy', 7], ['Sell', 13]] },
    ] },
    quiz: [
      ['Why must the 20-day high leave today out?', 'Today’s close can never be above today’s own high', 'It makes the warm-up shorter', 'With today included, the close would have to beat a number that is at least as big as itself. The rule would never buy. You still need a warm-up either way.'],
      ['After you buy, the ATR doubles. What happens to your stop?', 'It stays where it is', 'It moves twice as far away', 'The stop uses the ATR from the signal day, and it is worked out once. Moving it down would let a loss grow after you had set your limit.'],
      ['The close is equal to the lowest low of the previous 10 days. It is above your stop. Do you sell?', 'No', 'Yes', 'The 10-day rule needs a close below that low, not equal to it. The stop rule does accept an equal price, so it is easy to mix up the two.'],
    ],
    recall: 'Explain which exit line moves and which one stays still. Then explain why the price you sell at can be lower than both.',
    reading: ['StockCharts: average true range', 'https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators/average-true-range-atr-and-average-true-range-percent-atrp', 'Practise finding the true range on days when the price jumps at the open.'],
  },
  {
    id: 'research-build-spread', phase: 5, lines: [130, 142], title: 'Build 5: trade a pair of shares',
    build: 'pairs', lab: 'backtest',
    hook: 'You trade two shares. Both of them fall. You still make money. How?',
    story: 'Farah walks two dogs on one lead. Each dog goes where it likes, left or right, fast or slow. You cannot guess where they will be in ten minutes. But the lead joins them. When one runs far ahead, the lead goes tight, and soon they are close again. Farah does not guess the path. She watches only the distance between the dogs. One day the lead may snap.',
    explain: [
      'This build trades two linked shares, called A and B. The idea in one line: when the gap between them gets unusually wide, bet that it will shrink. You sell the one that looks dear and buy the one that looks cheap.',
      'Why might it work? Two companies may do similar business, so their prices often move together. One day a fund must sell a lot of B. B drops for a while, though nothing is wrong with it. The gap opens. It may close when the selling ends.',
      'You do not need to know if the whole market will rise or fall. You need the gap to shrink. But the link can break for good, and then the gap may never come back. The lab assumes the link is real. It does not test it.',
    ],
    words: [
      ['Pair', 'Two shares that are traded together as one idea.'],
      ['Cointegrated', 'Each price wanders on its own, but the gap between them keeps coming back to a usual level.'],
      ['Short', 'You borrow a share and sell it. Later you buy it back. You gain if it falls.'],
      ['Leg', 'One side of the trade. A pair has two legs.'],
      ['Hedge ratio', 'How many rupees of B you trade for each rupee of A.'],
      ['Log', 'A maths button, “ln”, that turns a price ratio into a gap. Equal prices give 0.'],
      ['Z-score', 'How far today’s gap is from its average, counted in usual-sized steps.'],
    ],
    steps: [
      ['Choose the hedge ratio', 'The hedge ratio says how much B balances A. If B usually moves 1% when A moves 1%, you need ₹1 of B for each ₹1 of A. The ratio is 1. If B usually moves 2% when A moves 1%, 50 paise of B is enough. The ratio is 0.5. This build always uses 1. Put ₹5,000 in each leg.'],
      ['Turn rupees into shares', 'Equal rupees do not mean equal shares. Say A costs ₹250 and B costs ₹100. ₹5,000 of A is 20 shares. ₹5,000 of B is 50 shares. You fix these numbers when you enter and keep them until you leave. As prices move, the two legs will no longer be exactly equal.'],
      ['Measure the gap', 'Divide A’s price by B’s price and take the log. If A is ₹110.50 and B is ₹100, the log is about 0.10. If A is ₹116.20 and B is ₹100, it is about 0.15. To make this easy to read, multiply by 100. The gap went from 10 to 15.'],
      ['Ask if the gap is unusual', 'Is 15 wide? You cannot say until you know what is usual. Take the last 60 gaps, including today’s. Find their average. Then find their usual distance from it, called the standard deviation. The z-score is today’s distance divided by the usual distance. A z-score of 2 means twice the usual distance.'],
      ['Enter and leave', 'If z is +2 or more, A looks dear. Short A and buy B. If z is −2 or less, A looks cheap. Buy A and short B. Leave when z reaches 0 or crosses it. Both legs trade at the next open. You pay costs on all four orders.'],
      ['Read the code', '“gaps” stores the log of A ÷ B for each day. “average” and “usual” come from the last five gaps, not 60, so you can check them by hand. “side” is −1 when you are short A and 1 when you own A. The last lines hold the enter and leave rules.'],
      ['Know what to expect, and when it breaks', 'Linked pair with Seed 42 closes 32 trades and all of them win. Do not get excited. The lab made this pair so that the gap must return. Real pairs come with no such promise. A takeover or a big change in one company can break the link. Then the gap grows and so does your loss.'],
    ],
    tryIt: 'Set Strategy to Pairs trading. Daily data changes to Linked pair. Keep Seed at 42. Note Closed trades, Worst drop and Win rate. The line under the table says if a trade is still open. Now raise Fees from 5 to 100. In (70%) falls from 47.3% to −0.7%. Good signals can still lose to costs. Buy & hold owns only A, so it takes a very different risk from your pair.',
    formula: 'gap = ln(A ÷ B); z = (gap − average of last 60 gaps) ÷ standard deviation of last 60 gaps; shares in each leg = half the money ÷ that share’s price',
    formulaWords: 'Find today’s gap. Subtract the average gap. Divide by the usual distance from the average. The answer says how many usual steps away you are. For the standard deviation, take each distance, square it, average the squares and take the square root. For the shares, split your money in half and divide each half by the price.',
    walkthrough: [
      'Use a small window of five days. The gaps, times 100, are 10, 10, 10, 10 and 15. Their average is 55 ÷ 5 = 11.',
      'The distances from 11 are −1, −1, −1, −1 and 4. Their squares are 1, 1, 1, 1 and 16. The average square is 20 ÷ 5 = 4. The square root is 2.',
      'z = (15 − 11) ÷ 2 = +2. A looks dear. You short ₹5,000 of A and buy ₹5,000 of B.',
      'A falls 6%. You owe shares now worth ₹4,700, so this leg gains ₹300. B falls 2%, so that leg loses ₹100.',
      'The gap is now about 10.8. The last five gaps are 10, 10, 15, 15 and 10.8. Their average is 12.16. The gap is below it, so z is below 0. You close both legs.',
      'You gain 300 − 100 = ₹200. Costs are 0.08% of ₹10,000 to enter and of ₹9,600 to leave. That is 8 + 7.68 = ₹15.68. You keep ₹184.32.',
    ],
    example: 'Now a trade that fails. Use the real 60-day window. The gap is 0.14, the average is 0.10 and the standard deviation is 0.02. So z = 0.04 ÷ 0.02 = +2. You short ₹5,000 of A and buy ₹5,000 of B. Then A rises 4% and B falls 1%. The short loses ₹200 and B loses ₹50. You are down ₹250. The gap grew, so both legs hurt you.',
    deeper: 'Why use a log and not simply A minus B? If both prices double, the rupee gap doubles too, although nothing changed between them. The log of A ÷ B stays the same. So it is fairer over a long time.\n\nThe average can play a trick on you. It uses the last 60 gaps, so it moves. Suppose the gap stays wide for weeks. The average slowly climbs up to meet it. Now z is 0 and the rule says leave. But the gap never shrank, so you made nothing. A z-score of 0 is an exit signal. It is not proof of profit.\n\nReal shorting is also harder than in the lab. You may not find shares to borrow. You may pay a fee for them. One leg may fill before the other, and you hold only half the trade for a while. Equal rupees do not promise equal risk either. One share may react more to market news than the other.',
    code: `from math import log, sqrt

A = [110.5, 112.7, 111.6, 109.4, 116.2, 116.2, 109.2]
B = [100, 102, 101, 99, 100, 100, 98]
window = 5      # the lab uses 60
side = 0        # -1 means short A and own B
gaps = []

for day, (a, b) in enumerate(zip(A, B), start=1):
    gaps.append(100 * log(a / b))
    if day < window:
        continue
    recent = gaps[-window:]
    average = sum(recent) / window
    usual = sqrt(sum((g - average) ** 2 for g in recent) / window)
    z = round((gaps[-1] - average) / usual, 2) if usual > 1e-9 else 0
    if side and side * z >= 0:
        action, side = "close both legs", 0
    elif not side and z >= 2:
        action, side = "short A, buy B", -1
    elif not side and z <= -2:
        action, side = "buy A, short B", 1
    else:
        action = "no change"
    print("Day", day, "gap", round(gaps[-1], 1), "z", z, "->", action)

print("Profit before costs:", round(5000 * 0.06 - 5000 * 0.02, 2))`,
    trap: 'A pair is not free of risk just because you own one share and short the other. If the link breaks, you can lose on both legs together. Decide your largest loss before you start. This build has no stop.',
    realLife: 'You will find pairs in books and in job interviews for quant roles. People often name two banks or two oil companies. Similar business is only a starting point. Ask if the gap really came back in the past, and if it did so on days that were not used to choose the pair.',
    recap: [
      'You trade the gap between two shares, not their direction.',
      'The hedge ratio says how many rupees of B go with each rupee of A.',
      'A z-score of +2 means A looks dear. Short A and buy B.',
      'Leave when z reaches or crosses 0.',
      'The link can break, and the lab does not test it.',
    ],
    scene: { kind: 'line', series: [
      ['Share A', [110.5, 112.7, 111.6, 109.4, 116.2, 116.2, 109.2, 109.2, 110.3, 111.4]],
      ['Share B', [100, 102, 101, 99, 100, 100, 98, 98, 99.5, 101]],
    ], frames: [
      { say: 'A and B wander, but the distance between them stays about the same.', to: 4 },
      { say: 'A jumps to ₹116.20 and B is ₹100. The gap is wide, and z is +2.', to: 5 },
      { say: 'At the next prices you short ₹5,000 of A and buy ₹5,000 of B.', to: 6, marks: [['Short A, buy B', 6]] },
      { say: 'Both fall. A falls 6% and B falls only 2%, so the gap shrinks.', to: 7, marks: [['Short A, buy B', 6]] },
      { say: 'You close both legs. A gave you ₹300 and B cost you ₹100.', to: 8, marks: [['Short A, buy B', 6], ['Close', 8]] },
    ] },
    quiz: [
      ['The z-score is −2.3. Which share do you buy?', 'A', 'B', 'A negative z means A is unusually cheap compared with B. So you buy A and short B. People often remember “buy B” from the +2 case and use it both times.'],
      ['You are short A and own B. The z-score moves from +0.4 to −0.3. What do you do?', 'Close both legs', 'Wait until z is exactly 0', 'The rule says leave when z reaches 0 or crosses it. Prices jump from day to day, so z may never be exactly 0.'],
      ['You put ₹5,000 in each leg. A costs ₹250 and B costs ₹100. How many shares of each?', '20 of A and 50 of B', '35 of each', 'Divide the money by each price: 5,000 ÷ 250 = 20 and 5,000 ÷ 100 = 50. Equal rupees are what you want, not equal numbers of shares.'],
    ],
    recall: 'Explain a pair trade using two dogs on one lead. Say what you do when z is +2, what you do when it is −2, and one way the trade can fail.',
    reading: ['Gatev, Goetzmann and Rouwenhorst: Pairs Trading', 'https://www.nber.org/papers/w7032', 'See how these researchers chose their pairs from past prices. Our build starts with a pair that is already chosen.'],
  },
  {
    id: 'research-two-verdicts', phase: 5, lines: [132, 152], title: 'Write an honest test report',
    hook: 'Your rule beat buying and holding. It also lost a quarter of your money. Which of these two facts goes at the top of your report?',
    story: 'Dr Sen has two test results for Arjun. His blood sugar is normal. His blood pressure is too high. She could tell him only the good news, and he would go home happy. Then nobody would treat the problem. So she shows him both papers. She says what she knows, what she only suspects and which test comes next. Arjun trusts her more because of the bad paper. Write your report in the same way.',
    explain: [
      'A test report tells another person what you did and what happened. It has three jobs. It says what worked, what broke and what you tried along the way.',
      'The hard part is the bad news. You worked for weeks, and you want the rule to be good. So it is easy to leave out a failed run or a big drop. But the first person you fool is you. You may then risk real money on a result that was never there.',
      'A good report lets a stranger repeat your work and reach the same numbers. It also lets them disagree with you. “I do not have enough trades to know” is a full and useful answer.',
    ],
    words: [
      ['In-sample', 'The part of the data you may study and learn from.'],
      ['Out-of-sample', 'The part you keep hidden and look at once, after the rule is fixed.'],
      ['Benchmark', 'The simple choice you compare with. Here it is buying and holding.'],
      ['Percentage point', 'The plain gap between two percentages. From 5% to 8% is 3 points.'],
      ['Loss limit', 'The biggest drop you will accept. You choose it before the test.'],
      ['Hypothesis', 'A careful guess about the cause, which you have not tested yet.'],
      ['Verdict', 'Your decision at the end, with the reason for it.'],
    ],
    steps: [
      ['Write the plan first', 'Before you see a result, write down the two rules. Add the data, the seed, the fees, the slippage and where the data is split. Then add your loss limit. Put the date on the page. A limit chosen after the result is not a limit, because you can always move it to make the rule pass.'],
      ['Copy every number', 'For each rule, copy both columns. Take the net return, buy and hold, the worst drop and the number of closed trades. Copy the bad column as carefully as the good one. If you show only the better period, your reader cannot see that the rule changed its behaviour.'],
      ['Ask two separate questions', 'Did the rule beat holding? Did it stay inside your loss limit? These are different. A rule can lose less than the market and still lose more than you can bear. And do not call a rule good just because your other rule did worse.'],
      ['Keep facts and guesses apart', '“It lost 8% and fell 11% from its peak” is a fact. “It lost because the trend kept turning” is a guess. Both belong in the report, but label them. To test the guess, look at the dates of the losing trades. See what the price did on those days.'],
      ['List what you tried', 'Did you test 12 versions and keep one? Say so. The best of 12 can look good by luck alone. Include the runs that failed and the ones you stopped early. This is the part you will most want to hide. It is also the part your reader most needs.'],
      ['Give a verdict and a next test', 'Choose one: keep it on paper, reject it or say there is not enough evidence. Then name one new test on data you have not used. Leave the rule as it is. If you change the rule because of this result, you have a new rule. It needs new data too.'],
    ],
    lab: 'backtest', tryIt: 'Write down a loss limit. Pick a Seed you have never used. Set Daily data to Changing regimes, Fees to 5 and Slippage to 3. Run Moving averages and copy all the rows in both columns. Then run RSI(2) and copy those. Do not change anything until both are on paper. Now set Seed to 42 and look at Moving averages again. Under Out (30%), Net return is −27.9% and Buy & hold is −18.9%. There are only 5 closed trades, so the lab warns you that this is too few to judge.',
    formula: 'relative gap in percentage points = 100 × (strategy net return − benchmark return)',
    formulaWords: 'Take what your rule earned. Subtract what buying and holding earned. If the returns are written as decimals, such as −0.08, multiply by 100. A plus sign means your rule did better. It does not mean your rule made money.',
    walkthrough: [
      'These numbers are made up. You start the test period with ₹1,00,000, and your loss limit is a 5% drop.',
      'The trend rule returns −8%. You have ₹92,000 left.',
      'Buying and holding returns −12%. That leaves ₹88,000.',
      'The gap is −8 − (−12) = +4 points. The rule did better than holding.',
      'Its worst drop was 11%. That is more than 5%, so it broke your limit.',
      'It closed 6 trades. That is fewer than 10, so you cannot say much about its skill.',
      'The verdict: it lost less than holding, but it failed the limit and the evidence is thin.',
    ],
    example: 'The second rule buys after sharp falls. It returns +2%, while holding returns −12%. The gap is 2 − (−12) = +14 points. It closed 18 trades. This looks much better. But its worst drop was 7%, and your limit was 5%. So it failed as well. You may feel like changing the limit to 8%. Do not. Report the failure, and choose a new limit only for a new test.',
    deeper: 'The lab does not close your trade at the split. An open trade just goes on into the test period. The trade is counted on the day it closes. The return of each period starts from the account value at the start of that period. So the two can disagree.\n\nHere is how. You buy at ₹100 in the first period. At the split, the price is ₹120. In the test period you sell at ₹115. The whole trade made 15%, so it counts as a win in the test period. But in that period the price fell from ₹120 to ₹115, which is a loss of about 4.2%. One win and a falling account are both correct. Explain this to your reader.\n\nAn open trade matters too. It changes the account value every day, but it is not in the count of closed trades. Say if one is still open at the end.\n\nThe hidden data is fresh only once. If you look, change the rule and look again, you have begun to learn from it. After many looks, a good result there may be luck.',
    code: `# Made-up numbers. Replace them with your two Out (30%) columns.
# name, net return, buy and hold, worst drop, closed trades
reports = [("Trend rule", -.08, -.12, -.11, 6),
           ("Rebound rule", .02, -.12, -.07, 18)]
limit = -.05    # chosen before the test

for name, net, hold, drop, count in reports:
    print(name)
    print("  Gap to holding, in points:", round(100 * (net - hold), 2))
    print("  Broke the 5% loss limit:", drop < limit)
    print("  Fewer than 10 closed trades:", count < 10)`,
    trap: 'A good result on the hidden data feels like permission to forget the bad parts. It is not. If the rule broke your limit in the first period, that still happened. Put both periods side by side and explain both.',
    realLife: 'You will see adverts for trading courses and bots with a chart that only goes up. Read them as a tester. Where is the worst drop? How many trades were there? Are costs included? How many other versions failed? A job in research asks the same of you. People there will want to repeat your test and find the weak spot.',
    recap: [
      'Write the plan and the loss limit before you see results.',
      'Show both periods, even the ugly one.',
      'Beating the market and staying inside your limit are two questions.',
      'Label facts as facts and guesses as guesses.',
      'List everything you tried, and test changes on new data.',
    ],
    scene: { kind: 'flow', nodes: ['Plan', 'Run once', 'All numbers', 'Verdict', 'New test'], frames: [
      { say: 'First you write the plan. Your loss limit is 5%.', at: 0 },
      { say: 'You run the trend rule once, with nothing changed.', at: 1 },
      { say: 'It returns −8%. Holding returns −12%. The worst drop is 11%.', at: 2 },
      { say: 'It lost less than holding, but it broke your 5% limit. You report both.', at: 3 },
      { say: 'You have a guess about the cause. You test it on new data.', at: 4 },
    ] },
    quiz: [
      ['You buy in the first period and sell in the test period. Where does the lab count the trade?', 'In the test period', 'In the first period', 'The lab counts a trade on the day it closes. The buy came first, so the other answer feels natural, but the profit was not final then.'],
      ['Your rule returns −8% and holding returns −12%. Your loss limit is 5%, and the worst drop was 11%. What do you report?', 'It beat holding but broke the limit', 'It passed, because it beat holding', 'Losing less than the market is one fact. Breaking your own limit is another. The +4 points are real, but they do not cancel an 11% drop.'],
      ['Your rule beat holding, but it closed only five trades. What can you say?', 'It did better here, but five trades are too few to judge', 'It has a real edge that will last', 'A few lucky trades can make any rule look good. The result is true for this period. It does not tell you what comes next.'],
    ],
    recall: 'Pick one of your rules. Tell a friend one thing that broke, one guess about why it broke, and one new test that could prove your guess wrong.',
    reading: ['The Probability of Backtest Overfitting', 'https://doi.org/10.21314/JCF.2016.322', 'A research paper on why a hidden test can still mislead you after you have tried many rules. It is hard, so start with the summary.'],
  },
]

export default strategies
