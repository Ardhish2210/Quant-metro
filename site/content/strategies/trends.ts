import type { Strategy } from '../strategies.ts'
import { average, path } from './path.ts'

const trend = path([[0, 106], [50, 96], [92, 140], [119, 118]], 1.3)

// 36 quiet days that average ₹100, then one jump that fades.
const jump = [...Array.from({ length: 36 }, (_, day) => day % 2 ? 101 : 99), 110, 109, 108, 106, 104, 103, 102, 101, 100]

// One trading day of five-minute closes. Point 1 is 09:20 and point 73 is 15:20.
const session = path([[0, 101], [3, 103], [8, 101], [20, 103], [27, 106.5], [42, 110], [60, 107], [73, 107.5]], .4)

// 36 quiet days whose average is ₹200 and standard deviation is ₹3, then a rise and a slow fall.
const coil = [...Array.from({ length: 36 }, (_, day) => day % 4 < 2 ? 197 : 203),
  208, 209, 212, 215, 218, 221, 224, 226, 228, 230, 231, 232, 231, 232, 230, 229, 227, 226, 224, 222, 221]

// Closes near a one-year peak of ₹200, and the line 5% below the highest close so far.
const climb = path([[0, 184], [10, 192], [15, 187], [22, 193], [44, 212], [56, 196]], .8)
const nearPeak = climb.map((_, day) => Math.round(95 * Math.max(200, ...climb.slice(0, day + 1))) / 100)

const trends: Strategy[] = [
  {
    id: 'ma', title: 'Moving-average crossover', family: 'Trend following',
    difficulty: 'Beginner', period: 'Weeks', data: 'Daily closes', build: 'ma',
    idea: 'Own the share while its recent average price is above its longer average. Otherwise hold cash.',
    story: 'A shopkeeper wants to know if his shop is getting busier. One crowded day tells him little. So he works out two averages: visitors a day over the last 20 days, and over the last 50. If the recent average is higher, he orders more stock. If it is lower, he waits. This strategy looks at a share price in the same way.',
    why: [
      'A big fund cannot buy everything in one day without pushing the price up. So it may buy a little each day for weeks. Steady buying like that can keep a price moving in one direction. A slow rule can then catch part of the move.',
      'Who sells to you? It may be someone taking a quick profit after a rise. If the rise goes on, they sold too early. If it stops, you bought too late. You cannot know which one it will be on the day you buy.',
    ],
    steps: [
      ['Collect 50 closing prices', 'The slow average needs 50 days of closing prices. Until you have them, stay in cash.'],
      ['Work out two averages', 'Each evening, average the last 20 closes. This is the fast average. Then average the last 50 closes. This is the slow one.'],
      ['Compare them', 'If the fast average is above the slow one, you want to own the share. If it is below, or exactly equal, you want to hold cash.'],
      ['Trade the next morning', 'You know today’s close only after the market shuts. So you trade when it opens the next day. That price may differ from the close you used.'],
      ['Check again every day', 'On most days the answer stays the same, so you do nothing. You trade only when it flips. When it says cash, just sell what you own. Do not sell short.'],
    ],
    formula: 'Own the share if the average of the last 20 closes > the average of the last 50 closes. Otherwise hold cash.',
    formulaWords: 'Add up the last 20 closing prices and divide by 20. Add up the last 50 and divide by 50. The sign > means “is higher than”. In the chart below, the older 30 closes stay at ₹100. You move the newer 20 and watch the gap between the two averages.',
    walkthrough: [
      'The older 30 closes are all ₹100. The newer 20 are all ₹104.',
      'Fast average: (20 × 104) ÷ 20 = ₹104.',
      'Slow average: (30 × 100 + 20 × 104) ÷ 50 = 5,080 ÷ 50 = ₹101.60.',
      'The fast one is higher by 104 − 101.60 = ₹2.40. You own the share.',
      'Now suppose the newer 20 were ₹98. The slow average is 4,960 ÷ 50 = ₹99.20. The fast one is lower, so you hold cash.',
    ],
    scene: { kind: 'line', series: [
      ['Price', trend.slice(49)],
      ['20-day average', average(trend, 20, 49)],
      ['50-day average', average(trend, 50, 49)],
    ], frames: [
      { say: 'The price starts to climb. The fast average is still below, so you hold cash.', to: 14 },
      { say: 'The fast average crosses above the slow one. You buy the next day at ₹111.70.', to: 16, marks: [['Buy', 16]] },
      { say: 'The price climbs to ₹140.09. You do nothing and stay in.', to: 45, marks: [['Buy', 16]] },
      { say: 'The price turns down. The averages are slow, so you still own the share.', to: 67, marks: [['Buy', 16]] },
      { say: 'The averages cross back. You sell at ₹120.52 and keep ₹8.82 a share, before costs.', to: 69, marks: [['Buy', 16], ['Sell', 69]] },
    ] },
    experiment: {
      input: 'Recent 20-day mean (₹)', min: 90, start: 104, max: 110, output: 'Fast minus slow (₹)',
      calculate: x => x - (20*x+3000)/50,
      python: `from statistics import mean
prices = [100]*30 + [x]*20
gap = mean(prices[-20:]) - mean(prices)
print(gap, "long" if gap > 0 else "flat")`,
    },
    failure: 'A price that moves sideways is the worst case. The averages keep crossing, so you buy after each small rise and sell after each small fall. Every round trip loses a little. The rule also gives back part of every trend, because the averages turn late.',
    costs: 'You pay the spread and brokerage each time the answer flips. A few trades a year cost little. A sideways year can bring many flips, and then costs can take more than the small gains.',
    mistake: 'Beginners read “fast below slow” as a signal to sell short. In this strategy it only means wait in cash.',
    check: ['Both averages are exactly ₹101. What do you hold?', 'Cash', 'The share', 'The fast average must be higher than the slow one, not equal to it. A tie looks close enough, but the rule says cash.'],
    source: 'Moving_average',
  },
  {
    id: 'time-series', title: 'Time-series momentum', family: 'Trend following',
    difficulty: 'Beginner', period: 'Months', data: 'Daily closes',
    idea: 'Once a month, check if a share or fund is worth more than a year ago. If yes, own it. If not, hold cash.',
    story: 'Meena measures her son’s height against the kitchen door on every birthday. She does not compare him with his cousins. She looks only at last year’s pencil mark. If the new mark is higher, he has grown. This strategy does the same with a price. It compares the price today with the price of the same thing one year ago. Nothing else matters.',
    why: [
      'People do not all change their minds on the same day. Good news may reach one investor today and convince another only months later. The late ones keep buying after the first ones have finished. That slow buying can keep a price rising for a while.',
      'Who sells to you? Often it is an owner who is tired of waiting, or who wants to take a profit. They may be right. The good news may already be in the price. If so, you are buying after the best part is over.',
    ],
    steps: [
      ['Pick one thing to follow', 'Choose one asset, which means one thing you can own, such as a share or a fund. A fund is a pool of money that owns many shares. You compare it only with its own past.'],
      ['Use adjusted closing prices', 'The close is the last price of the day. A dividend is cash a company pays its owners, and the price often drops when it is paid. A split cuts one share into several cheaper ones. An adjusted price corrects for both, so they do not look like losses.'],
      ['Compare two dates', 'On the last trading day of the month, take the adjusted close. Then find the adjusted close from 12 months earlier. Work out the return, which is the change in percent.'],
      ['Choose the asset or cash', 'If the return is above zero, hold the asset for the coming month. If it is zero or below, hold cash for the coming month.'],
      ['Wait for the next month end', 'Do nothing in between, even if the price jumps or drops. At the next month end, compare again. Both dates move forward by one month.'],
    ],
    formula: 'Return (%) = 100 × (end ÷ start − 1). Own the asset if the return > 0. Otherwise hold cash.',
    formulaWords: 'Start is the price a year ago. End is the price now. Divide end by start, take away 1, and multiply by 100 to get a percent. The sign > means “is higher than”. In the experiment, start stays at ₹200. The slider moves the end price.',
    walkthrough: [
      'A year ago the price was ₹200. Now it is ₹220.',
      '220 ÷ 200 = 1.10. Take away 1 and you get 0.10.',
      '100 × 0.10 = 10%. That is above zero, so you hold the asset for a month.',
      'If the price now were ₹190, then 190 ÷ 200 = 0.95. The return is −5%, so you hold cash.',
      'If it were exactly ₹200, the return is 0%. That is not above zero, so you hold cash.',
    ],
    scene: { kind: 'line', series: [
      ['Price now', [190, 192, 198, 209, 216, 222, 226, 230, 228, 224, 214, 206, 196, 188]],
      ['Price a year earlier', [200, 204, 208, 206, 210, 214, 212, 208, 204, 200, 196, 194, 190, 192]],
    ], frames: [
      { say: 'Each point is a month end. The price is ₹198, but a year ago it was ₹208. You hold cash.', to: 3 },
      { say: 'Now it is ₹209, against ₹206 a year earlier. You buy near ₹209.', to: 4, marks: [['Buy', 4]] },
      { say: 'The price reaches ₹230. It is still above its level a year ago, so you stay in.', to: 8, marks: [['Buy', 4]] },
      { say: 'It falls to ₹196. A year ago it was ₹190, so the rule still says hold.', to: 13, marks: [['Buy', 4]] },
      { say: 'At ₹188 it is below last year’s ₹192. You sell near ₹188 and lose ₹21 a share, before costs.', to: 14, marks: [['Buy', 4], ['Sell', 14]] },
    ] },
    experiment: {
      input: 'End price (₹)', min: 160, start: 220, max: 240, output: 'Return (%)',
      calculate: x => (x/200-1)*100,
      python: `r = x / 200 - 1
print(round(100*r, 2), "long" if r > 0 else "cash")`,
    },
    failure: 'A year is a long time, so the rule is slow at every turn. After a crash, the price can bounce for months while the yearly return is still below zero. You sit in cash and miss that rise. After a peak, the price can fall a long way before the rule tells you to sell.',
    costs: 'If you use a fund, its yearly fee comes out of your return. Each move between the fund and cash also costs a fee and part of the spread, the gap between the buying price and the selling price. You check once a month, so you can switch at most 12 times a year.',
    mistake: 'Beginners use raw prices. If a ₹200 share splits into two shares of ₹100, a raw chart shows a 50% crash that never happened. Use adjusted prices for both dates.',
    check: ['Your fund is up 4% in a year. Another fund is up 15%. What does this rule say about yours?', 'Hold it', 'Hold cash', 'The rule compares your fund only with its own price a year ago, and 4% is above zero. The other fund did better, which is tempting to act on, but this rule never looks at it.'],
    source: 'Momentum_investing',
  },
  {
    id: 'atr', title: 'ATR channel', family: 'Trend following',
    difficulty: 'Intermediate', period: 'Weeks', data: 'Daily high, low & close',
    idea: 'Buy only when the price rises much further above its average than its usual daily swing. Sell when it falls back below the average.',
    story: 'Farida’s dog barks at every passing scooter. Her neighbour’s dog almost never barks. One night both dogs bark. Farida stays in bed, because hers does that all the time. The neighbour gets up to look. The same noise means more from a quiet dog. This strategy treats prices that way. A jumpy share must make a bigger move before you take notice.',
    why: [
      'Most days a price moves up and down by a usual amount. A rise far beyond that amount may mean a large buyer has arrived. A large buyer often needs many days to finish. If so, the price may keep rising while they buy.',
      'The people who sell to you think the price has gone too far, too fast. They expect it to fall back to normal. They may be right. One piece of news can push a price up for a day, with no more buyers behind it.',
    ],
    steps: [
      ['Measure each day’s range', 'Work out three numbers. One is today’s high minus today’s low. The second is the gap between yesterday’s close and today’s high. The third is the gap between yesterday’s close and today’s low. Ignore minus signs. The largest of the three is the true range. It counts jumps that happen overnight, while the market is shut.'],
      ['Start the ATR', 'ATR means average true range. It is the usual size of a day’s swing, in rupees. For the first ATR, add up 14 true ranges and divide by 14.'],
      ['Update the ATR each day', 'Do not start the average again. Take 13 parts of the old ATR and 1 part of today’s range. Add them and divide by 14. So the old ATR keeps 13/14 of the weight and today gets 1/14. One wild day moves the ATR only a little.'],
      ['Draw the upper edge', 'Average the 20 closes before today. A close is the last price of a day. Then add two times yesterday’s ATR. Leave today out of both numbers, so today’s jump cannot move the line it has to beat.'],
      ['Buy above the edge', 'If today’s close is above the upper edge, buy. You know the close only after the market shuts, so the first chance to buy is the next day. A close exactly on the edge does not count.'],
      ['Sell below the average', 'While you own the share, compare each close with the average of the 20 closes before it. If the close is below that average, sell the next day. Then wait in cash for a new signal.'],
    ],
    formula: 'Upper edge = average + 2 × ATR. New ATR = (13 × old ATR + today’s true range) ÷ 14.',
    formulaWords: 'Average means the mean of the 20 closes before today. ATR is the usual daily swing. The edge sits two usual swings above the average. In the experiment, the average stays at ₹100 and today’s close is ₹110. The slider changes the ATR. A bigger ATR lifts the edge.',
    walkthrough: [
      'The average is ₹100 and the ATR is ₹3. The upper edge is 100 + 2 × 3 = ₹106.',
      'Today’s close is ₹110. That is above ₹106, so you buy the next day.',
      'If the ATR were ₹5, the edge would be 100 + 2 × 5 = ₹110. The close only ties, so you do not buy.',
      'A true range: yesterday’s close was ₹100. Today’s high is ₹108 and the low is ₹104. The three numbers are 4, 8 and 4, so the true range is ₹8.',
      'An update: the old ATR is ₹3 and today’s range is ₹10. The new ATR is (13 × 3 + 10) ÷ 14 = 49 ÷ 14 = ₹3.50.',
    ],
    scene: { kind: 'line', series: [
      ['Close', jump.slice(24)],
      ['Average of the 20 closes before', average(jump, 20, 19).slice(4, -1)],
    ], frames: [
      { say: 'Quiet days. The average is ₹100 and the ATR is ₹3, so the upper edge is ₹106.', to: 12, levels: [['Upper edge', 106]] },
      { say: 'News arrives. The share closes at ₹110, above the edge. That is the signal.', to: 13, levels: [['Upper edge', 106]] },
      { say: 'You buy the next day at ₹109. Part of the jump has already gone.', to: 14, marks: [['Buy', 14]] },
      { say: 'No new buyers come. The price slips, but it is not yet below the average.', to: 19, marks: [['Buy', 14]] },
      { say: 'It closes below the average. You sell the next day at ₹100 and lose ₹9 a share, before costs.', to: 21, marks: [['Buy', 14], ['Sell', 21]] },
    ] },
    experiment: {
      input: 'ATR (₹)', min: 1, start: 3, max: 10, output: 'Upper edge (₹)',
      calculate: x => 100+2*x,
      python: `edge = 100 + 2*x
print(edge, "enter" if 110 > edge else "no entry")`,
    },
    failure: 'One burst of news can push the price over the edge for a single day. Then the move fades and you own a share that is falling. You sell only after it closes below the average, so the loss can be large. A string of such false starts can cost more than one good trend brings in.',
    costs: 'You buy just after a jump, when many others want to buy too. The price you get can be worse than the close you saw, and this difference, called slippage, matters most here. You also pay brokerage, the broker’s fee, on each trade.',
    mistake: 'Beginners think a high ATR means the price will rise. ATR only measures how much the price moves. It says nothing about up or down.',
    check: ['The ATR doubles from ₹3 to ₹6. What else doubles?', 'The gap between the average and the edge', 'The average price', 'The gap is 2 × ATR, so it goes from ₹6 to ₹12. The average comes only from closing prices, so the ATR cannot change it. It is easy to think the whole line doubles, but only the gap does.'],
    source: 'Average_true_range',
  },
  {
    id: 'donchian', title: 'Donchian channel', family: 'Breakout',
    difficulty: 'Intermediate', period: 'Weeks', data: 'Daily high, low & close', build: 'donchian',
    idea: 'Buy when a share closes above its 20-day high. Sell when it closes below a recent low or hits a fixed loss limit.',
    story: 'A river in a village has flood marks on a post. For weeks the water stays between the high mark and the low mark, and nobody worries. One evening the water passes the high mark. The villagers act, because this is new. They also agree on a lower mark that tells them it is over. This strategy draws such marks on a price chart.',
    why: [
      'Some traders sell borrowed shares and hope to buy them back cheaper. This is called selling short. If the price passes an old high, they are losing money, and many rush to buy the shares back. Their buying can push the price up further, just as the sellers who were waiting at the old high run out.',
      'The person who sells to you thinks the old high will hold. They expect the price to turn back, as it did before. They may be right. Many moves above an old high last only a day or two.',
    ],
    steps: [
      ['Find the ceiling', 'Each evening, take the 20 trading days before today. Find the highest price reached on any of them, using each day’s high. Leave today out.'],
      ['Buy above the ceiling', 'If today’s close, the last price of the day, is above that ceiling, the rule says buy. The market has shut, so you buy when it opens the next day. That price is your entry.'],
      ['Set the stop once', 'A stop is a price at which you give up. First you need the ATR, the usual size of a day’s swing. Take the ATR from the evening of the signal. Your stop is the entry price minus two times that ATR. Write it down and never move it, up or down.'],
      ['How the ATR is made', 'A day’s range is its high minus its low. If yesterday’s close lies outside today’s range, stretch the range to include it. That counts overnight jumps. Average the first 14 ranges. After that, each new ATR is 13 parts old ATR plus 1 part new range, divided by 14. This is called Wilder’s average.'],
      ['Find the floor each day', 'While you own the share, take the 10 trading days before today. Find the lowest price reached on any of them. This floor changes as the days pass. The stop does not.'],
      ['Sell on either exit', 'Sell if today’s close is below the floor. Also sell if today’s close is at or below the stop. One of the two is enough. The sale happens when the market opens the next day, so the price may be lower than your stop.'],
    ],
    formula: 'Stop = entry price − 2 × ATR(14). Sell if the close < the 10-day floor, or if the close ≤ the stop.',
    formulaWords: 'ATR(14) is the usual daily swing, averaged over about 14 days. The sign < means “is below”, and ≤ means “is at or below”. In the experiment, you bought at ₹120, today’s close is ₹110 and the floor is ₹109. The slider changes the ATR on the signal day, which moves the stop.',
    walkthrough: [
      'You buy at ₹120. The ATR on the signal day is ₹4.',
      'The stop is 120 − 2 × 4 = ₹112. It stays there.',
      'Later, a close of ₹110 is above the floor of ₹109. The floor does not say sell.',
      'But ₹110 is below the stop of ₹112. You sell at the next open.',
      'If the ATR had been ₹6, the stop would be 120 − 2 × 6 = ₹108. Now ₹110 is above both, so you hold.',
    ],
    scene: { kind: 'line', series: [
      ['Close', [113, 114, 113, 112, 113, 115, 116, 119, 120, 122, 123, 122, 124, 110, 107]],
      ['20-day ceiling', [117, 117, 117, 117, 117, 117, 117, 117, 120, 121, 123, 124, 124, 125, 125]],
      ['10-day floor', [109, 109, 109, 109, 109, 109, 109, 109, 109, 109, 109, 109, 109, 109, 107]],
    ], frames: [
      { say: 'The highest price of the last 20 days is ₹117. Every close stays below it, so you wait.', to: 7 },
      { say: 'The share closes at ₹119, above the ceiling. You will buy when the market opens tomorrow.', to: 8 },
      { say: 'You buy at the open for ₹120. The ATR is ₹4, so the stop is ₹112.', to: 9, levels: [['Stop', 112]], marks: [['Buy', 9]] },
      { say: 'The price climbs to ₹124. The ceiling moves. The stop does not.', to: 13, levels: [['Stop', 112]], marks: [['Buy', 9]] },
      { say: 'Bad news. The close is ₹110, still above the floor of ₹109 but below the stop.', to: 14, levels: [['Stop', 112]], marks: [['Buy', 9]] },
      { say: 'You sell at the next open for ₹107. You lose ₹13 a share, not the ₹8 you planned.', to: 15, levels: [['Stop', 112]], marks: [['Buy', 9], ['Sell', 15]] },
    ] },
    experiment: {
      input: 'Entry ATR (₹)', min: 1, start: 4, max: 12, output: 'Frozen stop (₹)',
      calculate: x => 120-2*x,
      python: `stop = 120 - 2*x
close, low10 = 110, 109
print(stop, "exit" if close < low10 or close <= stop else "hold")`,
    },
    failure: 'A sideways price can poke above the ceiling and fall back, again and again. You buy near the top each time and sell lower. A sudden jump down is worse, because the price can open far below your stop. The stop tells you when to sell, but it does not promise you a price.',
    costs: 'You buy when the price is moving fast and sell when it is falling fast. At such times you may get a worse price than you expected, which is called slippage. Test the strategy with worse prices than you hope for, and include the broker’s fee.',
    mistake: 'Beginners include today’s high in the ceiling. Today’s close can never be above today’s own high, so the rule would never buy. Use only the 20 days before today.',
    check: ['The ATR rises after you buy. Do you move the stop?', 'No, leave it', 'Yes, lower it', 'The stop uses the ATR from the signal day and stays fixed. Lowering it is tempting because it gives the share more room. It also makes your possible loss bigger. Only the 10-day floor changes.'],
    source: 'Donchian_channel',
  },
  {
    id: 'opening-range', title: 'Opening range', family: 'Breakout',
    difficulty: 'Intermediate', period: 'Intraday', data: 'Five-minute bars',
    idea: 'Note the highest price of the first half hour. Buy if the price closes above it later that day, and sell before the day ends.',
    story: 'A sweet shop opens on a festival morning. For the first half hour the crowd goes in and out, and the owner only counts. The longest queue in that time is 12 people. At eleven the queue reaches 15. Now he believes the day will be busy, so he calls in a helper. By evening the helper goes home, busy or not.',
    why: [
      'People think about shares all night, so many orders arrive when the market opens. A big buyer may not get enough shares at once. They may come back several times in the day. When the early sellers have sold all they wanted to, the next wave of buying can lift the price.',
      'The person who sells to you may have bought earlier and now takes a profit. Or they may think the price has gone far enough for one day. They may be right. The early rush can be over by the time you buy.',
    ],
    steps: [
      ['Learn what a bar is', 'A five-minute bar sums up five minutes of trading. It holds the first price, the highest, the lowest and the last. The last one is called the close of the bar.'],
      ['Record the opening high', 'This rule is for a regular session on the NSE, the National Stock Exchange. Take the first six bars, starting at 09:15 Indian time. They end at 09:45. Write down the highest price reached in any of them. That is the opening high.'],
      ['Wait for a close above it', 'After 09:45, check each bar when it closes. The first bar that closes above the opening high is your signal. It must close before 15:15. If no bar does this, you do not trade today.'],
      ['Buy once', 'Buy in the next bar, because you know the close only when the bar is finished. Buy one time only. Later crossings on the same day do not count.'],
      ['Leave at the end of the day', 'At 15:20, give the order to sell. It fills in the bar that follows. You do this whether you are winning or losing. You never keep the share overnight.'],
      ['Start fresh tomorrow', 'Throw away today’s opening high. Tomorrow’s first six bars make a new one, and you may again buy once.'],
    ],
    formula: 'Clearance = close of the bar − opening high. Buy if the clearance > 0.',
    formulaWords: 'Clearance means how far the close is above the opening high, in rupees. The sign > means “is higher than”. If it is zero or less, you wait. In the experiment, the six opening highs are made-up numbers and the largest is ₹104. The slider changes the later close.',
    walkthrough: [
      'The highs of the first six bars are ₹100, ₹102, ₹101, ₹104, ₹103 and ₹103.',
      'The largest is ₹104. That is the opening high.',
      'A later bar closes at ₹106. The clearance is 106 − 104 = ₹2, so you buy in the next bar.',
      'If the bar had closed at ₹104, the clearance would be ₹0. That is not above the high, so you wait.',
      'Say you buy at ₹106, sell at ₹107 and pay ₹0.60 in costs for both trades. You keep 107 − 106 − 0.60 = ₹0.40 a share.',
    ],
    scene: { kind: 'line', series: [['Close of each five-minute bar', session]], frames: [
      { say: 'From 09:15 to 09:45 you only watch. The highest price reached is ₹104.', to: 6, levels: [['Opening high', 104]] },
      { say: 'Until 11:10, no bar closes above ₹104. You wait.', to: 23, levels: [['Opening high', 104]] },
      { say: 'The bar ending at 11:15 closes at ₹104.39. You buy in the next bar at ₹105.40.', to: 25, levels: [['Opening high', 104]], marks: [['Buy', 25]] },
      { say: 'The price touches ₹110. You do not sell, because the rule sells only at the end of the day.', to: 45, levels: [['Opening high', 104]], marks: [['Buy', 25]] },
      { say: 'You give the order at 15:20 and sell at ₹107.68. You make ₹2.28 a share, before costs.', to: 74, levels: [['Opening high', 104]], marks: [['Buy', 25], ['Sell', 74]] },
    ] },
    experiment: {
      input: 'Later close (₹)', min: 96, start: 106, max: 112, output: 'Clearance (₹)',
      calculate: x => x-104,
      python: `highs = [100, 102, 101, 104, 103, 103]
print(x - max(highs), x > max(highs))`,
    },
    failure: 'The rush at the opening can fade by midday. You buy just above the morning high, and then the price slides back for the rest of the day. The rule has no earlier exit, so you hold the falling share until 15:20.',
    costs: 'You may buy and sell on the same day, many days a month. Each time you pay fees twice, plus the spread, which is the gap between the buying price and the selling price. A move inside one day is often small, so these costs can eat all of it.',
    mistake: 'Beginners buy as soon as the price touches a new high. A bar can poke above the line and still close below it. Wait until the bar is finished, then look at its close.',
    check: ['The first close above the opening high comes at 15:20. What do you do?', 'Skip the trade', 'Buy in the next bar', 'You may buy only on a close before 15:15. At 15:20 the rule is already selling. A new high is tempting at any hour, but it came too late today.'],
    source: 'Day_trading',
  },
  {
    id: 'squeeze', title: 'Volatility squeeze', family: 'Breakout',
    difficulty: 'Intermediate', period: 'Days', data: 'Daily closes',
    idea: 'Wait until a share’s price has barely moved for 20 days. Then buy if it breaks out upwards.',
    story: 'A class of forty children is noisy all morning. Then it goes very quiet. The teacher in the next room does not know why. It could be a test, or a plan for mischief. She does not guess. She waits for the door to open and sees who comes out. This strategy also notices the quiet first, and acts only when something happens.',
    why: [
      'When a price stays in a narrow range, many traders get used to it. Some sell near the top of the range each time, even shares they have borrowed. Then news arrives and the price breaks out. Those who sold borrowed shares must buy them back, and that rush can push the price higher.',
      'The person who sells to you has seen the price turn back at this level many times. They expect the same again. They may be right. A price can step out of its range for a day and go straight back in.',
    ],
    steps: [
      ['Average the last 20 closes', 'A close is the last price of a day. Take the 20 closes before today. Add them up and divide by 20. This is the average, also called the mean.'],
      ['Measure the usual distance', 'For each of the 20 closes, find its distance from the average and multiply that by itself. Average the 20 results, dividing by 20. Then take the square root. This is the population standard deviation. It tells you how far a close usually sits from the average.'],
      ['Draw two bands', 'The upper band is the average plus two standard deviations. The lower band is the average minus two. The space between them is the width, so the width is four standard deviations.'],
      ['Check that it is quiet', 'Divide the width by the average to get a percent. The share is quiet enough only if this is below 8%. Exactly 8% does not count. A quiet patch like this is called a squeeze. The 8% limit is a simple choice for teaching, not a proven best number.'],
      ['Buy the upward break', 'If the share is quiet enough and today’s close is above the upper band, buy the next day. Both must be true on the same evening. A break below the lower band is not a signal here.'],
      ['Sell below the average', 'Work out a new 20-day average each evening, leaving today out. When today’s close is below it, sell the next day.'],
    ],
    formula: 'Width (%) = 100 × 4σ ÷ mean. Buy if the width < 8% and the close > mean + 2σ.',
    formulaWords: 'The symbol σ is the Greek letter sigma. It stands for the standard deviation, the usual distance from the average. The sign < means “is below” and > means “is above”. In the experiment, the average stays at ₹200. The slider changes σ, and the result is the width in percent.',
    walkthrough: [
      'Say 10 of the 20 closes are ₹197 and 10 are ₹203. The average is ₹200.',
      'Every close is ₹3 from the average. 3 × 3 = 9, the average of the nines is 9, and its square root is 3. So σ is ₹3.',
      'The width is 4 × 3 = ₹12. As a percent, 100 × 12 ÷ 200 = 6%. That is below 8%, so the share is quiet enough.',
      'The upper band is 200 + 2 × 3 = ₹206. A close of ₹208 is above it, so you buy.',
      'If σ were ₹4, the width would be 100 × 16 ÷ 200 = 8%. That is not below 8%, so you do not buy.',
    ],
    scene: { kind: 'line', series: [
      ['Close', coil.slice(24)],
      ['Average of the 20 closes before', average(coil, 20, 19).slice(4, -1)],
    ], frames: [
      { say: 'The price moves between ₹197 and ₹203. The width is 6%, so this is a squeeze.', to: 12, levels: [['Upper band', 206]] },
      { say: 'The close is ₹208, above the upper band. That is the signal.', to: 13, levels: [['Upper band', 206]] },
      { say: 'You buy the next day at ₹209.', to: 14, marks: [['Buy', 14]] },
      { say: 'The price climbs to ₹232. The average follows slowly from below.', to: 26, marks: [['Buy', 14]] },
      { say: 'It closes below the average. You sell at ₹221 and make ₹12. At the top you were ₹23 ahead.', to: 33, marks: [['Buy', 14], ['Sell', 33]] },
    ] },
    experiment: {
      input: 'Standard deviation (₹)', min: 1, start: 3, max: 10, output: 'Width (%)',
      calculate: x => 2*x,
      python: `width = 100 * 4*x / 200
print(width, "eligible" if width < 8 else "too wide")`,
    },
    failure: 'A quiet share can stay quiet for months, so you may wait a long time for nothing. When a break does come, it can fail the next day. You bought at the top of the range, and you sell lower once the close is below the average.',
    costs: 'The spread matters most, which is the gap between the price buyers offer and the price sellers ask. When a quiet patch ends, that gap can grow just as you want to buy. You may also get a worse price than the close you saw.',
    mistake: 'Beginners buy as soon as the price goes quiet. A squeeze does not tell you if the next move is up or down. Wait for a close above the upper band.',
    check: ['The width is exactly 8% and the close is above the upper band. Do you buy?', 'No', 'Yes', 'The width must be below 8%, and exactly 8% is not below it. The break looks exciting, but both conditions must be true.'],
    source: 'Bollinger_Bands',
  },
  {
    id: 'high', title: '52-week high momentum', family: 'Momentum',
    difficulty: 'Beginner', period: 'Weeks', data: 'Daily closes', build: 'high',
    idea: 'Own a share while its closing price is no more than 5% below its highest close of the past year. Otherwise hold cash.',
    story: 'A cricket coach keeps a simple rule. A bowler stays in the team while his speed is close to his best of the past year. If he drops too far below it, he rests. The coach does not ask why. He measures again at every practice. When the bowler gets near his best again, he comes back. Here, the share is the bowler and its price is the speed.',
    why: [
      'Many owners decide to sell when a price gets back to its old high. It feels like a good time to take the money. If the price stays up while all of them sell, someone must be buying a lot. That buying may go on for some time.',
      'The person who sells to you thinks the share has become expensive. They would rather take their profit now. They may be right. A price near its high has further to fall if bad news comes.',
    ],
    steps: [
      ['Collect 252 closes', 'A close is the last price of a trading day. A year has about 252 trading days, which is about 52 weeks. Until you have 252 closes, stay in cash.'],
      ['Find the peak', 'Each evening, find the highest close among the last 252. Include today. Use closes only, not the highest price touched during a day.'],
      ['Work out the line', 'Multiply the peak by 0.95. This gives a price exactly 5% below the peak. Call it the line.'],
      ['Compare today’s close', 'If today’s close is on the line or above it, you want to own the share. If it is below the line, you want to hold cash.'],
      ['Trade the next morning', 'You know the close only after the market shuts. If the answer has changed, trade when the market opens the next day. When it says cash, just sell what you own.'],
      ['Repeat every day', 'The peak can rise when the share makes a new high. It can also fall. After 252 trading days an old high drops out of the list, and a lower one takes its place.'],
    ],
    formula: 'Distance below peak (%) = 100 × (1 − close ÷ peak). Own the share if this is 5% or less.',
    formulaWords: 'Peak is the highest close in the last 252 trading days, including today. Divide the close by the peak. Take the answer away from 1, then multiply by 100 to get a percent. In the experiment, the peak is ₹200. The slider moves today’s close.',
    walkthrough: [
      'The peak is ₹200. The line is 0.95 × 200 = ₹190.',
      'Today’s close is ₹190. The distance is 100 × (1 − 190 ÷ 200) = 5%. That still counts, so you own the share.',
      'If the close were ₹189, the distance would be 100 × (1 − 0.945) = 5.5%. You hold cash.',
      'Now let the ₹200 day become more than a year old. Say the next highest close is ₹180.',
      'The new line is 0.95 × 180 = ₹171. A close of ₹172 now says own, though it is 14% below the old ₹200.',
    ],
    scene: { kind: 'line', series: [
      ['Close', climb],
      ['5% below the peak', nearPeak],
    ], frames: [
      { say: 'The peak is ₹200, so the line is ₹190. The close is below it, and you hold cash.', to: 7 },
      { say: 'The close reaches ₹190.14. You buy the next day at ₹190.79.', to: 9, marks: [['Buy', 9]] },
      { say: 'It slips below the line. You sell at ₹188.66 and lose ₹2.13 a share, before costs.', to: 14, marks: [['Buy', 9], ['Sell', 14]] },
      { say: 'It climbs over the line again. You buy back at ₹192.79, higher than you sold.', to: 22, marks: [['Buy', 22]] },
      { say: 'The share makes new highs. The line rises with the peak, up to ₹202.11.', to: 45, marks: [['Buy', 22]] },
      { say: 'The close drops below the line. You sell at ₹200.13 and make ₹7.34 on this second trade.', to: 54, marks: [['Buy', 22], ['Sell', 54]] },
    ] },
    experiment: {
      input: 'Close (₹)', min: 170, start: 190, max: 200, output: 'Below peak (%)',
      calculate: x => (200-x)/2,
      python: `peak = max([200] + [180]*250 + [x])
print(100*(peak-x)/peak, "long" if x >= .95*peak else "flat")`,
    },
    failure: 'A share can drop sharply from its high in one day, and the rule sells only after the fall. The rule can also say buy when nobody new is buying. This happens when the old peak becomes more than a year old and leaves the list. The line drops, and a weak price can suddenly pass.',
    costs: 'When the price moves back and forth across the line, you trade again and again. Each time you pay the broker’s fee and the spread, the gap between the buying price and the selling price. Many small crossings can cost more than they earn.',
    mistake: 'Beginners use the highest price touched during the day, because apps often show that number. This rule uses only closing prices, for both the peak and today.',
    check: ['The peak is ₹200 and today’s close is ₹190. What do you hold?', 'The share', 'Cash', '₹190 is exactly 5% below ₹200, and the rule includes exactly 5%. It is easy to think you must be closer than 5%, but on the line still counts.'],
    source: 'Momentum_investing',
  },
  {
    id: 'cross-sectional', title: 'Cross-sectional momentum', family: 'Momentum',
    difficulty: 'Intermediate', period: 'Months', data: 'Multiple price series',
    idea: 'Once a month, rank a fixed group of three funds by how much they have risen. Own only the one in first place.',
    story: 'Three cousins sell mangoes from three carts. Each month their uncle lends his only big umbrella to one of them. He looks at who sold the most over the past months and gives it to that cousin. Next month he checks again, and the umbrella may move. Even in a bad season, someone comes first, so someone always gets it.',
    why: [
      'Companies hear and react to news at different speeds, and so do the people who own them. If good news spreads slowly, a fund that has risen may keep rising while more buyers arrive. A fund is a pool of money that owns many shares.',
      'The person who sells to you may own several funds and want equal amounts in each. When one grows too large, they sell some of it. They are cutting their risk, and they may be right. The leader of last year can easily be the loser of next month.',
    ],
    steps: [
      ['Fix the group first', 'Choose three funds and write them down before you start. In this example they are A, B and C. Do not swap one out later because it did badly.'],
      ['Find two old prices', 'On the last trading day of the month, find each fund’s closing price from 12 months ago and from one month ago. Use adjusted prices. These are corrected for cash paid to owners and for units being split.'],
      ['Work out the return', 'The return is the change in percent between those two dates. It leaves out the newest month. A jump in the last few weeks may be a short burst that soon fades, so this rule does not count it.'],
      ['Rank them', 'Put the three returns in order, highest first. If two funds tie, the one that comes first in the alphabet wins.'],
      ['Hold only first place', 'Put all the money for this strategy in the first fund. Keep it until the next month-end ranking. If a new fund leads, sell the old one and buy the new one.'],
    ],
    formula: 'Lead = A’s return − the best return among the other funds.',
    formulaWords: 'The lead is measured in percentage points, which means one percent taken away from another. A lead above zero means A is first. At exactly zero, A ties and wins by the alphabet. Below zero, another fund is first. In the experiment, B earned 6% and C earned −3%. The slider changes A’s return.',
    walkthrough: [
      'Twelve months ago fund A was ₹100. One month ago it was ₹109. Its return is 100 × (109 ÷ 100 − 1) = 9%.',
      'Today A is ₹104. You ignore that, because the newest month does not count.',
      'B earned 6% and C earned −3%. The best of these two is 6%.',
      'A’s lead is 9 − 6 = 3 points. A is first, so you hold A for the month.',
      'If A had earned 2%, its lead would be 2 − 6 = −4 points. You would hold B.',
    ],
    scene: { kind: 'grid', rows: ['Fund A', 'Fund B', 'Fund C'], cols: ['Past return %', 'Your money %'], frames: [
      { say: 'Month 1. Fund A has the highest past return, so all the money goes there.', cells: [[9, 100], [6, 0], [-3, 0]] },
      { say: 'Month 2. A has slipped to 4%. B is first now. You sell A, buy B and pay for both trades.', cells: [[4, 0], [6, 100], [-3, 0]] },
      { say: 'Month 3. A and B tie at 5%. A comes first in the alphabet, so you switch back.', cells: [[5, 100], [5, 0], [1, 0]] },
      { say: 'Month 4. All three have lost money. B lost the least, so the rule still buys B.', cells: [[-8, 0], [-2, 100], [-5, 0]] },
    ] },
    experiment: {
      input: 'A return (%)', min: -12, start: 9, max: 18, output: 'Lead (points)',
      calculate: x => x-6,
      python: `r = {"A": x, "B": 6, "C": -3}
print(x-max(r["B"], r["C"]), max(sorted(r), key=r.get))`,
    },
    failure: 'First place is not the same as a gain. When the whole market falls, the best fund can fall too, and you are always fully invested. The order can also change suddenly. Then you hold last year’s winner just as it starts to lose.',
    costs: 'Every change of leader means two trades, one to sell and one to buy. Count the fees on both, and the spread, which is the gap between the buying price and the selling price. If two funds are close, the lead can change often and the costs add up.',
    mistake: 'Beginners test the rule on funds that exist today. Funds that did badly may have closed, so they are missing from the list and the past looks too good. Use the list as it stood at the time.',
    check: ['All three funds lost money. Does this rule move to cash?', 'No, it holds the one that lost least', 'Yes, it moves to cash', 'The rule only ranks the funds. It has no lowest return that a fund must reach. Cash feels safer after losses, but that needs a different rule.'],
    source: 'Momentum_investing',
  },
  {
    id: 'dual', title: 'Dual momentum', family: 'Momentum',
    difficulty: 'Beginner', period: 'Months', data: 'Multiple price series',
    idea: 'Find which of two share funds did better over the past year. Own it only if it also did better than cash.',
    story: 'Two brothers both want to drive the family to a wedding. The mother first picks the better driver of the two. Then she asks a second question. Is he better than taking the train? If both brothers drive badly, winning against the other one means little. The family takes the train. Here, the brothers are two funds and the train is cash.',
    why: [
      'People move their money between funds slowly, a little each month. So the fund that did better may keep getting new money for a while. The cash test is there for bad times. If even the better fund could not beat cash, the whole market may be weak.',
      'The person who sells you the winning fund may think it has risen too far. The person who buys your fund when you go to cash may expect a recovery. Either of them may be right. Markets can turn up while the past year still looks bad.',
    ],
    steps: [
      ['Name the three choices', 'Pick two equity funds, A and B. An equity fund is a pool of money that owns shares. The third choice is cash, such as a savings account or a fund that acts like one.'],
      ['Measure 12 months', 'Once a month, work out how much each fund has grown over the last 12 months, in percent. Use adjusted prices, which are corrected for cash paid out and for units being split. Work out what cash earned over the same 12 months.'],
      ['First test: A against B', 'Pick the fund with the higher return, even if both have lost money. If they tie, pick A.'],
      ['Second test: winner against cash', 'Compare the winner’s return with the cash return. If the winner’s return is higher, hold that fund for one month. If it is equal or lower, hold cash for one month.'],
      ['Repeat next month', 'Do both tests again from the start. You may stay where you are, change funds, or move into or out of cash.'],
    ],
    formula: 'Excess = max(A, B) − cash. Hold the better fund if the excess > 0. Otherwise hold cash.',
    formulaWords: 'max(A, B) means the larger of the two fund returns. Excess is how far it is above the cash return, in percentage points. The sign > means “is higher than”. In the experiment, B stays at 3% and cash at 5%. The slider changes A’s return.',
    walkthrough: [
      'Over the last 12 months, A earned 8%, B earned 3% and cash earned 5%.',
      'First test: 8% is higher than 3%, so A wins.',
      'Second test: 8 − 5 = 3 points. That is above zero, so you hold A for a month.',
      'If A had earned 4%, it would still beat B. But 4 − 5 = −1 point, so you hold cash.',
      'If A had lost 10%, B would win with 3%. Then 3 − 5 = −2 points, so you hold cash.',
    ],
    scene: { kind: 'bars', labels: ['Fund A', 'Fund B', 'Cash'], unit: '%', frames: [
      { say: 'These are returns over the last 12 months. A beats B, 8% to 3%.', values: [8, 3, 5] },
      { say: 'A also beats cash by 3 points. You hold A for one month.', values: [8, 3, 5] },
      { say: 'Next month A is at 4%. It still beats B, but not cash. You sell A and hold cash.', values: [4, 3, 5] },
      { say: 'A rises during the month, but its yearly return only ties with cash. You stay in cash.', values: [5, 3, 5] },
      { say: 'Now A is at 9% and you buy it back. You missed the rise that came before.', values: [9, 4, 5] },
    ] },
    experiment: {
      input: 'A return (%)', min: -10, start: 8, max: 20, output: 'Excess (points)',
      calculate: x => Math.max(x,3)-5,
      python: `best = max(x, 3)
print(best-5, "fund" if best > 5 else "cash")`,
    },
    failure: 'The market can bounce back quickly after a fall. The 12-month return is still low then, so the rule keeps you in cash and you miss the rise. The opposite also happens. The rule looks once a month, so a sudden crash between two checks hits you in full.',
    costs: 'Count the cost of every move, from fund to fund and from fund to cash. Funds also charge a yearly fee, and a fund that holds cash has one too. Make sure all three returns are after fees before you compare them.',
    mistake: 'Beginners compare one month of cash interest with 12 months of fund returns. That makes cash look far too weak. Use the same 12 months for all three.',
    check: ['The better fund earned 4% and cash earned 5%. What do you hold?', 'Cash', 'The better fund', 'Beating the other fund is only the first test. The winner must also beat cash, and 4% is less than 5%. It is tempting to stop after the first test, because the fund did win and did make money.'],
    source: 'Momentum_investing',
  },
  {
    id: 'sector', title: 'Sector rotation', family: 'Momentum',
    difficulty: 'Intermediate', period: 'Months', data: 'Multiple price series',
    idea: 'Each month, split your money equally between the two industry funds that rose the most over the past six months.',
    story: 'A farmer has four fields and enough water for only two. At the start of each month he looks at how much each field has grown since six months ago. He sends half the water to the best field and half to the second best. Next month he measures again. A field that has slowed down loses its water to another one.',
    why: [
      'A sector is a group of companies in the same kind of business, such as banks or drug makers. A change in loan rates or oil prices can help one sector early and another one later. If the news spreads slowly, a rising sector may keep rising for a while.',
      'The people who sell to you may be leaving the whole market. They sell every sector in the same way and do not look at the differences. They may still be right. If the whole market falls, your two sectors can fall with it.',
    ],
    steps: [
      ['Fix four sector funds', 'A sector fund is a pool of money that owns shares from one industry. Choose four and call them A, B, C and D. You buy the funds, not single companies. Four funds and six months are simple numbers to learn with, not the best ones.'],
      ['Measure six months', 'Once a month, work out how much each fund has grown over the last six months, in percent. Use adjusted prices. These are corrected for cash paid to owners and for units being split.'],
      ['Rank all four', 'Put the four returns in order, highest first. If two funds tie, the one that comes first in the alphabet is placed higher.'],
      ['Split between the best two', 'Put half the money in first place and half in second place. Third and fourth place get nothing. There is no cash test, so you buy the top two even if they have lost money.'],
      ['Hold for one month, then repeat', 'After a month, rank again. Sell any fund that has left the top two and buy the one that replaced it. Then make the two halves equal again, because one may have grown more than the other.'],
    ],
    formula: 'Basket score (%) = (highest past return + second highest past return) ÷ 2.',
    formulaWords: 'The basket is the pair of funds you hold. Its score is the average of their returns over the past six months. It describes the past and is not a forecast. In the experiment, B, C and D earned 12%, 4% and −2%. The slider changes sector A’s return.',
    walkthrough: [
      'Over six months A earned 10%, B 12%, C 4% and D −2%.',
      'The best two are B with 12% and A with 10%. With ₹1,00,000, you put ₹50,000 in each.',
      'The basket score is (12 + 10) ÷ 2 = 11%.',
      'If A had earned 2%, the best two would be B and C. The score would be (12 + 4) ÷ 2 = 8%.',
      'If A had earned 4%, it would tie with C for second place. A comes first in the alphabet, so you hold A and B.',
    ],
    scene: { kind: 'bars', labels: ['Sector A', 'Sector B', 'Sector C', 'Sector D'], unit: '₹', frames: [
      { say: 'A and B rose the most in six months. You put ₹50,000 in each.', values: [50000, 50000, 0, 0] },
      { say: 'A month later both have fallen. Your ₹1,00,000 is now ₹94,000.', values: [46000, 48000, 0, 0] },
      { say: 'You rank again. B and C lead, so you sell all of A for ₹46,000.', values: [0, 48000, 0, 0] },
      { say: 'Half of ₹94,000 is ₹47,000. You buy C and trim B. Costs would take a little more.', values: [0, 47000, 47000, 0] },
    ] },
    experiment: {
      input: 'Sector A return (%)', min: -8, start: 10, max: 20, output: 'Basket score (%)',
      calculate: x => (12+Math.max(4,x))/2,
      python: `leaders = sorted([x, 12, 4, -2], reverse=True)[:2]
print(leaders, sum(leaders)/2)`,
    },
    failure: 'Your two sectors can depend on the same thing. Banks and home builders may both need cheap loans. If loans become costly, both can fall together, and holding two funds does not help much. The ranking also looks back six months, so it can choose a sector just as its rise ends.',
    costs: 'Each fund charges a yearly management fee. Each switch also costs the spread, which is the gap between the buying price and the selling price. You may need to trade every month, even if only to make the two halves equal again.',
    mistake: 'Beginners think two funds always spread the risk. Two funds can own some of the same shares. Look at the list of shares in each fund before you call it spreading.',
    check: ['A sector comes third out of four. How much of your money does it get?', '0%', '25%', 'Only the first two funds get money, and each gets 50%. Four funds may suggest 25% each, but you rank four and buy two.'],
    source: 'Sector_rotation',
  },
]

export default trends
