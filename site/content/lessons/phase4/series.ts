import type { Lesson } from '../../model.ts'

const series: Lesson[] = [
  {
    id: 'quant-time-memory', phase: 4, lines: [110], title: 'Do prices remember yesterday?',
    hook: 'A share fell hard today. Does that tell you anything about tomorrow? It may say little about the direction, but quite a lot about the size.',
    story: 'Meena takes the same road to school every day. Most weeks the traffic is light, and she arrives within a minute or two of her usual time. Then the road is dug up. Now she is ten minutes early one day and fifteen minutes late the next. She cannot say whether tomorrow will be early or late. But she can say it will probably be another messy day.',
    explain: [
      'Prices come in order, one day after another. A list of numbers kept in time order is called a time series. The order matters. If you shuffle the days, you lose the story.',
      'In this lesson you ask two questions about that list. First, does it keep the same habits over time, or does it wander off? Second, does today look like yesterday?',
      'The answers matter because most tools learn from the past. An average of old numbers helps only if new numbers behave in a similar way. If the habits have changed, the old average can fool you.',
    ],
    words: [
      ['Time series', 'A list of numbers kept in time order, such as one closing price a day.'],
      ['Stationary', 'Keeping the same habits over time: the same average, the same spread and the same link between nearby days.'],
      ['Autocorrelation', 'The correlation between a list and an earlier copy of itself.'],
      ['Lag', 'How many rows back you look. Lag one means the row just before.'],
      ['Volatility', 'How much prices jump around.'],
      ['Volatility clustering', 'Big moves tend to sit near big moves, and small moves near small ones.'],
    ],
    steps: [
      ['Look at a price chart', 'The line climbs for a while, falls for a while and may never come back to where it began. Pick two different months and their averages can be far apart. There is no fixed level that pulls the line home. A chart like this is called non-stationary.'],
      ['Look at the daily changes', 'Now draw only the change each day, in percent. This chart looks very different. The bars jump above and below a line close to zero. They do not drift away. If the average, the spread and the links between days all stay the same, the chart is stationary. Daily changes are often much closer to this than prices are.'],
      ['See why prices wander', 'A price is all the past changes added up. Toss a coin and move ₹1 up or down each day. Every step has the same size. But the steps pile up, so you can end up further and further from the start. The steps are stationary. The place you have reached is not.'],
      ['Compare each day with the day before', 'Write the changes in one column. In the next column, write the same list moved down by one row. Each row now holds today and yesterday. Find the correlation of the two columns. That is autocorrelation at lag one. Near zero means yesterday gives no straight-line clue about today.'],
      ['Drop the signs and try again', 'A fall of 5% and a rise of 5% have opposite signs but the same size. Remove the minus signs and repeat the test. On many price charts, sizes are linked more clearly than directions. On the chart you see packs of tall bars, then stretches of short ones. That is volatility clustering.'],
      ['Know when it goes wrong', 'Habits can change. A company can merge, or a calm market can turn rough. Then a link you measured last year may be gone. Also, a short list can show a strong link by luck. Test it on days you have not used yet.'],
    ],
    lab: 'indicators', tryIt: 'Press Show indicators. Set ATR window to 2 and move Inspect bar to 50, then 51, then 53. ATR is the average size of recent bars. It leaps from about 1.9 to 5.8 at the big fall, then drops back. Now set ATR window to 14 and repeat. It moves only from about 1.5 to 2.1, and it stays raised until bar 64. A short window notices quickly and forgets quickly. This practice chart has one big fall, not a true pack of them.',
    formula: 'lag-one autocorrelation = correlation(values except first, values except last)',
    formulaWords: 'Make two lists. One leaves out the first day, so it holds each “today”. The other leaves out the last day, so it holds each “yesterday”. Then find the correlation between them. It runs from −1 to +1. This simple version is close to the one in most software, but not exactly the same.',
    walkthrough: [
      'A share starts at ₹100. Its next four daily changes are −1%, +1%, −5% and +5%.',
      'The prices are ₹99, then 99 × 1.01 = ₹99.99, then 99.99 × 0.95 = ₹94.99, then 94.99 × 1.05 = ₹99.74.',
      'With signs, the pairs of yesterday and today are (−1, +1), (+1, −5) and (−5, +5). The sign flips every time.',
      'Without signs, the pairs are (1, 1), (1, 5) and (5, 5). In two of the three pairs the size is the same.',
      'The correlation is about −0.95 with signs and 0.5 without them. Three pairs are far too few to trust. They only show that these are two different questions.',
    ],
    example: 'Go back to the coin walk of ₹1 a day. After 1 day you are ₹1 from the start. After 4 days your usual distance is √4 = ₹2. After 100 days it is √100 = ₹10. Each step is still ₹1. So the spread of the steps stays fixed, while the spread of the position keeps growing. That is why the position is not stationary.',
    code: `import numpy as np
rng = np.random.default_rng(4)
# Four blocks of 100 days: calm, wild, calm, wild
r = rng.normal(size=400) * np.repeat([1,5,1,5],100)
for name, x in (("With signs:", r), ("Sizes only:", abs(r))):
    print(name, np.corrcoef(x[1:], x[:-1])[0,1])`,
    trap: 'Do not sort your returns from low to high before this test. Sorting keeps every number but gives each day a false neighbour. Keep the dates attached and the rows in time order.',
    deeper: 'The full name for the idea here is weak stationarity. It has three parts. The average stays the same. The variance stays the same. And the covariance between two days depends only on how far apart they are, not on the date. A steady average alone is not enough.\n\nThe code builds its own calm and wild blocks. The spread changes because we told it to. Real packs of big moves can also appear in a stationary series. A shock today can raise the expected spread for the next few days, and then the effect fades. The long-run spread stays fixed the whole time.\n\nThese two stories can look alike. In one, the rules change. In the other, the rules stay fixed but react to shocks. A plot of links at different lags cannot tell you which is true. You need more data and a clear reason.\n\nAn autocorrelation near zero does not prove that there is no link at all. It only rules out a strong straight-line link. The daily changes with signs may show no link while their sizes still do.',
    realLife: 'News reports say “markets remain volatile” after a rough week. That is clustering in everyday words. People who manage risk use it too. When recent moves are large, many of them hold smaller positions. They are not claiming to know the direction. They are preparing for a bigger move either way.',
    recap: [
      'Prices wander. Daily changes are usually steadier.',
      'Stationary means the habits stay the same over time.',
      'Autocorrelation compares a list with its own past.',
      'The size of a move is often easier to guess than its direction.',
      'Never shuffle or sort the days before you test.',
    ],
    scene: { kind: 'bars', labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'], unit: '%', frames: [
      { say: 'Two quiet days: down 1%, then up 1%.', values: [-1, 1, 0, 0, 0, 0, 0] },
      { say: 'Then the wild days come together: −5%, +5% and −4%.', values: [-1, 1, -5, 5, -4, 0, 0] },
      { say: 'The market calms down again: +1%, then −1%.', values: [-1, 1, -5, 5, -4, 1, -1] },
      { say: 'Drop the signs. The three tall bars stand side by side.', values: [1, 1, 5, 5, 4, 1, 1] },
    ] },
    quiz: [
      ['The market is closed at the weekend. On Monday, which row is lag one?', 'The last trading day, one row back', 'Three rows back', 'Lags count rows, and closed days have no row. Three is tempting because Friday is three calendar days before Monday.'],
      ['You want to study the size of moves and ignore direction. What do you do?', 'Remove the minus signs', 'Subtract the average', 'Without signs, −5% and +5% both become 5%. Subtracting the average sounds useful, but it still leaves some numbers below zero.'],
      ['The average change is the same every year. Is the series surely stationary?', 'No', 'Yes', 'The spread and the links between days must stay the same too. A steady average can hide a calm year followed by a wild one.'],
    ],
    recall: 'Explain to a friend why you might guess the size of tomorrow’s move better than its direction. Use the traffic story.',
    reading: ['Forecasting: autocorrelation', 'https://otexts.com/fpp3/acf.html', 'See a chart that shows the links at many lags at once.'],
  },
  {
    id: 'quant-shared-walk', phase: 4, lines: [110], title: 'Two prices that move together',
    hook: 'You cannot guess where either share will be next month. Could you still say something useful about the gap between them?',
    story: 'Asha and Bina walk home from college together. They have no fixed route. Some days they turn left for tea, and some days right for the park. You cannot guess where they will be. Asha stops to look at a shop and falls behind. Then she hurries, and they meet again. Their path wanders, but the distance between them stays small.',
    explain: [
      'In the last lesson you saw that a price can wander with no fixed home. Now take two prices. Each one wanders. But suppose the same force pushes both, such as the cost of the same raw material.',
      'Then something new can happen. You can mix the two prices so that the shared wandering cancels. What is left is a gap that keeps coming back to its usual level. This link is called cointegration.',
      'It matters because a gap with a home is easier to study than a price without one. Pairs trading starts from this idea. If the gap is unusually wide, a trader may bet that it will shrink. That bet fails if the link has broken.',
    ],
    words: [
      ['Cointegration', 'Two wandering prices have a mix that does not wander.'],
      ['Gap', 'One price minus some multiple of the other. Many books call it the spread, but it is not the bid-ask spread.'],
      ['Hedge ratio', 'How many shares of B you set against one share of A.'],
      ['Short', 'Selling borrowed shares, so that you gain if the price falls.'],
      ['Random walk', 'A path where each new step is a surprise and the steps add up.'],
      ['Log', 'A maths function that turns “times” into “plus”. It makes percentage moves easy to compare.'],
    ],
    steps: [
      ['Watch both prices wander', 'Share B goes from ₹100 to ₹104, then ₹98, then ₹110. Share A goes from ₹210 to ₹219, then ₹205, then ₹231. Neither one has a level it must return to. On a chart, both lines roam. But they turn at the same times.'],
      ['Find how far A moves when B moves', 'When B rises by ₹10, A tends to rise by about ₹20. So one share of A moves like two shares of B. The hedge ratio is 20 ÷ 10 = 2. In real work you estimate it with regression, the best-fit line from the last lesson. Its slope is the hedge ratio.'],
      ['Take away the shared part', 'Work out A minus 2 × B each day. The big moves cancel, because both sides contain them. Only a small wobble is left. If you own one A and are short two B, a ₹10 rise in B makes you ₹20 on A and costs you ₹20 on B. You are left with the wobble.'],
      ['Check that the gap has a home', 'Draw the gap by itself. A steady gap crosses its average again and again, and its swings do not keep growing. That is the stationary behaviour from the last lesson. If the gap drifts away, you have the wrong ratio, or there is no link.'],
      ['Do not mistake correlation for this', 'Suppose A changes by +3, −1, +3, −1 while B changes by +2, −2, +2, −2. The correlation of the changes is exactly 1. Yet A gains ₹1 more than B every day. After 100 days the gap is ₹100 wider. Correlation asks if they step together. Cointegration asks if they stay together.'],
      ['Expect that links can break', 'One company may launch a new product, take a big loan or be sold. Then the old gap means nothing. A gap that looks cheap can get wider and never return. Set a limit on your loss before you start. Keep checking the link as new days arrive.'],
    ],
    lab: 'pairs', tryIt: 'Set Pair ratio to 1 and Jump in A to 0. The gap crosses its centre 24 times in 80 days. Now set Jump in A to 5. A moves up for good on day 56, and the crossings fall to 14. Next, set Pair ratio to 1.5. The crossings go up to 16, though this market was built with a ratio of 1. So a high count alone does not prove that you have the right link. Look at the shape of the gap too.',
    formula: 'gap in rupees = A − b × B. With logs: spread = log(A) − b × log(B). At b = 1 this is log(A/B).',
    formulaWords: 'Take the price of A. Subtract b times the price of B. The letter b is the hedge ratio. The log version does the same with percentage moves. If b is 2 there, A moves about 2% when B moves 1%. So b in rupees and b in logs are usually different numbers. If b is 1 in logs, you are only watching A divided by B.',
    walkthrough: [
      'Over five days B is ₹100, ₹104, ₹98, ₹110 and ₹106. A is ₹210, ₹219, ₹205, ₹231 and ₹221.',
      'Day 1 gap with ratio 2: 210 − 2 × 100 = ₹10.',
      'Day 2: 219 − 208 = ₹11. Day 3: 205 − 196 = ₹9.',
      'Day 4: 231 − 220 = ₹11. Day 5: 221 − 212 = ₹9.',
      'A moved across a range of 231 − 205 = ₹26. The gap stayed between ₹9 and ₹11.',
      'Try ratio 1. The gaps are ₹110, ₹115, ₹107, ₹121 and ₹115. That is a range of ₹14, because half of A’s moves were not cancelled.',
    ],
    example: 'Now use the log version with b = 1. Prices of ₹120 and ₹100 give 120 ÷ 100 = 1.2. Later both prices double to ₹240 and ₹200. The ratio is still 1.2, and its log is still about 0.182. But the rupee gap went from ₹20 to ₹40. If two shares tend to grow by the same percentage, the log gap is the fairer one to watch.',
    code: `from random import Random
from statistics import pstdev
rng = Random(8)
walk, a, b = 4.6, [], []
for day in range(500):
    walk += rng.gauss(0,.02)            # the shared walk
    b.append(walk)
    a.append(walk + rng.gauss(0,.01))   # same walk plus a small wobble
print("Spread of log A:", round(pstdev(a), 4))
print("Spread of the gap:", round(pstdev([x-y for x,y in zip(a,b)]), 4))`,
    trap: 'Two lines that stay close on one chart do not prove cointegration. If you search hundreds of pairs, some will look close by luck. Start with a business reason, then test the pair on later days.',
    deeper: 'Here is the careful version. Each price on its own is non-stationary. Both need the same number of rounds of taking changes to become stationary. For most prices, one round is assumed to be enough. The two are cointegrated if some fixed mix of them is stationary without taking changes.\n\nThe code builds such a pair. Both logs contain the same random walk. One also gets a wobble that does not build up. Subtract them and the walk cancels exactly. In this run the spread of log A is about 0.17, while the spread of the gap is about 0.01. We know the link is real only because we made it.\n\nWith real prices you must estimate the hedge ratio, and the estimate uses up information. Regression picks the ratio that makes the gap look as calm as possible. So the gap will look good on those same days. Choose the ratio on early days only, then judge it on later ones.\n\nA common test starts with that regression and then asks if the leftover gap still wanders. It needs its own cut-off values, because the ratio was fitted first. The usual p-value beside a regression slope is not this test. Two unrelated random walks can give a slope that looks very convincing.',
    realLife: 'Look at two companies in the same business, such as two banks or two cement makers. Charting apps often let you plot one price divided by the other. You will see that line stay in a range for months, then sometimes leave it for good. Trading firms study this kind of gap, and they still have to plan for the day it breaks.',
    recap: [
      'Each price may wander. The gap is what must stay steady.',
      'The hedge ratio says how many B to set against one A.',
      'Correlation is about steps. Cointegration is about distance.',
      'Choose the ratio on early days and test it on later days.',
      'A real link can still break.',
    ],
    scene: { kind: 'line', series: [
      ['Share A', [210, 219, 205, 231, 221, 240, 253, 233, 246, 263]],
      ['Share B', [100, 104, 98, 110, 106, 115, 121, 112, 118, 126]],
      ['A − 2 × B', [10, 11, 9, 11, 9, 10, 11, 9, 10, 11]],
    ], frames: [
      { say: 'Day 1: A is ₹210 and B is ₹100. The gap is 210 − 2 × 100 = ₹10.', to: 1 },
      { say: 'By day 5 both prices have moved up and down together.', to: 5 },
      { say: 'By day 10 both have wandered far from the start.', to: 10 },
      { say: 'The gap at the bottom never left ₹9 to ₹11.', to: 10, levels: [['Usual gap', 10]] },
    ] },
    quiz: [
      ['A and B share the same random walk. What cancels when you subtract the right multiple of B from A?', 'The shared walk', 'The small wobble', 'Both prices contain the walk, so it cancels. The wobble belongs to only one of them, so it is what you have left.'],
      ['Both prices double. Which gap stays the same?', 'The log gap with b = 1', 'The rupee gap', 'The log gap depends on A ÷ B, and doubling both leaves that alone. The rupee gap doubles too, even though it feels like the simpler measure.'],
      ['The daily changes of two shares have a correlation of 1. Must the gap between them stay steady?', 'No', 'Yes', 'One can gain ₹1 more than the other every day and still step in time with it. High correlation is about direction and rhythm, so it can hide a slow drift.'],
    ],
    recall: 'Use two friends walking home to explain what is allowed to wander and what has to stay steady. Then say why stepping together is not enough.',
    reading: ['Engle–Granger test documentation', 'https://www.statsmodels.org/stable/generated/statsmodels.tsa.stattools.coint.html', 'See what the test assumes at the start, and what it needs from your data, before you try it on real pairs.'],
  },
  {
    id: 'quant-matrix-mix', phase: 4, lines: [110, 113], title: 'Vectors and matrices for portfolios',
    hook: 'You own two shares. If they mostly rise and fall together, do you really have two bets, or one bet twice?',
    story: 'You go to the shop with a list: 2 kg of rice and 3 packets of milk. The price list says rice is ₹60 a kg and milk is ₹30 a packet. You multiply each amount by its own price, then add. That is 120 + 90 = ₹210. You have just done the main sum in this lesson. Its grand name is a dot product.',
    explain: [
      'A portfolio is the set of things you own. With two shares you can do the sums on paper. With fifty, you need a tidy way to store the numbers. Lists and tables do that job.',
      'A list of numbers in a fixed order is called a vector. A table of numbers is called a matrix. In our table, each row is one day and each column is one share.',
      'With these you can answer three questions. What did my mix earn each day? How much does it jump around? Which mix jumps around least? We will do each one by hand first, and then let Python repeat it.',
    ],
    words: [
      ['Vector', 'A list of numbers in a fixed order.'],
      ['Matrix', 'A table of numbers with rows and columns.'],
      ['Weight', 'The part of your money in one share. Half your money is a weight of 0.5.'],
      ['Dot product', 'Multiply matching numbers in two lists, then add the results.'],
      ['Covariance', 'A number that is above zero when two shares tend to move the same way, and below zero when they move opposite ways.'],
      ['Covariance matrix', 'A table with each share’s variance and the covariance of each pair.'],
      ['PCA', 'Principal component analysis. It finds the mix of shares that swings the most.'],
      ['Optimisation', 'Searching for the best choice when you have a goal and some limits.'],
    ],
    steps: [
      ['Put the returns in a table', 'Over three days, share A returns +2%, 0% and −2%. Share B returns 0%, +2% and −2%. Write one row for each day. The rows are (2, 0), (0, 2) and (−2, −2). A always goes first and B second. Both shares have an average return of 0%.'],
      ['Find what your mix earned', 'Put half your money in each share. Your weights are (0.5, 0.5). For day 1, take the dot product: 2 × 0.5 + 0 × 0.5 = 1%. Day 2 also gives 1%. Day 3 gives −2%. It is the shopping sum again, with returns as prices and weights as amounts.'],
      ['Build the covariance matrix', 'Variance comes first. Square each distance from the average, add them, and divide by one less than the number of days. For A that is (4 + 0 + 4) ÷ 2 = 4. B also gives 4. For covariance, multiply A’s distance by B’s distance each day: (0 + 0 + 4) ÷ 2 = 2. The table has rows (4, 2) and (2, 4).'],
      ['Use the table to find the risk', 'Each share adds its variance times its weight squared. The pair adds the covariance times both weights, twice. The pair counts twice because the table holds it twice, once as A with B and once as B with A. For half and half, the total variance is 1 + 1 + 1 = 3.'],
      ['Find the biggest shared swing', 'PCA asks which direction the dots stretch out in most. Here it is “A and B together”, in equal parts. That direction holds 75% of all the variance. The other 25% is “A up while B is down”. So these two shares are closer to one big bet than to two separate ones.'],
      ['Search for the calmest mix', 'Now set a goal: the lowest variance. Set limits too: use all your money and never go below zero in a share. Try each mix. All in A gives 4. A mix of 75 and 25 gives 3.25. Half and half gives 3. All in B gives 4 again. Half and half wins.'],
    ],
    lab: 'frontier', tryIt: 'Start with Expected A at 8.2, Expected B at 8 and Correlation at 0.90. The box Suggested A/B (%) shows 60/40. Move Expected A to 8.5 and it becomes 76/24. At 9 it is 100/0. A small change in a guess moved a lot of money. Then guess: would a search for the lowest variance alone react to this slider? It would not. The note below the chart says minimum risk stays at 50/50.',
    formula: 'portfolio return = row · weights. portfolio variance = weightsᵀ × covariance matrix × weights. For two shares: wA² × varA + wB² × varB + 2 × wA × wB × cov.',
    formulaWords: 'For the return, multiply each share’s return by its weight and add. For the variance, add three parts: A alone, B alone and the two together. Here wA and wB are the weights, varA and varB are the variances, and cov is the covariance. The small ᵀ means the list is written as a row instead of a column, so that the sizes fit.',
    walkthrough: [
      'Half and half, day by day: (2 + 0) ÷ 2 = 1%, (0 + 2) ÷ 2 = 1% and (−2 − 2) ÷ 2 = −2%.',
      'The average is (1 + 1 − 2) ÷ 3 = 0%.',
      'The variance is (1 + 1 + 4) ÷ 2 = 3.',
      'Now use the table. A alone gives 0.25 × 4 = 1. B alone gives 0.25 × 4 = 1.',
      'The pair gives 2 × 0.5 × 0.5 × 2 = 1. The total is 1 + 1 + 1 = 3. Both ways agree.',
      'The usual swing is the square root. That is √3 = 1.73% for the mix, against √4 = 2% for either share alone.',
    ],
    example: 'Now use uneven weights. You have ₹10,000, with 0.6 in A and 0.4 in B. On one day A gains 2% and B loses 1%. The dot product is 0.6 × 2 + 0.4 × (−1) = 1.2 − 0.4 = 0.8%. Check it in rupees. A gains 2% of ₹6,000, which is ₹120. B loses 1% of ₹4,000, which is ₹40. You gain ₹80, and that is 0.8% of ₹10,000.',
    code: `import numpy as np
# Rows are days. Columns are share A and share B.
R = np.array([[2,-1],[1,1],[-2,-1],[3,2],[-1,0]])/100
C = np.cov(R, rowvar=False)
values, axes = np.linalg.eigh(C)
print("Biggest swing, and its part of the variance:", axes[:,-1], values[-1]/values.sum())
# Try every mix from 0% to 100% in A
grid = [np.array([w,1-w]) for w in np.linspace(0,1,101)]
best = min(grid, key=lambda w: w @ C @ w)
print("Calmest weights:", best)
print("Its daily returns:", R @ best)`,
    trap: 'NumPy matches numbers by their place, not by name. If you swap the columns but not the weights, you get the answer for a different portfolio, and no error appears. Write down the order of the shares and check one row by hand.',
    deeper: 'You can test the PCA answer with school maths. Multiply the table by the list (1, 1). The first row gives 4 + 2 = 6 and the second gives 2 + 4 = 6. You get (6, 6), which is 6 times the list you began with. A list that only gets stretched like this is called an eigenvector. The stretch, 6, is its eigenvalue.\n\nNow try (1, −1). You get (2, −2), so the stretch is 2. The two stretches add up to 8, the same as the two variances, 4 + 4. That is where 6 ÷ 8 = 75% comes from. To be read as a variance, the list must first be scaled to length one. Here that is about (0.71, 0.71).\n\nThe signs can flip. (−1, −1) is the same line seen from the other end. Also, PCA is affected by size. A share with huge swings can take over the first direction. You can divide each column by its own spread first. That answers a different question, because it uses correlations.\n\nThe biggest swing and the calmest mix are different goals. In the code, A has a variance of 4.3 and B has 1.7, in squared percent. The biggest swing leans towards A, about 0.90 to 0.43. The calmest mix goes the other way and holds only 4% in A. Remember too that five days of data is tiny. New days would move these answers.',
    realLife: 'An investing app may show how your money is split between shares. Those are your weights. Teams that manage big funds use tables like ours, only much larger. The sums are the same: multiply, add and compare. In data jobs you will use the @ sign in Python for this almost every day.',
    recap: [
      'A dot product is a shopping bill: multiply the pairs, then add.',
      'The covariance matrix holds each share’s swing and the shared swings.',
      'PCA finds the biggest shared movement. It does not find the best return.',
      'Optimisation needs a goal and limits.',
      'Keep shares and weights in the same order.',
    ],
    scene: { kind: 'grid', rows: ['Day 1', 'Day 2', 'Day 3'], cols: ['Share A %', 'Share B %', 'Your mix %'], frames: [
      { say: 'All your money is in A, so your mix copies A. The variance is 4.', cells: [[2, 0, 2], [0, 2, 0], [-2, -2, -2]] },
      { say: 'Move a quarter to B. Day 1 is 0.75 × 2 + 0.25 × 0 = 1.5%. The variance is 3.25.', cells: [[2, 0, 1.5], [0, 2, 0.5], [-2, -2, -2]] },
      { say: 'Half in each: the good days share out, and the variance falls to 3.', cells: [[2, 0, 1], [0, 2, 1], [-2, -2, -2]] },
      { say: 'All in B, and the variance is 4 again. Day 3 hurt every mix.', cells: [[2, 0, 0], [0, 2, 2], [-2, -2, -2]] },
    ] },
    quiz: [
      ['In a covariance matrix, what is in the top-left box?', 'The variance of the first share', 'The weight of the first share', 'That box pairs the first share with itself, which gives its variance. Weights are your choice, so they live in a separate list.'],
      ['What does the first PCA direction look for?', 'The biggest swing', 'The highest expected return', 'PCA takes away the averages first, then looks only at spread. “First” sounds like “best”, but it only means the most movement.'],
      ['The search tries weights from 0 to 1. Can it put 125% in A?', 'No', 'Yes, if that lowers the variance', 'The limits come before the goal. A mix outside them is never tried, even if its variance would be lower.'],
    ],
    recall: 'Explain the shopping bill sum to a friend. Then say how the biggest shared swing differs from the calmest mix.',
    reading: ['NumPy: symmetric eigenproblems', 'https://numpy.org/doc/stable/reference/generated/numpy.linalg.eigh.html', 'Check why the last column is the direction with the biggest variance.'],
  },
  {
    id: 'quant-clean-bars', phase: 4, lines: [113], title: 'Get and clean price data',
    hook: 'Your table says a share lost half its value overnight. Was it a disaster, a harmless change or a typing mistake?',
    story: 'A teacher gives you the class attendance register and asks who comes to school most. One page is out of order. Two pages are copies of each other. One day has no marks, and nobody knows if it was a holiday. If you count straight away, your answer will be wrong. So you fix the register first, and you note down everything you changed.',
    explain: [
      'Price data often arrives in the same state. Some rows are repeated, some are missing and some are in the wrong order. A few prices jump for reasons that have nothing to do with profit or loss.',
      'Python will not complain. It will work out a return from two bad rows without any warning. One false fall of 50% can ruin every average you calculate later. So cleaning comes before any clever idea.',
      'You will meet three tools. yfinance is a Python package that downloads prices. pandas holds them in a table. NumPy does fast sums on whole columns. You will practise on a tiny table of three rows, so that you can check everything by eye.',
    ],
    words: [
      ['Bar', 'One row of price data for one period, such as a day. It holds the open, high, low and close.'],
      ['DataFrame', 'The pandas name for a table with labels. One column of it is called a Series.'],
      ['Duplicate', 'A row that appears more than once.'],
      ['Split', 'The company cuts each share into smaller ones. You own more shares, each worth less.'],
      ['Dividend', 'Cash a company pays to people who own its shares.'],
      ['Adjusted price', 'An old price changed on paper, so that splits and often dividends do not look like losses.'],
      ['Time zone', 'The local clock used for a time stamp, such as India time.'],
    ],
    steps: [
      ['Ask for the right data', 'On your own computer, yfinance needs a symbol, a start date, an end date and an interval such as one day. The symbol must point to the right exchange, because one company can trade in several places. The end date is not included. To get 31 January, ask for an end of 1 February. Also check that you are allowed to use the data. Free software does not mean free data.'],
      ['Read the table row by row', 'Our table has three rows. Row 1 is 3 January, with a close of ₹100. Row 2 is 2 January, with a close of ₹200. Row 3 is 3 January again, with ₹100. So the dates are out of order and one row is repeated. The last column, Adjusted, says 100 in every row.'],
      ['Remove copies and sort', 'Rows 1 and 3 match in every column, so you can safely drop one. If they had different prices, stop and find out which is right. Then sort from oldest to newest. A daily return compares each row with the row above it. If the rows are out of order, you compare the wrong days.'],
      ['Check the missing days', 'Compare your dates with the exchange’s list of trading days. A day when the market was closed is meant to be missing. A trading day is not. Do not just copy the last price into the hole. That invents a calm day that never happened. Perhaps the share could not be traded at all.'],
      ['Handle splits and dividends', 'In a two-for-one split, one ₹200 share becomes two ₹100 shares. You still have ₹200. To compare fairly, divide the old price by 2. A dividend is similar but smaller. The price tends to drop by about the cash paid out, and the owner now holds that cash. Adjusted prices can smooth out both.'],
      ['Fix the clock', 'India is 5 hours 30 minutes ahead of UTC, the world’s standard clock. Midnight at the start of 3 January in India is 6:30 pm on 2 January in UTC. If one table uses India time and another uses UTC, the same day can carry two different dates. Write down the time zone, and change both to the same one before you join them.'],
      ['Keep notes', 'Save the first download and never edit it. Make your changes in a copy. Write down the source, the symbol, the time you downloaded it, the time zone and whether prices are adjusted. In yfinance the setting is called auto_adjust. Set it yourself, so you always know what you have.'],
    ],
    lab: 'candle', tryIt: 'Set Open to 98 and Close to 104. Now try to pull High below 104. The slider stops, because the high can never be less than the close. Try to push Low above 98. It stops at the open. Real files have no such guard. Write these two checks in your notes: high is at least the larger of open and close, and low is at most the smaller one.',
    formula: 'low ≤ min(open, close) ≤ max(open, close) ≤ high. Daily return = today’s close ÷ yesterday’s close − 1.',
    formulaWords: 'Here min means the smaller number and max means the larger one. The low must be the lowest price of the day and the high must be the highest. If a row breaks this rule, something in the row is wrong. For the return, divide today’s close by the close in the row above, then subtract 1.',
    walkthrough: [
      'You begin with 3 rows. One is an exact copy, so 3 − 1 = 2 rows are left.',
      'After sorting, 2 January comes first with ₹200. Then comes 3 January with ₹100.',
      'The raw return is 100 ÷ 200 − 1 = −0.5, or −50%. It looks like a disaster.',
      'But there was a two-for-one split. The adjusted price for 2 January is 200 ÷ 2 = ₹100.',
      'The adjusted return is 100 ÷ 100 − 1 = 0%. You lost nothing.',
      'The first row has no return, because there is no row above it. pandas shows NaN, which means “no number here”.',
    ],
    example: 'Now try a dividend. A share closes at ₹100. The next day ₹2 in cash leaves the price, and it closes at ₹98. The raw return is 98 ÷ 100 − 1 = −2%. But you have a ₹98 share and ₹2 in cash, which is ₹100. You lost nothing before tax. An adjusted table turns the old ₹100 into 100 × 0.98 = ₹98. Then the return is 98 ÷ 98 − 1 = 0%.',
    code: `import pandas as pd
from io import StringIO
raw = """Date,Close,Adjusted
2025-01-03,100,100
2025-01-02,200,100
2025-01-03,100,100"""
df = pd.read_csv(StringIO(raw), parse_dates=["Date"])
# Drop exact copies, put the oldest day first, use dates as row labels
df = df.drop_duplicates().sort_values("Date").set_index("Date")
# Stop here if a date repeats, or a value is missing or not above zero
assert df.index.is_unique and not df.index.hasnans
assert df.notna().all().all() and (df > 0).all().all()
print("Daily returns, where -0.5 means -50%:")
print(df.pct_change(fill_method=None))`,
    trap: 'Do not mix raw and adjusted prices in one sum. If you buy at a raw open of ₹200 and sell at an adjusted close of ₹100, you have invented a 50% loss. Use one kind of price from start to end.',
    deeper: 'Keep both kinds of price, because they do different jobs. Raw prices show what people actually paid that day. Use them to work out what an order would have cost. Adjusted prices show how an owner’s wealth changed. Use them for returns over many days. Read the notes from your data source too. A column called “close” may already have splits removed.\n\nAdjusted prices can change after the fact. When a new split or dividend arrives, the source may rewrite the past. A rule such as “buy below ₹100” can then pick different days than it did last month. This is one reason to save each download with its date.\n\nThere is a deeper danger for tests on old data. On a day in the past, nobody could use a later split to adjust a price. For each decision, ask what was known at that moment. Use only the prices and adjustments that existed then.\n\nCleaning can also remove the truth. A sudden 20% fall may be a mistake, or it may be a real crash. Do not delete a row just because it looks odd. Check a second source or the company’s notices, then write down what you decided.',
    realLife: 'You may see a sudden cliff on a share chart while the news says nothing bad happened. A split is one possible reason. In data jobs, checking and fixing tables is a normal part of the work. A person who can explain every changed row is easy to trust.',
    recap: [
      'Look at the rows before you calculate anything.',
      'Drop exact copies. Investigate copies that disagree.',
      'Sort by date before you work out returns.',
      'A split changes the price, not your wealth.',
      'Save the first file and note every change.',
    ],
    scene: { kind: 'flow', nodes: ['Raw file', 'Drop copies', 'Sort by date', 'Check gaps', 'Fix the split', 'Returns'], frames: [
      { say: 'Three rows arrive: 3 January, 2 January, then 3 January again.', at: 0 },
      { say: 'The two 3 January rows match exactly. Drop one, and two are left.', at: 1 },
      { say: 'Put 2 January first. Now each row sits below the day before it.', at: 2 },
      { say: 'Compare the dates with the exchange’s calendar. Here no trading day is missing.', at: 3 },
      { say: 'One ₹200 share became two ₹100 shares. The old price becomes ₹100.', at: 4 },
      { say: 'The return is 0%, not −50%. Now the table is safe to use.', at: 5 },
    ] },
    quiz: [
      ['Two rows have the same date but different closing prices. What should you do?', 'Find out which one is right', 'Keep the higher close', 'Check the source before you choose. Picking the higher price, or any favourite, quietly changes your returns.'],
      ['You need daily prices up to and including 31 January from yfinance. Which end date do you give?', '1 February', '31 January', 'The end date is left out, so you ask for one day more. Typing 31 January feels natural, but that day would be missing.'],
      ['Why sort by date before you work out returns?', 'Each return uses the row above', 'pandas needs it to read the dates', 'The sum follows the order of the rows as they are stored. pandas can read dates in any order, but it will not put the rows in order for you.'],
    ],
    recall: 'Explain to a friend why a price can halve while the owner loses nothing. Then list five things you would write down beside a price file.',
    reading: ['yfinance: price history', 'https://ranaroussi.github.io/yfinance/reference/yfinance.price_history.html', 'See how to ask for adjusted prices, and check that the end date is left out.'],
  },
]

export default series
