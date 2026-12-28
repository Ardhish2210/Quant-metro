import type { Lesson } from '../../model.ts'

const pricing: Lesson[] = [
  {
    id: 'quant-two-branch-replication', phase: 7, lines: [169],
    title: 'Price an option with a simple tree',
    hook: 'Asha thinks a share will probably rise. Ravi thinks it will probably fall. Can both agree on the fair price of a call? Yes, and here is why.',
    story: 'A restaurant sells a plate of paneer curry for ₹250. You know the recipe. You buy the same paneer, tomatoes and spices, and cook the same plate at home for ₹180. Now you know what the dish costs to copy. If cooking took no effort, nobody would pay much more than ₹180 for it. We can price an option in the same way. We find its recipe and add up the ingredients.',
    explain: [
      'You already know that a call gives you the right to buy at a fixed price. You pay a premium for that right. But what is a fair premium? Guessing where the share will go is one way. This lesson shows a better one.',
      'We start with a tiny world. The share costs ₹100 today. At the end it can be ₹120 or ₹80, and nothing else. Draw this as one dot with two branches. It is called a binomial tree. “Binomial” just means there are two outcomes.',
      'Then we build a copy of the call from two ingredients: some shares and a loan. The copy pays the same as the call on both branches. Two things that always pay the same should cost the same. So the cost of the copy is the fair price of the call.',
    ],
    words: [
      ['Binomial tree', 'A drawing where the price can go to one of two values at each step.'],
      ['Branch', 'One of the possible paths in the tree, such as “the share goes up”.'],
      ['Payoff', 'What the option is worth on the last day, before you subtract the premium.'],
      ['Replicating portfolio', 'A mix of shares and a loan that pays the same as the option on every branch.'],
      ['Hedge ratio', 'The number of shares you need to copy one option.'],
      ['Arbitrage', 'Buying something cheap and selling its exact copy for more, with no risk left over.'],
    ],
    steps: [
      ['Write down what the call pays', 'The call lets you buy at ₹100. If the share ends at ₹120, that right is worth ₹20. If the share ends at ₹80, you would not use it, so it is worth ₹0. These two numbers, ₹20 and ₹0, are all we need to copy.'],
      ['Find the number of shares', 'Between the two branches, one share changes by 120 − 80 = ₹40. The call changes by only ₹20. That is half as much. So half a share swings by the same amount as the call. Real markets may not sell you half a share. Think of 50 shares for 100 calls.'],
      ['Find the size of the loan', 'Half a share is worth ₹60 at the top and ₹40 at the bottom. The call pays ₹20 and ₹0. The half share is ₹40 too high both times. So borrow ₹40 today and pay it back at the end. To keep things simple, this loan has no interest.'],
      ['Add up the cost', 'Half a share costs ₹50 today. The loan gives you ₹40 of that. You need only ₹10 of your own money. So the copy costs ₹10, and the fair price of the call is ₹10 too.'],
      ['See what happens at a wrong price', 'Say someone will pay ₹12 for the call. You sell it to them and build the copy for ₹10. You keep ₹2 now. At the end, your copy pays exactly what you owe. If the call costs only ₹7, do the reverse and keep ₹3. In this simple world, traders would keep doing this until the price reached ₹10.'],
      ['Notice what we never used', 'We never asked how likely the share is to rise. The copy works if it goes up. It also works if it goes down. So the chance cannot change what the copy costs. Do people’s views matter at all? Yes, but they show up in the share price. If everyone grew hopeful, the share might not cost ₹100 any more.'],
    ],
    lab: 'options', tryIt: 'Leave Leg 1 on Buy call, Strike 1 at 100 and Leg 2 on Off. The entry debit is 10.4506. Move Scenario spot to 120 and read the Expiry number under the chart. It is 9.55. Add the debit back and you get the payoff, 20. Now move the spot to 80. Expiry shows −10.45. Add the debit back and you get 0. These are our two branches. The debit is not exactly ₹10, because the lab uses interest and many possible prices.',
    formula: 'Shares per call = (up payoff − down payoff) ÷ (up price − down price). Loan = shares × down price − down payoff. Call price = shares × price today − loan. This loan has no interest.',
    formulaWords: 'First ask how much the call changes between the two branches. Divide that by how much the share changes. This is the number of shares. Next, take what those shares are worth on the down branch and subtract what the call pays there. This is the loan. Last, take the cost of the shares today and subtract the loan. What is left is the price of the call.',
    walkthrough: [
      'Shares: (20 − 0) ÷ (120 − 80) = 20 ÷ 40 = 0.5.',
      'Loan: 0.5 × 80 − 0 = ₹40.',
      'Cost today: 0.5 × 100 − 40 = 50 − 40 = ₹10.',
      'Check the up branch: 0.5 × 120 − 40 = 60 − 40 = ₹20. The call also pays ₹20.',
      'Check the down branch: 0.5 × 80 − 40 = 40 − 40 = ₹0. The call also pays ₹0.',
    ],
    example: 'Change the branches to ₹130 and ₹90. The ₹100 call now pays ₹30 or ₹0. The share changes by ₹40, so you need 30 ÷ 40 = 0.75 shares. They cost ₹75 today. On the down branch they are worth 0.75 × 90 = ₹67.50, so you borrow that much. The call is worth 75 − 67.50 = ₹7.50. The top pays more than before, but the call is cheaper. The branches are different, so the copy is different.',
    deeper: 'There is a shortcut. Call the up price divided by today’s price u. Here u = 1.2. The same number for the down price is d = 0.8. Let R be what ₹1 of safe money grows to. With no interest, R = 1. Now work out q = (R − d) ÷ (u − d) = 0.2 ÷ 0.4 = 0.5. The price is [q × up payoff + (1 − q) × down payoff] ÷ R. That is 0.5 × 20 + 0.5 × 0 = ₹10.\n\nThe number q looks like a chance, but it is not a forecast. It is the weight that makes the share grow, on average, only as fast as safe money. Traders call it a risk-neutral probability. For this to work, R must sit between d and u. If it did not, one of the two, share or loan, would always beat the other.\n\nInterest changes the price a little. Say safe money grows 5%, so R = 1.05. Then q = 0.25 ÷ 0.4 = 0.625. The call is worth 0.625 × 20 ÷ 1.05 = ₹11.90. You still need half a share, but the loan must grow to ₹40, so you borrow only ₹38.10.\n\nA real share has more than two possible prices. So people draw many small steps. They start at the last day and work back, one dot at a time. At each dot the number of shares changes, so the copy must be adjusted. This method also needs free trading and no dividends. If a third outcome is possible in one step, a share and a loan may not be able to copy the call exactly.',
    trap: 'You feel 70% sure the share will rise, so you say the call is worth 0.7 × 20 = ₹14. But you can build the same payoffs for ₹10. Do not put your own forecast in place of q. First ask what the copy costs.',
    realLife: 'People who price options for a job use trees like this, with many more steps. Trees are handy when an option can be used before the last day. The bank or trading firm that sells an option also uses the same idea. It often holds some shares to balance what it may owe you.',
    recap: [
      'Copy the option with shares and a loan. The cost of the copy is the fair price.',
      'Shares needed = change in the option ÷ change in the share.',
      'Our call needs half a share and a ₹40 loan, so it costs ₹10.',
      'The chance of a rise is not needed, because the copy works both ways.',
      'With more than two outcomes, use many small steps and adjust the copy.',
    ],
    scene: { kind: 'grid', rows: ['Today', 'Share at ₹120', 'Share at ₹80'], cols: ['Half share', 'Loan', 'Copy', 'Call'], frames: [
      { say: 'The call will pay ₹20 or ₹0. We do not know its price today.', cells: [[0, 0, 0, 0], [0, 0, 0, 20], [0, 0, 0, 0]] },
      { say: 'Buy half a share for ₹50. It will be worth ₹60 or ₹40.', cells: [[50, 0, 50, 0], [60, 0, 60, 20], [40, 0, 40, 0]] },
      { say: 'Borrow ₹40 now and pay it back later. The copy now pays ₹20 or ₹0.', cells: [[50, -40, 10, 0], [60, -40, 20, 20], [40, -40, 0, 0]] },
      { say: 'The copy costs ₹10 and always matches. So the call is worth ₹10.', cells: [[50, -40, 10, 10], [60, -40, 20, 20], [40, -40, 0, 0]] },
    ] },
    quiz: [
      ['Between the two branches, a call changes by ₹12 and the share changes by ₹40. How many shares copy one call?', '0.30', '0.60', 'Divide the call’s change by the share’s change: 12 ÷ 40 = 0.30. You get 0.60 if you divide by 20, which is the move from today to one branch. Always use the full gap between the branches.'],
      ['Why does the copy in this lesson borrow ₹40?', 'To cancel what the half share is worth on the down branch', 'To pay the premium of the call', 'At ₹80, half a share is still worth ₹40, but the call pays nothing. Paying back ₹40 brings the copy to zero. The premium is a tempting answer because it is also money, but the copy has no premium. It takes the place of the call.'],
      ['You now think the share has a 70% chance of rising. The share still costs ₹100 and the branches are the same. What does the copy cost?', 'Still ₹10', '₹14', 'Half a share still costs ₹50 and the loan is still ₹40. Nothing in the recipe changed. The answer ₹14 comes from 0.7 × 20. That is your average payoff, not the cost of making it.'],
    ],
    recall: 'Use the restaurant dish to explain how to price a call. Then tell a friend why you do not need to know the chance of the share going up.',
    reading: ['Binomial option model', 'https://en.wikipedia.org/wiki/Binomial_options_pricing_model', 'See how a tree with many steps is worked from the last day back to today.'],
  },
  {
    id: 'quant-black-scholes-benchmark', phase: 7, lines: [169],
    title: 'The Black–Scholes formula, piece by piece',
    hook: 'A share costs ₹100. The right to buy it at ₹100 costs ₹10.45. The right to sell it at ₹100 costs only ₹5.57. Why are they not the same?',
    story: 'You hold a ticket for a cricket match. It has two halves. One half says “You get a seat”. The other half says “You pay ₹100 at the gate”. The halves work only together. If seats outside sell for ₹70, you throw the ticket away. If they sell for ₹150, you use it. What is the ticket worth today? Value the seat you may get. Then subtract the money you may pay.',
    explain: [
      'A call is like that ticket. You may get a share. You may pay the strike. Both happen together, or neither happens. The Black–Scholes formula puts a value on each half and subtracts one from the other.',
      'Our tree had only two final prices. A real share can end at many prices. Black–Scholes is what you get when the tree has a huge number of tiny steps. The idea has not changed. You still copy the option with shares and a loan.',
      'Traders use the formula as a common measuring stick. It turns five inputs into one price. Then they can ask why the market’s price is different. The formula is for a European option, which can be used only on the last day.',
    ],
    words: [
      ['Spot (S)', 'The price of the share right now.'],
      ['Strike (K)', 'The fixed price written into the option.'],
      ['Time (T)', 'How long is left, counted in years. Three months is 0.25.'],
      ['Safe rate (r)', 'The yearly interest you could earn with almost no risk.'],
      ['Volatility (σ)', 'How much the share tends to swing in a year. The sign is the Greek letter sigma.'],
      ['Present value', 'What money you will pay or get later is worth today.'],
      ['N( )', 'A lookup on the bell curve. It turns a score into a number between 0 and 1.'],
    ],
    steps: [
      ['Bring the strike back to today', 'If you use the call, you pay ₹100 one year from now. You do not need ₹100 today. At 5% interest that is added all the time, ₹95.12 in a safe deposit grows to ₹100. So the payment is worth ₹95.12 today. This is its present value.'],
      ['Value the money you may pay', 'You pay only if you use the call. In the model, the chance of that is called N(d2). Here it is about 0.56. So the money you may pay is worth about 95.12 × 0.56 = ₹53.23 today. A more exact number for N(d2) gives this answer.'],
      ['Value the share you may get', 'A share costs ₹100 today. You get it only if you use the call. So multiply ₹100 by N(d1), which is about 0.637. The share you may get is worth ₹63.68. N(d1) also tells you how many shares you need to copy the call. That number is called delta.'],
      ['See why the two numbers differ', 'Why is N(d1) bigger than N(d2)? You take the share only when its price is high. So the share you get is worth more than a usual one. The payment is ₹100 every time. N(d2) counts only how often you use the call. N(d1) also counts how valuable the share is when you do.'],
      ['Subtract to get the call', 'The call is the share you may get minus the money you may pay. That is 63.68 − 53.23 = ₹10.45. If the share swings more, the good endings get better. The bad endings still pay zero. That is why higher volatility makes a call cost more. It helps a put for the same reason.'],
      ['Get the put from the call', 'Buy a call and sell a put with the same strike and date. You will end up paying ₹100 for the share, whatever happens. That is worth 100 − 95.12 = ₹4.88 today. So the call must cost ₹4.88 more than the put. This link is called put-call parity. It answers the question at the top.'],
    ],
    lab: 'options', tryIt: 'Leave Leg 1 on Buy call and both numbers at 100: Strike 1 and Scenario spot. Move Days remaining to 365. The current net value is 10.4506. Change Leg 1 to Buy put and it is 5.5735. Now guess which one gains if the share swings more. Move Volatility % from 20 to 30 and look. The put goes up to about 9.35. Change back to Buy call, and it is about 14.23. Both gained about 3.78. The lab always uses 5% interest.',
    formula: 'Call = S × N(d1) − K × exp(−rT) × N(d2). Put = call − S + K × exp(−rT). Here d1 = [ln(S ÷ K) + (r + σ² ÷ 2) × T] ÷ (σ × √T), and d2 = d1 − σ × √T.',
    formulaWords: 'S is the share price now and K is the strike. T is the time left in years. r is the safe rate and σ is the volatility, both for one year. The part exp(−rT) shrinks later money to its value today. So the first line says: the share you may get, minus the money you may pay. ln is a button on a calculator. ln(S ÷ K) is zero when the share price equals the strike, and grows as the share gets dearer. d1 and d2 are scores. N turns each score into a number between 0 and 1.',
    walkthrough: [
      'Inputs: S = 100, K = 100, r = 0.05, σ = 0.20 and T = 1.',
      'd1 = (0 + 0.05 + 0.02) ÷ 0.20 = 0.35. The 0.02 is 0.20 × 0.20 ÷ 2.',
      'd2 = 0.35 − 0.20 = 0.15.',
      'The share you may get: 100 × N(0.35) = 100 × 0.636831 = ₹63.6831.',
      'The money you may pay: 95.1229 × N(0.15) = 95.1229 × 0.559618 = ₹53.2325.',
      'Call: 63.6831 − 53.2325 = ₹10.4506, using unrounded numbers.',
      'Put: 10.4506 − 100 + 95.1229 = ₹5.5735.',
    ],
    example: 'Raise the strike to ₹110 and keep the rest. Now the share must climb before the call is worth using. N(d1) drops to about 0.450 and N(d2) to about 0.372. The share you may get is worth ₹44.96. The money you may pay is worth ₹38.92. The call costs 44.96 − 38.92 = ₹6.04. The put costs ₹10.68, because the right to sell at ₹110 is worth more. This time the put is dearer than the call.',
    deeper: 'What is N? Picture the bell curve, with most results near the middle and few far out. N of a score is the share of the curve below that score. N(0) is 0.5, because half lies below the middle. N(0.15) is a little more than half. In our case, d2 says how far the middle of the final prices sits above the strike. It counts this in steps of usual size.\n\nN(d2) is a chance inside the model only. In that world, every share grows on average at the safe rate. It is like q in the tree. So 56% is not a forecast that you will use the call. Your own view of the share’s growth is not one of the inputs, because the copy does not need it.\n\nThe formula makes big promises. Volatility and interest never change. Prices move smoothly and never jump. You can adjust the copy at every moment, for free. This version also has no dividends. Real markets break all of these. A share can open far lower after bad news. That is why a market price can differ from the model’s price, and the market is not always the one that is wrong.\n\nOn the last day, T is zero and the formula would divide by zero. Do not use it then. Just use what the option pays. For a call, that is the larger of zero and price minus strike.',
    code: `from math import exp, log, sqrt
from statistics import NormalDist
N = NormalDist().cdf                    # share of the bell curve below a score
S, K, r, v, T = 100, 100, .05, .20, 1   # spot, strike, rate, volatility, years
d1 = (log(S/K)+(r+v*v/2)*T)/(v*sqrt(T))
d2 = d1-v*sqrt(T)
pv = K*exp(-r*T)                        # the strike, valued today
get, pay = S*N(d1), pv*N(d2)
call = get-pay
print("Share you may get:", round(get, 4))
print("Money you may pay:", round(pay, 4))
print("Call:", round(call, 4), "Put:", round(call-S+pv, 4))`,
    trap: 'The formula says ₹10.45 and the market says ₹12, so you think the option is overpriced. The market may expect bigger swings, a jump or a dividend. Check your inputs first. The model gives you a number to compare with, not a price someone must accept.',
    realLife: 'Option apps often show “implied volatility” beside each strike. They often get it by running a formula like this one backwards. They start with the market price and look for the volatility that fits. You can also find “option calculators” online. The boxes ask for the same five inputs. Check if time is in days or years before you type.',
    recap: [
      'Call = the share you may get − the money you may pay.',
      'N(d2) is the model’s chance of using the call. It is not a real forecast.',
      'N(d1) is delta, the number of shares in the copy.',
      'With spot and strike at ₹100, the call costs more because you pay later.',
      'The model price is a measuring stick. Real quotes can differ.',
    ],
    scene: { kind: 'bars', labels: ['May get', 'May pay', 'Call', 'Put'], unit: '₹', frames: [
      { say: 'First half of the ticket. The share you may get is worth ₹63.68 today.', values: [63.68, 0, 0, 0] },
      { say: 'Second half. The money you may pay is worth ₹53.23 today.', values: [63.68, 53.23, 0, 0] },
      { say: 'Subtract the second from the first. The call is worth ₹10.45.', values: [63.68, 53.23, 10.45, 0] },
      { say: 'The put costs ₹4.88 less, so it is worth ₹5.57.', values: [63.68, 53.23, 10.45, 5.57] },
    ] },
    quiz: [
      ['An option has three months left. What do you type for T?', '0.25', '3', 'The rate and the volatility are for one year, so time must be in years too. Three months is 3 ÷ 12 = 0.25. If you type 3, the formula thinks you have three years, and the price comes out far too high.'],
      ['Spot and strike are both ₹100. How much more does the call cost than the put in this lesson?', 'About ₹4.88', 'Nothing, because spot equals strike', 'With the call you pay ₹100 a year later, and that is worth only ₹95.12 today. The gap is 100 − 95.12 = ₹4.88. Equal prices make it look like a tie, but the waiting time is worth money.'],
      ['Which part is the model’s chance that the call gets used?', 'N(d2)', 'N(d1)', 'N(d2) sits next to the strike, because you pay the strike only when you use the call. N(d1) is also between 0 and 1, so it looks like a chance. But it is larger, because it also counts how high the share ends.'],
    ],
    recall: 'Use the two halves of the ticket to explain the price of a call. Then give one reason why a real market price could be different.',
    reading: ['Black–Scholes model', 'https://en.wikipedia.org/wiki/Black%E2%80%93Scholes_model', 'Read the list of assumptions behind the formula.'],
  },
  {
    id: 'quant-greek-hedge-drift', phase: 7, lines: [169],
    title: 'The Greeks and delta hedging',
    hook: 'You balance your option so that a small price move cannot hurt you. A minute later the price moves, and you are out of balance again. Why?',
    story: 'Two children sit on a see-saw. You are one of them, and it is level. Then the other child slides back a little. Your side goes up. You slide back too, and it is level again. Then she leans forward, and you must move once more. You never finish balancing. You can only keep correcting. Protecting an option with shares feels just like this.',
    explain: [
      'An option’s price moves for several reasons. The share moves. Days pass. People expect bigger or smaller swings. The Greeks are numbers that measure each reason on its own. You met them in Phase 1. Now you will use them to do a job.',
      'The job is delta hedging. To hedge means to add a second trade that loses when the first one gains, and gains when the first one loses. If you own calls, you sell some shares. Then a small move in the share price hardly changes your total.',
      'Why would anyone cancel their own gain? A firm that sells options to customers does not want to bet on the share price. Other traders have a view on volatility and not on direction. Hedging removes the part they do not want. It does not remove everything, as you will see.',
    ],
    words: [
      ['Delta', 'How much the option’s price moves when the share moves by ₹1.'],
      ['Gamma', 'How much delta changes when the share moves by ₹1.'],
      ['Theta', 'How much the option’s price changes when one day passes.'],
      ['Vega', 'How much the option’s price changes when implied volatility rises by one point, such as 20% to 21%.'],
      ['Rho', 'How much the option’s price changes when the interest rate rises by one point.'],
      ['Short selling', 'Borrowing shares and selling them, so that you gain if the price falls.'],
      ['Delta neutral', 'When the deltas of all your trades add up to zero.'],
    ],
    steps: [
      ['Cancel the first move with delta', 'You own 100 calls, each on one share. Each has a delta of 0.55. If the share rises by ₹1, they gain about 100 × 0.55 = ₹55. So you sell 55 shares short. They lose ₹55 on the same move. The two cancel out, and you are delta neutral.'],
      ['See why gamma spoils the balance', 'Delta does not stay at 0.55. When the share rises, the call is more likely to be used, so it acts more like a full share. Gamma is 0.04 here. After a ₹2 rise, delta is about 0.55 + 2 × 0.04 = 0.63. Now you need 63 shares sold, not 55. Sell 8 more.'],
      ['Notice who gains from gamma', 'You own the calls, so gamma works for you. On the way up, your calls gain faster than the hedge loses. On the way down, they lose more slowly than the hedge gains. Moves in both directions help you. Someone who sold the calls and hedged has the opposite problem. A big move either way hurts them.'],
      ['Pay the rent with theta', 'Nothing is free. Each day that passes takes a little value from most options you own. Say theta is −₹0.05 a day. Then 100 calls lose ₹5 a day while you wait. Think of it as rent for owning gamma. You need moves big enough to pay the rent.'],
      ['Watch the mood with vega', 'Say vega is ₹0.12 for each point. If implied volatility falls from 20% to 19%, each call loses 12 paise. That is ₹12 on 100 calls. The share did not have to move at all. Selling shares cannot protect you here, because a share has no vega. You would need another option.'],
      ['Balance again, but not too often', 'Each new trade costs money. You pay the spread, fees and tax. If you adjust every minute, costs add up. If you adjust once a week, you drift far from balance. So people pick a rule. They may trade once a day, or only when the gap grows past a set number of shares.'],
    ],
    lab: 'hedge', tryIt: 'Leave Annual volatility at 20%. Press Neutralise delta. Shares becomes −0.514 and Net delta becomes 0. Press Next day. The spot falls to about ₹98.92, and the text tells you to buy 0.064 shares. You are out of balance after one day. Now press Replay daily. Note the 30 hedge trades and the cost of about 16 paise. Press Replay weekly. It makes only 6 trades and costs about 6.5 paise. Look at the chart and see how much further Net delta drifts from zero. “5 bp” means a cost of 0.05% of each trade.',
    formula: 'Option change ≈ delta × move + 0.5 × gamma × move² + vega × vol points + theta × days + rho × rate points. Shares to sell short = delta × number of calls you own.',
    formulaWords: 'The sign ≈ means “about”. Start with delta times the move in the share price. Add half of gamma times the move times itself. Add vega times the change in implied volatility, in points. Add theta times the days that passed. Add rho times the change in the interest rate, in points. The total is about how much one option’s price changes. It works best for small changes. Before you use it, check the units. Some apps show theta for a year, not a day.',
    walkthrough: [
      'You own 100 calls and are short 55 shares. The share rises ₹2 in one day.',
      'Delta part: 100 × 0.55 × 2 = +₹110. The short shares: −55 × 2 = −₹110. They cancel.',
      'Gamma part: 100 × 0.5 × 0.04 × 2 × 2 = +₹8.',
      'Theta part: 100 × (−0.05) × 1 day = −₹5.',
      'Vega part: volatility falls one point, so 100 × 0.12 × (−1) = −₹12.',
      'Total: 8 − 5 − 12 = −₹9. Interest rates did not change, so rho adds nothing.',
      'The share rose, you were hedged, and you still lost ₹9.',
    ],
    example: 'Start again at 55 shares short. This time the share falls ₹3 and volatility stays the same. The delta part costs 100 × 0.55 × 3 = ₹165, and the short shares gain ₹165. Gamma adds 100 × 0.5 × 0.04 × 9 = ₹18. Theta takes ₹5. You are up ₹13 before costs. Delta is now about 0.55 − 3 × 0.04 = 0.43. You need only 43 shares sold, so you buy back 12.',
    deeper: 'Why is there a half in the gamma part? On a ₹2 rise, delta climbs from 0.55 to 0.63. It is not 0.63 for the whole trip. On average it is 0.59. So each call gains about 0.59 × 2 = ₹1.18. Delta alone gives ₹1.10. The extra 8 paise is 0.5 × 0.04 × 2 × 2. The half is there because delta grows bit by bit.\n\nGamma and theta are linked. With zero interest and smooth prices, theta for a year = −0.5 × gamma × S² × σ². Try S = 100, gamma = 0.04 and σ = 0.20. You get −0.5 × 0.04 × 10,000 × 0.04 = −₹8 a year, or about 2 paise a day. The theta of 5 paise in our example was a made-up number to practise with.\n\nWhat move pays for 2.2 paise of rent? You need 0.5 × 0.04 × move² = 0.022, so the move is about ₹1.05. That is the usual daily swing of a ₹100 share at 20% volatility, if you count all 365 days. So a hedged buyer gains when the share swings more than the option’s price assumed.\n\nIn the perfect model, you adjust at every moment for free. Then the hedge copies the option exactly, as in the tree. Real life spoils this. Prices jump overnight, and you cannot trade during the jump. Volatility changes. Every trade has a cost. So a real hedge makes the risk smaller. It does not make it zero.',
    trap: 'People hear “delta neutral” and think it means “cannot lose”. It means balanced for a small move, right now. Time, volatility and jumps can still hurt you. The short shares also need care. You may have to borrow them and keep margin with your broker. Their loss can be large if the price climbs.',
    realLife: 'Many option apps list delta, gamma, theta and vega beside each strike. Multiply them by the lot size to see what they mean for you in rupees. At a bank or trading firm, watching these totals is a daily job. A screen shows the net delta, and someone decides if it has drifted far enough to trade.',
    recap: [
      'Delta tells you how many shares cancel a small move.',
      'Gamma changes delta, so the hedge must be adjusted again and again.',
      'If you own options, gamma helps you and theta usually charges you.',
      'Shares cannot cancel vega. A change in volatility still hurts or helps.',
      'More trades keep you closer to balance but cost more.',
    ],
    scene: { kind: 'line', series: [
      ['Shares you need sold', [55, 56, 57, 58, 59, 60, 61, 62, 63, 63, 62, 61, 60, 59, 59]],
      ['Shares you have sold', [55, 55, 55, 55, 55, 55, 55, 55, 55, 63, 63, 63, 63, 63, 59]],
    ], frames: [
      { say: 'You own 100 calls. You need 55 shares sold, and you have sold 55.', to: 1 },
      { say: 'The share rises ₹1. Delta grows, so now you need 59 sold.', to: 5 },
      { say: 'It has risen ₹2. You need 63. You are 8 shares short of balance.', to: 9 },
      { say: 'You sell 8 more. The two lines meet again.', to: 10 },
      { say: 'The share slips back ₹1. You need only 59, but you have sold 63.', to: 14 },
      { say: 'You buy back 4. The balancing never really ends.', to: 15 },
    ] },
    quiz: [
      ['You own 50 calls, each on one share, with a delta of 0.4. How do you make them delta neutral?', 'Sell 20 shares short', 'Buy 20 shares', 'The calls gain when the share rises, so the hedge must lose then. 50 × 0.4 = 20 shares, sold short. Buying 20 has the right number but the wrong direction. It would double your bet on a rise.'],
      ['Vega is ₹0.15 for each point. Implied volatility goes from 20% to 23%. How much does the option’s price change?', 'Up ₹0.45', 'Up ₹0.0045', 'The rise is three points, so 3 × 0.15 = ₹0.45. You get 0.0045 if you turn 3% into 0.03 first. But this vega is quoted for each full point, so use the number 3.'],
      ['The share rises and your hedge no longer fits. Which Greek tells you how much delta changed?', 'Gamma', 'Theta', 'Gamma is the change in delta for each ₹1 move in the share. Theta is about time passing. Time can shift delta a little too, but theta measures the change in the option’s price, not in delta.'],
    ],
    recall: 'Use the see-saw to explain why one hedge is not enough. Then explain how a person who owns calls and is delta neutral can still lose money.',
    reading: ['Option sensitivities', 'https://en.wikipedia.org/wiki/Greeks_(finance)', 'Compare the Greeks, and check which units each one uses.'],
  },
]

export default pricing
