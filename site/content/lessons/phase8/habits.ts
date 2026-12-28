import type { Lesson } from '../../model.ts'

const habits: Lesson[] = [
  {
    id: 'mastery-puzzle-bench', phase: 8, lines: [216],
    title: 'Interview puzzles, step by step',
    hook: 'You toss a coin until it lands heads twice in a row. Any two tosses are both heads 1 time in 4. So why is the average wait 6 tosses, not 4?',
    story: 'Meena waits at a bus stop. Each bus is red or blue, and both are equally likely. For fun, she will go home when two buses of the same colour come in a row. A red bus passes. She thinks, “What do I need to remember now?” Only the colour of the last bus. The buses before it no longer matter. That one thought makes the puzzle easy.',
    explain: [
      'Interviews for quant jobs often include small puzzles about chance. A quant uses maths and code to study markets. The interviewer wants to hear how you think. A clear path with a small slip can teach them more than a quick answer with no reason.',
      'Many of these puzzles look different but open with the same key. First, list the situations you can be in. Next, write one equation for each situation. Then solve them and check with a small case.',
      'Why does this work? A long wait has endless possible endings, so you cannot list them all. But you can be in only a few situations. Each one needs one short equation.',
    ],
    words: [
      ['State', 'The situation you are in now. It holds only what you must remember.'],
      ['Average wait', 'The mean number of tries if you played the game a huge number of times. It is also called the expected wait.'],
      ['Fair coin', 'A coin that lands heads half the time and tails half the time.'],
      ['Independent', 'One result does not change the chance of the next one.'],
      ['Small case', 'A tiny version of the puzzle that you can count by hand.'],
      ['Simulation', 'Letting a computer play the game many times and taking the average.'],
    ],
    steps: [
      ['Say the puzzle back', 'Repeat the question in your own words. Say what you assume. For Meena: “Each bus is red or blue with equal chance. One bus does not affect the next. I count every bus, including the last one.” This takes a few seconds. The interviewer can correct you early.'],
      ['List the situations', 'Ask, “What must I remember?” Meena has two situations. In the first, no bus has come yet. In the second, she has seen a bus and is waiting for the same colour again. Red or blue makes no difference, because both are equally likely. If two situations have the same future, join them into one.'],
      ['Write one equation for each', 'Let S be the average number of buses still to come after she has seen one. The next bus costs 1. Half the time it matches, and she is done. Half the time it does not. Then she has a new last colour, and she is back in S. So S = 1 + 0.5 × S.'],
      ['Solve it and say the answer', 'Take 0.5 × S away from both sides. You get 0.5 × S = 1, so S = 2. The first bus also counts, because it only sets the colour. The full average wait is 1 + 2 = 3 buses. Give the answer in a sentence, with its unit: “On average, she sees three buses.”'],
      ['Check with a small case', 'Two buses can come in four ways: red-red, red-blue, blue-red and blue-blue. Two of the four finish the game. So half the time she waits for exactly 2 buses, and half the time for more. An average of 3 fits.'],
      ['Keep talking when you are stuck', 'Do not go silent. Say what you know and what blocks you. Try a smaller version aloud. If your check fails, say so and look at your list again. A missing situation is a common cause.'],
    ],
    lab: 'random', tryIt: 'Look at Chart A and Chart B. Find the longest climb that looks too neat. Type it in the box “What feature guides your guess?”. Then press A is real or B is real. Read the answer, press Next pair and do five in all. Now two puzzles. First, a person who only guesses gets all five right 1 time in 32, because 2 × 2 × 2 × 2 × 2 = 32. Did you beat luck? Second, each chart has 60 points, so it has 59 steps. How many pairs of neighbouring steps are there? There are 58, because each middle step belongs to two pairs. Cut the steps into separate pairs and you get only 29. More places to look means more chances for a neat run by luck.',
    formula: 'For two heads in a row: A = 1 + 0.5A + 0.5B and B = 1 + 0.5A',
    formulaWords: 'A is the average number of tosses left when you have no head to build on. B is the average number left when the last toss was heads. The 1 is the toss you are about to make. Each 0.5 is the chance of moving to the next situation. When you finish, nothing is left, so that part adds 0.',
    walkthrough: [
      'Full puzzle: toss until two heads come in a row. You start in A, with no head to build on.',
      'From A you toss once. Tails keeps you in A. Heads takes you to B. So A = 1 + 0.5A + 0.5B.',
      'From B you toss once. Heads ends the game. Tails sends you back to A. So B = 1 + 0.5A.',
      'Take 0.5A from both sides of the first line: 0.5A = 1 + 0.5B. Double it: A = 2 + B.',
      'Put in B: A = 2 + 1 + 0.5A = 3 + 0.5A. So 0.5A = 3 and A = 6 tosses.',
      'Then B = 1 + 0.5 × 6 = 4. Put both back in the first line: 1 + 3 + 2 = 6. It fits.',
      'Small case: three tosses can land in 8 ways. Only HHH, HHT and THH have two heads in a row. In 5 of 8 cases you are still waiting, so the average must be above 3.',
    ],
    example: 'Here is a puzzle with a choice. You roll a die and win that many rupees. You may roll once more, but then you must take the second roll. What is the game worth? Start from the end. One roll is worth (1 + 2 + 3 + 4 + 5 + 6) ÷ 6 = ₹3.50 on average. So roll again after 1, 2 or 3, and keep 4, 5 or 6. The game is worth (3 × 3.50 + 4 + 5 + 6) ÷ 6 = 25.50 ÷ 6 = ₹4.25. Now a small case: a die with only 1 and 2. A single roll is worth ₹1.50. Keep a 2 and roll again after a 1. That gives (1.50 + 2) ÷ 2 = ₹1.75.',
    deeper: 'Change one letter and the answer changes. Now wait for heads, then tails. From B, tails ends the game. But heads does not send you back. You still have one head to build on. So B = 1 + 0.5B, which gives B = 2. The first equation is the same as before, so A = 2 + B = 4 tosses.\n\nBoth patterns have a chance of 1 in 4 in any two chosen tosses. So why is one wait longer? Three heads in a row hold “heads, heads” twice, because the middle head is shared. These wins come in bunches, so the gaps between bunches are longer. “Heads, tails” can never overlap with itself.\n\nWhat if the coin is not fair? Let p be the chance of heads, above zero. Then A = 1/p + B and B = 1 + (1 − p) × A. Together they give A = (1 + p) ÷ p². Test it. With p = 0.5, you get 1.5 ÷ 0.25 = 6. With p = 1, every toss is heads and you get 2, as you should. As p gets close to 0, the wait grows without limit.\n\nThe code below plays each game 5,000 times. It gives about 6.03 and 4.04, not exactly 6 and 4. A limited number of games always leaves some luck in the average.',
    code: `from random import Random
coin = Random(19)

def wait(pattern):
    last, n = "", 0
    while last != pattern:
        # Remember only the last two tosses
        last = (last + coin.choice("HT"))[-2:]
        n += 1
    return n

for pattern in ("HH", "HT"):
    print("Average tosses until", pattern, "=", sum(wait(pattern) for _ in range(5000))/5000)`,
    trap: 'You say, “The chance is 1 in 4, so the wait is 4.” That short cut works when each try is separate, like one roll of a die. Here the tries share tosses. If you really used separate pairs, you would need 4 pairs on average, and that is 8 tosses. First ask if the tries overlap.',
    realLife: 'The habit is useful outside interviews too. A trading program also has situations: no shares, order sent, shares held. Someone must write what happens next from each one. If a situation is missing from the list, the program does not know what to do.',
    recap: [
      'Ask what you must remember. That gives you the situations.',
      'Write one equation for each, and count the next step as 1.',
      'Two heads in a row take 6 tosses on average. Heads then tails takes 4.',
      'Check with a case small enough to count by hand.',
      'Say your steps aloud, even when you are stuck.',
    ],
    scene: { kind: 'flow', nodes: ['No head yet', 'One head', 'Two heads'], frames: [
      { say: 'You start with no head. On average, 6 tosses are left.', at: 0 },
      { say: 'Toss 1 is tails. You stay here, and the average left is still 6.', at: 0 },
      { say: 'Toss 2 is heads. You move ahead. Now 4 are left on average.', at: 1 },
      { say: 'Toss 3 is tails. Your head is wasted, and you are back at 6.', at: 0 },
      { say: 'Toss 4 is heads. You are one step away again.', at: 1 },
      { say: 'Toss 5 is heads. Two in a row, so the game ends after 5 tosses.', at: 2 },
    ] },
    quiz: [
      ['You need two heads in a row. You toss heads, then tails. Which situation are you in?', 'No head to build on', 'One head', 'The two heads must be next to each other, and tails broke the chain. You did toss one head, so “one head” is tempting. But it can no longer help you.'],
      ['Now you need heads, then tails. You toss heads, then heads. What do you still have?', 'One useful head', 'Nothing, so you start again', 'The second head can be the start of “heads, tails”. In the other puzzle a wrong toss sends you back to the start. Here it does not, so this wait is shorter.'],
      ['The true average is 6. Your 5,000 games gave 6.03. What is the most likely reason?', 'Luck in a limited number of games', 'The equations are wrong', 'Each set of 5,000 games gives a slightly different average. A gap this small is normal. A gap of 2 tosses would be a good reason to check your equations.'],
    ],
    recall: 'Solve the bus puzzle aloud, as if someone were listening. Name the situations, write the equation and check it with two buses. Then try three colours, all equally likely.',
    reading: ['Introduction to Probability', 'https://www.stat110.net/', 'Practise problems on chance and averages before you try to solve puzzles against a clock.'],
  },
  {
    id: 'mastery-research-renewal', phase: 8, lines: [211, 218],
    title: 'Keep learning and retest every year',
    hook: 'Your trading rule worked well when you tested it. That was two years ago. How would you know if it has quietly stopped working?',
    story: 'Suresh takes his scooter for a service every January. It feels fine, but the mechanic checks it against last year’s card. The brake pads were 4 mm thick then. Now they are 2 mm. Suresh felt no change, because they wore down a little each day. Only the card shows it. He does not buy a new scooter each year. He checks the old one against its record.',
    explain: [
      'A trading rule can wear out like a brake pad. Costs can rise. Other people may find the same idea and use it up. You may not notice, because one bad month looks much like another. So you need a written record and a fixed date to check it.',
      'Three habits help. Read research, so that you meet new ideas. Keep a journal, so that you remember what you really thought. Test your old rules again every year, so that you learn if they still work.',
      'These habits also protect you from yourself. A neat chart can win you over in a minute. A journal makes you slow down and ask, “What would prove this wrong?” You answer before you see the result, while you can still be fair.',
    ],
    words: [
      ['Research paper', 'A long article that explains an idea, how it was tested and what was found.'],
      ['Research journal', 'Your dated notebook of ideas, tests and results, including the failures.'],
      ['Rejection rule', 'A line you write before the test. It says what result will make you drop the idea.'],
      ['Snapshot', 'A saved copy of the data, exactly as it was on that day.'],
      ['Frozen rules', 'Rules you do not change while you test them.'],
      ['Benchmark', 'The simple choice you compare with, such as an index fund.'],
      ['Drag', 'The return you lose to fees, the spread and other trading costs.'],
      ['Drawdown', 'The fall from a high point to a later low point. The lab calls the largest one “Worst drop”.'],
    ],
    steps: [
      ['Pick one paper', 'Three places to look are AQR Research, Man Group Insights and Two Sigma Insights. Take turns between them, so that you do not hear only one view. Choose one paper that fits your path. Write down the author, the date and the link. Also ask who paid for the work, and what they gain if you believe it.'],
      ['Explain it without the chart', 'Close the paper and tell the idea to a friend. Who takes a risk here? Who might be paying them for it, and why? If the idea is so good, why has everyone not used it up already? If you cannot answer, you know the chart but not the idea. Read it again.'],
      ['Fill one page before you test', 'List the shares you will test and the date each fact became public. Say how many days ahead you want to predict. Name the benchmark and the costs. Write your rejection rule. Last, write how many versions you have already tried. After many tries, one can look good by luck.'],
      ['Copy first, change later', 'First, try to get the paper’s own result with its own rules and dates. This shows that you understood it. Then try it on Indian shares as a separate test, with its own page. Record results that failed. Also record data you could not get.'],
      ['Yearly check, part one: repeat the past', 'Each year, save the old report. Then run the same rules on the old snapshot. You should get the same numbers as before. If you do not, look for a change in the data, the code or the settings. Do not blame the market. Nothing that happens today can change a saved file.'],
      ['Yearly check, part two: add the new year', 'Now add the new year and change nothing else. Compare the return after costs with the benchmark. Then look at costs and drawdown. Look at turnover, which is how much you bought and sold. Look at exposure too, which is how much of your money was in the market. These help you see why the result changed.'],
      ['Decide, then write it down', 'Use the rejection rule you wrote earlier. You may keep the rule, stop it or say “not enough evidence yet”. If you want to change it, call the new one version 2. Test it on days that come after the change. Keep version 1 in the journal, even if it failed. Then set the date of the next check.'],
    ],
    lab: 'backtest', build: 'ma', tryIt: 'Set Strategy to Moving averages and Daily data to Changing regimes. Use Fees 5, Slippage 3 and Seed 42. This lab shows results at once. With a real idea, write your rejection rule first. Here, use this one: “I reject the rule if its Net return is below Buy & hold in the Out column.” Out is the last 30% of the days. Net return there is −27.9% and Buy & hold is −18.9%, so the rule fails. Closed trades are 11 and 5. The lab warns that fewer than 10 is too few to judge. So write “failed my test, weak evidence”. Now change Fees to 50. Out drops to −31.4%, with the same 5 trades. Put Fees back to 5. The first numbers must return exactly. That is part one of your yearly check. Write all this on one page, with the date of your next check.',
    formula: 'Net active return = strategy return before costs − drag − benchmark return after its own costs',
    formulaWords: 'Start with what your rule earned before costs. Subtract what trading cost you. Then subtract what the simple choice earned after its own costs. If the answer is above zero, you beat the simple choice. If it is below zero, the simple choice did better. Use the same dates and a similar level of risk for both.',
    walkthrough: [
      'Here is a made-up year. You start with ₹1,00,000. Your rule earns 9% before costs, which is ₹9,000.',
      'You had guessed a drag of 0.5%, which is ₹500. That would leave ₹8,500.',
      'An index fund earns 8% after its costs, which is ₹8,000. So you seem to be ₹500 ahead, or +0.5%.',
      'At the yearly check, you add up the real costs. They are 1.4%, or ₹1,400. You really keep ₹7,600.',
      'Now 7,600 − 8,000 = −₹400. In percent, 9 − 1.4 − 8 = −0.4%. You are behind.',
      'The costs were 1.4 − 0.5 = 0.9 percentage points higher than your guess. Write that down. Do not delete the year.',
    ],
    example: 'Now check two years together, again with made-up numbers. Your rule gains 20% in year one and loses 20% in year two. The benchmark stays flat. The average gain is (20 − 20) ÷ 2 = 0%, so you seem to be level. Now follow the money. ₹1,00,000 grows to ₹1,20,000. Then 20% of ₹1,20,000 is ₹24,000, so you end with ₹96,000. You are ₹4,000 behind. Over many years, always compare the final money.',
    deeper: 'You can do the last sum in one line. Multiply the growth of your rule for each year. Then divide by the growth of the benchmark. Here it is (1.2 × 0.8) ÷ (1 × 1) = 0.96. That is 4% less money than the benchmark. This number is called relative wealth. Above 1 means you are ahead.\n\nHow much can one new year teach you? Often very little. If your rule traded five times, you have about five results. If all five were bank shares in the same week, you have even less, because they moved together. When the evidence is thin, write “not clear yet”.\n\nWhat does it prove if you match a paper’s result? It shows that you copied the method well. It says nothing sure about the future, because the authors had already seen those years. The days after the paper came out are a fairer test.',
    trap: 'Each January, you try ten new settings and keep the one that won last year. It feels like care, but it is a contest that luck can win. A yearly check asks one question: does the same rule still work? If you change a setting, that is version 2, and it needs new days for its test.',
    realLife: 'Investment firms publish articles with smooth charts, and people share them online. Next time you see one, look for three things. Which years does it cover? Are costs included? What is it compared with? If you ever apply for a research job, a journal with dates and failures shows how you work.',
    recap: [
      'Say the idea without the chart before you trust it.',
      'Write what would make you drop it before you test.',
      'Each year, repeat the old test first, then add the new year.',
      'A changed rule is a new version and needs new days.',
      'Keep the failures. They are part of the record.',
    ],
    scene: { kind: 'windows', cells: 10, frames: [
      { say: 'Each block is one year. You build a rule on years 1 to 6 and test it on year 7.', train: [0, 6], test: [6, 7] },
      { say: 'A year passes. The rule stays frozen, and you test it on year 8.', train: [0, 6], test: [7, 8] },
      { say: 'Year 9 is bad. You still test the same rule, and you keep the result.', train: [0, 6], test: [8, 9] },
      { say: 'You change the rule. Version 2 has now learned from years 1 to 9, so it must wait for year 10.', train: [0, 9], test: [9, 10] },
    ] },
    quiz: [
      ['What should be in your journal before you see any result?', 'What would make you reject the idea', 'The setting that gave the best result', 'If you decide first, you cannot make excuses later. The best setting feels useful to note. But you can know it only after you have seen the results.'],
      ['You run last year’s test again on the same saved data. The numbers are different. What do you check first?', 'The data file, the code and the settings', 'Whether the market has changed', 'The market does change, so that answer sounds wise. But new prices cannot change an old saved file. Something in your own work must be different.'],
      ['A bad year gave you an idea for a better rule. Where should you test it?', 'On new days that come later', 'On that same bad year', 'You built the change to fix that year, so of course it looks good there. Only days that you have not seen can give it a fair test.'],
    ],
    recall: 'Write one journal page for any trading idea. Could a friend who doubts you repeat the test and see why you would reject it? Add whatever is missing.',
    reading: ['AQR Research Library', 'https://www.aqr.com/Insights/Research', 'Choose one question. Then see how Man Group and Two Sigma look at the same subject, and what each one assumes.'],
  },
]

export default habits
