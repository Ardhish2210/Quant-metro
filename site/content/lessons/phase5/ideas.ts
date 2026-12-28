import type { Lesson } from '../../model.ts'

const ideas: Lesson[] = [
  {
    id: 'research-family-map', phase: 5, lines: [130], title: 'Strategy types, and why each might work',
    hook: 'A share hits a new high. One trader buys it because it is high. Another sells it for the same reason. Can both have a good plan?',
    story: 'It is June, and rain is close. Asha sees people buying umbrellas, so she stocks more. Bilal sees that the price has jumped from ₹250 to ₹400. He sells all he has, because he thinks it will drop back. Charu rents hers out for ₹10 a day. Dev does not care about the price. He sells a promise to pay you if it pours. Same rain, four plans.',
    explain: [
      'A strategy is a rule for when to buy and when to sell. There are thousands of rules, but most belong to a few families. Each family makes one kind of guess about how prices behave.',
      'Why learn the families? Because a rule needs a reason. If you make money, that money comes from somewhere. Someone may be in a hurry, or may be paying to feel safe. If you cannot say who pays you and why, you may just have been lucky.',
      'The families also fail in different ways. A plan that likes long rises can lose when prices swing up and down.',
      'A reason is only a start. You must also turn it into a claim that a test can prove wrong.',
    ],
    words: [
      ['Hypothesis', 'A clear guess that a test can prove wrong.'],
      ['Trend following', 'Going the same way the price is already going.'],
      ['Momentum', 'Buying the shares that have done best lately, in the hope that they keep doing well.'],
      ['Breakout', 'Buying when the price goes past a line it had not crossed for a while.'],
      ['Mean reversion', 'Betting that a price which moved too far will come back towards its usual level.'],
      ['Pairs trading', 'Buying one share and selling a linked one, to bet on the gap between them.'],
      ['Carry', 'Money you earn just for holding something, such as interest.'],
      ['Volatility', 'How big the price moves are, up or down.'],
    ],
    steps: [
      ['Follow the move: trend and momentum', 'A trend follower buys what is rising. A momentum trader compares many shares and buys the recent winners. Why might it work? A big fund may spread one large purchase over many days, and that can keep pushing the price up. The other side may be people who sell early to take their profit. It fails when the price turns suddenly, or keeps swinging up and down.'],
      ['Wait for the line to break: breakout', 'Say a share has stayed between ₹90 and ₹100 for weeks. A breakout trader buys when it goes above ₹100. The hope is that more buyers will come. The other side may be people who think ₹100 is still too high. It fails when the price pokes above the line and then falls back.'],
      ['Bet on a return: mean reversion', 'Someone needs cash today and sells a lot of shares at once. The price may dip below its usual range. You buy from that person and wait for the price to recover. It fails when the price fell for a good reason, such as bad news.'],
      ['Bet on the gap: pairs', 'Two linked shares often move together. One day, A jumps and B does not. You sell A and buy B. You only need the gap to close. The other side may be someone who had to buy A in a rush. It fails when the link breaks, because one business has truly changed.'],
      ['Get paid to wait: carry', 'You hold something that pays you. For example, you borrow money in a currency with low interest and keep it in one with high interest. You earn the difference, even if prices stand still. The other side may be a borrower who needs the money, or someone who wants less risk. It fails when the currency you hold drops. One bad week can cost more than months of interest.'],
      ['Bet on the size of moves: volatility', 'Here you do not guess up or down. You ask if the price will move more or less than the cost of an option suggests. People often buy options for protection, like insurance. They may be happy to pay the seller a bit extra. It fails for the seller when a huge move comes. It fails for the buyer when nothing happens.'],
      ['Write a claim that can lose', 'Now pick one idea and make it exact. “It will recover at some point” can never be wrong, so it teaches you nothing. Try this: “After a sharp fall, buying will beat cash over the next five trading days, after costs.” It has a time limit and something to beat. If the price keeps falling, you were wrong. Do not give it more days.'],
    ],
    lab: 'backtest', tryIt: 'Set Strategy to Moving averages, Daily data to Uptrend and Seed to 42. Leave the costs at 5 and 3. Write down Net return in both columns. Now change Strategy to RSI(2), which buys after falls. Which did better? Look at Buy & hold too. It beats both rules here. Next, guess what will happen with Mean reversion in Daily data. Then pick it and try both strategies again. The order should flip. These prices are made by a computer to behave that way, so this shows how the families differ. It does not show that either one makes money in real life.',
    formula: 'expected net per trade = win probability × mean win − loss probability × mean loss magnitude − average cost',
    formulaWords: 'Win probability is your chance of winning. Multiply it by the size of your usual win. Then multiply your chance of losing by the size of your usual loss, and take that away. Last, take away the cost of one trade. What is left is what you would make per trade, on average, over many trades.',
    walkthrough: [
      'Picture 100 trades. You win 40 of them and make ₹20 each time. That is 40 × 20 = ₹800.',
      'You lose the other 60 and drop ₹10 each time. That is 60 × 10 = ₹600.',
      'You are up 800 − 600 = ₹200. Over 100 trades, that is ₹2 a trade before costs.',
      'If each trade costs ₹1, you keep 2 − 1 = ₹1.',
      'If each trade costs ₹3, you have 2 − 3 = −₹1. The idea wins before costs, but you lose money.',
    ],
    example: 'A share has gone from ₹100 to ₹110. Four traders act now, and we ignore costs. The trend follower buys it. The mean reversion trader sells it short. The carry trader buys something at the same price that also pays ₹1. The volatility trader pays ₹4 for options that gain from a move either way. If the price goes on to ₹120, they make ₹10, −₹10, ₹11 and ₹6. If it falls to ₹100, they make −₹10, ₹10, −₹9 and ₹6. If it stays at ₹110, they make ₹0, ₹0, ₹1 and −₹4. No one wins every time.',
    deeper: 'The person on the other side does not have to be foolish. Someone who sells in a hurry may need the cash for a hospital bill. A fund may have rules that force it to sell. A person who buys insurance expects to pay for it.\n\nHow often you win tells you very little by itself. In our sum, you lose 60 times out of 100 and still come out ahead before costs. The wins are twice as big as the losses. The reverse can happen too. Many small wins can hide a few huge losses.\n\nA good story is not proof. You still need a test on dated prices, against something simple, such as holding cash or just keeping the share.',
    code: `# 40% of trades win ₹20, 60% lose ₹10
for fee in (0,1,3):
    print("Cost per trade:", fee, "Expected rupees per trade:", round(.4*20-.6*10-fee, 2))`,
    trap: 'You run a trend rule, a momentum rule and a breakout rule on the same share. All three say buy, so you feel three times as sure. But all three may be one bet on the same rise. Ask what would make each rule lose. If the answer is the same, count them as one.',
    realLife: 'Fund papers and trading videos use these family names all the time. When you see one, ask three things. Who might be on the other side? How long is the trade held? When does it lose?',
    recap: [
      'Each family is one kind of guess about prices.',
      'Say who may be on the other side, and why they would trade.',
      'Every family has a kind of market that hurts it.',
      'A useful claim has a time limit, something to beat and a way to be wrong.',
      'Costs can turn a good idea into a losing one.',
    ],
    scene: { kind: 'grid', rows: ['Goes to ₹120', 'Falls to ₹100', 'Stays at ₹110'], cols: ['Trend', 'Reversion', 'Carry', 'Volatility'], frames: [
      { say: 'A share is at ₹110. Four traders make four different bets.', cells: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]] },
      { say: 'If it goes to ₹120, the trend follower makes ₹10. Mean reversion loses ₹10.', cells: [[10, -10, 11, 6], [0, 0, 0, 0], [0, 0, 0, 0]] },
      { say: 'If it falls to ₹100, those two swap places.', cells: [[10, -10, 11, 6], [-10, 10, -9, 6], [0, 0, 0, 0]] },
      { say: 'If it stays still, carry earns ₹1. The volatility buyer loses ₹4.', cells: [[10, -10, 11, 6], [-10, 10, -9, 6], [0, 0, 1, -4]] },
    ] },
    quiz: [
      ['Exchange rates do not move for a month. Which trade can still earn money?', 'Currency carry', 'A breakout', 'Carry earns the gap between two interest rates, even when prices stand still. A breakout sounds active, but it needs the price to move.'],
      ['Which guess is about how big the moves are, not which way they go?', 'The price will move more than the option cost suggests', 'Recent winners will keep winning', 'The first guess works for a big move up or down. The second is also about moves, but it needs them to go up.'],
      ['Which claim can a test prove wrong?', 'It will beat cash over five trading days, after costs', 'It will recover at some point', 'The first has a time limit and something to beat. The second feels safe because you can always wait longer. That is why no test can prove it wrong.'],
    ],
    recall: 'Pick one family and explain it to a friend. Say who might be on the other side, how long you would hold and what would prove you wrong.',
    reading: ['AQR research library', 'https://www.aqr.com/Insights/Research', 'Pick one paper. Look for what the idea is compared with and how long each trade is held.'],
  },
  {
    id: 'research-clock-audit', phase: 5, lines: [132], title: 'How a backtest can cheat',
    hook: 'A rule loses ₹15 in an honest test. Let it buy one day earlier, and the same rule makes ₹15. What went wrong?',
    story: 'Kabir finds a strange newspaper at his door. It has tomorrow’s date. He reads that the blue team won the cricket match. Then he walks to his friend and bets ₹100 on blue. He wins, of course. He does this for a week and tells everyone that he is a cricket genius. But he has no skill. He only read the answer first. A computer test can do this too, and nobody may notice.',
    explain: [
      'A backtest runs your trading rule on old prices. It pretends to live through each day, one at a time. At the end, it tells you how much money the rule would have made.',
      'It is useful because you can try a rule without risking any money. But there is a danger. The computer holds all the prices from the start, even the later ones. A real trader never does.',
      'If the test uses something too early, that is look-ahead bias. If it leaves out the companies that failed, that is survivorship bias. Both often make a rule look better than it is. The computer shows no error, so you have to look for them yourself.',
    ],
    words: [
      ['Backtest', 'A test of a trading rule on old prices, one day at a time.'],
      ['Signal', 'The moment when your rule says buy or sell.'],
      ['Fill', 'The trade that really happens, and the price you get.'],
      ['Look-ahead bias', 'Using information before anyone could have known it.'],
      ['Survivorship bias', 'Testing only the companies that are still here today.'],
      ['Delisted', 'Removed from the exchange, so you can no longer trade it there.'],
      ['Warm-up', 'The first days of data, which a rule needs before it can give a signal.'],
    ],
    steps: [
      ['Live through one day', 'The day opens. First, the test carries out the order that was left from yesterday. Then the day closes. The test counts your cash and the value of your shares. Only now does it work out the rule, using today’s closing price. If the rule says buy, the order waits for tomorrow. Then the next day starts. This order of events keeps the test honest.'],
      ['Wait for the next price', 'Your rule needs the closing price. You know that price only when the day is over. So you cannot also buy at it. You buy at the next open. Some data has just one price a day. Then the next day’s price is the first one you can use.'],
      ['Run a bad rule honestly', 'A share closes at ₹100, 105, 100, 105, 100, 105 and 100 on seven days. Each day opens at the last closing price. The rule says: after a day when the price rises, buy one share and hold it for one day. It rises on days 2, 4 and 6. So you hold on days 3, 5 and 7. Each time you lose ₹5. The total is −₹15.'],
      ['Now make a tiny mistake', 'Someone writes the code with the days off by one. The test now buys at the open of day 2, because day 2 will rise. But at the open, nobody knows that yet. It is tomorrow’s newspaper. The test holds on days 2, 4 and 6 and makes ₹5 each time. The total is ₹15. A bad rule now looks perfect.'],
      ['Check when news came out', 'Prices are not the only trap. A company’s results for the months up to March may come out in May. If your test uses them in April, it is cheating. The label on the report says March, but the date that matters is the day people could read it. Save both dates in your data.'],
      ['Bring back the missing companies', 'You take the companies in an index today and test them over the last ten years. But some old members failed or left. You have dropped them without noticing. You may also have added firms before they joined. For each old date, use the list as it was on that date. When a share is delisted, count the loss and any money its owners got back.'],
    ],
    lab: 'backtest', tryIt: 'Set Strategy to Moving averages, Daily data to Changing regimes and Seed to 42. Open Closed trades. Look at the first number under Day in. It is 51. Now work out why. The rule needs 50 closing prices, so the first signal can come only after day 50 closes. The trade then happens at the open of day 51. If you ever saw 50 there, the test would be cheating. Try other seeds. The first Day in may be later, but it should never be before 51.',
    formula: 'closing equity = cash after fills + shares held × closing price',
    formulaWords: 'Equity means what your whole account is worth. At the end of the day, take the cash you have left after today’s trades. Then multiply your number of shares by the closing price. Add the two together.',
    walkthrough: [
      'You have ₹1,000. A share closes at ₹100 and your rule says buy 5.',
      'The next day opens at ₹106. You pay 5 × 106 = ₹530 and have ₹470 in cash.',
      'That day closes at ₹108. Your shares are worth 5 × 108 = ₹540.',
      'Your account is worth 470 + 540 = ₹1,010. You made ₹10, or ₹2 a share, before costs.',
      'A cheating test buys at ₹100. It claims 108 − 100 = ₹8 a share, or ₹40. That is four times the true gain.',
    ],
    example: 'Now the other kind of cheating. You put the same amount in two companies. One gains 10%. The other loses 50% and leaves the exchange. Your real result is (10 − 50) ÷ 2 = −20%. But your data has only the company that is still listed. The test says +10%. You did not change a price or a date. One missing company turned a loss into a gain.',
    deeper: 'You can catch many timing mistakes with a simple check. Run your rule on the first 200 days and save its signals. Then run it on all the days. The signals for the first 200 days must be the same. If they changed, later prices have leaked into earlier days.\n\nHow could that happen? One way is an average that uses days on both sides of today. Another is to compare each price with the highest price in the whole file. On day 10, nobody knows what the highest price will be. Both look harmless in code.\n\nThis check has limits. It cannot see a mistake that was already in the file. If failed companies were never there, both runs agree and both are wrong. It can also miss a rule that buys at the same close it used for the signal. So you need three checks: the signals, the fill times and the list of companies.',
    code: `# The rule says buy at a close of 100. The next open is 106 and that day closes at 108.
signal_close, fill, mark = 100,106,108
print("Honest gain per share:", mark-fill, "Cheating gain per share:", mark-signal_close)
# One company stayed and gained 10%. The other left after losing 50%.
original = {"stayed":.10, "departed":-.50}
print("Both companies:", sum(original.values())/len(original), "Only the one that stayed:", original["stayed"])`,
    trap: 'You fix the timing by moving every trade to the next day. Then you feel safe. But if your list has only companies that did well, the test is still cheating. The two problems are separate. Check the dates, then check the list.',
    realLife: 'You will see adverts and videos with a backtest that almost never loses. Ask two things. At what moment did the rule know its signal, and at what price did it buy? Did the list include companies that failed? If the seller cannot answer, do not trust the chart. In a quant job, these are among the first things to check.',
    recap: [
      'A backtest must live through each day in order.',
      'Decide after the close. Trade at the next price.',
      'Use a report only from the day people could read it.',
      'Include the companies that failed or left.',
      'If a result looks too good, look for a mistake first.',
    ],
    scene: { kind: 'bars', labels: ['Honest test', 'Cheating test'], unit: '₹', frames: [
      { say: 'Two tests use the same rule and the same prices. Both start at zero.', values: [0, 0] },
      { say: 'Day 2 rises by ₹5. The cheating test already holds the share.', values: [0, 5] },
      { say: 'Day 3 falls by ₹5. The honest test bought after the rise, so it loses.', values: [-5, 5] },
      { say: 'Days 4 and 5 do the same again.', values: [-10, 10] },
      { say: 'After day 7, one test says −₹15 and the other says ₹15. Only the timing changed.', values: [-15, 15] },
    ] },
    quiz: [
      ['A company’s results cover the months up to March. They come out on 20 May. When can your test first use them?', 'After they come out on 20 May', 'From 31 March', 'Nobody outside could read them before 20 May. The March date is tempting because it is printed on the report, but it only says which months the report covers.'],
      ['Your data has one price a day. Your rule gives its first signal after the price on day 50. When is the first fair trade?', 'Day 51', 'Day 50', 'You need the day 50 price to get the signal, so it is too late to trade at it. Day 50 looks right because the signal has that date.'],
      ['You test only companies that are still listed today. What is this mistake called?', 'Survivorship bias', 'Look-ahead bias in the fill price', 'The failed companies are missing, so the list itself is wrong. A fill price mistake is about when you buy. You could fix every fill and still have this problem.'],
    ],
    recall: 'Tell a friend what a fair backtest does from the morning to the night of one day. Then explain how one small timing mistake can make a bad rule look good.',
    reading: ['QuantConnect: research guide', 'https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/research-guide', 'See how a larger project tries to avoid mistakes with data and timing.'],
  },
]

export default ideas
