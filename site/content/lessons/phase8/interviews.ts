import type { Lesson } from '../../model.ts'

const interviews: Lesson[] = [
  {
    id: 'mastery-pricing-interview', phase: 8, lines: [216],
    title: 'Risk-neutral pricing for interviews',
    hook: 'An interviewer says, “This share has an 80% chance of rising. What is the call worth?” One of the numbers in that question is a trap.',
    story: 'Two shops on one street sell the same ₹500 gift voucher. Meena’s shop asks ₹450. The shop next door asks ₹480. The owner next door says, “You will surely use it, so it is worth more.” But why would you pay him ₹480? The same voucher costs ₹450 a few steps away. How likely you are to use it does not matter. The cheaper copy sets the price.',
    explain: [
      'A call is the right to buy a share at a fixed price. In Phase 7 you made a copy of a call with half a share and a loan. The copy always paid the same as the call. So the call had to cost the same as the copy. It is the voucher story again.',
      'There is a faster way to reach the same price. You pick a special chance for “up” and take an average. This is called risk-neutral pricing. The special chance is not a forecast. It is a number that makes the sum agree with the cost of the copy.',
      'Interviewers like this topic because it is easy to say and easy to get wrong. They want to see if you know why the real chance drops out. They also want to hear what must be true for the method to work.',
    ],
    words: [
      ['Real chance', 'How likely the share is to rise in real life. People can only guess it.'],
      ['Pricing chance (q)', 'The chance that makes the share grow, on average, only as fast as safe money.'],
      ['Payoff', 'What the option pays at the end, before you subtract what you paid for it.'],
      ['Replication', 'Making a copy of an option with shares and a loan.'],
      ['Discounting', 'Turning money you get later into its value today.'],
      ['Arbitrage', 'A gain with no risk, made from two prices that do not fit together.'],
      ['Delta', 'How much the option price moves when the share moves by ₹1.'],
    ],
    steps: [
      ['Start with the tree you know', 'A share costs ₹100. It will end at ₹120 or ₹80. A call with a fixed price of ₹100 pays ₹20 or ₹0. There is no interest. The copy is half a share and a ₹40 loan. It costs 50 − 40 = ₹10. So the call is worth ₹10.'],
      ['Try the real chance', 'Say the real chance of a rise is 80%. The average payoff is 0.8 × 20 = ₹16. Is the call worth ₹16? No. If someone pays you ₹16, sell them the call. Then build the copy for ₹10 and keep ₹6. The copy pays what you owe on both branches. You win whether the share rises or falls.'],
      ['Find the pricing chance', 'Now ask a different question. Which chance makes the share worth ₹100 on average? Try 50%. Then 0.5 × 120 + 0.5 × 80 = ₹100. It fits. Use the same 50% for the call: 0.5 × 20 = ₹10. This matches the copy. The 50% came from the prices. It did not come from anyone’s opinion.'],
      ['See where the real chance went', 'With an 80% chance, the share is worth 0.8 × 120 + 0.2 × 80 = ₹112 on average. Yet it costs only ₹100. Buyers want that extra ₹12 as a reward for taking risk. So hope and fear are already inside the ₹100. We start from that price. If we added the 80% again, we would count it twice.'],
      ['Understand the name', '“Risk-neutral” describes a person who does not ask for any reward for risk. In a world of such people, every share would grow like safe money on average. We only pretend to live there, because it makes the sum easy. Real people do dislike risk. The answer still holds, because the copy costs the same in both worlds.'],
      ['Say your conditions aloud', 'The method needs a few things to be true. The share has only two possible endings. You can trade any part of a share. You borrow and lend at one rate. There are no fees, and no dividend is paid. Say these in the interview. Then solve it twice, with the pricing chance and with the copy. If the answers match, you have checked your work.'],
    ],
    lab: 'hedge', tryIt: 'Leave Annual volatility at 20%. You own one call. Call delta is about 0.514. Press Neutralise delta. Shares becomes about −0.514 and Net delta becomes 0. Small moves now cancel out. Press Next day. The price falls to about ₹98.92 and Net delta becomes about −0.064. The risk has come back, because delta changed. Now press Replay daily and then Replay weekly. The first makes 30 hedge trades and the second makes 6. Look at how far the Before line moves from zero each time. The lab can trade only once a day. The perfect maths model needs you to adjust at every instant, with no cost.',
    formula: 'q = (R − d) ÷ (u − d). Price = [q × up payoff + (1 − q) × down payoff] ÷ R.',
    formulaWords: 'u is the up price divided by today’s price. d is the same for the down price. R is what ₹1 of safe money grows to, so 5% interest gives 1.05. q is the pricing chance of “up”. The chance of “down” is what is left, 1 − q. Take the average payoff with these chances. Then divide by R to bring that money back to today.',
    walkthrough: [
      'A share costs ₹100 and will end at ₹120 or ₹90. Safe money grows 5%. So u = 1.20, d = 0.90 and R = 1.05.',
      'Pricing chance: q = (1.05 − 0.90) ÷ (1.20 − 0.90) = 0.15 ÷ 0.30 = 0.5.',
      'A call with a fixed price of ₹105 pays ₹15 or ₹0. The average is 0.5 × 15 = ₹7.50.',
      'Bring it back to today: 7.50 ÷ 1.05 = ₹7.14.',
      'Now the copy. Shares needed: 15 ÷ (120 − 90) = 0.5. They cost ₹50.',
      'On the down branch they are worth ₹45. So borrow 45 ÷ 1.05 = ₹42.86 today.',
      'The copy costs 50 − 42.86 = ₹7.14. The two methods agree.',
    ],
    example: 'Keep ₹120 and ₹90, but let safe money grow 25%. Now q = (1.25 − 0.90) ÷ 0.30 = 1.17. A chance cannot be above 1. The sum is warning you. Borrow a share, sell it for ₹100 and keep the money safe. It grows to ₹125. Buying the share back costs ₹120 at most. You gain at least ₹5 with no risk. These prices do not fit together, so there is no fair call price to find.',
    deeper: 'What if the price moves all the time, and not in one jump? Call the option value V and the share price S. Own one option and sell V_S shares against it. V_S is the slope of V as S changes. It is the delta. When the share makes a tiny move, the option’s random part and the shares’ random part cancel.\n\nItô’s lemma tells us what is left. In a tiny bit of time dt, the pair changes by (V_t + ½ σ²S² V_SS) dt. Here V_t is how fast V changes with time. σ is the volatility. V_SS is the curvature of V. There is no luck in this, so the pair must earn the safe rate r. The pair is worth V − S V_S, so it earns r(V − S V_S) dt.\n\nSet the two equal and move everything to one side. You get V_t + ½ σ²S² V_SS + rS V_S − rV = 0. This is the Black–Scholes equation. Look for the real growth rate of the share. It is not there. It cancelled along with the luck. This is the 80% dropping out again.\n\nThe result needs a hedge that pays for itself. You keep adjusting the shares and add no new money. It also needs prices with no sudden jumps. If a jump cannot be hedged, there may be no exact copy. Then more than one price can be fair, and people’s feelings about risk matter again.',
    trap: 'Beginners put a forecast in place of q. Use the prices instead. A second mistake is to get q = 1.17 and round it down to 1. Do not do that. Check your inputs first. If they are right, the prices allow a gain with no risk.',
    realLife: 'Banks and trading firms use this idea to price options every day. In an interview, aim for a 60-second answer. Say what the copy is. Give q and the price. Then name one thing that could fail in real life, such as a sudden jump. The last part shows that you know the limits of your answer.',
    recap: [
      'An option costs what its copy costs.',
      'The pricing chance comes from prices. It is not a forecast.',
      'The real chance is already inside the share price.',
      'Take the average with q, then divide by safe growth.',
      'If q is below 0 or above 1, the prices do not fit together.',
    ],
    scene: { kind: 'dots', labels: ['Share ends at ₹120', 'Share ends at ₹80'], frames: [
      { say: 'Asha is hopeful. She thinks 80 of 100 futures end at ₹120.', counts: [80, 20] },
      { say: 'Ravi is worried. He thinks only 30 do. They cannot agree on the real chance.', counts: [30, 70] },
      { say: 'The pricing chance is 50 in 100. It makes the share average ₹100, its price today.', counts: [50, 50] },
      { say: 'The call pays ₹20 in 50 of them. The average is ₹10, the same as the copy.', counts: [50, 50] },
    ] },
    quiz: [
      ['The interviewer says the real chance of a rise is 80%. Today’s share price and the two branches stay the same. What happens to the call price?', 'Nothing, because the copy costs the same', 'It changes, because q becomes 0.8', 'The copy pays the right amount on both branches, so it does not care which one is likely. Using 0.8 feels natural because it is called a chance. But q comes from the prices.'],
      ['In the walkthrough, why do we divide ₹7.50 by 1.05?', 'To turn later money into today’s money', 'To allow for the swings of the share', 'The payoff comes at the end. ₹7.14 kept safe at 5% grows to about ₹7.50. The swings are a good thing to think about, but they are already in the two branches.'],
      ['You own one call. How do you cancel the risk from a tiny move in the share?', 'Sell delta shares', 'Sell gamma shares', 'Delta says how much the call moves for a ₹1 move in the share. Selling that many shares cancels it. Gamma says how fast delta changes. It tells you how soon to adjust, not how many shares to sell now.'],
    ],
    recall: 'Give a 60-second answer to “How do you price this call?” Use the two shops, one set of numbers and one condition that could fail in real life.',
    reading: ['Risk-neutral measure', 'https://en.wikipedia.org/wiki/Risk-neutral_measure', 'See the pricing chance in its general form. Look for “martingale”, which means a value whose average future level is its level now.'],
  },
]

export default interviews
