import type { Lesson } from '../../model.ts'

const proof: Lesson[] = [
  {
    id: 'research-forward-folds', phase: 5, lines: [132],
    title: 'Test on data you have not seen',
    hook: 'Your rule made money on the last five years of prices. But you built it by looking at those same five years. What did you really prove?',
    story: 'Meena has a maths exam on Monday. She practises with last year’s paper. By the fifth try she scores 95 out of 100. Is she good at maths, or does she just remember the answers? Her brother hands her a paper she has never seen. She scores 62. That second score is less pleasant, but it says more about Monday. A trading rule needs a fresh paper too.',
    explain: [
      'When you build a rule, you look at old prices and make choices. You pick what to buy, when to sell and which settings to use. Those old prices are your practice paper. They are called in-sample data.',
      'A good score on the practice paper is expected. You chose the rule because it did well there. So you need prices that played no part in your choices. These are called out-of-sample data. They are your fresh paper.',
      'In trading, the fresh part should come later in time. That is how real life works. You decide today, using the past, and then the future marks your work.',
      'One fresh paper gives you only one mark. Walk-forward testing gives you several. You learn on the past, test on the next block, then move forward and do it again.',
    ],
    words: [
      ['In-sample', 'The data you used to build or choose your rule.'],
      ['Out-of-sample', 'Later data that you did not use for any choice.'],
      ['Walk-forward test', 'Learn on the past, test on the next block, move forward and repeat.'],
      ['Fold', 'One round of learning and testing.'],
      ['Expanding window', 'A learning period that keeps all the old data and grows each round.'],
      ['Rolling window', 'A learning period of fixed length that drops the oldest data each round.'],
      ['Benchmark', 'The simple choice you compare with, such as buying and holding.'],
    ],
    steps: [
      ['Split the dates in order', 'Put your data in order of time. Keep the early part for learning and the late part for testing. Do not mix the days up first. If you do, your rule may learn from Friday and be tested on Thursday. No real trader can do that.'],
      ['Lock your choices', 'Before you open the test part, write down four things. They are the rule, the costs, the benchmark and the number you will judge by. Then stop changing them. If you pick the number after seeing the result, you will tend to pick the one that flatters you.'],
      ['Run the first round', 'Say you have 12 months. Learn on months 1 to 6 and choose the rule that did best. Now lock it. Use it on months 7 to 9 and save only those three results. The first six months do not count in your final score, because they helped you choose.'],
      ['Move forward and repeat', 'Months 7 to 9 are now in the past, so you may learn from them. Learn on months 1 to 9 and choose again. Then test on months 10 to 12. A real trader can also look back from time to time and update the rule.'],
      ['Choose how much past to keep', 'We kept all the old months, so our window was expanding. A rolling window would learn on months 4 to 9 and drop the first three. More data gives steadier choices. Newer data may fit today’s market better. Neither is always right. Pick one before you see the results.'],
      ['Join the test blocks', 'Put the saved test results together in order, each month once. Here that is months 7 to 12. You had 12 months of data, but only six months of honest results. Report those six.'],
    ],
    lab: 'backtest', tryIt: 'First write down: “I choose Moving averages and will compare it with Buy & hold.” Now set Strategy to Moving averages, Daily data to Uptrend and Seed to 17. Leave Fees at 5 and Slippage at 3. In the In (70%) column, Net return is 147.0% and Buy & hold is 267.6%. In the Out (30%) column, they are 56.4% and 75.6%. The rule made money but lost to holding both times. Compare each number with the one below it. Do not compare In with Out, because In covers more days. Read the warning too: Out has only 2 closed trades. If you change the strategy now, write “exploring” beside the new result. You have already seen the test.',
    formula: 'learn = data before the cutoff; test = next unused block; joined growth = (1 + r₁) × (1 + r₂) × … × (1 + rₙ); joined return = joined growth − 1',
    formulaWords: 'The cutoff is the date where learning stops. Each r is the return in one test month, written as a decimal, so 1% is 0.01. The small number says which test month it is, and n is the last one. Add 1 to each return and multiply them all. Take away 1 at the end to get the total return.',
    walkthrough: [
      'Rule A makes +1%, +2% and −1%, then the same again. Over months 1 to 6 it grows about 4.0%. Rule B makes 0.5% every month, so it grows about 3.0%. You choose A.',
      'In months 7 to 9, A loses 4% each month. ₹1,00,000 × 0.96 × 0.96 × 0.96 = about ₹88,474.',
      'Look back over months 1 to 9. A is now down about 8.0%. B is up about 4.6%. You switch to B.',
      'In months 10 to 12, B makes 0.5% a month. ₹88,474 × 1.005 × 1.005 × 1.005 = about ₹89,807.',
      'Your honest result is 89,807 ÷ 1,00,000 − 1 = about −10.2%.',
      'Now cheat. Look at all 12 months and pick B from the start. It shows about +6.2%. You could not have known that in month 6.',
    ],
    example: 'Now take 60 months. Learn on the first 36 and test in blocks of six. The tests cover months 37 to 42, 43 to 48, 49 to 54 and 55 to 60. That is four rounds and 24 honest months. Say the blocks return +4%, −2%, +3% and +1%. The joined growth is 1.04 × 0.98 × 1.03 × 1.01 = about 1.060, a gain of about 6.0%. The rule made money in three blocks out of four.',
    deeper: 'Can you use old prices on a test day? Yes, if they were already public. A 50-day average on the first test day needs the 49 days before it. A real trader would have those prices too. This is called warming up, and it is fair.\n\nThe answers you learn from are different. Say you teach a rule to guess the return over the next five days. Take a day that is two days before the cutoff. Its answer depends on prices three days into the test. So the test has leaked into the learning. Remove such days from the learning part before you start. This leaves a small gap before the cutoff.\n\nOur example leaves out one cost. In month 10 you sell what A holds and buy what B holds. A full test must charge fees and slippage for that switch. The returns of A and B already include their own costs, but not the cost of moving between them.\n\nA walk-forward test can still be fooled. If you run it with 50 different settings and keep the best one, the test blocks have helped you choose. They are practice papers now.',
    code: `from math import prod
# Rule A does well, then badly, then well. Rule B is steady.
streams = [[.01,.02,-.01]*2 + [-.04]*3 + [.01]*3, [.005]*12]
def growth(r):
    return prod(1+x for x in r)
out = []
for cut in (6,9):
    # Choose with the past only, then save the next three months.
    chosen = max(streams, key=lambda r: growth(r[:cut]))
    out.extend(chosen[cut:cut+3])
    print("Learned on months 1 to", cut, "| chose rule", "AB"[streams.index(chosen)], "| test returns", out[-3:])
print("Joined test return: %.1f%%" % (100*(growth(out)-1)))`,
    trap: 'You test, dislike the result, change the rule and test again on the same dates. After a few rounds, you are choosing rules by their test score. The fresh paper has become a practice paper. Write down each look. When you change the rule, wait for new data or use a part you have never opened.',
    realLife: 'Apps and adverts often show how a strategy “would have done” over past years. Ask one question: on what date was the rule fixed? Results before that date are practice. Results after it are the real exam. In a quant job, people will ask the same thing about your work. A dated note with your rule is a good answer.',
    recap: [
      'A good score on data you learned from proves very little.',
      'Learn on the past and test on later dates.',
      'Lock the rule, costs, benchmark and measure before you look.',
      'Walk forward to get several tests, and count only the test blocks.',
      'Once a test changes your rule, it is no longer fresh.',
    ],
    scene: { kind: 'windows', cells: 12, frames: [
      { say: 'Round 1: learn on months 1 to 6. Test on months 7 to 9.', train: [0, 6], test: [6, 9] },
      { say: 'Round 2: move forward. Learn on months 1 to 9. Test on months 10 to 12.', train: [0, 9], test: [9, 12] },
      { say: 'A rolling window drops the oldest months. It learns on months 4 to 9.', train: [3, 9], test: [9, 12] },
      { say: 'If answers reach past the cutoff, leave a gap before the test.', train: [0, 8], gap: [8, 9], test: [9, 12] },
    ] },
    quiz: [
      ['You have 12 months and learn on the first six. Tests are three months long. Which months does the second round test?', '10 to 12', '7 to 12', 'The first round already tested months 7 to 9, so the second takes the next three. It is easy to say 7 to 12, because those are all the test months together.'],
      ['It is the first day of the test. May your 50-day average use prices from the learning period?', 'Yes', 'No, it must start from nothing', 'Those prices were already public, so a real trader would have them. The split can make it feel like cheating. The rule is only that you must not use the future.'],
      ['You saw a poor test result and changed your rule. How can you test the new rule fairly?', 'Use new data that you have never looked at', 'Run it again on the same test dates', 'The old test helped you choose the new rule, so it is now practice data. Running it again is quick and may look better, but it proves little.'],
    ],
    recall: 'Draw 12 boxes for 12 months. Mark two rounds of learning and testing. Then explain why old prices are fair to use on a test day, but an answer that reaches into the test is not.',
    reading: ['Forecasting: time series cross-validation', 'https://otexts.com/fpp3/tscv.html', 'See how a rolling forecast origin preserves chronology.'],
  },
  {
    id: 'research-search-tax', phase: 5, lines: [132],
    title: 'Overfitting: when luck looks like skill',
    hook: 'You test 20 trading rules that know nothing at all. One of them will probably look very good. How would you spot the fake?',
    story: 'Your cousin takes 100 photos of you at a wedding. In most of them you blink, or someone walks past. In one, the light is perfect and you look like a film star. She posts only that one. Friends think you always look like that. The photo is real, but it is the best of 100. A trading result can be picked in the same way.',
    explain: [
      'Old prices hold two things. Some patterns may come back. Many others are accidents that happened once. If you keep adjusting a rule until it fits the past, it starts to fit the accidents too. This is called overfitting.',
      'There is a second problem. When you try many rules, some will be lucky. If you keep only the best one, you are also keeping the most luck. So the best score is usually too good. The next test is often worse.',
      'Trying many ideas is not wrong. Hiding how many you tried is. A Sharpe of 2 from one planned test means something. The same Sharpe picked from 100 tries means much less.',
    ],
    words: [
      ['Overfitting', 'Shaping a rule so closely to old data that it fails on new data.'],
      ['Parameter', 'A setting you can change, such as the number of days in an average.'],
      ['Lookback', 'How many past days a rule looks at.'],
      ['Sensitivity check', 'Changing a setting a little to see if the result changes a lot.'],
      ['False alarm', 'A useless rule that passes your test by luck.'],
      ['Sharpe ratio', 'Average extra return divided by how much returns jump around.'],
      ['Research log', 'A list of everything you tried, including what failed.'],
    ],
    steps: [
      ['Write down every try', 'Start a list before your first test. Each new setting, share or date range is one more try. Add the failures too. This feels dull, but you cannot judge a winner without the number of tries. Later, nobody can work that number out for you.'],
      ['Change the setting a little', 'Say your rule uses a 20-day average. Test 18 and 22 days on the same dates. Compare the returns after costs. If the idea is sound, a small change should not ruin it. Nothing special happens on day 20 that is missing on day 18.'],
      ['Look for a flat hill, not a needle', 'Say 18, 20 and 22 days return 6%, 7% and 6%. That is a flat hill. Now say they return 3%, 19% and −2%. That is a needle. The 19% looks better, but it vanishes when you move a little. It is more likely to be an accident.'],
      ['Do not count neighbours as proof', 'An 18-day rule and a 20-day rule hold the same shares on most days. So they win and lose together. Three good neighbours are not three separate proofs. They are closer to one proof seen three times. The flat hill is a good sign, but it does not settle the matter.'],
      ['Compare with pure luck', 'Make many fake rules that have no skill. Give each one the same number of days as yours. Now pick the best fake, just as you picked your best rule. Repeat this many times. If the best fake often scores as well as your winner, luck alone could explain your winner.'],
      ['Give the winner one fresh test', 'Lock the winner and test it on dates you have not opened. Expect a lower score. When you report it, give three facts together: how many you tried, which one won and what it did on the fresh dates.'],
    ],
    lab: 'hacking', tryIt: 'Set Seed to 7 and Random strategies to 1. Read Training hits and Later hits. You will see 50% and 59.5%. Now choose 10, 100, 1000 and 10000. Training hits climb to 56%, 58%, 59.5% and 62.5%. Later hits are 50.5%, 53.5%, 49.5% and 46.5%. More tries gave a better winner, but not a better future. At 10000, look at Later rank. The winner is only number 8173 of 10000 on the next moves. Every strategy here tosses a coin, so there was no skill to find. Now write one honest line about the 62.5%. Include the number of tries and the later score.',
    formula: 'Chance of at least one false alarm = 1 − (1 − p)^m',
    formulaWords: 'p is the chance that one useless rule passes your test by luck. m is the number of useless rules you test. First find the chance that one rule does not pass, which is 1 − p. Multiply it by itself until you have used it m times. That is the chance that none pass. Take it away from 1. This works only if the rules are independent, which means one result tells you nothing about the others.',
    walkthrough: [
      'Your test lets a useless rule pass 5% of the time. So one useless rule fails 95% of the time.',
      'Test two. The chance that both fail is 0.95 × 0.95 = 0.9025. So the chance of a false alarm is 1 − 0.9025 = about 10%.',
      'Test 20. The chance that all fail is 0.95 multiplied 20 times, which is about 0.36. The chance of a false alarm is about 64%.',
      'Test 50. The chance that all fail is about 0.08. The chance of a false alarm is about 92%.',
      'On average, 20 useless rules give 20 × 5% = 1 false alarm.',
    ],
    example: 'Now use Sharpe. The code below makes rules with no skill and gives each one 126 trading days, about half a year. Take one rule, chosen before looking. In 80 repeats, its middle Sharpe is about 0.15, close to zero. Now make 20 rules and keep the best. The middle score of the winners is about 2.54. Nothing improved except the number of tries. A Sharpe of 2.54 would impress most people, yet here it is pure luck.',
    deeper: 'Be careful with the 64%. It is the chance that at least one of 20 useless rules passes. It is not the chance that your winning rule is useless. To know that, you would also need to know how many good rules were in the group at the start.\n\nWhy can luck make such a big Sharpe? Half a year is a short time. For a rule with no skill, the usual error in a yearly Sharpe is about 1 ÷ √years. For half a year, that is about 1.4. The best of 20 is often about 1.8 of these errors above zero, or roughly 2.5. With four years of data, the usual error is only 0.5. The lucky winner then scores about 0.9. More data leaves less room for luck.\n\nReal rules often move together, so the simple formula does not fit them. Then you shuffle whole dates, keeping all the rules’ returns for a day together. You set up the data so that no rule has skill. Then you repeat the full search, including the picking.\n\nThere is also a tool called the deflated Sharpe ratio. It looks at how many rules you tried, how much data you had and whether returns have an unusual shape. It cannot help if you did not keep a list of your tries.',
    code: `from random import Random
from statistics import mean, stdev, median
rng = Random(15)
def score():
    # 126 random daily returns with no skill, turned into a yearly Sharpe.
    r = [rng.gauss(0,.01) for _ in range(126)]
    return 252**.5 * mean(r)/stdev(r)
for m in (1,20):
    best = [max(score() for _ in range(m)) for trial in range(80)]
    print("Rules tried:", m, "| middle best Sharpe:", round(median(best), 2))
print("Chance of a false alarm in 20 tries: %.0f%%" % (100*(1-.95**20)))`,
    trap: 'You test 50 versions and show the last one as if it were your only idea. The number may be correct, but the story is not. The reader will trust it far too much. Say “best of 50” beside the result, every time.',
    realLife: 'You may see an advert for a trading course or a bot with one amazing chart. Ask how many versions were tried and what happened after the winner was picked. If nobody can tell you, treat the chart like the wedding photo. In a quant job, a research log is what lets others check your work.',
    recap: [
      'Overfitting means learning the accidents of the past.',
      'The best of many tries is partly the luckiest of many tries.',
      'Prefer a flat hill of good results to one sharp needle.',
      'Always report the number of tries beside the winner.',
      'A fresh test is the best way to see what is left.',
    ],
    scene: { kind: 'bars', labels: ['Winner in training', 'Same rule later'], unit: '%', frames: [
      { say: 'One coin tosser guesses 200 moves. It gets 50% right, then 59.5% later.', values: [50, 59.5] },
      { say: 'Try 10 and keep the best. It got 56% right. Later it gets 50.5%.', values: [56, 50.5] },
      { say: 'Try 100. The winner got 58%. Later it gets 53.5%.', values: [58, 53.5] },
      { say: 'Try 1,000. The winner got 59.5%. Later it gets 49.5%.', values: [59.5, 49.5] },
      { say: 'Try 10,000. The winner got 62.5%. Later it gets 46.5%. It was only luck.', values: [62.5, 46.5] },
    ] },
    quiz: [
      ['You test lookbacks of 18, 20 and 22 days. Which set of returns should worry you more?', '3%, 19%, −2%', '6%, 7%, 6%', 'The 19% disappears when the setting moves by two days, so it may be an accident. It is tempting because it is the biggest number. The steady set is easier to trust.'],
      ['Twenty rules have no skill. Why is the best Sharpe among them usually above zero?', 'You picked the luckiest one', 'Turning it into a yearly number adds skill', 'Each score is part luck, and picking the highest keeps the good luck. The yearly step makes the number bigger, but it cannot create skill.'],
      ['You copy one rule 20 times and give each copy a new name. Can you use the formula with m = 20?', 'No, it is really one try', 'Yes, because there are 20 names', 'All the copies pass or fail together. The formula needs rules that are independent. Counting names is easy, but new names do not make new tests.'],
    ],
    recall: 'Use the wedding photo to explain why the best of 100 trading rules may disappoint. Then say which three facts you would report about a winner.',
    reading: ['Bailey and López de Prado: The Deflated Sharpe Ratio', 'https://doi.org/10.3905/jpm.2014.40.5.094', 'Investigate how selection and non-normal returns affect reported Sharpe ratios.'],
  },
]

export default proof
