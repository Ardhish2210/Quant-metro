import type { Lesson } from '../../model.ts'

const reality: Lesson[] = [
  {
    id: 'research-turnover-bill', phase: 5, lines: [132], title: 'Add fees and slippage to your test',
    hook: 'A rule makes a small profit on almost every trade. At the end of the month, the account is smaller. Who took the money?',
    story: 'Imran’s taxi charges ₹20 every time it stops. He has ₹200 to spend on his trip home. If he stops once, he pays ₹20 and hardly notices. But today he stops for tea, then for fruit, then to greet a friend. After ten stops, his ₹200 is gone. No single stop was expensive. The number of stops was the problem. Each trade you make is a stop too.',
    explain: [
      'A backtest without costs shows a world where trading is free. Real trading is not free. You pay a fee. You also tend to buy a little higher and sell a little lower than the price you saw.',
      'These costs are small on one trade. But you pay them on each buy and each sell, whether you win or lose. A rule that trades often pays them often. So the busiest rule can look best before costs and worst after them.',
      'That is why costs belong inside the test from the start. If a rule makes money only when trading is free, it does not make money.',
    ],
    words: [
      ['Fee', 'A charge you can see on the bill, such as brokerage.'],
      ['Spread', 'The gap between the best buying price and the best selling price.'],
      ['Slippage', 'The difference between the price you expected and the price you got.'],
      ['Fill', 'One completed buy or one completed sell.'],
      ['Turnover', 'The total rupees you traded, with buys and sells added together.'],
      ['Basis point (bp)', 'One hundredth of 1%. So 8 bp is 0.08%, or ₹8 on ₹10,000.'],
      ['Gross and net', 'Gross is before costs. Net is what you keep after them.'],
    ],
    steps: [
      ['List the costs', 'Start with the fee, because it is on the bill. Then think about the price you really get. You may have to cross the spread. The price may move while your order travels. A big order can also push the price away from you. These last three are hidden. No bill shows them.'],
      ['Do not count the spread twice', 'Slippage is measured from some starting price. If you measure it from the middle of the spread, then half the spread is already inside it. Do not add that part again. Write down which costs your slippage number covers. Then you and your reader both know.'],
      ['Count every fill', 'Buying is one fill. Selling is another. So one full trade has two. A pair trade has two shares, so it has four. If you hold the same shares for ten days and do nothing, you make no new fills. Those days add nothing to this bill.'],
      ['Charge the full amount traded', 'You buy for ₹10,000 and sell for ₹10,100. You made ₹100, but you traded ₹20,100. The cost is a share of ₹20,100. It is not a share of the ₹100. This is why a tiny profit can vanish so easily.'],
      ['Make it harder and run it again', 'Keep the same prices and the same rule. Raise only the slippage. Now any change in the result comes from slippage alone. If a small rise in cost wipes out the profit, the rule is fragile. You cannot be sure your real costs will stay low.'],
    ],
    lab: 'backtest', tryIt: 'Set Strategy to RSI(2), Daily data to Changing regimes and Seed to 42. Keep Fees at 5 and Slippage at 3. Under Out (30%), Net return is 2.8%. Now change only Slippage to 15. It falls to −2.0%. Closed trades stay at 35 and 20, because the signals look only at prices. Now do the same with Moving averages. It closes just 16 trades in all. In (70%) falls from 2.3% to −0.4%, a smaller fall than the RSI(2) fall from −34.8% to −40.0%.',
    formula: 'cost = sum of absolute fill values × (fee bp + slippage bp) / 10,000',
    formulaWords: 'Add up the rupees in every buy and every sell. Treat them all as positive numbers, which is what “absolute” means. Add the fee and the slippage in basis points. Multiply the two answers. Divide by 10,000, because one basis point is one part in 10,000.',
    walkthrough: [
      'The fee is 5 bp and the slippage is 3 bp. Together they are 8 bp, or 0.08% a fill.',
      'You buy for ₹10,000. The cost is 10,000 × 8 ÷ 10,000 = ₹8.',
      'You sell for ₹10,100. The cost is 10,100 × 8 ÷ 10,000 = ₹8.08.',
      'The total cost is 8 + 8.08 = ₹16.08.',
      'The gross gain is ₹100. You keep 100 − 16.08 = ₹83.92.',
      'At 20 bp a fill, the cost is 20,100 × 20 ÷ 10,000 = ₹40.20. You keep ₹59.80.',
      'You break even at 100 ÷ 20,100 × 10,000 = about 49.75 bp a fill. Above that, you lose.',
    ],
    example: 'Two rules each make ₹200 before costs. Rule A makes one trade. It buys for ₹10,000 and sells for ₹10,200. At 8 bp it pays ₹16.16 and keeps ₹183.84. Rule B makes 20 trades. Each one buys for ₹10,000 and sells for ₹10,010. Each earns ₹10 but costs about ₹16.01. Rule B wins every trade before costs, yet it ends about ₹120 down.',
    deeper: 'You can check the lab result with a quick sum. RSI(2) closed 55 trades, so it made 110 fills. You raised the slippage by 12 bp. That is 110 × 0.12% = 13.2%. The true bite is a little smaller, about 12%, because each cost is taken from an account that has already shrunk.\n\nOne flat rate is still a simple guess. It charges the same for 10 shares and 10,000 shares. A real large order can cost far more. The flat rate also leaves out taxes and exchange rules. It leaves out the fee for borrowing shares when you sell short.\n\nBad things also arrive together. On a scary day, the spread can widen just when your rule wants to sell. So test a hard case as well as a normal one. Write down what each case includes and what it leaves out.',
    code: `fills = [10000, -10100]          # a buy, then a sell
turnover = sum(map(abs, fills))  # ignore the minus sign
gross = -sum(fills)
print("Traded:", turnover, "Gross gain:", gross)
for bp in (8, 20):
    print("At", bp, "bp a fill you keep", round(gross - turnover * bp / 10000, 2))
print("Break-even bp a fill:", round(gross / turnover * 10000, 2))`,
    trap: 'Some beginners charge the cost on the ₹100 profit. At 8 bp that is only 8 paise. The real cost is ₹16.08, because you pay on all the money you traded. Always start from the turnover.',
    realLife: 'After a real trade, your broker sends a contract note. It lists the charges on that trade. Slippage is not on it. To find it, write down the price you saw when you pressed the button. Then compare it with your average fill. Do this for a few weeks and you can replace the guess in your test with your own number.',
    recap: [
      'You pay on every buy and every sell.',
      'Charge the full amount traded, not the profit.',
      'The more often a rule trades, the more costs matter.',
      'Find the break-even cost, then ask if your real cost is safely below it.',
    ],
    scene: { kind: 'bars', labels: ['Gross gain', 'Costs', 'You keep'], unit: '₹', frames: [
      { say: 'Rule A makes one trade and gains ₹200 before costs.', values: [200, 0, 200] },
      { say: 'Two fills cost it about ₹16. It keeps about ₹184.', values: [200, 16, 184] },
      { say: 'Rule B also gains ₹200, but it needs 20 small trades.', values: [200, 0, 200] },
      { say: 'Forty fills cost it about ₹320. It ends about ₹120 down.', values: [200, 320, -120] },
    ] },
    quiz: [
      ['How much is 5 bp of ₹20,000?', '₹10', '₹100', 'One bp is 0.01%, so 5 bp is 0.05%. That makes 20,000 × 5 ÷ 10,000 = ₹10. You get ₹100 if you use 0.5%, which is ten times too much.'],
      ['You buy for ₹500 and later sell for ₹500. What is your turnover?', '₹1,000', '₹0', 'Both trades cost money, so you add them. Zero is your profit before costs. It is easy to mix the two up.'],
      ['You want to see what slippage alone does. What do you change?', 'Only the slippage', 'The slippage and the seed', 'With the same prices and the same fee, only slippage can explain the change. A new seed brings new prices, so you could not tell which one mattered.'],
    ],
    recall: 'Explain to a friend how a rule can win every trade before costs and still lose money. Then show them how to find the break-even cost from the profit and the turnover.',
    reading: ['Investor.gov: executing an order', 'https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/executing-order', 'See why the price on the screen and the price you get can differ.'],
  },
  {
    id: 'research-block-paths', phase: 5, lines: [132], title: 'Monte Carlo: one strategy, many futures',
    hook: 'Your test shows one past. What if the three worst trades had come first, before you had any profit to protect you?',
    story: 'Tara deals five cards from a pack and gets a very good hand. Is the pack full of good cards, or was she lucky? One deal cannot tell her. So she puts the cards back, shuffles and deals again. She does it a thousand times and writes down each hand. Now she knows what is usual, what is rare and how bad a bad hand can be. You can do the same with your trades.',
    explain: [
      'A backtest gives you one line on a chart. That line depends on the order in which good and bad days came. The same days in another order could have scared you into stopping.',
      'Monte Carlo means running a chance experiment many times and counting what happens. Here, each run builds one possible history for your strategy. A thousand runs give you a thousand histories.',
      'The most useful answer is about the bad ones. How often does the account fall so far that you would quit? If that happens in many runs, you are risking too much. It does not matter how good the average looks.',
    ],
    words: [
      ['Monte Carlo', 'Running a chance experiment many times and counting the results.'],
      ['Path', 'One possible history of your account, from the first trade to the last.'],
      ['Shuffle', 'Putting the same returns in a new order. Each one is used exactly once.'],
      ['Bootstrap', 'Building a new history by picking returns and putting each one back. The same one can come up twice.'],
      ['Block', 'A few days in a row that you keep together.'],
      ['Drawdown', 'The fall from the highest point so far to a later low point.'],
      ['Breach', 'A run that crosses the loss limit you set.'],
    ],
    steps: [
      ['Start with the real returns', 'Write down the return of each day after costs. Think of this list as your pack of cards. It must come from an honest test. If the list has a look-ahead mistake in it, every new history will carry the same mistake.'],
      ['Shuffle and watch the route', 'Put the same returns in a new order. If you use the same share of your money each time, and add or remove no cash, the end value stays the same. That is because multiplying in any order gives the same answer. But the route changes. The worst drop can be much bigger or smaller.'],
      ['Put the cards back', 'A shuffle can never show a worse end, because it uses the same days once each. A bootstrap can. You pick a return, write it down and put it back. So a bad day may appear twice, or not at all. Now both the route and the end can change.'],
      ['Keep neighbours together', 'Bad days often come in groups. If you pick single days, you pull those groups apart. The bad days spread out, and the drops can look too small. So pick a block of days in a row and keep its order. The streaks inside a block survive. This is why you draw blocks and not single days.'],
      ['Count the bad ends', 'Choose your loss limit before you run anything. For each history, find the worst drop. Then count how many histories crossed the limit. Look at the worst few as well as the middle one. The average path hides the ones that would make you quit.'],
    ],
    lab: 'paths', tryIt: 'Keep the starting numbers: Win chance % 40, Win (R) 2, Loss (R) 1, Risk per R % 3, Failure floor 70, 100 trades and Seed 42. Press Run 1,000 paths. The lab says 108 of 1,000 paths fell to 70 or lower. Look at the picture “60 of your 1,000 futures”. Every line follows the same rules. Move “Rank by final equity” to 1 to see the worst ending. Now change only Risk per R % to 6 and run again. The count jumps to 382. At 1 it is 0. This lab draws each trade by itself. The code below draws blocks.',
    formula: 'estimated breach frequency = simulated paths crossing the loss limit / total simulated paths',
    formulaWords: 'Count the histories that fell past your loss limit. Divide by the number of histories you made. The answer is how often it happened in your simulation. It is an estimate, because it depends on the returns you started with.',
    walkthrough: [
      'You have three returns: −10%, −10% and +20%. You start with ₹100.',
      'Order one: 100 × 0.9 = ₹90. Then 90 × 0.9 = ₹81. Then 81 × 1.2 = ₹97.20.',
      'The worst drop is from ₹100 to ₹81. That is 19%.',
      'Order two puts the gain in the middle: ₹90, then 90 × 1.2 = ₹108, then 108 × 0.9 = ₹97.20.',
      'The drops are 100 to 90 and 108 to 97.20. Each is 10%, so the worst drop is 10%.',
      'Both orders end at ₹97.20. If your limit is a 15% drop, you quit in the first and carry on in the second.',
      'Now say you run 1,000 histories and 120 cross the limit. The breach frequency is 120 ÷ 1,000 = 12%.',
    ],
    example: 'Your list has four days: −10%, −10%, +20% and +5%. The worst drop in the real order is 19%. Now draw blocks of two days. One block is the pair of losses. By chance, you draw it twice. The account goes from ₹100 to 90, 81, 72.90 and 65.61. The drop is about 34%. It never happened in your test, but the same kinds of days could cause it.',
    deeper: 'How long should a block be? Short blocks cut long streaks into pieces. Long blocks keep the streaks, but there are fewer different ones to pick from. So your new histories start to look like the old one. Try a few lengths and keep the total number of days the same. If the answer changes a lot, tell your reader.\n\nThere is one more catch. Some rules trade smaller after a loss. Then the return on a day depends on what came before it. You cannot just multiply the old returns in a new order. You must run the sizing rule again inside each new history.\n\nMore runs make the count steadier. With 10 runs, luck moves the answer a lot. With 1,000 it moves much less. But more runs do not add new facts. If your list has no crash in it, no run will show the size of a real crash.',
    code: `from random import Random
rng = Random(20)
r = [-.1, -.1, .2, .03, -.04, .05, .01, -.02]  # eight daily returns

def worst(path):
    v = peak = 1
    low = 0
    for x in path:
        v *= 1 + x
        peak = max(peak, v)
        low = min(low, v / peak - 1)
    return low

# Every pair of neighbouring days is one block.
blocks = [r[i:i+2] for i in range(len(r) - 1)]
# Draw four blocks, join them, and find the worst drop. Repeat 1,000 times.
drops = [worst(sum(rng.choices(blocks, k=4), [])) for _ in range(1000)]
print("Worst drop in the real order:", round(worst(r), 3))
print("Share of runs that fell 15% or more:", sum(x <= -.15 for x in drops) / len(drops))
print("The worst run of all:", round(min(drops), 3))`,
    trap: 'It is tempting to think a million runs must be safer than a thousand. They only count the same cards more exactly. Before you run anything, ask what is missing from the pack.',
    realLife: 'Some backtest tools have a Monte Carlo button. They may show a wide fan of lines and a number such as “5% chance of a 30% drop”. Ask three questions. Which returns went in? Were days kept together in blocks? Did those returns include a bad year? Without the answers, the number tells you little.',
    recap: [
      'One backtest is one path. Many others were possible.',
      'A shuffle keeps the end value but changes the worst drop.',
      'A bootstrap puts returns back, so bad days can repeat.',
      'Draw blocks, because bad days often come together.',
      'A simulation cannot show a crash that is not in your data.',
    ],
    scene: { kind: 'dots', labels: ['Stayed above 70', 'Fell to 70'], frames: [
      { say: 'Here are 1,000 futures for one rule. Each dot is 10 of them. All start at 100.', counts: [100, 0] },
      { say: 'Risk 1% a trade. No future falls to 70.', counts: [100, 0] },
      { say: 'Risk 3%. Now 108 futures fall to 70 or lower. That is about 11 dots.', counts: [89, 11] },
      { say: 'Risk 6%. Now 382 do. That is about 38 dots. The rule never changed.', counts: [62, 38] },
    ] },
    quiz: [
      ['Your test had one very bad day. Which method can show it twice in one history?', 'Picking days and putting them back', 'Shuffling the same days', 'When you put a day back, you can pick it again. A shuffle uses each day exactly once. Both feel random, so they are easy to mix up.'],
      ['Why keep a few days together in a block?', 'To keep streaks of bad days', 'To make every day independent', 'Bad days often come in groups, and a block keeps the days inside it in order. Independent days would lose those groups.'],
      ['120 of 1,000 runs cross your loss limit. What do you know?', 'It happened in 12% of these made-up runs', 'You have exactly a 12% risk next year', 'The count depends on the returns you put in. The future may bring days that your list does not have.'],
    ],
    recall: 'Use a pack of cards to explain Monte Carlo to a friend. Say what stays the same in a shuffle, what changes when you put cards back, and why you would tape some cards together.',
    reading: ['Forecasting: bootstrapping', 'https://otexts.com/fpp3/bootstrap.html', 'See how another author builds many possible histories from blocks of data.'],
  },
  {
    id: 'research-regime-gate', phase: 5, lines: [132], title: 'Market regimes: calm or stormy?',
    hook: 'Looking back, everyone can see when the storm began. Could you have seen it the evening before?',
    story: 'Each morning Joseph looks at the sky and picks his shoes. If it is clear, he wears cloth shoes. If it is dark, he wears rubber boots. Some dark mornings stay dry, and he walks in heavy boots for nothing. Some clear mornings turn to rain, and his feet get wet. He is not always right. But he uses only the sky he can see now. Nobody lets him choose his shoes in the evening.',
    explain: [
      'Markets have moods that can last for weeks or months. In a calm spell, prices move a little each day. In a stormy one, they jump up and down. A spell with its own pattern is called a regime.',
      'A rule that works in one regime can fail in another. You saw that trend rules suffer when prices go sideways. So people add a filter. It is a second rule that says, “Trade now” or “Stay out for now”.',
      'The filter must use only what you know at that moment. It is easy to draw a box around a crash after it has happened. In real life, nobody rings a bell on the first day.',
    ],
    words: [
      ['Regime', 'A stretch of time when the market behaves in its own way, such as calm or stormy.'],
      ['Volatility', 'How much prices jump around.'],
      ['Filter', 'A rule that lets your strategy trade or keeps it out. It is also called a gate.'],
      ['Absolute return', 'The size of a move, without its plus or minus sign.'],
      ['Trailing', 'Looking back from today and never ahead.'],
      ['Threshold', 'The line that switches the filter on or off.'],
    ],
    steps: [
      ['Choose something you can measure', '“The market feels bad” is not a rule. You need a number. A simple one is the size of the last three daily moves. Ignore the sign, because a jump up also shows a restless market. Take the average of the three sizes.'],
      ['Draw a line', 'Pick a threshold before you see the results. In this lesson it is 2%. If the average size is below 2%, the market is calm and you may hold the share. If it is 2% or more, you go to cash. Both the three days and the 2% are choices. Write them in your notes.'],
      ['Decide tonight, trade tomorrow', 'You need today’s close to work out the average. So you can act only at the next price. If you own the share, you still take the move between now and then. The filter cannot save you from the jump that switched it off.'],
      ['Say what happens to shares you own', 'A filter can work in two ways. It can block new buys and leave old ones alone. Or it can also sell what you hold. These are different rules with different results. Our small example sells. State your choice, or nobody can repeat your test.'],
      ['Count what the filter costs you', 'A strong rebound can come in the middle of a storm. If you are in cash, you miss it. The filter also adds trades, and each trade has a cost. Compare the filtered rule with simply holding. Show both the falls you missed and the rises you missed.'],
      ['Compare with a smaller position', 'Say the filter keeps you out half the time. You will probably have smaller drops, just because you owned less. So test one more rule. Hold half the amount all the time. If the filter does no better than that, its timing adds nothing.'],
    ],
    lab: 'backtest', tryIt: 'Set Strategy to Moving averages, Daily data to Uptrend and Seed to 9. In the In (70%) column, Net return is 201.8% and Worst drop is −18.1%. Now change only Daily data to Fat tails, where a very large move comes now and then. Net return is −0.5% and Worst drop is −44.3%. You chose the weather from a menu. Your rule never sees that menu. The lab has no filter, so run the code below to test one. Then write one warning sign you could have measured before the trade.',
    formula: 'quiet at t = mean of last three absolute returns < 2%; fill at t + 1',
    formulaWords: 'Here t is today, after the close. Take the last three daily moves and drop the minus signs. Add them and divide by three. If the answer is below 2%, today counts as quiet. You trade at the next price, which is t + 1.',
    walkthrough: [
      'The first four closes are ₹100, ₹101, ₹102 and ₹103. The moves are 1.00%, 0.99% and 0.98%.',
      'The average is 2.97 ÷ 3 = 0.99%. That is below 2%, so the filter says hold. You buy at the next price, ₹104.',
      'Then the price drops to ₹96. The move is −8 ÷ 104 = −7.69%.',
      'The last three sizes are 0.98%, 0.97% and 7.69%. The average is 9.64 ÷ 3 = 3.21%. The filter says leave.',
      'You sell at the next price, ₹94. You lost 10 ÷ 104 = 9.6%.',
      'The price jumps to ₹100 the next day and later reaches ₹104. You were in cash for the rise.',
      'Someone who held from ₹100 to ₹104 made 4%. Here the filter did worse. It can happen.',
    ],
    example: 'Now a case where the filter helps. You own shares worth ₹10,000. The last three moves are −1%, +2% and −4%. Their sizes average 7 ÷ 3 = 2.33%, so the filter says leave. At the next price you are down 1% more, and you sell for ₹9,900. Then the share falls another 10%. Someone who held now has ₹8,910. You paid for the first part of the storm and missed the rest.',
    deeper: 'A filter can cheat in quiet ways. Say you mark last March as “stormy” because you know how it went. Or you find the worst drop of the whole year and use it to stay out in January. Both use facts from later. The test will look wonderful, and you could never have traded it.\n\nEvery filter adds new choices. How many days? Which threshold? Sell or only block? With enough choices, you can find a filter that skips every bad week in your data. That is overfitting again. Fix the choices first, test them on new data and list each one you tried.\n\nA filter is also always late. A short window reacts faster, but it raises more false alarms. A long window is steadier, but it reacts after more damage is done. No setting avoids both problems.',
    code: `p = [100, 101, 102, 103, 104, 96, 94, 100, 101, 102, 103, 104]
r = [b / a - 1 for a, b in zip(p, p[1:])]   # daily moves
held = pending = 0    # 1 means own the share, 0 means cash
wealth = 1
for i, x in enumerate(r):
    wealth *= 1 + held * x    # today's move hits what you already hold
    held = pending            # now do what you decided yesterday
    if i >= 2:                # then decide for the next price
        size = sum(abs(v) for v in r[i-2:i+1]) / 3
        pending = int(size < .02)
        print("Price", p[i+1], "average move", round(100 * size, 2), "%",
              "| own it now:", held, "| next:", pending)
print("Before costs, with the filter:", round(100 * (wealth - 1), 1), "%")
print("Before costs, just holding:", round(100 * (p[-1] / p[0] - 1), 1), "%")`,
    trap: 'Beginners look at a finished chart, see the crash and write “do not trade during crashes”. That is not a rule. Ask what you would have measured on the evening before. If you cannot name the number, you do not have a filter.',
    realLife: 'In the news you will hear words such as “bull market”, “bear market” and “volatile session”. These labels often describe what has already happened. When you hear one, ask two questions. What number is it based on? Could you have known that number before the move? If the answer to the second is no, the label is a story about the past. It cannot tell you when to trade.',
    recap: [
      'A regime is a spell when the market behaves in its own way.',
      'A filter must use only numbers you had at that moment.',
      'It acts late, so you still take the first hit.',
      'It can miss the rebound as well as the fall.',
      'Compare it with holding a smaller amount all the time.',
    ],
    scene: { kind: 'line', series: [
      ['Price', [100, 101, 102, 103, 104, 96, 94, 100, 101, 102, 103, 104]],
    ], frames: [
      { say: 'Three small moves, about 1% each. The filter says the market is calm.', to: 4 },
      { say: 'You buy at the next price, ₹104.', to: 5, marks: [['Buy', 5]] },
      { say: 'The price drops to ₹96. The average move is now 3.21%. The filter says leave.', to: 6, marks: [['Buy', 5]] },
      { say: 'You can sell only at the next price, ₹94.', to: 7, marks: [['Buy', 5], ['Sell', 7]] },
      { say: 'The price climbs back while you are in cash. The filter was late both times.', to: 11, marks: [['Buy', 5], ['Sell', 7]] },
    ] },
    quiz: [
      ['It is after the close on Monday. Which number may your filter use?', 'The size of the last three daily moves', 'The size of Tuesday’s move', 'The last three moves are complete, so you know them. Tuesday’s move would help a lot, but it has not happened yet.'],
      ['Your filter keeps you in cash half the time, and the worst drop shrinks. What else should you test?', 'Holding half the amount all the time', 'Holding twice the amount all the time', 'Owning less makes drops smaller by itself. The half-size test shows if the timing added anything. A double position only shows that more risk brings bigger drops.'],
      ['You switch the lab from Uptrend to Fat tails. Have you added a filter?', 'No, you only changed the data', 'Yes, because the market type is now known', 'You picked the prices the rule will face. A filter is a rule that decides from past prices, day by day. The rule itself never sees the menu name.'],
    ],
    recall: 'Use the sky and the shoes to explain a market filter. Say what you measure, when you decide, when you trade and what happens to shares you already own.',
    reading: ['pandas: rolling windows', 'https://pandas.pydata.org/docs/reference/api/pandas.Series.rolling.html', 'See how Python works out an average of the last few days. Check that it looks back and not ahead.'],
  },
]

export default reality
