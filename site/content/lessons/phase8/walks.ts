import type { Lesson } from '../../model.ts'

const walks: Lesson[] = [
  {
    id: 'mastery-brownian-clock', phase: 8, lines: [211, 216],
    title: 'Quant careers: Brownian motion',
    hook: 'A share usually moves about 2% in a day. Cut that day into four equal parts. Is the usual move in each part 0.5%? No. It is about 1%.',
    story: 'An ant stands on a huge chessboard. It moves along one row. Before each step, it tosses a coin. Heads means one square right. Tails means one square left. You leave for a cup of tea. When you return, the ant has taken 100 steps. Is it 100 squares away? Almost surely not. Many steps cancelled out. It is usually about 10 squares from where it began.',
    explain: [
      'A path built from random steps is called a random walk. Now make the steps smaller and smaller, and take them faster and faster. In the end you get a jagged line with no gaps in it. That limit is called Brownian motion.',
      'Why do quants care? Prices also wander up and down in small moves. Brownian motion gives a simple model of that wandering. Many option formulas start from it.',
      'The main idea is a clock rule. Wait four times as long and the usual distance only doubles. It does not grow four times, because some steps undo others. We will prove this with four coin tosses.',
      'A quant career is one of the paths you can pick in this phase. If you pick it, practise saying each idea in three ways: in words, as a formula and as a short program.',
    ],
    words: [
      ['Random walk', 'A path where each new step is decided by chance.'],
      ['Brownian motion', 'What a random walk becomes when its steps are tiny and very many. It is written W.'],
      ['Variance', 'The average of the squared distances from the middle.'],
      ['Standard deviation', 'The square root of the variance. It is a measure of the usual distance.'],
      ['Independent', 'One result tells you nothing about the other, like two separate coin tosses.'],
      ['Increment', 'The change over one stretch of time, such as from noon to 1 pm.'],
      ['Drift', 'The steady push in a price, apart from the random moves.'],
      ['Volatility', 'How much a price tends to swing, often given for one year.'],
    ],
    steps: [
      ['Toss the coin once', 'The ant ends at +1 or −1. The two cancel, so the average place is 0. That does not mean the ant stays still. To measure distance, square each place first. Squares are never negative, so they cannot cancel. Both squares are 1. The average square, or variance, is 1.'],
      ['Toss it twice', 'There are four equal paths. They end at +2, 0, 0 and −2. The squares are 4, 0, 0 and 4. Their average is 8 ÷ 4 = 2. So two steps give a variance of 2. Each new toss adds 1 more. This works because the tosses are independent.'],
      ['Take the square root', 'After four steps, the variance is 4. But 4 is in squared squares, which is hard to picture. Take the square root to return to plain squares. The usual distance is √4 = 2. After 100 steps it is √100 = 10. Variance grows with time. Distance grows with the square root of time.'],
      ['Shrink the steps', 'Now cut one unit of time into four parts. How big should each step be? We want the total variance to stay 1. So each part gets a variance of 1/4. The step size is √(1/4) = 1/2. The time is a quarter as long, but the step is half as big.'],
      ['Keep going to the limit', 'Cut time into 100 parts, then a million. The step size shrinks each time, but the total variance stays 1. The sum of so many small tosses takes the shape of a bell curve. The path has no gaps or jumps. This is standard Brownian motion.'],
      ['Turn it into a price', 'A share price cannot go below zero, so we use percentage moves. Add a steady drift and random percentage shocks. This is called geometric Brownian motion. It is a tool for thinking. Real prices can jump, and their swings can grow or shrink. News on one day can also affect the next.'],
    ],
    lab: 'paths', tryIt: 'Set Win chance % to 50, Win (R) to 1, Loss (R) to 1 and Risk per R % to 1. Set Trades to 40 and leave Seed at 42. Press Run 1,000 paths. Move Rank by final equity to 160 and read Selected. It is about 94. At rank 840 it is about 106. The gap is about 12. Now set Trades to 160 and run again. The same two ranks give about 88 and 112. The gap is about 24. Four times the trades gave twice the gap. Within one run, the rules stay fixed and only the luck differs. This picture fits the clock rule, but it does not prove that the paths are Brownian. Other random rules can make a similar fan.',
    formula: 'Brownian increment = √dt × Z. Shock scale = annual volatility × √(dt in years).',
    formulaWords: 'dt is a small stretch of time. Z is a random draw from the standard bell curve, with average 0 and standard deviation 1. Multiply the draw by the square root of the time. That gives one random move, with average 0 and variance dt. For a share, take its usual yearly swing. Multiply it by the square root of the time, counted in years.',
    walkthrough: [
      'Four tosses make 2 × 2 × 2 × 2 = 16 equal paths.',
      'One path ends at +4 and one at −4. Their squares add to 16 + 16 = 32.',
      'Four paths end at +2 and four at −2. Their squares add to 8 × 4 = 32.',
      'The other six paths end at 0. They add nothing.',
      'The average square is (32 + 32) ÷ 16 = 4. The usual distance is √4 = 2.',
      'Now check the 2% day. Each quarter has a move of 2% × √(1/4) = 1%. Four of them give √(4 × 1²) = 2%.',
    ],
    example: 'A share has a yearly volatility of 20%. Three months is 0.25 of a year. Its shock scale is 0.20 × √0.25 = 0.10, or 10%. Now join four such quarters. Do not add 10% four times. Add the variances: 4 × 0.10² = 0.04. The square root is 0.20. You are back at 20%, not 40%.',
    deeper: 'Why do variances add? Take two moves, X and Y, that each average 0. Square their sum and you get X² + Y² + 2XY. The average of XY is called the covariance here. It shows if the two moves lean the same way. For independent moves it is 0, so the last part goes away. If moves tend to repeat, it is above 0. Then the spread grows faster than our rule says.\n\nStandard Brownian motion has four rules. It starts at 0. Its path has no jumps. Moves over separate stretches of time are independent. A move over a stretch of length dt follows a bell curve with average 0 and variance dt.\n\nHere is a favourite interview trap. The moves are independent, but the places are not. Let s be an early time and t a later one. W(t) is W(s) plus a fresh move. So the later place contains the earlier one. Their covariance is s, the time they share. For W(1) and W(2), it is 1.\n\nThe code below cuts one unit of time into four. Each step is √0.25 = 0.5 times a bell curve draw. The number 8 fixes the luck, so you see the same path each time.',
    code: `from random import Random
from math import sqrt
rng = Random(8)  # fixes the luck
w = 0
for step in range(4):
    w += sqrt(.25)*rng.gauss(0, 1)  # each step covers a quarter of the time
    print("Step", step+1, "W =", round(w, 4))`,
    trap: 'Beginners multiply a daily swing by the number of days. Use the square root of the number of days instead. But remember that this rule belongs to the model. If prices jump or volatility changes, even a risk estimate for a few days can be badly wrong.',
    realLife: 'Risk teams use the square root rule to turn a yearly swing into a daily one. Interviewers may ask you to show why it works. The roadmap names two books for this path. One is Shreve’s Stochastic Calculus for Finance. The other is Zhou’s A Practical Guide to Quantitative Finance Interviews.',
    recap: [
      'Random steps partly cancel, so the ant does not get as far as you expect.',
      'Variance grows with time. The usual distance grows with its square root.',
      'Four times the time gives twice the spread.',
      'Moves over separate times are independent. Places on the path are not.',
      'Real prices can break the model with jumps and changing swings.',
    ],
    scene: { kind: 'line', series: [
      ['If every step went right', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]],
      ['Usual distance', [0, 1, 1.41, 1.73, 2, 2.24, 2.45, 2.65, 2.83, 3, 3.16, 3.32, 3.46, 3.61, 3.74, 3.87, 4]],
    ], frames: [
      { say: 'After 1 step, the ant is always 1 square away.', to: 2 },
      { say: 'After 4 steps, the usual distance is 2 squares, not 4.', to: 5 },
      { say: 'After 9 steps, the usual distance is only 3 squares.', to: 10 },
      { say: 'After 16 steps it is 4. Four times the steps gave twice the distance.', to: 17, levels: [['After 4 steps', 2], ['After 16 steps', 4]] },
    ] },
    quiz: [
      ['You make each time step a quarter as long. What happens to the usual size of one Brownian step?', 'It halves', 'It becomes a quarter', 'The variance becomes a quarter. The usual size is its square root, and √(1/4) = 1/2. It is tempting to shrink the size just like the time, but only the variance does that.'],
      ['Are W(1) and W(2) independent?', 'No, both contain the first stretch of time', 'Yes, because Brownian moves are independent', 'W(2) is W(1) plus a new move. So if W(1) is high, W(2) is likely to be high too. The moves are independent, but these are places, not moves.'],
      ['For standard Brownian motion, which one doubles when the time doubles?', 'The variance of the move', 'The standard deviation of the move', 'The variance equals the time that has passed. The standard deviation is its square root, so it grows only about 1.41 times. Both measure spread, so they are easy to mix up.'],
    ],
    recall: 'Use an ant and four coin tosses to show a friend why four steps usually take it only two squares away. Work it out. Do not just quote the rule.',
    reading: ['Brownian motion', 'https://en.wikipedia.org/wiki/Brownian_motion', 'See how a random walk turns into Brownian motion, and what the model takes for granted.'],
  },
  {
    id: 'mastery-ito-correction', phase: 8, lines: [216],
    title: 'Itô’s lemma: the extra term',
    hook: 'A price goes up 10%. Then it goes down 10%. You are not back where you began. That small gap leads to one of the most famous ideas in finance maths.',
    story: 'A shop sells a pressure cooker for ₹1,000. Before a festival, the owner raises the price by 10%. The new tag says ₹1,100. Then he puts up a big sign: “10% off”. You pay ₹990. The owner thought he would get his old price back. But 10% of ₹1,100 is ₹110, not ₹100. He is ₹10 short on every cooker.',
    explain: [
      'The rise was 10% of a small number. The fall was 10% of a bigger number. So the fall took away more than the rise added. The same thing happens to a share that swings up and down.',
      'The gap is small, but it does not go away. A share that swings all year loses a little to each pair of swings. So its usual growth is lower than its average return suggests.',
      'Itô’s lemma is the rule that keeps track of this gap. A lemma is a small proven result that helps you prove bigger ones. This one tells you how a value changes when it depends on something that moves at random. Normal school calculus leaves out one term. Itô’s lemma puts it back.',
    ],
    words: [
      ['Itô’s lemma', 'A rule for how a value changes when it depends on something random.'],
      ['Drift (μ)', 'The average growth rate of the share. The sign is the Greek letter mu.'],
      ['Volatility (σ)', 'How much the share tends to swing in a year. The sign is the Greek letter sigma.'],
      ['Log (ln)', 'A function that turns multiplying into adding. This makes growth easier to add up.'],
      ['Slope', 'How steep a curve is at one point.'],
      ['Curvature', 'How much a curve bends. A straight line has none.'],
      ['Median', 'The middle result. Half the results are above it and half are below.'],
    ],
    steps: [
      ['Find the size of the gap', 'You lost ₹10 out of ₹1,000, which is 1%. Now square the move: 0.10 × 0.10 = 0.01. That is also 1%. This is no accident. Going up by x and down by x multiplies your price by (1 + x)(1 − x). That equals 1 − x². The gap is the square of the move.'],
      ['Try other sizes', 'Swap the 10% for 20%. The price goes from ₹1,000 to ₹1,200 and then to ₹960. You lost 4%, and 0.20² = 0.04. The move doubled, but the loss became four times as big. Big swings hurt far more than small ones. The order does not matter. Fall first and rise later, and you get the same ₹960.'],
      ['Share the gap between two moves', 'The 1% gap came from two moves, one up and one down. So each move cost about half of it. That is about 0.5%, or half of 0.10². Remember this half. It will come back as σ²/2 in the formula.'],
      ['Make the moves tiny', 'Will the gap vanish if the moves are small? Take a yearly swing of 20%. Cut the year into 100 parts. By the square root rule, each move is 20% ÷ 10 = 2%. Its square is 0.0004. There are 100 of them, so they add up to 0.04. Now use 10,000 parts. Each move is 0.2%. The squares still add up to 0.04.'],
      ['Compare with a smooth path', 'Now take a path with no luck in it. It rises 20% in equal small parts. With 100 parts, each part is 0.2%. The squares add up to 0.0004. With 10,000 parts, they add up to only 0.000004. They fade away. That is why school calculus can ignore squares. A random path does not let you.'],
      ['Put the term back', 'Half of 0.04 is 0.02, or 2% a year. This is the extra term. Say a share’s average growth rate is 8%. Its expected log growth is 8% − 2% = 6%. The log curve bends down, so the extra term is taken away. For a curve that bends up, it would be added.'],
    ],
    lab: 'kelly', tryIt: 'Set Win chance to 50% and Win profit to 1×. Set Fraction bet to 10%. Each bet now moves your money up or down by 10%, like the shop. Mean per bet is 0%, but Compound per bet is about −0.5%. That is half of 0.10². Now set Fraction bet to 20%. Compound per bet drops to about −2%. Next, set Win chance to 60%, so the odds are good. At a fraction of 20%, the mean is 4% and the compound is about 2%. At 60%, the mean is 12%, but the compound is about −8%. The lab uses separate bets, so it shows the same idea. It does not prove Itô’s lemma.',
    formula: 'd ln(S) = (μ − σ²/2) dt + σ dW',
    formulaWords: 'S is the share price. d means “a tiny change in”. So the left side is a tiny change in the log of the price. On the right, dt is a tiny bit of time. μ is the average growth rate and σ is the volatility. dW is a tiny random move with average 0. In words: log growth is the average growth, minus half the squared volatility, plus luck.',
    walkthrough: [
      'The shop: 1,000 × 1.10 = ₹1,100. Then 1,100 × 0.90 = ₹990. The loss is 1%, and 0.10² = 1%.',
      'Now a share at ₹100, with μ = 0.08 and σ = 0.20 for one year.',
      'The extra term is 0.20² ÷ 2 = 0.04 ÷ 2 = 0.02.',
      'Expected log growth is 0.08 − 0.02 = 0.06.',
      'The middle price after a year is 100 × e^0.06 = ₹106.18. Here e is about 2.718.',
      'The average price after a year is 100 × e^0.08 = ₹108.33. A few big winners pull it above the middle.',
    ],
    example: 'Keep the 8% average growth rate, but let the share swing by 40% a year. The extra term is 0.40² ÷ 2 = 0.08. Expected log growth is 0.08 − 0.08 = 0. The average price after a year is still ₹108.33. But the middle price is only ₹100. Half of all paths end below where they started.',
    deeper: 'Where does the average go? Toss a fair coin twice, with moves of 10%. From ₹1,000 you end at ₹1,210, ₹990, ₹990 or ₹810. The average is exactly ₹1,000. Yet three of the four results are below it. The average is kept up by one lucky path.\n\nHere is the general rule. Let X be something random with dX = a dt + b dW. Here a is its drift and b is its swing. Let f be any smooth function of time and X. Then df = (f_t + a f_x + ½ b² f_xx) dt + b f_x dW. The small letters tell you what to measure. f_t is how fast f changes with time. f_x is its slope as X changes. f_xx is its curvature. The part ½ b² f_xx is the extra term.\n\nNow use it on the log. For a share, dS = μS dt + σS dW. So a = μS and b = σS. The slope of ln(S) is 1/S. Its curvature is −1/S², because the curve bends down. The slope part gives μS × 1/S = μ. The extra term gives ½ × σ²S² × (−1/S²) = −σ²/2. All the S terms cancel. What is left is our formula.\n\nBooks often write (dW)² = dt. Read it with care. One squared move is still random. But add up a huge number of tiny squared moves, and the total settles at the time that has passed.',
    trap: 'People mix up two things. One is the average of the log price. The other is the log of the average price. In our example, the first grows by 0.06 and the second by 0.08. If you use the school chain rule and drop the squares, you lose the 0.02 between them.',
    realLife: 'Look at a fund’s yearly returns. The simple average is higher than the growth you really got, unless every year was the same. This lesson tells you why. In a quant interview, you may be asked for the change in ln(S). Start with the shop, then write the formula. It shows that you know the reason and not only the symbols.',
    recap: [
      'Up 10% and down 10% leaves you 1% short.',
      'The gap is the square of the move, so double the swing costs four times as much.',
      'On a random path, the squares add up and do not fade away.',
      'Itô’s lemma keeps them as an extra term: half of squared swing times curvature.',
      'For the log of a share price, the extra term is −σ²/2.',
    ],
    scene: { kind: 'bars', labels: ['Old price', 'After the rise', 'After the discount'], unit: '₹', frames: [
      { say: 'A pressure cooker costs ₹1,000.', values: [1000, 0, 0] },
      { say: 'The shop raises the price by 10%. That adds ₹100.', values: [1000, 1100, 0] },
      { say: 'Then it gives 10% off. That takes away ₹110, so you pay ₹990.', values: [1000, 1100, 990] },
      { say: 'With 20% up and 20% off, you pay ₹960. The gap is four times as big.', values: [1000, 1200, 960] },
    ] },
    quiz: [
      ['Volatility doubles and μ stays the same. What happens to the size of the extra term?', 'It becomes four times as big', 'It doubles', 'The term is σ²/2, so it follows the square of volatility. Going from 20% to 40% takes it from 0.02 to 0.08. Doubling feels natural, but it forgets the square.'],
      ['A value is always 3 times the share price. How big is its extra term?', 'Zero', 'Half the variance', 'A graph of 3 times the price is a straight line. It has no bend, so its curvature is zero. Half the variance is tempting because it appears in the log formula, but the log is a curve.'],
      ['Why does the log formula have a minus sign?', 'The log curve bends down', 'Random moves are negative on average', 'The curvature of the log is −1/S², which is below zero. The random moves have an average of exactly 0. The minus sign makes it look as if luck is against you, but it comes from the bend.'],
    ],
    recall: 'Use the shop to explain why up 10% and down 10% does not bring you back. Then say why this gap is still there when the moves are tiny.',
    reading: ['Itô’s lemma', 'https://en.wikipedia.org/wiki/It%C3%B4%27s_lemma', 'Try the rule on other functions and compare the extra term in each one.'],
  },
]

export default walks
