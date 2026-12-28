import type { Lesson } from '../../model.ts'

const chance: Lesson[] = [
  {
    id: 'quant-first-cell', phase: 4, lines: [113], title: 'Your first Python code',
    hook: 'You have a list of prices and want to know how much each day changed. Three prices are easy by hand. What if you had 3,000?',
    story: 'Meena wants to make dal for the first time. Her aunt gives her a recipe card. Meena starts at the top and does one line at a time. One line says “add a spoon of water and stir, five times”. She repeats that line five times, then moves on. She does not guess or skip. A computer reads code in the same way.',
    explain: [
      'Code is a list of instructions for a computer. Python is a popular language for writing them. You have never written code, and that is fine. This lesson uses only seven working lines, and we will read each one together.',
      'Why bother? A computer can repeat a dull sum thousands of times without getting tired. You can also read the code later and see exactly how you got your answer. That makes mistakes easier to find.',
      'Our job is small. We have three closing prices: ₹100, ₹104 and ₹102. A closing price is the last price of the day. We want the change from each day to the next.',
      'You will find a box of code further down this page. Press Run code and the answer appears below it. You cannot break anything. If you make a mess, press Reset code.',
    ],
    words: [
      ['Cell', 'A box that holds a short piece of code you can run.'],
      ['Variable', 'A name for a value, so you can use it again later.'],
      ['List', 'Several values kept in order inside square brackets.'],
      ['Index', 'The position of an item in a list. Python starts at 0.'],
      ['Slice', 'A part of a list, such as everything after the first item.'],
      ['Loop', 'Lines that repeat, once for each item.'],
      ['Print', 'Show something on the screen. No paper is involved.'],
      ['Assert', 'Check that something is true, and stop with an error if it is not.'],
    ],
    steps: [
      ['Give the prices a name', 'The first working line is close = [100, 104, 102]. The square brackets make a list. The equals sign means “give this the name on the left”. From now on, the word close stands for all three prices. A line that starts with # is a note for people. Python skips it.'],
      ['Count from zero', 'Python numbers the items 0, 1, 2. So close[0] is 100, the first price. And close[1] is 104, the second. It helps to ask “how many steps from the start?” The first item is zero steps away. A minus sign counts from the end, so close[-1] is the last price, 102.'],
      ['Make an empty list', 'The line changes = [] makes a list with nothing in it. Think of it as a clean page. We will write each answer there. It must come before the loop. If it were inside, Python would start a clean page every time and lose the earlier answers.'],
      ['Pair each day with the next', 'To find a change, you need two prices side by side. close[1:] means “start at item 1 and take the rest”. That gives 104, 102. Now zip puts the two lists next to each other. It pairs 100 with 104, then 104 with 102. The last 102 has no partner, so zip stops there.'],
      ['Repeat with a loop', 'The line that starts with for is the loop. It takes one pair at a time. It calls the first price old and the second price new. The lines below it are pushed to the right. That space is called an indent. It tells Python which lines to repeat.'],
      ['Save the answer and show it', 'Inside the loop, new - old finds the change. The word append adds that answer to the end of our list. Then print shows both prices and the change. Always look at the prices as well as the answer. If a pair is wrong, the change will be wrong too.'],
      ['Check the total', 'The assert line has no indent, so it runs once, after the loop. All the daily changes must add up to the last price minus the first. If they do, Python moves on quietly. If not, it stops with an error. The final line prints the total.'],
    ],
    lab: 'candle', tryIt: 'Move the Close slider to 110. Now scroll down to the code and change the last price from 102 to 110. Before you press Run code, guess which printed lines will change. The first pair should stay the same. The second should become a change of 6, and the total should become 10.',
    formula: 'change = current close − previous close',
    formulaWords: 'Take today’s last price and subtract yesterday’s last price. A plus answer means the price went up. A minus answer means it went down. In the code, new is the current close and old is the previous close.',
    walkthrough: [
      'First trip through the loop: old is 100 and new is 104.',
      '104 − 100 = 4. The list of changes is now [4].',
      'Second trip: old is 104 and new is 102.',
      '102 − 104 = −2. The list is now [4, -2].',
      'The loop ends. The changes add up to 4 + (−2) = 2.',
      'The last price minus the first is 102 − 100 = 2. The two totals match, so the check passes.',
    ],
    example: 'Try four prices: ₹50, ₹53, ₹53 and ₹49. The changes are +3, 0 and −4. They add up to −1. Check it: 49 − 50 = −1. Four prices gave only three changes. There is always one fewer, because the first day has no day before it.',
    deeper: 'Why does the check work? Each middle price is used twice. It is added once as “new” and taken away once as “old”. So the middle prices cancel out. Only the last price and the first price are left. This also shows a limit. If a middle price is typed wrongly, the total still looks right.\n\nPrices with decimals need care. A computer stores most decimals as very close copies, not exact ones. In Python, 0.1 + 0.2 is not exactly equal to 0.3. A strict check can then fail for no good reason. The tool math.isclose asks if two numbers are close enough. When the answer may be near zero, also give it abs_tol. That is the biggest gap in rupees you will accept.\n\nLater lessons add ready-made toolkits. NumPy does sums on whole lists at once. pandas handles tables with dates. matplotlib draws charts. They all build on what you learned here: names, lists and repeated steps.',
    code: `# Three daily closing prices in rupees
close = [100, 104, 102]
# An empty list, ready to hold the changes
changes = []
# Take the prices in pairs: one day, then the next
for old, new in zip(close, close[1:]):
    changes.append(new - old)
    print("From", old, "to", new, "is a change of", new - old)
# Stop with an error if the changes do not add up
assert sum(changes) == close[-1] - close[0]
print("Total change:", sum(changes))`,
    trap: 'Spaces at the start of a line matter. If you indent the assert line, it moves inside the loop. It then runs after the first pair, when the list holds only 4. The full change is 2, so Python stops with an error. Keep the final check at the left edge.',
    realLife: 'Many people who work with market data write code like this every day. They load prices, find the changes and check the result before they trust it. You may also see the same idea in a spreadsheet, where one cell subtracts the cell above it. The code does that for the whole list in one go.',
    recap: [
      'Python reads from top to bottom, one line at a time.',
      'An equals sign gives a value a name. Square brackets hold a list.',
      'Counting starts at 0, so close[1] is the second price.',
      'A loop repeats the indented lines, once for each pair.',
      'Print what goes in as well as what comes out, then check the total.',
    ],
    scene: { kind: 'flow', nodes: ['Take a pair', 'Subtract', 'Save and print', 'Check the total'], frames: [
      { say: 'The loop takes the first pair: 100 and 104.', at: 0 },
      { say: 'It works out 104 − 100 = 4.', at: 1 },
      { say: 'It adds 4 to the list and shows it on the screen.', at: 2 },
      { say: 'It goes back for the next pair: 104 and 102.', at: 0 },
      { say: 'This time 102 − 104 = −2. That goes in the list too.', at: 2 },
      { say: 'No pairs are left. The total is 4 − 2 = 2, and the check passes.', at: 3 },
    ] },
    quiz: [
      ['You have four closing prices. How many day-to-day changes can you find?', 'Three', 'Four', 'Each change needs two days. The first day has no day before it, so you get one fewer. Four is tempting because there are four prices.'],
      ['Which code gives you the second price in the list?', 'close[1]', 'close[2]', 'Python counts from 0. The first price is close[0], so the second is close[1]. close[2] looks right, but it gives the third price.'],
      ['You raise only the middle price by ₹1. What happens to the total change?', 'It stays the same', 'It goes up by ₹1', 'The first change goes up by ₹1 and the second goes down by ₹1. They cancel. It is easy to notice only the first one.'],
    ],
    recall: 'Explain to a friend how the code puts each day next to the following day. Use the prices 100, 104 and 102, and do not use the word zip.',
    reading: ['Python tutorial: control flow', 'https://docs.python.org/3/tutorial/controlflow.html', 'Practise loops and see how indentation groups instructions.'],
  },
  {
    id: 'quant-tail-shapes', phase: 4, lines: [108], title: 'What the average leaves out',
    hook: 'You gain ₹1 a day for nine days. On day ten you lose ₹9. Your average is zero. Does zero describe any day you actually had?',
    story: 'Ten children compare their pocket money. Nine of them get ₹100 a month. The tenth has very rich parents and gets ₹5,000. The average is ₹590. Nobody in the room gets anything close to that. The average is a correct sum, but it hides the real story. Nine children get far less, and one gets far more.',
    explain: [
      'An average turns a whole list into one number. That is handy, but a lot gets lost. Two traders can have the same average and live through very different months.',
      'So we ask four questions about a list of results. Where is the middle? How far do results usually sit from it? Is one side longer than the other? How extreme are the rare days?',
      'The full picture of what can happen, and how often, is called a distribution. The four questions describe its shape. In trading, the last question matters a lot. One rare day can undo many good ones.',
    ],
    words: [
      ['Mean', 'The usual average. Add everything up and divide by how many there are.'],
      ['Median', 'The middle value after you sort the list from low to high.'],
      ['Distribution', 'All the results that can happen and how often each one does.'],
      ['Variance', 'The average of the squared distances from the mean.'],
      ['Standard deviation', 'The square root of the variance. It shows the usual size of the spread, in rupees.'],
      ['Skew', 'A number that shows if one side has a longer or heavier tail.'],
      ['Kurtosis', 'A number that reacts strongly to results very far from the mean.'],
      ['Fat tails', 'When extreme results are more likely than in a bell curve with the same spread.'],
    ],
    steps: [
      ['Find two kinds of middle', 'Our ten days are nine gains of ₹1 and one loss of ₹9. The total is 9 − 9 = 0, so the mean is ₹0. Now sort the days and look at the middle. Both middle days are gains of ₹1, so the median is ₹1. One bad day pulled the mean down. It did not move the median at all.'],
      ['Measure the spread', 'How far is each day from the mean? If you just add the distances, the plus and minus ones cancel. So we square each distance first, which makes them all positive. We average the squares, then take the square root to get back to rupees. That is the standard deviation. A bigger number means results are more scattered.'],
      ['Look for a lopsided shape', 'First, count each distance in spreads instead of rupees. Then cube it. Cubing keeps the minus sign and makes big distances huge. Average the cubes and you have the skew. A minus answer means the longer or heavier side is on the loss side. A plus answer means it is on the gain side.'],
      ['Look for extreme days', 'Now raise each distance to the fourth power. A day 1 spread away counts as 1. A day 3 spreads away counts as 3 × 3 × 3 × 3 = 81. So rare, distant days take over the answer. That average is the kurtosis. A bell curve scores 3. People often subtract 3 and call the rest “excess”.'],
      ['See why rare days matter', 'Suppose you saw only the first nine days. Every day was a gain. The spread was zero. You might borrow money to trade bigger. Then day ten arrives and takes all of it. With fat tails, days like that come more often than a bell curve suggests. You plan for them before they show up.'],
      ['Know what a short list can’t tell you', 'A short diary may hold no terrible day at all. That does not prove such days cannot happen. It may only mean you have not waited long enough. A short list can warn you about a problem. It cannot promise you are safe.'],
    ],
    lab: 'paths', tryIt: 'Leave the other sliders alone and set Risk per R % to 1. Press Run 1,000 paths. Every path starts at 100, and rank 1 is the worst ending. Set the rank slider to 500 to see a middle result, then to 50 to see a bad one. You should find about 121 and 92. Now set Risk per R % to 10 and run it again. The middle rises to about 264, but rank 50 falls to about 20. Which number would you use to plan for a loss?',
    formula: 'z = (outcome − mean) / standard deviation; skew = mean(z³); excess kurtosis = mean(z⁴) − 3',
    formulaWords: 'Here z is how many spreads a result sits from the average. To get the skew, cube every z and average them. To get the excess kurtosis, raise every z to the fourth power, average them and subtract 3. The 3 is the score of a bell curve.',
    walkthrough: [
      'The mean is (9 × 1 − 9) ÷ 10 = ₹0.',
      'The squared distances are nine 1s and one 81. They add up to 90.',
      'The variance is 90 ÷ 10 = 9. The standard deviation is √9 = ₹3.',
      'A gain of ₹1 is 1 ÷ 3 of a spread above the mean. The loss is 9 ÷ 3 = 3 spreads below it.',
      'Cubes: nine gains give 9 × 1/27 = 0.33. The loss gives −27. The skew is −26.67 ÷ 10 = −2.67.',
      'Fourth powers: nine gains give 9 × 1/81 = 0.11. The loss gives 81. The average is 81.11 ÷ 10 = 8.11.',
      'Excess kurtosis is 8.11 − 3 = 5.11. Almost all of it comes from one day.',
    ],
    example: 'A second diary has five gains of ₹3 and five losses of ₹3. The mean is ₹0. Every squared distance is 9, so the standard deviation is ₹3. Both numbers match the first diary. But here the skew is 0 and the worst day is only −₹3. In the first diary the worst day was −₹9. Same average, same spread, very different worst day.',
    deeper: 'A skew of zero does not mean safe. A huge gain and an equally huge loss cancel when you cube them. Both tails can be dangerous while the skew says nothing. The fourth power has no minus signs, so it catches this. That is one reason to look at both numbers.\n\nOur sums divide by 10 because we describe these ten days and nothing else. Often you want to guess the shape of all days, using only a few. Then software may use slightly different sums, called sample corrections. Two programs can give different answers for the same list. Check which method each one uses. Also check if it has already subtracted the 3.\n\nBe careful with big claims. High kurtosis in a short list does not tell you which kind of fat tail you have. Our list has high kurtosis, yet its worst value is only −9. The number tells you to look closer. It does not tell you how bad the next surprise can be.',
    code: `from statistics import mean, median, pstdev
# Nine gains of 1 rupee and one loss of 9 rupees
x = [1]*9 + [-9]
# How many spreads is each day from the mean?
z = [(v-mean(x))/pstdev(x) for v in x]
print("Mean:", mean(x), "Median:", median(x), "Spread:", pstdev(x))
print("Skew:", round(mean(t**3 for t in z), 2))
print("Excess kurtosis:", round(mean(t**4 for t in z)-3, 2))`,
    trap: 'Beginners see a high share of winning days and feel safe. Here 90% of days were gains, and the total was still zero. Always ask for the worst day as well as the average. Then ask what would happen to you if a worse one came.',
    realLife: 'Fund fact sheets often show standard deviation next to the average return. It is a useful number, but it does not show the shape. Look for the worst month or the largest fall too. When someone shows you a plan that wins most of the time, ask how big the rare losses are.',
    recap: [
      'The mean can describe a day that never happened.',
      'Standard deviation shows how scattered the results are, in rupees.',
      'Skew shows which side has the longer or heavier tail.',
      'Kurtosis reacts most to rare, extreme days.',
      'A short, calm history does not prove that bad days cannot come.',
    ],
    scene: { kind: 'line', series: [
      ['Nine small gains, one big loss', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]],
      ['Gains and losses of ₹3', [0, 3, 0, 3, 0, 3, 0, 3, 0, 3, 0]],
    ], frames: [
      { say: 'Two people start a trading diary at ₹0.', to: 1 },
      { say: 'One gains ₹1 every day. The other goes up ₹3, then down ₹3.', to: 5 },
      { say: 'After nine days the calm diary is ahead, ₹9 against ₹3.', to: 10 },
      { say: 'Day ten takes ₹9 away. Both diaries end at zero.', to: 11 },
      { say: 'The average and the spread are the same. The worst day is not.', to: 11, levels: [['Average', 0]] },
    ] },
    quiz: [
      ['Nine days gain ₹1 and one day loses ₹9. Which of these is ₹1?', 'The median', 'The mean', 'Sort the days and both middle ones are gains of ₹1. The mean is ₹0, because the one loss eats all nine gains. Most days were +1, so it is easy to call that the average.'],
      ['Which measure of spread is in rupees?', 'Standard deviation', 'Variance', 'Variance uses squared distances, so its unit is squared rupees. The square root brings it back to rupees. The two are easy to mix up because one is made from the other.'],
      ['What is the excess kurtosis of a perfect bell curve?', '0', '3', 'A bell curve has a kurtosis of 3. “Excess” means we have already taken away 3, so the answer is 0. The 3 is right only before you subtract.'],
    ],
    recall: 'Describe two trading diaries that both average zero but feel very different to live through. Say what the worst day looks like in each one.',
    reading: ['NIST: skewness and kurtosis', 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda35b.htm', 'Compare shape conventions before comparing software outputs.'],
  },
  {
    id: 'quant-bayes-alarm', phase: 4, lines: [108], title: 'Bayes: how much to trust an alarm',
    hook: 'A warning tool catches eight out of every ten market crashes. Today it rings. Should you expect a crash?',
    story: 'Your kitchen has a smoke alarm. It is a good one, and it would ring in a real fire. But it also rings when you burn the toast. You burn toast far more often than your house catches fire. So when it rings, you check the toaster first. The alarm is not broken. Fires are just much rarer than burnt toast.',
    explain: [
      'There are two questions here, and they sound the same. First: if there is a crash, how often does the alarm ring? Second: if the alarm rings, how often is there a crash? The answers can be very far apart.',
      'The people who sell a tool often tell you the first answer. You need the second one. You do not know if a crash is coming. All you know is that the alarm rang.',
      'To get the second answer, you also need to know how rare crashes are. Bayes’ rule is a way to put these facts together. You can do it by counting days. The formula comes later, and it only repeats the counting.',
    ],
    words: [
      ['Probability', 'How likely something is, as a share of all the cases.'],
      ['Conditional probability', 'How likely something is when you look only at some of the cases, such as days with an alarm.'],
      ['Prior', 'Your chance before you hear the alarm. It is also called the base rate.'],
      ['Hit rate', 'Out of all the bad days, the share on which the alarm rings.'],
      ['False alarm rate', 'Out of all the ordinary days, the share on which the alarm rings by mistake.'],
      ['Bayes’ rule', 'A way to update your chance after you see new evidence.'],
      ['Posterior', 'Your new chance after you hear the alarm.'],
    ],
    steps: [
      ['Imagine 100 days', 'We will use made-up numbers that are easy to count. Picture 100 days in the market. On 10 of them, prices fall sharply. We call those bad days. The other 90 are ordinary. So before any alarm, the chance of a bad day is 10 out of 100. That is the prior.'],
      ['Count the real alarms', 'The alarm catches 8 out of every 10 bad days. We have 10 bad days, so it rings on 8 of them. It stays silent on the other 2. Those two are misses. So far the tool looks good.'],
      ['Count the false alarms', 'The alarm also makes mistakes. It rings on 1 out of every 10 ordinary days. That sounds small. But there are 90 ordinary days, so it rings on 9 of them. A small share of a big group can be larger than a big share of a small group.'],
      ['Look only at days when it rang', 'Now forget the quiet days. The alarm rang 8 + 9 = 17 times. Only 8 of those were bad days. So when it rings, the chance of a bad day is 8 out of 17, or about 47%. That is a little less likely than heads on a coin toss.'],
      ['See what the alarm is still good for', 'Is the tool useless? No. Before the alarm, your chance of a bad day was 10%. After it, the chance is about 47%. That is a big change. It may be a good reason to check your plan. It is not a good reason to act as if the crash is certain.'],
      ['Ask how rare the event is', 'Keep the same tool but make bad days rarer. Now there are fewer real alarms to find. There are more ordinary days, so there are more false alarms. The share of alarms that are real drops. This is why warnings about very rare events are so often wrong, even when the tool is good.'],
    ],
    lab: 'paths', tryIt: 'Here a win is the event, and the win chance is your prior. Set Win chance % to 40 and press Run 1,000 paths. In the code below, change prior to 0.4 and run it. You should get about 84%. Repeat with 50 and 0.5 to get about 89%. Now set Win chance % to 60, Win (R) to 1 and Loss (R) to 2, and run it. Wins are likely, yet the expected result is −0.2R a trade.',
    formula: 'P(event given alert) = prior × hit rate / (prior × hit rate + (1 − prior) × false alarm rate)',
    formulaWords: 'P means “the chance of”. The top is the share of days with a real alarm. The bottom is the share of days with any alarm, real or false. The part (1 − prior) is the share of ordinary days. So the formula says: real alarms divided by all alarms.',
    walkthrough: [
      'Bad days with an alarm: 10 × 0.8 = 8.',
      'Ordinary days with an alarm: 90 × 0.1 = 9.',
      'All alarms: 8 + 9 = 17.',
      'Share of alarms that are real: 8 ÷ 17 = 0.47, or about 47%.',
      'Now use the formula. The top is 0.1 × 0.8 = 0.08. The bottom is 0.08 + 0.9 × 0.1 = 0.17.',
      '0.08 ÷ 0.17 is also about 47%. The formula is the same count, written as shares.',
    ],
    example: 'Make crashes much rarer. In 1,000 imagined days there are only 10 crashes. The alarm catches 8 of them. The other 990 days are ordinary, and 10% of them give a false alarm. That is 99. So there are 8 + 99 = 107 alarms, and only 8 are real. 8 ÷ 107 is about 7.5%. The tool did not change. The crashes just became rarer.',
    deeper: 'There is a quick way to do this with odds. Odds compare “yes” cases with “no” cases. In our 100 days, the odds of a bad day are 10 to 90, or 1 to 9. The alarm is 8 times as likely to ring on a bad day, because 0.8 ÷ 0.1 = 8. Multiply the first number by 8 and the odds become 8 to 9. That is 8 bad days in every 17 alarms, as before.\n\nWhat if a second alarm rings? You may multiply again, but only if it brings new evidence. Suppose both alarms read the same price data in the same way. Then the second one adds almost nothing. Counting it again would make you far too sure. The two must make their mistakes separately. This has to be true on bad days and also on ordinary days.\n\nThe answer is only as good as the numbers you put in. Crashes are rare, so nobody knows the true prior exactly. Try a low guess and a high guess. If your decision changes, you are not as sure as you thought.',
    code: `# Chance of a crash on any day, before the alarm
prior = 0.01
# Share of days with a real alarm: 80% of crashes are caught
hits = prior * 0.8
# Share of days with a false alarm: 10% of ordinary days
false = (1-prior) * 0.1
print(f"Chance of a crash when the alarm rings: {hits/(hits+false):.2%}")`,
    trap: 'People hear “catches 80% of crashes” and think “80% chance of a crash”. Those are different questions. Always ask how many times it rang for nothing. Also, a likely win can still be a bad trade. The chance tells you nothing about the size of the loss.',
    realLife: 'You will see posts that say a signal “came before every big crash”. Ask how often the same signal appeared and nothing happened. The same thinking helps with medical tests, spam filters and bank fraud alerts. In each case, look for the false alarms before you decide how much to trust the warning.',
    recap: [
      '“How many crashes does it catch?” is not the same as “how many alarms are real?”',
      'Count real alarms and false alarms, then divide real by all.',
      'The rarer the event, the more of the alarms will be false.',
      'An alarm should change your chance. It should not make you certain.',
    ],
    scene: { kind: 'dots', labels: ['Not sorted yet', 'Bad day, alarm', 'Bad day, silent', 'Ordinary, alarm', 'Ordinary, silent'], frames: [
      { say: 'Here are 100 days. We do not know yet which ones are bad.', counts: [100, 0, 0, 0, 0] },
      { say: 'Ten are bad days. The alarm rings on 8 and misses 2.', counts: [90, 8, 2, 0, 0] },
      { say: 'Ninety are ordinary. The alarm still rings on 9 of them.', counts: [0, 8, 2, 9, 81] },
      { say: 'It rang 17 times: 8 real and 9 false. So about 47% were real.', counts: [0, 8, 2, 9, 81] },
    ] },
    quiz: [
      ['An alarm rang on 107 days. Only 8 of those were crashes. There were 10 crashes in all. The alarm rings today. Which sum gives the chance of a crash?', '8 ÷ 107', '8 ÷ 10', 'You know the alarm rang, so count only the 107 alarm days. 8 ÷ 10 tells you how many crashes the tool catches. That is a different question.'],
      ['Crashes become twice as common. The tool’s hit rate and false alarm rate stay the same. What happens to the share of alarms that are real?', 'It goes up', 'It stays the same', 'More of the alarms now come from real crashes. In the last example it would rise from about 7.5% to about 14%. The tool did not change, so “the same” is tempting, but the days did.'],
      ['There were 990 ordinary days, and the alarm rang on 99 of them. What is 99 ÷ 990?', 'The false alarm rate', 'The share of alarms that were false', 'The 990 are ordinary days, so this is the share of ordinary days with a mistaken alarm. For the share of alarms that were false, you would divide 99 by all 107 alarms.'],
    ],
    recall: 'Explain to a friend how a good alarm can be wrong most of the time. Use 100 days or a smoke alarm to help you.',
    reading: ['Bayes’ theorem', 'https://en.wikipedia.org/wiki/Bayes%27_theorem', 'Translate the two piles into conditional probability notation.'],
  },
  {
    id: 'quant-noise-budget', phase: 4, lines: [109], title: 'Skill or luck? Testing a result',
    hook: 'A trading rule wins 60 times out of 100. Pure guessing would win about 50. Has someone found a real skill, or just had a good run?',
    story: 'Your friend Arjun says he can call coin tosses. You toss a coin ten times and he gets eight right. You are amazed. Then his sister speaks up. He made the same claim to 20 friends last week, and he only told you about the good days. Now eight out of ten feels different. The score did not change. What you know about it did.',
    explain: [
      'Luck makes patterns. If enough people guess, someone will do very well with no skill at all. In trading this is a real danger, because a lucky rule looks exactly like a good one.',
      'So we ask a careful question. If there were no skill, how often would luck alone give a score this far from normal? If the answer is “quite often”, the score is weak evidence. If it is “almost never”, the score deserves a closer look.',
      'We also ask a second question. A score comes from a limited number of tries. How far could the true win rate be from what we saw? This lesson gives you a simple tool for each question.',
    ],
    words: [
      ['Null hypothesis', 'The dull explanation you test first. Here it is “this is only luck”.'],
      ['Hypothesis test', 'A check of how well the dull explanation fits what you saw.'],
      ['P-value', 'How often luck alone would give a result at least this extreme.'],
      ['Two-sided', 'Counting surprises in both directions, very high and very low.'],
      ['Confidence interval', 'A range of true values that fit reasonably well with what you saw.'],
      ['P-hacking', 'Trying many things and showing only the one that looks good.'],
      ['Fresh data', 'New results that you did not use when choosing the rule.'],
    ],
    steps: [
      ['Start with “it is only luck”', 'Before you count anything, write down the dull explanation. For Arjun it is this: each guess is right half the time, and one guess does not affect the next. This is the null hypothesis. You are not saying it is true. You are asking if his score would be strange in that world.'],
      ['Count how often luck does this', 'Ten tosses can turn out in 1,024 ways. In 45 of them he gets exactly 8 right. In 10 he gets 9, and in 1 he gets all 10. That makes 56 ways. So luck gives 8 or more about 5.5% of the time. That is roughly 1 person in 18.'],
      ['Count surprises on both sides', 'Two or fewer right would also have been a surprise. If either result would have made you curious, count both sides. That is 56 + 56 = 112 ways out of 1,024, or about 11%. This is the two-sided p-value. Decide on one side or two before you see the score, not after.'],
      ['Put a range around the score', 'A win rate of 60% from 100 tries is a rough guess. The true rate could be a bit lower or higher. A 95% confidence interval gives a range. The name describes the method. If you repeated the whole test many times, about 95% of the ranges would contain the true rate.'],
      ['Beware of many tries', 'Now test 20 friends who are all guessing. The chance that at least one gets 8 or more is about 68%. So a “gifted” friend will probably turn up. The same thing happens with trading rules. Test enough of them and one will look brilliant. Showing only that one is p-hacking.'],
      ['Protect yourself', 'Keep a list of everything you try: every rule, market and time period. When you share a result, share the number of tries too. Then save some fresh data that you never looked at. Test the winner on it once. Luck rarely repeats itself. A real skill has a better chance.'],
    ],
    lab: 'hacking', tryIt: 'Keep Seed at 42 and set Random strategies to 1. Write down the training hits and the later hits. Do the same for 10, 1000 and 10000. The best training score climbs from 54.5% to 62%, yet every strategy is a coin toss. With 10000, the winner scores only 37.5% later. Write the number of tries beside each score. How would the 62% look without it?',
    formula: 'rough 95% interval = observed rate ± 1.96 × √(rate × (1 − rate) / count)',
    formulaWords: 'Start with the win rate you saw, as a decimal. Multiply it by the losing rate, divide by the number of tries and take the square root. Multiply that by 1.96. Take the answer away from your win rate for the low end, and add it for the high end. The number 1.96 is what gives a 95% range.',
    walkthrough: [
      'The rule won 60 of 100 even bets. The rate is 0.6 and the losing rate is 0.4.',
      '0.6 × 0.4 = 0.24. Divide by 100 to get 0.0024.',
      'The square root of 0.0024 is about 0.049.',
      '1.96 × 0.049 is about 0.096, or 9.6 percentage points.',
      'Low end: 60% − 9.6% = 50.4%. High end: 60% + 9.6% = 69.6%.',
      'The exact two-sided p-value is about 0.057. Luck alone gives a score this far from 50 about 6 times in 100.',
    ],
    example: 'Now the rule wins 240 of 400. The rate is still 60%, but there are four times as many tries. The range shrinks by half, from 9.6 points to 4.8 points on each side. So it runs from 55.2% to 64.8%. The p-value falls to about 0.00007. The same win rate is much harder to explain by luck when it lasts longer.',
    deeper: 'Look again at 60 out of 100. The rough range starts at 50.4%, just above a fair coin. That hints at skill. But the exact p-value is 0.057, just above the common cut-off of 0.05. That says “not quite”. They disagree because the range uses a shortcut based on the bell curve. Near a cut-off, small differences in method can change the verdict. So do not treat 0.05 as a magic line.\n\nThe shortcut gets worse when you have few tries, or when the rate is near 0% or 100%. With 8 out of 10, it gives a top end above 100%, which makes no sense. A method called the Wilson interval is better in those cases.\n\nBoth tools assume each bet is separate. Real trades often are not. Five shares bought on the same day may all fall on the same news. They look like five results but act more like one. Then the true range is wider than your sum says. Costs matter too. A win rate can beat luck and still lose money after fees.',
    code: `from math import comb, sqrt
# 60 wins in 100 even bets
n, wins = 100, 60
p = wins/n
margin = 1.96*sqrt(p*(1-p)/n)
print("Rough 95% range:", round(p-margin, 3), "to", round(p+margin, 3))
# Count every score at least as far from half as ours
p_value = sum(comb(n,k) for k in range(n+1)
              if abs(2*k-n) >= abs(2*wins-n))/2**n
print("Two-sided p-value:", round(p_value, 3))`,
    trap: 'A p-value of 0.057 does not mean “there is a 5.7% chance that this is luck”. It starts by assuming that everything is luck. Then it tells you how often luck gives a score this extreme. To judge the chance of real skill, you also need to know how common skill is, as in the alarm lesson.',
    realLife: 'You will see adverts for trading courses and signals with a very high win rate. Ask three things. How many trades is that? How many other rules were tried first? What happened on trades made after the rule was chosen? If nobody can answer, you cannot tell skill from luck.',
    recap: [
      'First ask how often luck alone would do this.',
      'A p-value is about results in a world of pure luck. It is not the chance that you are wrong.',
      'Four times as many separate tries cut the range in half.',
      'The more things you try, the better the best one looks.',
      'Write down every try and keep fresh data for the final test.',
    ],
    scene: { kind: 'bars', labels: ['1 friend', '5 friends', '10 friends', '20 friends'], unit: '%', frames: [
      { say: 'One friend guesses ten tosses. The chance of 8 or more right is about 5.5%.', values: [5.5, 0, 0, 0] },
      { say: 'Ask five friends. The chance that at least one does it is about 25%.', values: [5.5, 24.5, 0, 0] },
      { say: 'With ten friends it is about 43%. Nobody has any skill.', values: [5.5, 24.5, 43, 0] },
      { say: 'With 20 friends it is about 68%. A lucky star will probably appear.', values: [5.5, 24.5, 43, 67.5] },
    ] },
    quiz: [
      ['You test if 60 wins in 100 could be luck. What do you assume while you do the sum?', 'The true win chance is 50%', 'The true win chance is 60%', 'You start from the dull explanation, which is a fair coin. Then you ask how often it gives a score like yours. The 60% is what you saw. It is not what you assume.'],
      ['You collect four times as many separate results. The win rate stays the same. What happens to the width of the range?', 'It halves', 'It becomes a quarter', 'The count sits under a square root, and √4 = 2. So the width is divided by 2. A quarter is tempting because you have four times the data.'],
      ['You see a losing streak and then decide to test for bad luck. A winning streak would have made you curious too. What should you count?', 'Surprises on both sides', 'Only the losing side', 'Either kind of streak would have caught your eye, so count both. Choosing the losing side after seeing it makes the result look rarer than it is.'],
    ],
    recall: 'A friend shows you a rule with a very small p-value. Explain what the dull explanation is. Then list what you would ask about how the rule was found.',
    reading: ['NIST: confidence limits', 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm', 'Extend the repeated-sampling idea to a mean.'],
  },
  {
    id: 'quant-market-slope', phase: 4, lines: [109], title: 'Correlation and regression',
    hook: 'Two funds always rise and fall on the same days. One of them moves twice as far. Which number would tell you that?',
    story: 'Sunita sells ice cream from a cart. She writes down the heat and her sales each day. Hot days are usually good days. She wants to know two things. How closely do sales follow the heat? And how many more cones should she pack for each extra degree? Then she sees that the cold drink stall is busy on the same days. Is her ice cream making people thirsty?',
    explain: [
      'Sunita has two different questions, so she needs two different numbers. Correlation tells her how closely sales and heat follow a straight line. Regression draws that line and tells her how steep it is.',
      'Traders ask the same questions about a fund and the market. Do they move together? If the market rises 1%, how far does the fund usually go? The answer helps you see how much of a gain came from the market itself.',
      'Her third question is the hard one. Ice cream does not make people buy cold drinks. Hot weather sells both. Neither correlation nor regression can tell you this. They show that two things move together. They do not show why.',
    ],
    words: [
      ['Correlation', 'A number from −1 to +1 that says how closely two things follow a straight line.'],
      ['Regression', 'A way to draw the line that fits a set of dots best.'],
      ['Slope', 'How much the line goes up or down when you move one step to the right.'],
      ['Beta', 'The slope when you compare a share or fund with a market index.'],
      ['Intercept', 'The height of the line where the bottom number is zero.'],
      ['Residual', 'The miss: the real value minus the value on the line.'],
      ['Covariance', 'The average of the two distances from average, multiplied together for each day.'],
    ],
    steps: [
      ['Put the right days together', 'Make one dot for each day. Heat goes across and sales go up. Both numbers must come from the same day. With shares, match the dates and the hours too. If the fund’s price is from noon and the index is from the close, you are comparing two different stretches of time.'],
      ['See if they lean the same way', 'For each day, ask how far the heat is from its average. Ask the same about sales. Multiply the two answers. If both are above average, the result is positive. If both are below, it is positive too. If they disagree, it is negative. The average of these results is the covariance.'],
      ['Turn it into a correlation', 'Covariance is hard to read, because its size depends on your units. Divide it by the spread of each list. Now the answer is always between −1 and +1. At +1, all the dots sit on a rising line. At −1, they sit on a falling line. Near 0, no straight line helps much.'],
      ['Draw the best line', 'Many lines could pass through the dots. Regression measures how far each dot is above or below a line. It squares these misses and adds them. The best line has the smallest total. Squaring stops misses above and below from cancelling. It also makes one big miss count a lot, so one odd day can pull the line.'],
      ['Read the slope and the intercept', 'A slope of 4 means about 4 more cones for each extra degree. For a fund, a beta of 2 means it tends to move 2% when the market moves 1%. The intercept is what the line says when the bottom number is zero. For a fund, that is its return on a day when the market is flat.'],
      ['Ask what else could explain it', 'Two things can move together for several reasons. The first may cause the second, or the second may cause the first. A third thing may push both, like the heat. Or it may be luck. Two banks may rise together because of the same news. Neither bank moved the other.'],
    ],
    lab: 'pairs', tryIt: 'This lab shows prices, and Pair ratio plays the part of the slope. Set Jump in A to 0 and keep Pair ratio at 1. Move Inspect day from 79 to 80. Both A and B rise, yet Gap grows from about 3.6 to 4.7. Moving together does not mean the gap must shrink. Now set Pair ratio to 0.5. Compare Gap on day 1 and day 70. It climbs from about 51 to 57, because half of B’s rise is left in. Go back to 1 and compare the same days. That climb is gone.',
    formula: 'slope = covariance(x, y) / variance(x); intercept = mean(y) − slope × mean(x); correlation = covariance(x, y) / (spread of x × spread of y)',
    formulaWords: 'x is the number across the bottom, such as heat. y is the number going up, such as sales. Variance is the average squared distance from the average, and spread is its square root. For the slope, divide the covariance by the variance of x. For the intercept, multiply the slope by the average x and take that away from the average y. For correlation, divide the covariance by both spreads.',
    walkthrough: [
      'Six days: 34°C and 72 cones, 31° and 45, 37° and 75, 34° and 48, 31° and 51, 37° and 69. The averages are 34° and 60 cones.',
      'Multiply the distances from average for each day: 0, 45, 45, 0, 27 and 27. They add up to 144. Divide by 6 days to get a covariance of 24.',
      'Heat is 0, −3, 3, 0, −3 and 3 from its average. The squares add up to 36. Divide by 6 to get a variance of 6.',
      'Slope: 24 ÷ 6 = 4 cones for each degree.',
      'Intercept: 60 − 4 × 34 = −76. The line is: cones = 4 × heat − 76.',
      'The spreads are √6 = 2.45° and √150 = 12.25 cones. Correlation: 24 ÷ (2.45 × 12.25) = 0.8.',
      'Check the first day. The line says 4 × 34 − 76 = 60 cones. She sold 72, so the residual is +12.',
    ],
    example: 'Now a market and a fund. On three days the market moves −1%, 0% and +1%. The fund moves −1%, +1% and +3%. Each time the market goes up by 1, the fund goes up by 2. So the slope is 2. On the flat day the fund made 1%, so the intercept is 1. All three dots sit on the line, so correlation is +1. Correlation says “perfectly in step”. Only the slope says “twice as far”.',
    code: `from statistics import mean
x, y = [-1,0,1], [-1,1,3]  # market %, fund %
# Add up (distance of a from average) x (distance of b from average)
def cross(a,b):
    return sum((i-mean(a))*(j-mean(b)) for i,j in zip(a,b))
b = cross(x,y)/cross(x,x)
print("Slope (beta):", b)
print("Intercept:", mean(y)-b*mean(x))
print("Correlation:", cross(x,y)/(cross(x,x)*cross(y,y))**0.5)`,
    trap: 'Do not compare price levels and call it a link. Two prices that both climb for a year will look closely tied, even if they have nothing to do with each other. Compare their returns for the same days. Even then, a strong correlation may come from shared news.',
    deeper: 'The two numbers are linked. Slope = correlation × (spread of y ÷ spread of x). For Sunita, 0.8 × (12.25 ÷ 2.45) = 0.8 × 5 = 4. So a fund can have a low correlation and a high slope if it is very jumpy. If every day had the same heat, the spread of x would be zero. You cannot divide by zero, so there would be no slope.\n\nThe line is only safe near the days you used. Sunita’s line says −76 cones at 0°C. Nobody can sell fewer than zero. She has only seen days from 31° to 37°, so the line knows nothing about a cold day.\n\nA straight line can also miss a clear pattern. Take x as −2, −1, 0, 1, 2 and y as its square: 4, 1, 0, 1, 4. You can work out y exactly from x. Yet the correlation is 0, because the left side falls and the right side rises. So draw the dots, and draw the residuals too. If they form a U shape, a straight line is the wrong tool.\n\nThe code adds up the products and does not divide by the number of days. The same division would appear above and below the line of the fraction, so it cancels.',
    realLife: 'Many finance sites show a number called beta beside a share. It is this slope, measured against an index. Check which index and which dates were used, because both change the answer. You will also see headlines that say one thing is “linked to” another. Ask what third thing could be pushing both.',
    recap: [
      'Correlation says how closely the dots follow a line.',
      'Slope says how far one moves when the other moves by one.',
      'The residual is what the line did not explain.',
      'Use returns from the same days, not price levels.',
      'Neither number proves a cause.',
    ],
    scene: { kind: 'scatter', x: 'Heat (°C)', y: 'Cones sold', points: [[34, 72], [31, 45], [37, 75], [34, 48], [31, 51], [37, 69]], frames: [
      { say: 'Each dot is one day. On the first day it was 34°C and she sold 72 cones.', show: 1 },
      { say: 'After six days, the hotter days tend to sit higher.', show: 6 },
      { say: 'A flat line at 60 cones ignores the heat. It misses each day by 9 to 15 cones.', show: 6, line: [60, 0] },
      { say: 'The best line rises 4 cones for each degree. Correlation is 0.8.', show: 6, line: [-76, 4] },
      { say: 'Two days at 34°C are still 12 cones off. The line cannot say why.', show: 6, line: [-76, 4] },
    ] },
    quiz: [
      ['You double every move the fund makes. The market’s moves stay the same. What doubles?', 'The slope', 'The correlation', 'The fund now goes twice as far for each market move, so the line is twice as steep. Correlation stays the same, because the dots follow a line just as closely as before.'],
      ['You can work out y exactly from x, but the dots form a U shape. Can the correlation be zero?', 'Yes', 'No, an exact link gives 1', 'Correlation only looks for a straight line. In an even U, the falling side cancels the rising side. An exact link feels like it should score 1, but that is true only for a rising straight line.'],
      ['A fund’s line has an intercept above zero. Does this prove the manager has skill?', 'No', 'Yes, the market is already taken out', 'Luck can lift the intercept. So can something else the fund owns that you left out of the sum. Taking out the market removes only one possible reason.'],
    ],
    recall: 'Use ice cream and hot days to explain the difference between correlation and slope. Then say why busy cold drink stalls do not prove that ice cream makes people thirsty.',
    reading: ['Penn State: simple linear regression', 'https://online.stat.psu.edu/stat501/lesson/1', 'Study fitted lines and what must be true before you trust them.'],
  },
]

export default chance
