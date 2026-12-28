import type { Lesson } from '../../model.ts'

const projects: Lesson[] = [
  {
    id: 'quant-growth-chain', phase: 4, lines: [114], title: 'Simple returns, log returns and CAGR',
    hook: 'Your ₹100 goes up 20%. Then it goes down 20%. You might expect ₹100 again, but you have ₹96. Where did ₹4 go?',
    story: 'Meera marks her son’s height on the door frame each birthday. The first mark is at 80 cm. A year later he has grown 10%, so the new mark is at 88 cm. If he grows 10% again, he will not add 8 cm. He will add 8.8 cm, because the 10% now starts from the taller mark. Money grows from its last mark in the same way.',
    explain: [
      'A return tells you how much your money changed, compared with what you had at the start. If ₹100 becomes ₹120, the return is 20%. This is called a simple return.',
      'Each return starts from the last amount, not the first one. The 20% rise works on ₹100, so it adds ₹20. The 20% fall works on ₹120, so it takes away ₹24. That is where the ₹4 went.',
      'So you cannot join returns over time by adding them. You have to multiply. This lesson gives you three tools. Simple returns describe one step. Log returns let you add steps. CAGR squeezes many years into one yearly number.',
    ],
    words: [
      ['Simple return', 'The change in your money divided by what you had at the start.'],
      ['Growth factor', 'One plus the return. A 20% rise has a factor of 1.20 and a 20% fall has a factor of 0.80.'],
      ['Compounding', 'Growth on top of earlier growth, because each step starts from the new amount.'],
      ['Logarithm (log)', 'A number that counts how much multiplying it takes to get from 1 to your number.'],
      ['Log return', 'The logarithm of the growth factor. These can be added over time.'],
      ['CAGR', 'Compound annual growth rate. The one steady yearly rate that joins the first amount to the last.'],
    ],
    steps: [
      ['Turn each return into a factor', 'Add one to the return. A rise of 20% becomes 1.20. A fall of 20% becomes 0.80. The factor answers a simple question: for each ₹1 you had, how much do you have now?'],
      ['Multiply the factors', 'Two steps in a row means two multiplications. 1.20 × 0.80 = 0.96. For each ₹1 you began with, you now have 96 paise. Take away one and you get −0.04, which is a loss of 4%. The order does not matter. A fall first and a rise later gives the same 0.96.'],
      ['Meet the logarithm', 'Think of doubling. 2 × 2 × 2 = 8, so it takes three doublings to reach 8. We say the log of 8, counted in doublings, is 3. It takes two doublings to reach 4. Now 8 × 4 = 32, and 32 takes 3 + 2 = 5 doublings. We multiplied the numbers but only added the logs.'],
      ['Add log returns over time', 'Computers usually count with a number near 2.718 in place of 2. This is the natural log, written ln. The idea is the same. Take ln of each growth factor and add the results. A factor below 1 means shrinking, so its log is below zero. Then use the reverse button, called exp, to turn the total back into a growth factor.'],
      ['Know when to go back to simple returns', 'Logs help you add across time. They do not help you add across shares held together. Put ₹50 in share A and ₹50 in share B. If A rises 10% and B stays flat, you gain ₹5 on ₹100. That is 5%, the average of the two simple returns. Averaging the log returns would give a slightly wrong answer.'],
      ['Squeeze years into one rate', 'Suppose your money doubles in six years. Which steady yearly rate does that? You need a factor that gives 2 when you multiply it by itself six times. A calculator writes it as 2^(1/6), which is about 1.1225. Take away one and the CAGR is about 12.25% a year.'],
    ],
    lab: 'paths', tryIt: 'Set Win chance to 50, Win (R) to 1 and Loss (R) to 1. Set Risk per R to 2 and press Run 1,000 paths. Read the final value of the line called Rank 500, near the middle of all the runs. It is about 98. Now set Risk per R to 10 and run again. It drops to about 60.5. On paper, multiply 1.02 × 0.98 and then 1.10 × 0.90. Bigger swings lose more to compounding.',
    formula: 'r = end/start − 1; log return = ln(1 + r); CAGR = (final/initial)^(1/years) − 1',
    formulaWords: 'r is the simple return: divide the end amount by the start amount and take away one. For the log return, add one to r and press ln. For CAGR, divide the last amount by the first. Find the number that gives this answer when multiplied by itself once for each year. Then take away one.',
    walkthrough: [
      'The rise: ₹100 × 1.20 = ₹120.',
      'The fall: ₹120 × 0.80 = ₹96. Your total return is 96 ÷ 100 − 1 = −4%.',
      'The wrong way: 20% − 20% = 0%. This hides a real loss of ₹4.',
      'The log way: ln(1.20) = 0.1823 and ln(0.80) = −0.2231. They add up to −0.0408.',
      'Reverse the log: exp(−0.0408) = 0.96. You get ₹96 again.',
      'A different case: ₹1,00,000 becomes ₹2,00,000 in six years. CAGR = 2^(1/6) − 1 = 12.25%.',
    ],
    example: 'CAGR ignores the road between the two ends. At a steady 12.25%, ₹1,00,000 is about ₹1,12,246 after one year and ₹1,25,992 after two. It reaches ₹2,00,000 after six. Another account might halve first and then climb to ₹2,00,000 in the same six years. Its CAGR is also 12.25%, though the ride felt very different.',
    code: `from math import prod, log1p, expm1
r = [.2,-.2]  # up 20%, then down 20%
print("Multiply factors:", prod(1+x for x in r)-1)
print("Add logs, reverse:", expm1(sum(log1p(x) for x in r)))  # log1p(x) is ln(1+x)
print(f"CAGR, doubling in 6 years: {2**(1/6)-1:.2%}")`,
    trap: 'Do not add simple returns from different days to get the total. In our story the sum is zero, but the account shrank by 4%. Multiply the factors, or add log returns and reverse them.',
    deeper: 'For small moves, the two kinds of return almost match. A 1% rise has a log return of about 0.995%. For large moves they drift apart. A 20% rise has a log return of about 18.23%. So always say which kind you are using.\n\nA total loss breaks the log. If ₹100 becomes ₹0, the simple return is −100% and the growth factor is zero. No amount of dividing gets you from 1 to exactly 0. So the log return has no finite value.\n\nMoney you add or take out can also fool you. Say ₹100 grows 10% to ₹110. You then deposit ₹100, so you have ₹210. A 10% fall leaves ₹189. Compare 189 with 100 and it looks like an 89% gain. Most of that is your own deposit. To judge the method, split the time at the deposit and multiply the factors: 1.10 × 0.90 = 0.99. The method lost 1%.',
    realLife: 'Mutual fund apps and fact sheets often show returns for one, three and five years. Returns for periods over a year are often shown as a yearly rate, which is CAGR. Check the label before you compare it with a total return. A total of 100% over six years and a rate of 12.25% a year describe the same growth.',
    recap: [
      'Each return starts from the last amount, so multiply growth factors over time.',
      'Log returns turn that multiplying into adding.',
      'For shares held together, average the simple returns by how much money is in each.',
      'CAGR joins the first and last amounts. It says nothing about the ride between them.',
    ],
    scene: { kind: 'bars', labels: ['Your money', 'Size of the 20% move'], unit: '₹', frames: [
      { say: 'You have ₹100. A 20% rise will add ₹20.', values: [100, 20] },
      { say: 'Now you have ₹120. A 20% fall will take away ₹24.', values: [120, 24] },
      { say: 'You are left with ₹96. The fall started from a bigger amount.', values: [96, 0] },
    ] },
    quiz: [
      ['₹100 rises 20% to ₹120. It then falls 20%. How many rupees does the fall take away?', '₹24', '₹20', 'The fall works on ₹120, and 20% of 120 is 24. You get ₹20 if you go back to the first amount of ₹100.'],
      ['You want to join daily returns by adding them. Which kind can you add?', 'Log returns', 'Simple returns', 'Logs turn multiplying into adding. Adding simple returns feels natural, but it ignores that each day starts from a new amount.'],
      ['Two funds both turn ₹1,00,000 into ₹2,00,000 in six years, with no deposits. One had a much rougher ride. Do they have the same CAGR?', 'Yes', 'No, the rough one is lower', 'CAGR uses only the first amount, the last amount and the years. A rough ride matters, but you need another measure to see it.'],
    ],
    recall: 'Tell a friend why +20% and −20% do not cancel. Then say which kind of return you would use to join days, and which for shares held together.',
    reading: ['Python math functions', 'https://docs.python.org/3/library/math.html', 'Look up log1p and expm1, which take logs of small changes and reverse them.'],
  },
  {
    id: 'quant-risk-scorecard', phase: 4, lines: [114], title: 'Sharpe, Sortino and drawdown',
    hook: 'Two accounts both make 1% a month on average. One lets you sleep and the other does not. Which numbers show the difference?',
    story: 'Two bus drivers take the same road. Both reach the last stop in 40 minutes. The first drives smoothly. The second speeds up hard and brakes hard, and people fall into each other. If you compare only the time, the drivers look equal. You would need to measure the ride too. You could count every jerk, count only the hard braking, or note the single worst moment.',
    explain: [
      'A return tells you where an account ended up. It does not tell you how rough the ride was. A rough ride matters, because you may need the money, or lose your nerve, on a bad day.',
      'This lesson gives you three measures of the ride. Sharpe compares your average gain with all the ups and downs. Sortino compares it with the bad months only. Drawdown finds the worst fall from a high point.',
      'Each one answers a different question, and each one misses something. That is why people often show them side by side.',
    ],
    words: [
      ['Volatility', 'How widely returns are spread around their average.'],
      ['Standard deviation', 'A usual distance from the average. It is the spread you met earlier in this phase.'],
      ['Excess return', 'Your return minus what safe cash would have earned in the same time.'],
      ['Sharpe ratio', 'Average excess return divided by its standard deviation.'],
      ['Sortino ratio', 'Average return above a target, divided by a measure of the returns below that target.'],
      ['Drawdown', 'How far your money is below its highest point so far.'],
      ['Maximum drawdown', 'The worst drawdown in the whole record.'],
    ],
    steps: [
      ['Start with a short list', 'An account has four monthly returns: +6%, −4%, −2% and +4%. Add them and divide by four. The average is 1% a month. To keep the sums easy, let safe cash earn zero for now. Let the target be zero too, so any month below zero counts as a bad month.'],
      ['Work out Sharpe', 'Find how far each month is from the average of 1%. The distances are 5, −5, −3 and 3. Square them, add them and divide by 3, one less than the number of months. Then take the square root. The spread is about 4.76%. Sharpe is 1 ÷ 4.76, about 0.21. So for each 1% of usual swing, you earned about 0.21%.'],
      ['See what Sharpe misses', 'Sharpe treats a happy surprise and a nasty one alike. A month of +20% widens the spread, just as −20% does. It also ignores order. Shuffle the four months and Sharpe stays the same, even if all the losses now come together.'],
      ['Work out Sortino', 'Now look only at the bad months. The good months count as zero. The bad ones fell short by 4 and 2. Square them to get 16 and 4, and add to get 20. Divide by all four months to get 5. The square root is about 2.24%. Sortino is 1 ÷ 2.24, about 0.45.'],
      ['See what Sortino misses', 'Sortino rests on only the bad months, and there may be very few of them. A short, lucky record can look wonderful. It ignores order too. Some tools also divide by only the number of bad months, which gives another answer. Write down which method you used.'],
      ['Work out drawdown', 'Follow the money. ₹100 becomes ₹106, then ₹101.76, then ₹99.72, then ₹103.71. The high point is ₹106. The low after it is ₹99.72. That is a fall of about 5.92%. It is worse than any single month, because two losses came in a row.'],
      ['See what drawdown misses', 'Maximum drawdown is one event. It says nothing about how often smaller falls happen. A longer record also has more chances to find a new worst fall, so do not compare one year with ten. And the next fall can be bigger than any so far.'],
    ],
    lab: 'paths', tryIt: 'Press Run 1,000 paths with the starting settings. Drag “Rank by final equity” to 500. Read the line “Worst drawdown”. It is about 24%, from about 194.7 down to 147.6. Check it: 147.6 ÷ 194.7 − 1. Now set Risk per R to 6 and run again. The final value at rank 500 is higher, but the worst drawdown is about 47%. Would you have stayed calm?',
    formula: 'Sharpe = mean(excess) / sample spread(excess); Sortino = mean(r − target) / √mean(min(r − target, 0)²)',
    formulaWords: 'For Sharpe, take the cash return away from each return. Divide the average of what is left by its standard deviation. For Sortino, r is each return. Take the target away from it. If the answer is above zero, use zero. Square, average over all the periods and take the square root. Divide the average return above target by that.',
    walkthrough: [
      'Average: (6 − 4 − 2 + 4) ÷ 4 = 1%.',
      'Spread: √((25 + 25 + 9 + 9) ÷ 3) = √22.67 = 4.76%.',
      'Sharpe: 1 ÷ 4.76 = 0.21 a month.',
      'Bad-month spread: √((0 + 16 + 4 + 0) ÷ 4) = √5 = 2.24%.',
      'Sortino: 1 ÷ 2.24 = 0.45 a month.',
      'Drawdown: 0.96 × 0.98 − 1 = −5.92%.',
    ],
    example: 'Now take two returns, +20% and −25%. ₹100 goes to ₹120 and then to ₹90. You end 10% below your start, but 25% below your high point. The average return is −2.5%. The spread is about 31.8%, so Sharpe is about −0.08. The bad-period spread is √((0 + 625) ÷ 2) = 17.7%, so Sortino is about −0.14. The code below prints these numbers.',
    code: `from statistics import mean, stdev
from math import sqrt
r = [.2,-.25]
down = sqrt(mean(min(x,0)**2 for x in r))  # good periods count as zero
print("Cash and target are zero. Scores are per period.")
print("Sharpe:", mean(r)/stdev(r), "Sortino:", mean(r)/down)
wealth = peak = 100
for x in r:
    wealth *= 1+x
    peak = max(peak,wealth)
    print("Money:", wealth, "Drawdown:", wealth/peak-1)`,
    trap: 'If a short record has no bad months, Sortino divides by zero. That does not prove the method cannot lose. It means the score cannot be worked out yet. Write “undefined” and wait for more data.',
    deeper: 'Cash and returns must cover the same length of time. Suppose cash earns 0.5% a month. Take 0.5 from each month, and the average drops from 1% to 0.5%. The spread stays at 4.76%, so Sharpe halves to about 0.105. If you took a yearly cash rate away from monthly returns, the answer would make no sense.\n\nPeople often turn a daily Sharpe into a yearly one by multiplying it by √252, because a year has about 252 trading days. The reason is that the average grows with the number of days, but the spread grows only with its square root. This works only if days behave alike and one day does not lean on the day before.\n\nIf good days tend to follow good days, or your returns share some of the same days, the short cut fails. The true spread then includes extra terms for how days move together, called covariance. So say how often you measured, and show the plain score next to the scaled one.',
    realLife: 'Fund fact sheets often list a Sharpe ratio and a standard deviation. Before you compare two funds, check that both use the same dates, the same cash rate and the same time step. Trading apps and backtest reports often show “max drawdown” as well. Ask yourself how that fall would have felt with your own savings.',
    recap: [
      'Sharpe asks how much you earned for all the ups and downs.',
      'Sortino asks how much you earned for the bad periods only.',
      'Drawdown asks how far you fell from your highest point.',
      'Order changes drawdown. It does not change Sharpe or Sortino.',
      'Every score needs its time step, its cash rate and its method written beside it.',
    ],
    scene: { kind: 'bars', labels: ['Month 1', 'Month 2', 'Month 3', 'Month 4'], unit: '%', frames: [
      { say: 'Here are the four returns. The average is 1%.', values: [6, -4, -2, 4] },
      { say: 'Sharpe uses every month’s distance from that average.', values: [5, -5, -3, 3] },
      { say: 'Sortino keeps only the months below zero.', values: [0, -4, -2, 0] },
      { say: 'Drawdown adds up the slide from the high point. The worst is −5.92%.', values: [0, -4, -5.92, -2.16] },
    ] },
    quiz: [
      ['Your target is 0% and one month returns +8%. What does that month add to the bad-month sum in Sortino?', 'Zero', '64', 'Only months below the target count. You get 64 if you square the 8, but this month did not fall short.'],
      ['Your money grows from ₹100 to ₹130 and sets a new high today. What is your drawdown today?', '0%', '30%', 'Drawdown is the distance below the highest point, and you are at that point. The 30% is your total return, which answers another question.'],
      ['You have daily returns and a cash rate of 6% a year. Can you take 6% away from each day’s return?', 'No, use a daily cash rate', 'Yes, cash is always 6%', 'Both numbers must cover the same time. Cash earns only a tiny part of that 6% in one day.'],
    ],
    recall: 'Say in one sentence each what Sharpe, Sortino and drawdown ask. Then name one thing that each of them misses.',
    reading: ['Sharpe: the Sharpe ratio', 'https://web.stanford.edu/~wfsharpe/art/sr/sr.htm', 'Read how William Sharpe explains returns above a benchmark and changes of time scale.'],
  },
  {
    id: 'quant-cross-picture', phase: 4, lines: [113, 115], title: 'Project: plot two moving averages',
    hook: 'A rise can last for thirty days. How do you mark only the day it began, and not all thirty?',
    story: 'Two girls run laps on a school track. Asha is quick to change her pace. Divya keeps a steady speed. At first Divya leads. Then Asha speeds up and goes past her. Your friend asks when Asha took the lead. You name one moment, the one when she passed. You do not name every second she spent in front. In this project, you will mark that kind of moment on a chart.',
    explain: [
      'You are going to build a chart with a price and two lines that follow it. One line is quick and one is slow. You will put a mark on each day when the quick line passes the slow one.',
      'Daily prices jump about. A moving average smooths them by taking the average of the last few closing prices. A short average reacts fast. A long one reacts slowly. When the short one rises above the long one, recent prices are higher than the older ones.',
      'The mark is only a label on a chart. It is not a trade and it is not a promise. You are learning to turn a rule in words into a picture that you can check.',
    ],
    words: [
      ['Close', 'The last price of the trading day.'],
      ['Moving average', 'The average of the last few closes, worked out again each day.'],
      ['Window', 'How many days go into each average.'],
      ['State', 'Something that stays true for a while, such as “the fast line is above the slow one”.'],
      ['Crossing', 'The one day when the state changes.'],
      ['Mask', 'A list of true and false that picks out the rows you want.'],
    ],
    steps: [
      ['Make a practice price', 'The first block of code loads three tools: numpy for lists of numbers, pandas for tables and matplotlib for charts. Next it makes 180 pretend closing prices. They move up and down in a smooth wave around ₹100. A made-up price is useful here, because you already know what the picture should look like.'],
      ['Build the two averages', 'p.rolling(20).mean() takes each day and the 19 days before it, then finds the average. rolling(50) does the same with 50 days. No average can exist until its window is full. So the slow line starts at the 50th close, and the chart has a gap before it.'],
      ['Find the gap between them', 'The line d = fast-slow takes one average away from the other. When d is above zero, the fast line is on top. This is the state. It may last for weeks, so on its own it would give you a long row of marks.'],
      ['Find the day it changes', 'd.shift() moves the list down one row, so yesterday’s value sits beside today’s. An up crossing needs two things. Today d is above zero. Yesterday it was zero or below. A down crossing is the reverse. Now you get one mark for each change.'],
      ['Draw the lines and marks', 'ax.plot draws the three lines. ax.scatter draws the marks: ^ for up and v for down. The last lines add a title, names for both sides of the chart and a legend. The title says “Simulated”, so nobody mistakes these prices for real ones.'],
      ['Check that it is right', 'You should see a wave with two calmer waves behind it. The code should print 2 up crossings and 1 down crossing. Each mark sits on the price line, on the day when the two averages swap places. If a row of marks appears, you have marked the state by mistake.'],
    ],
    lab: 'indicators', tryIt: 'Press Show indicators. The lab has one average, called SMA, so let the close play the fast line. With SMA / band window at 20, count how often the close crosses the SMA. You should find about 6. Now set it to 10. You should find about 16. A quicker line gives more signals, and many of them last only a day or two.',
    formula: 'up event = fast today > slow today AND fast yesterday ≤ slow yesterday',
    formulaWords: 'Mark an up crossing when two things are true together. The fast average is above the slow one today. Yesterday it was below the slow one or level with it. The sign ≤ means “less than or equal to”.',
    walkthrough: [
      'Try it by hand with a 2-day average and a 4-day one. The closes are ₹100, 98, 96, 98, 102 and 106.',
      'Day 4: fast = (96 + 98) ÷ 2 = 97. Slow = (100 + 98 + 96 + 98) ÷ 4 = 98. Fast is below.',
      'Day 5: fast = (98 + 102) ÷ 2 = 100. Slow = (98 + 96 + 98 + 102) ÷ 4 = 98.5. Fast is above.',
      'It was below yesterday and it is above today. Mark day 5 as an up crossing.',
      'Day 6: fast = (102 + 106) ÷ 2 = 104. Slow = (96 + 98 + 102 + 106) ÷ 4 = 100.5. Fast is still above, so there is no new mark.',
    ],
    example: 'Carry on with closes of ₹104 and then ₹98. On day 7 fast is 105 and slow is 102.5, so nothing changes. On day 8 fast is (104 + 98) ÷ 2 = 101 and slow is (102 + 106 + 104 + 98) ÷ 4 = 102.5. Fast has dropped below. Mark day 8 as a down crossing. The high was ₹106 on day 6, so the mark came two days late.',
    code: `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
# 1. Make 180 practice prices
t = np.arange(180)
p = pd.Series(100 + 8*np.sin(t/12))
# 2. Build the averages and the gap between them
fast, slow = p.rolling(20).mean(), p.rolling(50).mean()
d = fast-slow
# 3. Draw the three lines
fig, ax = plt.subplots()
for line, name in [(p,"close"),(fast,"fast (20)"),(slow,"slow (50)")]:
    ax.plot(line.index, line, label=name)
# 4. Mark only the days when the lines swap places
for mask, name, mark in [( (d>0)&(d.shift()<=0),"up","^"),
                         ( (d<=0)&(d.shift()>0),"down","v")]:
    ax.scatter(p[mask].index, p[mask], marker=mark, label=name)
    print(name, "crossings:", int(mask.sum()))
ax.set(title="Simulated closes and signals", xlabel="Session", ylabel="₹")
ax.legend()
plt.show()`,
    trap: 'Some tools can centre the average, so half of its days come from the future. The line then looks amazingly quick to spot each turn. You could never have drawn it on that day. Use only today and earlier days.',
    deeper: 'Why does the mark come late? An average is full of old prices. A few new prices must come in before it turns. A shorter window cuts the delay, but it also reacts to small jumps that mean nothing. You are choosing between late signals and false ones. No window removes both problems.\n\nThere is also a gap between knowing and acting. The closing price is final only when the day ends. So you learn about the crossing after the close. If you wanted to trade on it, the first fair chance would be the next day, at a price you do not know yet. A mark on today’s close is not a price you got.\n\nThe code needs two valid days to see a change. On the first day of the slow line, there is no yesterday to compare with. If fast is already above slow then, the chart shows no mark. A rule that says “hold whenever fast is above slow” would already be holding. The two rules sound alike, but they can start on different days.',
    realLife: 'Charting apps let you add moving averages with a tap. News stories sometimes call it a “golden cross” when a 50-day average rises above a 200-day one. You now know what that is: one day when a state changed. It describes past prices. It does not say what comes next.',
    recap: [
      'A moving average smooths prices by using only the last few closes.',
      'A state can last for weeks. A crossing happens on one day.',
      'Compare today with yesterday to find the crossing.',
      'Signals from averages come late, and faster averages give more false ones.',
    ],
    scene: { kind: 'line', series: [
      ['Close', [98, 102, 106, 104, 98, 94, 93, 95]],
      ['Fast (2 days)', [97, 100, 104, 105, 101, 96, 93.5, 94]],
      ['Slow (4 days)', [98, 98.5, 100.5, 102.5, 102.5, 100.5, 97.25, 95]],
    ], frames: [
      { say: 'Day 4: the fast average is ₹97. It is below the slow one at ₹98.', to: 1 },
      { say: 'Day 5: fast jumps to ₹100 and passes slow at ₹98.50. Mark it once.', to: 2 },
      { say: 'Days 6 and 7: fast stays on top. No new mark.', to: 4 },
      { say: 'Day 8: fast drops to ₹101, below slow at ₹102.50. Mark it down.', to: 5 },
      { say: 'Fast stays below after that, so there are no more marks.', to: 8 },
    ] },
    quiz: [
      ['You have daily closes from day 1. On which day can you first work out a 50-day average?', 'Day 50', 'Day 51', 'Day 50 is the first day with 50 closes, and its own close counts. Day 51 is tempting if you think the window must come before today.'],
      ['In the code, what does d.shift() put beside today’s value?', 'Yesterday’s value', 'Tomorrow’s value', 'It moves each value down one row, so the older one lines up with today. Tomorrow’s value would be a peek at the future.'],
      ['The fast line was above the slow line yesterday. Today they are exactly equal. What does our code mark?', 'A down crossing', 'Nothing yet', 'Our down rule says “zero or below”, so being level is enough. Many people expect the line to be fully below first, but the code says otherwise.'],
    ],
    recall: 'Use the two runners to explain a state and a crossing. Then say why a mark on the chart is not the same as a trade.',
    reading: ['Matplotlib quick start', 'https://matplotlib.org/stable/users/explain/quick_start.html', 'See how lines, marks, labels and legends fit together in one chart.'],
  },
  {
    id: 'quant-balanced-diary', phase: 4, lines: [115], title: 'Project: build a 60/40 portfolio',
    hook: 'Two people buy the same funds with the same money on the same day. Four days later they have different amounts. How?',
    story: 'Your plate at a wedding has two dishes, dal and paneer. You like a bit more dal than paneer, say 60 to 40. As you eat, one dish runs low and the balance shifts. Your cousin tops up her plate after every few bites to keep the mix the same. You leave yours alone. You both began with the same thali. Soon the two plates look different.',
    explain: [
      'A portfolio is everything you have invested, taken together. In this project you will build one with two parts. 60% goes into a share fund and 40% goes into a bond fund. A bond is a loan that pays interest, and bond prices often move less than share prices.',
      'Prices move, so the mix does not stay at 60/40. You have two choices. You can move money back to 60/40 after each day, which is called rebalancing. Or you can leave it alone and let the mix drift.',
      'You will run both choices on the same four days of made-up returns. Then you will compare the final money, the spread and the worst fall. This shows you what rebalancing does, and what it does not do.',
    ],
    words: [
      ['Portfolio', 'All your investments, looked at as one pot.'],
      ['Weight', 'The share of your money in one investment. Weights add up to 100%.'],
      ['Rebalance', 'Move money between investments to get back to the weights you chose.'],
      ['Drift', 'What weights do when you leave them alone and prices move.'],
      ['Diversification', 'Holding things that do not all move together, so one bad day hurts less.'],
      ['Covariance', 'A measure of how much two returns move up and down together.'],
    ],
    steps: [
      ['Write down the returns', 'In the code, R is a table with four rows, one for each day. The first column is shares and the second is bonds. On day 1 shares rise 10% and bonds do nothing. On day 2 shares fall 10% and bonds rise 2%. Both numbers in a row must come from the same day. The list w holds the weights, 0.6 and 0.4.'],
      ['Run the reset account', 'R @ w multiplies each day’s returns by the weights and adds them. Day 1 gives 0.6 × 10% + 0.4 × 0% = 6%. Then np.cumprod multiplies the growth factors day after day. This copies an account that goes back to 60/40 after each close, because each day uses the same weights.'],
      ['Run the drift account', 'Here the order is swapped. First np.cumprod grows each fund on its own, with no money moved between them. Only then does @ w put 60% and 40% of your starting money on them and add them up. The words axis=0 tell numpy to go down the days, not across the funds.'],
      ['Measure both accounts', 'The loop does the same sums for each account. np.r_[1,path] puts the starting money back at the front. Without it, a loss on day 1 would vanish from the record. Then it prints the final money, the daily spread and the worst fall from a high point.'],
      ['Read the result', 'The reset account should end at about ₹99.86. Its daily spread is about 4.80% and its worst fall is about −5.80%. The drift account should end at about ₹99.53, with a spread of about 4.89% and a worst fall of about −6.10%. The code prints the last two as decimals, so 4.80% appears as 0.048.'],
      ['Check that it is right', 'Do the first two days by hand, as shown below, and compare. Then try a test with a known answer. Make both columns the same. The two accounts must now match exactly, because moving money between two identical funds changes nothing.'],
    ],
    lab: 'frontier', tryIt: 'Look at “Suggested A/B (%)”. At the start it says 60/40. Now move Expected A from 8.2% to 8.5%. The suggestion jumps to 76/24, but “Fixed A/B (%)” stays at 60/40. A tiny change in a guess moved a lot of money. Now slide Correlation up to 0.99 and look at the lowest risk in the last line. It gets close to 18%. Two funds that move together give little protection.',
    formula: 'reset return = 0.6 × equity return + 0.4 × bond return; next wealth = wealth × (1 + reset return)',
    formulaWords: 'Equity means shares. Take 60% of the day’s share return and 40% of the day’s bond return, then add them. That is the return on the whole pot. Add one and multiply by the money you had. Use this only if you go back to 60/40 before each new day.',
    walkthrough: [
      'Start with ₹100: ₹60 in shares and ₹40 in bonds.',
      'Day 1: shares rise 10% to ₹66. Bonds stay at ₹40. Both accounts have ₹106.',
      'Reset: 60% of ₹106 is ₹63.60. Move ₹66 − ₹63.60 = ₹2.40 into bonds, which now hold ₹42.40.',
      'Day 2, reset: 63.60 × 0.90 + 42.40 × 1.02 = 57.24 + 43.25 = ₹100.49.',
      'Day 2, drift: 66 × 0.90 + 40 × 1.02 = 59.40 + 40.80 = ₹100.20.',
      'The reset account lost less, because it held fewer shares when they fell.',
    ],
    example: 'Resetting does not always win. Suppose shares rise 10% on both days and bonds stay flat. The drift account has 60 × 1.10 × 1.10 + 40 = ₹112.60. The reset account has 100 × 1.06 × 1.06 = ₹112.36. This time it sold some shares just before they rose again, so it ended with less.',
    code: `import numpy as np
# Each row is one day: share return, bond return
R = np.array([[.10,0],[-.10,.02],[.03,-.01],[-.04,.01]])
w = np.array([.6,.4])
reset = np.cumprod(1 + R @ w)            # back to 60/40 every day
drift = np.cumprod(1 + R, axis=0) @ w    # never touched
for name, path in [("reset",reset),("drift",drift)]:
    v = 100*np.r_[1,path]                # put the starting money back
    daily = v[1:]/v[:-1]-1
    print(name, "| final:", v[-1], "| spread:", daily.std(ddof=1),
          "| worst fall:", (v/np.maximum.accumulate(v)-1).min())`,
    trap: 'It is easy to mix up the two accounts. If you grow each fund first and add them at the end, you have the drift account. If you call that “rebalanced”, your results describe something you never did.',
    deeper: 'Why mix two funds at all? If one falls while the other holds steady, the pot swings less. How much less depends on how they move together. Take two funds that each have a yearly spread of 18%, and put half in each. If they move with no link at all, the pot’s spread is about 12.7%. If they move exactly together, it stays at 18%.\n\nThe formula for variance shows why. Variance is the spread squared. For two funds, you square each weight and multiply it by that fund’s variance. Then you add 2 × weight 1 × weight 2 × covariance. That last part is large when the funds move together. It can even be below zero when they move in opposite ways.\n\nThe link between funds can change. Shares and bonds sometimes fall at the same time. Then the protection is weak just when you need it.\n\nOur sums also leave out costs. Each reset is a trade, so you may pay charges and tax. So some plans reset only once a year, or only when the mix has moved a lot. Four made-up days cannot tell you which plan is better.',
    realLife: 'Some mutual funds hold both shares and bonds, and they are often called hybrid or balanced funds. The fund’s page usually shows how much is in each. If you hold separate funds, an app that shows your “asset allocation” tells you how far your own mix has drifted.',
    recap: [
      'Weights drift when prices move and you do nothing.',
      'Rebalancing sells some of the winner to get back to your chosen mix.',
      'It helps when prices swing back and costs you when one side keeps winning.',
      'Mixing protects you only when the parts do not all fall together.',
    ],
    scene: { kind: 'grid', rows: ['Shares', 'Bonds', 'Total'], cols: ['Reset', 'Drift'], frames: [
      { say: 'Both accounts start with ₹60 in shares and ₹40 in bonds.', cells: [[60, 60], [40, 40], [100, 100]] },
      { say: 'Day 1: shares rise 10%. Both accounts now have ₹106.', cells: [[66, 66], [40, 40], [106, 106]] },
      { say: 'The reset account moves ₹2.40 from shares to bonds.', cells: [[63.6, 66], [42.4, 40], [106, 106]] },
      { say: 'Day 2: shares fall 10% and bonds rise 2%. Reset loses a little less.', cells: [[57.24, 59.4], [43.25, 40.8], [100.49, 100.2]] },
    ] },
    quiz: [
      ['₹60 of shares grows to ₹66 and ₹40 of bonds stays flat. What part of the pot is in shares now?', '66 ÷ 106, about 62%', '60 ÷ 106, about 57%', 'Use today’s value for both the shares and the pot. The other answer mixes the old share value with the new total.'],
      ['Which account may need a trade after every close?', 'The reset account', 'The drift account', 'Going back to 60/40 means moving money whenever the mix shifts. The drift account is left alone, so its weights move but nobody trades.'],
      ['You split your money between two funds with exactly the same returns each day. How much does this cut the ups and downs?', 'Not at all', 'By 40%', 'Both funds fall together, so neither one softens the blow. The 40% is only the weight of one fund.'],
    ],
    recall: 'Shares had a good day. Write down the trade that takes you back to 60/40. Then say who pays the cost of that trade.',
    reading: ['NumPy: cumulative products', 'https://numpy.org/doc/stable/reference/generated/numpy.cumprod.html', 'See how cumprod multiplies step by step, and what the axis setting does.'],
  },
  {
    id: 'quant-bell-audit', phase: 4, lines: [108, 115], title: 'Project: do returns fit a bell curve?',
    hook: 'Most days in the market are dull. A few are wild. Does the famous bell curve leave enough room for the wild ones?',
    story: 'Your class lines up from shortest to tallest. Most of you are near the middle, about 150 cm. A few are quite short and a few are quite tall. Nobody is 3 metres tall. If you draw how many people have each height, you get a hill with two thin sides. People often use the same hill for market returns. In this project, you will check whether it fits.',
    explain: [
      'A bell curve is a hill-shaped picture of how often things happen. The middle is high, because most results are near the average. The sides drop fast, because results far from the average are rare. Its other name is the normal distribution.',
      'You need only two numbers to draw it: the average and the standard deviation, which we call the spread. About 68% of results fall within one spread of the average. About 95% fall within two. About 99.7% fall within three.',
      'Many risk sums use this curve because it is easy to work with. Real returns usually have more very bad and very good days than it expects. We call this fat tails. If you trust the curve too much, a very bad day looks almost impossible when it is only rare.',
    ],
    words: [
      ['Bell curve', 'A hill-shaped picture where most results are near the average and far ones are rare.'],
      ['Tail', 'The far left or far right end of the picture, where the extreme days are.'],
      ['Fat tails', 'More extreme days than a bell curve with the same spread would expect.'],
      ['z-score', 'How many spreads a result is away from the average.'],
      ['Histogram', 'A bar chart that counts how many results fall in each range.'],
      ['Q–Q plot', 'A chart that lines up your sorted results against the ones a bell curve expects.'],
    ],
    steps: [
      ['Understand why tails get fat', 'A bell curve suits one steady kind of day. Markets have more than one kind. Most days are calm. On a few days big news arrives, or many people rush to sell together. Mix many calm days with a few stormy ones and you get a tall middle and fat ends.'],
      ['Make a series with calm and stormy days', 'The first block of code makes 2,000 pretend returns. Each day has a 4% chance of being stormy. A calm day has a spread of 1% and a stormy day has a spread of 5%. The number 12 is the seed. It makes the computer give the same “random” list each time.'],
      ['Put every day on one scale', 'Next, z takes the average away from each return and divides by the spread. A z of −3 means three spreads below average. Now you can compare your days with any bell curve. The line normal = NormalDist() is the standard bell curve, with an average of 0 and a spread of 1.'],
      ['Count the extreme days', 'The code counts days with a z below −3 or above 3. Beside it, it prints how many a bell curve expects, which is about 5.4. Your count should be much larger. From the recipe we used, about 32 is typical, and one run can easily give a few more or fewer.'],
      ['Draw the Q–Q plot', 'Sort your days from worst to best, like the class lined up by height. For each place in the line, ask what a bell curve expects there. Plot the expected value across and your real value up. If the curve fits, the dots lie close to the straight line.'],
      ['Read the plot and check it', 'The middle should stay fairly near the line. The left end should dip below it, so your worst days are worse than expected. The right end should rise above it. To test your code, change .05 to .01, so all days are calm. The dots should then hug the line, with a count near 5.'],
    ],
    lab: 'random', tryIt: 'One chart is real and one is made by shuffling real one-day moves. Look for the biggest jump in each. Type what you noticed in the box, then press “A is real” or “B is real”. Try five pairs with Next pair. Did big jumps help you? A shuffled list can keep every big jump. It loses the order the jumps came in.',
    formula: 'expected count = n × 2 × (1 − normal cumulative probability at 3)',
    formulaWords: 'n is the number of days. The “normal cumulative probability at 3” is the chance that a bell curve gives a result below 3 spreads. Take it from 1 to get the chance of going above 3. Double it to include days below −3. Multiply by the number of days.',
    walkthrough: [
      'The chance of a result below 3 spreads is about 0.99865.',
      'The chance of one above it is 1 − 0.99865 = 0.00135.',
      'Count both ends: 2 × 0.00135 = 0.0027, or 0.27%.',
      'In 2,000 days, a bell curve expects 2,000 × 0.0027 = 5.4 extreme days.',
      'Our mix has a spread of √(0.96 × 1² + 0.04 × 5²) = √1.96 = 1.4%. So “extreme” means past 3 × 1.4 = 4.2%.',
      'About 80 days are stormy (4% of 2,000). About 40% of those go past 4.2%, which is 32 days.',
    ],
    example: 'Try the Q–Q idea on five students. The average is 150 cm and the spread is 6 cm. A bell curve expects them at about 142, 147, 150, 153 and 158 cm. Suppose the real heights are 142, 147, 150, 153 and 175. Four dots sit on the line. The last is 17 cm above it. One dot at the end tells you what the middle could not.',
    code: `import numpy as np
import matplotlib.pyplot as plt
from statistics import NormalDist
# 1. Mostly calm days (1% spread), some stormy ones (5% spread)
rng = np.random.default_rng(12)
n = 2000
r = rng.normal(size=n)*np.where(rng.random(n)<.04,.05,.01)
# 2. How many spreads from the average is each day?
z = (r-r.mean())/r.std()
normal = NormalDist()
# 3. Count the days past 3 spreads
print("Extreme days found:", (abs(z)>3).sum())
print("Bell curve expects:", round(n*2*(1-normal.cdf(3)), 1))
# 4. Compare sorted days with the bell curve
q = [normal.inv_cdf((i+.5)/n) for i in range(n)]
fig, ax = plt.subplots()
ax.scatter(q, np.sort(z), s=5)
ax.plot(q,q)
ax.set(title="Simulated returns", xlabel="Bell curve expects (z)", ylabel="Our days (z)")
plt.show()`,
    trap: 'Do not say “the plot looks bent, so there is a 1% chance this is normal”. A picture shows where the fit is poor. It does not give you a chance. For that you need a proper test, like the ones earlier in this phase.',
    deeper: 'The figure of 5.4 is an average, not a limit. Even with a perfect bell curve, one run may give 3 extreme days and another may give 8. Try a few different seeds. If the count stays far above 5 each time, you are not looking at luck.\n\nWe also cheated a little. We measured the average and spread from the same 2,000 days that we tested. The wild days made the spread larger, so the line for “extreme” moved further out. This changes the usual count slightly, even for true bell curve data. It is one more reason to use the plot as a clue and not as proof.\n\nWhy does the code use (i+.5)/n? It gives each day a place in the line, such as 0.5 out of 2,000. If the last place were exactly 100%, the bell curve would need a value of infinity there. The half step avoids that.\n\nSorting throws away the dates. Two lists can have the same shape, while in one of them all the wild days come together. Even a perfect fit would not tell you that one day is free of the day before.',
    realLife: 'Risk reports at banks and funds often say how much could be lost on a normal bad day. News stories may call a crash “a once in a thousand years event”. Ask which curve that claim came from. If it was a bell curve, the event may have been far less strange than it sounds.',
    recap: [
      'A bell curve needs only an average and a spread.',
      'It expects about 0.27% of days to be more than three spreads from the average.',
      'Mixing calm days with stormy ones makes fat tails.',
      'On a Q–Q plot, look at the two ends and not only the middle.',
      'The shape of returns tells you nothing about their order.',
    ],
    scene: { kind: 'scatter', x: 'Bell curve expects', y: 'Our days', points: [
      [0, 0], [-0.67, -0.5], [0.67, 0.5], [-1.28, -0.97], [1.28, 0.97], [-1.88, -1.51], [1.88, 1.51],
      [-2.33, -2.48], [2.33, 2.48], [-2.58, -4.11], [2.58, 4.11], [-2.81, -5.48], [2.81, 5.48], [-3.09, -7], [3.09, 7],
    ], frames: [
      { say: 'Each dot compares one of our days with the day a bell curve expects.', show: 7 },
      { say: 'A perfect fit would sit on this line. The middle is not far off.', show: 7, line: [0, 1] },
      { say: 'Now add rarer days. The dots begin to leave the line.', show: 11, line: [0, 1] },
      { say: 'At the far ends our days are about 7 spreads out. The curve expected 3.', show: 15, line: [0, 1] },
    ] },
    quiz: [
      ['On a Q–Q plot, the dots at the far left sit below the line. What does that mean?', 'The worst days are worse than the curve expects', 'The worst days are milder than the curve expects', 'Height shows the real value, so lower means a bigger loss. “Below the line” may sound like “less risk”, but here it is the opposite.'],
      ['You shuffle the order of 2,000 daily returns. What stays the same?', 'The number of extreme days', 'Wild days coming close together', 'Shuffling keeps every value and changes only its place. Runs of wild days depend on order, so they get broken up.'],
      ['A bell curve expects 5.4 extreme days in 2,000. You find 7. Does this prove fat tails?', 'No, luck could explain it', 'Yes, 7 is more than 5.4', 'The 5.4 is an average, and counts move around it. A count of 32 would be much harder to explain by luck.'],
    ],
    recall: 'Use the class lined up by height to explain a bell curve. Then say why market returns have more very bad and very good days than it expects.',
    reading: ['NIST: normal probability plot', 'https://www.itl.nist.gov/div898/handbook/eda/section3/normprpl.htm', 'Compare the patterns you see when data do and do not fit a bell curve.'],
  },
  {
    id: 'quant-auditable-notebook', phase: 4, lines: [114, 124], title: 'Project: put it all in one notebook',
    hook: 'You send your notebook to a friend and switch off your phone. Could she run it and check every rupee without asking you anything?',
    story: 'Farida has run a cloth shop for twenty years. Next week her nephew takes over. She hands him the account book. Page one says how much cash was in the drawer at the start. Each line after that shows one sale or one bill, and the new total. He adds up a few lines himself. Then he counts the drawer. The two match, so he trusts the book.',
    explain: [
      'A notebook is a file that holds notes and code together. You run it in small blocks called cells, and each answer appears under its cell. In this project you join the pieces from this phase into one notebook.',
      'It starts with a few prices and ends with four results: the returns, the money after each day, the Sharpe ratio and the worst drawdown. You have met each of them already. The new skill is making them easy to check.',
      'Why does that matter? Code can run without an error and still be wrong. It may skip the first loss, or read the dates backwards. If another person can follow each row by hand, such mistakes have nowhere to hide.',
    ],
    words: [
      ['Notebook', 'A file that keeps notes, code and results in one place.'],
      ['Cell', 'One block of a notebook. You can run it on its own.'],
      ['Assumption', 'Something you decide to treat as true, such as “there are no costs”.'],
      ['Equity curve', 'The value of your account after each day, in order.'],
      ['Running peak', 'The highest value your account has reached so far.'],
      ['Reconcile', 'To get the same number in two different ways and see that they match.'],
      ['Assert', 'A line of Python that stops the program if a check fails.'],
    ],
    steps: [
      ['Block 1: write down the facts', 'This is page one of the account book. Say where the prices came from. Ours are made up. Say how far apart they are: one trading day. Then give the starting money, ₹1,000. Last, list your assumptions. Cash earns 0%, there are no costs, and all the money stays in the share. A reader should not have to guess any of this.'],
      ['Block 2: find the returns', 'The code takes each price and the one after it. It divides the new by the old and takes away one. Four prices make three pairs, so you should get three returns. If you get four, something is wrong. The first day has no day before it, so it has no return.'],
      ['Block 3: follow the money', 'The list called curve starts with ₹1,000. For each return, the code multiplies the last amount by one plus the return. It also keeps the highest amount so far, called peak. Then it works out how far below the peak you are. You should have four amounts: the start and one after each return.'],
      ['Block 4: show every row', 'Print the table before any score. You should see ₹1,000, ₹900, ₹1,080 and ₹990. The drawdowns should be 0%, −10%, 0% and −8.33%. Read down the rows with a calculator. A score is one number, so it can hide a bad row. A table cannot.'],
      ['Block 5: work out the two scores', 'Sharpe is the average return divided by its spread. It should print 0.033. This is a daily score, so the label says so. If the spread is zero, the code prints “undefined”, because you cannot divide by zero. The worst drawdown is the lowest number in the drawdown list. It should print −10.00%.'],
      ['Block 6: count the drawer', 'We bought once and held. So the money must grow just as the price did, from 100 to 99. That gives ₹990 with no need for the daily steps. The assert line compares this with the last amount in the table. If they differ, the program stops. If they agree, you see “Check passed”.'],
      ['Restart and hand it over', 'A notebook remembers old values, even from cells you have deleted. So it may work for you and fail for your friend. Restart it and run every cell from top to bottom. Then give it to someone else. Ask them to do the same and to check one row by hand. Fix whatever they have to ask about.'],
    ],
    lab: 'backtest', tryIt: 'Keep Strategy on Moving averages, Daily data on Changing regimes and Seed at 42. Set Fees (bp) and Slippage (bp) to 0. Look at the last day, 1260. Hold ends at 103.90 and Strategy at 75.71. Your notebook works like Hold, because it buys once and waits. Now set Fees to 5 and Slippage to 3. Hold slips only to 103.82, but Strategy drops to 73.74, because it trades more often. Which line is missing from your notebook’s account book? The costs.',
    formula: 'wealth[t] = wealth[t−1] × (1 + return[t]); drawdown[t] = wealth[t] / running peak[t] − 1; worst drawdown = the lowest drawdown',
    formulaWords: 'The letter t is the number of the day, and t−1 is the day before. Wealth is your money. Take yesterday’s money and multiply it by one plus today’s return. Next, divide today’s money by the highest amount so far and take away one. That is today’s drawdown. The lowest of these is the worst drawdown.',
    walkthrough: [
      'Returns: 90 ÷ 100 − 1 = −10%. Then 108 ÷ 90 − 1 = +20%. Then 99 ÷ 108 − 1 = −8.33%.',
      'Money: 1,000 × 0.90 = ₹900. Then 900 × 1.20 = ₹1,080. Then 1,080 × 99 ÷ 108 = ₹990.',
      'Peak so far: ₹1,000, ₹1,000, ₹1,080 and ₹1,080. Drawdowns: 0%, −10%, 0% and −8.33%. The worst is −10%.',
      'Average return: (−10 + 20 − 8.33) ÷ 3 = 0.556%.',
      'Spread: the distances from average are −10.56, 19.44 and −8.89. Their squares add up to about 568.5. √(568.5 ÷ 2) = 16.86%.',
      'Daily Sharpe: 0.556 ÷ 16.86 = 0.033.',
      'Final check: 1,000 × 99 ÷ 100 = ₹990. It matches the table.',
    ],
    example: 'Test the notebook on new numbers. Start with ₹2,000 and prices of 50, 60, 45 and 54. The returns are +20%, −25% and +20%. The money goes to ₹2,400, ₹1,800 and ₹2,160. The worst drawdown is 1,800 ÷ 2,400 − 1 = −25%. The average is 5% and the spread is 25.98%, so the daily Sharpe is 0.192. The check gives 2,000 × 54 ÷ 50 = ₹2,160. Change the two starting lines of the code and see if you get the same.',
    code: `from statistics import mean, stdev
from math import isclose
# Block 1. Facts: made-up daily closes, cash earns 0%, no costs
price = [100,90,108,99]
curve, dd = [1000], [0]  # starting money and starting drawdown
# Block 2. Returns: each price against the one before
r = [b/a-1 for a,b in zip(price,price[1:])]
# Block 3. Follow the money and its highest point
peak = curve[0]
for x in r:
    curve.append(curve[-1]*(1+x))
    peak = max(peak,curve[-1])
    dd.append(curve[-1]/peak-1)
# Block 4. Show every row
print("Price, money, drawdown")
for p,w,d in zip(price,curve,dd):
    print(p, round(w,2), f"{d:.2%}")
# Block 5. The two scores
print("Daily Sharpe, zero cash:", round(mean(r)/stdev(r),3) if len(r)>1 and stdev(r) else "undefined")
print(f"Worst drawdown: {min(dd):.2%}")
# Block 6. Get the last amount a second way
assert isclose(curve[-1],curve[0]*price[-1]/price[0])
print("Check passed")`,
    trap: 'Do not add a 0% return for the first day to make the lists the same length. The starting ₹1,000 belongs in the money list only. With an extra zero, the average falls from 0.556% to 0.417%, and Sharpe changes from 0.033 to 0.030. Nothing looks broken, but the score is wrong.',
    deeper: 'Why does the final check work? Write the growth as fractions: 90/100 × 108/90 × 99/108. The 90s cancel, and so do the 108s. You are left with 99/100. So the prices in the middle do not change the last amount. They do change the ride, which is why you still need the drawdown.\n\nThis also shows what the check cannot do. It proves that your multiplying is right. It does not prove that the prices are right, or that Sharpe is right. Three returns are far too few to judge any plan.\n\nSo test the drawdown too. Use prices that fall on the first day, as ours do. Suppose the code forgot the opening ₹1,000 and began its peak at ₹900. Then the worst drawdown would be −8.33% and the real −10% would vanish. Prices that only rise would never show you this mistake.\n\nA plan that buys and sells needs a different check. Its money no longer follows the price from first to last. After each trade, multiply the shares you hold by their price and add your cash. Take away every charge. That total must match your table.',
    realLife: 'In many jobs that use data, someone else will open your work and run it again. A short notebook that explains itself is also a good thing to show when you apply for such a job. The same habit helps at home. Try to get your broker’s closing balance from the opening balance and the list of trades and charges.',
    recap: [
      'Put the facts and assumptions at the top.',
      'Four prices give three returns and four amounts of money.',
      'Print the rows before you print the scores.',
      'Get the last amount in a second way and see if it matches.',
      'Restart, run everything in order, then let someone else try.',
    ],
    scene: { kind: 'flow', nodes: ['Facts', 'Returns', 'Money', 'Scores', 'Check', 'Hand over'], frames: [
      { say: 'Start with four made-up prices, 100, 90, 108 and 99, and ₹1,000.', at: 0 },
      { say: 'Four prices give three returns: −10%, +20% and −8.33%.', at: 1 },
      { say: 'The money goes from ₹1,000 to ₹900, then ₹1,080, then ₹990.', at: 2 },
      { say: 'The worst drawdown is −10%. The daily Sharpe is 0.033.', at: 3 },
      { say: 'A second way: 1,000 × 99 ÷ 100 = ₹990. The two agree.', at: 4 },
      { say: 'Restart, run it from the top, and give it to a friend.', at: 5 },
    ] },
    quiz: [
      ['Your notebook has three returns. How many amounts should the money list have?', 'Four', 'Three', 'You need the starting amount and one more after each return. Three is tempting because the lists look as if they should match.'],
      ['You want to know if the code remembers the opening amount when it looks for the highest point. Which test prices help?', 'Prices that fall on the first day', 'Prices that rise every day', 'After a fall on day one, the opening amount is still the highest point. If the code forgot it, the drawdown comes out wrong. Rising prices give 0% either way, so the mistake stays hidden.'],
      ['The program prints “Check passed”. What do you know now?', 'The last amount matches the change in price', 'The Sharpe ratio can be trusted', 'The check gets the last amount in two ways. It never looks at Sharpe. And three returns are too few to trust any score, even when the sum is right.'],
    ],
    recall: 'Pretend you are handing this notebook to a friend. Explain the first row, the worst row and the final check. Then say what the final check cannot prove.',
    reading: ['Jupyter notebooks', 'https://docs.jupyter.org/en/latest/', 'Learn how to make a notebook on your own computer, with notes and code in separate cells.'],
  },
]

export default projects
