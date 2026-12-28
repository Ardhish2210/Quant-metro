import { byId, lessonSource } from './catalog.ts'
import type { BuffAnswer } from './knowledge.ts'
import type { PracticeSnapshot } from './practice.ts'
import { amount } from '../motion/amount.ts'

export const simulator = { title: 'Trading terminal', path: '/labs/simulator' }
const rupees = (paise: number) => amount(paise / 100, '₹', 2)

function execution(last: NonNullable<PracticeSnapshot['last']>, hi: boolean) {
  const { order: o, mark, touch, totals } = last
  const filled = o.qty - o.left
  const parts = [
    `#${o.id} · ${o.symbol} · ${o.side} ${o.kind} · ${filled}/${o.qty} ${hi ? 'शेयर भरे' : 'filled'}.`,
  ]
  if (totals) {
    parts.push(hi
      ? `औसत भाव ${rupees(totals.average)}। शुल्क ${rupees(totals.fees)}। सबसे अच्छे उपलब्ध भावों की तुलना में अतिरिक्त खर्च ${rupees(totals.slip)}।`
      : `Average price ${rupees(totals.average)}. Fees ${rupees(totals.fees)}. Depth cost beyond the best quotes: ${rupees(totals.slip)}.`)
  } else if (filled) {
    parts.push(hi ? 'कुछ पुराने सौदों का रिकॉर्ड उपलब्ध नहीं है।' : 'Some fills have rolled out of history, so I can’t verify the average.')
  }
  if (o.status === 'Filled') {
    parts.push(hi ? 'पूरा ऑर्डर भर गया।' : 'The full order filled.')
    if (o.kind === 'Bracket' && o.triggered) parts.push(hi
      ? 'स्टॉप सक्रिय हुआ तो लक्ष्य हट गया और बचे हुए शेयर बाज़ार के भाव पर बिके।'
      : 'The stop disabled the target and sold the remaining shares at market, not necessarily at the trigger price.')
  } else if (o.status === 'Cancelled · cash') {
    parts.push(hi ? 'बाकी शेयरों के लिए शुल्क सहित नकद कम पड़ा।' : 'The balance was cancelled because cash could not cover another share plus fees.')
  } else if (o.status === 'Cancelled · depth') {
    parts.push(hi ? 'उस समय बुक में और शेयर उपलब्ध नहीं थे। बाकी ऑर्डर रद्द हुआ।' : 'Available depth ran out. The unfilled balance was cancelled.')
  } else if (o.status === 'Cancelled') {
    parts.push(hi ? 'बाकी ऑर्डर रद्द हुआ।' : 'The unfilled balance was cancelled.')
  } else if (o.kind === 'Bracket') {
    parts.push(hi
      ? `बाकी ${o.left} शेयरों के लिए लक्ष्य ${rupees(o.limit!)} और स्टॉप ${rupees(o.price)} जुड़े हैं। स्टॉप पर भाव तय नहीं है।`
      : `${o.left} shares still have linked exits: target ${rupees(o.limit!)} and stop ${rupees(o.price)}. The stop does not guarantee a price.`)
  } else if (o.kind !== 'Limit' && !o.triggered) {
    parts.push(hi
      ? `ट्रिगर ${rupees(o.price)} अभी सक्रिय नहीं हुआ। अभी भाव ${rupees(mark)} है।`
      : `The trigger at ${rupees(o.price)} has not fired. The current mark is ${rupees(mark)}.`)
  } else {
    const limit = rupees(o.limit ?? o.price)
    const quote = touch === undefined ? (hi ? 'उपलब्ध नहीं' : 'unavailable') : rupees(touch)
    if (o.triggered) parts.push(hi ? 'ट्रिगर सक्रिय हो चुका है।' : 'The stop triggered, but the limit still applies.')
    parts.push(hi
      ? `बाकी ${o.left} शेयरों के लिए ${limit} ${o.side === 'Buy' ? 'या कम' : 'या अधिक'} का भाव चाहिए। अभी सामने का सबसे अच्छा भाव: ${quote}।`
      : `${o.left} shares still need ${limit} or ${o.side === 'Buy' ? 'less' : 'more'}. Best ${o.side === 'Buy' ? 'ask' : 'bid'} now: ${quote}.`)
  }
  return parts.join(' ')
}

function drill(account: PracticeSnapshot, hi: boolean) {
  const { last, holdings } = account
  if (!last) return
  const o = last.order
  if (o.status === 'Open') return {
    lesson: 'order-types',
    text: hi
      ? `ऑर्डर #${o.id} के ${o.left} शेयर अभी बाकी हैं। Orders में शर्त देखें। Step दबाने से पहले लिखें कि किस भाव पर ऑर्डर सक्रिय होगा या भरेगा। फिर नतीजा मिलाएँ।`
      : `Order #${o.id} still has ${o.left} shares waiting. Check its condition in Orders. Predict what would trigger or fill it, press Step and compare. A price touch alone may not fill every share.`,
  }
  if (o.status === 'Cancelled · depth') return {
    lesson: 'spread',
    text: hi
      ? 'बुक में शेयर कम पड़ गए। Step से भाव आगे बढ़ाएँ। अब पाँचों स्तरों की मात्रा जोड़ें और देखें कि इतनी ही बड़ी मात्रा में कितने शेयर भर सकते हैं।'
      : 'The book ran out of shares. Step once, then sum the five levels on the opposite side. How much of the same order would fit now? Compare with the ticket preview without submitting.',
  }
  if (o.side === 'Sell' && o.qty > o.left) return {
    lesson: 'trade-journal',
    text: hi
      ? `ऑर्डर #${o.id} के लिए Transactions में बिके शेयरों का लाभ या नुकसान जोड़ें। Session review से मिलाएँ। Journal में लिखें कि वास्तविक भाव आपकी योजना से कैसे अलग था।`
      : `Find sell #${o.id} in Transactions. Add its realized results across fills and compare with Session review. In Journal, record how the exit differed from your plan. Fees are already counted.`,
  }
  if (o.side === 'Buy' && o.qty > o.left && holdings.some(h => h.symbol === o.symbol)) return {
    lesson: 'position-sizing',
    text: hi
      ? `ऑर्डर #${o.id} में ${o.qty - o.left} शेयर भरे। इन्हें ₹${(o.distance / 100).toFixed(2)} के तय स्टॉप अंतर से गुणा करें। नियोजित जोखिम ${rupees((o.qty - o.left) * o.distance)} था। इसमें शुल्क या भाव की छलाँग शामिल नहीं हैं। इस गणना से स्टॉप नहीं लगा।`
      : `For #${o.id}, multiply the ${o.qty - o.left} filled shares by the planned stop distance of ${rupees(o.distance)}. That gives ${rupees((o.qty - o.left) * o.distance)} of planned risk before fees and gaps. Check Orders: the sizing calculation did not place a stop.`,
  }
}

export function terminalAnswer(key: string, language: 'en' | 'hi', account?: PracticeSnapshot): BuffAnswer | undefined {
  const hi = language === 'hi'
  const answer = (text: string, lesson: string): BuffAnswer => ({
    language, text, sources: [simulator, lessonSource(byId.get(lesson)!)],
  })
  if (account && /^(?:(?:should )?practice next|next practice|should now|next चाहिए|did wrong)$/.test(key)) {
    const task = drill(account, hi)
    if (task) return answer(`T${account.tick} · ${task.text}`, task.lesson)
  }
  const intent = key.replace(/^(?:simulator |paper trading |practice )| (?:simulator|practice)$/g, '')
    .replace(/^(?:set |submit |place |put |enter )/, '').replace(/ (?:लगाएँ|लगाऊँ|लगाना|lagau|lagayen)$/, '')
  if (/^(?:place|submit|enter) (?:market )?order$/.test(key)) return answer(hi
    ? 'Practice में शेयर चुनें। Order ticket में Buy या Sell, ऑर्डर का प्रकार और मात्रा भरें। अनुमान देखकर Paper buy या Paper sell दबाएँ। Orders में नतीजा देखें।'
    : 'Choose a symbol in Practice. In Order ticket, select Buy or Sell, an order type and quantity. Read the estimate before pressing Paper buy or Paper sell. Check Orders for the result.', 'order-types')
  if (/^(?:buy |sell )?limit order$/.test(intent)) return answer(hi
    ? 'Order ticket में Buy या Sell चुनें। Order type में Limit चुनकर भाव और मात्रा भरें। खरीद उस भाव या उससे कम पर, बिक्री उस भाव या उससे अधिक पर होगी। बची मात्रा Orders में रहती है।'
    : 'In Order ticket, choose Buy or Sell, then Limit. Enter a quantity and a price. A buy can fill at that price or lower; a sale at that price or higher. The remainder waits in Orders.', 'order-types')
  if (/^buy stop(?: order)?$/.test(intent)) return answer(hi
    ? 'Buy → Stop चुनें। ट्रिगर अभी के भाव से ऊपर होना चाहिए। भाव वहाँ पहुँचने पर खरीद का Market ऑर्डर चलता है। अंतिम भाव तय नहीं है।'
    : 'Choose Buy → Stop and set a trigger above the mark. A market buy fires if the mark reaches or passes that price. The execution price is not guaranteed.', 'order-types')
  if (/^(?:sell )?stop(?: loss)?(?: order)?$/.test(intent)) return answer(hi
    ? 'पहले खरीदे शेयरों के लिए Sell → Stop चुनें। अभी के भाव से नीचे ट्रिगर भरें। भाव वहाँ पहुँचे या उससे नीचे जाए तो Market ऑर्डर चलता है। अंतिम भाव अलग हो सकता है। Buy का Stop distance खुद ऑर्डर नहीं लगाता।'
    : 'For shares you hold, choose Sell → Stop. Set a trigger below the mark. When the mark reaches it or falls through it, a market sale fires. The fill may be worse. Stop distance on a buy is only for planning.', 'order-types')
  if (/^(?:sell |buy )?stop limit(?: order)?$/.test(intent)) return answer(hi
    ? 'Stop-limit में ट्रिगर और लिमिट दोनों भरें। ट्रिगर छूने के बाद लिमिट सक्रिय रहती है। भाव उछले तो ऑर्डर अधूरा रह सकता है।'
    : 'Choose Stop-limit. Enter a trigger and a limit. After the trigger, the limit stays active even if the mark reverses. A price gap may leave it unfilled.', 'order-types')
  if (/^(?:sell )?(?:bracket|linked exit|linked exits)(?: order)?$/.test(intent)) return answer(hi
    ? 'खरीदे हुए शेयरों पर Sell → Bracket चुनें। ट्रिगर अभी के भाव से नीचे और लक्ष्य ऊपर रखें। लक्ष्य पर कुछ शेयर बिकें तो स्टॉप सिर्फ़ बाकी शेयरों पर लागू होता है।'
    : 'With shares already held, choose Sell → Bracket. Set the trigger below the mark and target above it. Target fills reduce the quantity covered by the stop. Once the stop fires, the target switches off.', 'order-types')
  if (/^(?:cancel (?:pending |last )?order|order (?:cancel|रद्द))$/.test(intent)) return answer(hi
    ? 'Orders में खुले ऑर्डर के पास Cancel दबाएँ। जो हिस्सा भर चुका है, वह वापस नहीं होता।'
    : 'Open Orders in the ledger. Press Cancel on a working order. This removes only the unfilled portion; existing fills stay in the account.', 'order-types')
  if (/^(?:feed live|prices real|live prices|live market|this simulator|real time|data live)$/.test(intent)) return answer(hi
    ? 'सभी भाव काल्पनिक हैं। Play पर 1× में हर सेकंड भाव बदलते हैं। Step एक बार आगे बढ़ाता है। कोई असली ऑर्डर नहीं जाता।'
    : 'This is synthetic, not an exchange feed. Play at 1× moves one tick per second; Step advances once. No order leaves your browser.', 'paper-setup')
  if (!account) return
  const report = (text: string, lesson: string) => answer(`T${account.tick} · ${text}`, lesson)
  if (/^(?:review |was |check )?(?:last |latest )?(?:fill|transaction)$/.test(intent)) {
    const f = account.fill
    if (!f) return report(hi ? 'अभी कोई सौदा नहीं हुआ।' : 'There are no fills in this session yet.', 'order-types')
    return report(hi
      ? `आखिरी सौदा T${f.tick} पर ऑर्डर #${f.id} में हुआ। ${f.symbol} · ${f.side} · ${f.qty} शेयर, भाव ${rupees(f.price)}, शुल्क ${rupees(f.fee)}।`
      : `The last fill was at T${f.tick} for #${f.id}: ${f.symbol} · ${f.side} ${f.qty} at ${rupees(f.price)}, fee ${rupees(f.fee)}. One order may have several fills.`, 'order-types')
  }
  if (/^(?:why (?:was )?order (?:was )?rejected|order rejected)$/.test(intent)) return report(hi
    ? 'मैं अधूरा फ़ॉर्म नहीं देख सकता। Order ticket की चेतावनी देखें। मात्रा, जोखिम सीमा, शुल्क सहित नकद और बिक्री के लिए उपलब्ध शेयर जाँचें।'
    : 'I can’t inspect a draft ticket. Read the warning on Order ticket. Check whole shares, the risk budget, cash including fees and whether other exits reserved your shares.', 'position-sizing')
  const orderQuestion = /^(?:review |was |check )?(?:last |latest |recent )?(?:order|trade)$/.test(intent)
    || /^(?:feedback (?:trades|trade)|review trades|feedback|did order fill|why (?:did |didnt |was )?(?:order|trade) (?:not |partially |get )?(?:through|fill|filled|cancelled|canceled|still))$/.test(intent)
    || /^(?:(?:मेरा|मेरे) (?:आखिरी )?(?:order|सौदा)(?: हुआ)?|(?:मेरा )?order क्यों नहीं भरा|(?:mera )?order fill kyun? nahi hua)$/.test(intent)
  if (orderQuestion) {
    if (!account.last) return report(hi ? 'इस सत्र में अभी कोई ऑर्डर जमा नहीं हुआ।' : 'No orders have been submitted in this practice session.', 'order-types')
    return report(execution(account.last, hi), 'order-types')
  }
  if (/^(?:fees|fees paid|much (?:did pay|paid) fees|total fees|मेरी फीस|कुल शुल्क)$/.test(intent)) return report(hi
    ? `इस सत्र में कुल शुल्क ${rupees(account.fees)} है। हर बार भरे सौदे पर 0.1% को अगले पूरे पैसे तक बढ़ाकर लिया जाता है।`
    : `Session fees: ${rupees(account.fees)}. Each fill costs 0.1% rounded up to the next whole paisa. The balance already includes these charges.`, 'trading-costs')
  if (/^(?:(?:current )?(?:positions|holdings)|shares held|मेरी स्थिति|मेरे शेयर|मेरे stock)$/.test(intent)) {
    const list = account.holdings.map(m => hi
      ? `${m.symbol}: ${m.shares} शेयर, ${m.free} बिक्री के लिए उपलब्ध। भाव ${rupees(m.mark)}।`
      : `${m.symbol}: ${m.shares} shares at a mark of ${rupees(m.mark)}, ${m.free} free to sell.`)
    return report(list.join('\n') || (hi ? 'अभी आपके पास कोई शेयर नहीं है।' : 'You are not holding any shares.'), 'position-sizing')
  }
  if (/^(?:(?:check |review |current |account |net |session |mera )?(?:balance|cash|account|equity|p l|pnl|profit|loss|profit loss|results|performance)|much (?:cash have|have lost|did (?:lose|make))|why did lose money|mera balance kitna|मेरा (?:बैलेंस|पी एंड एल|लाभ नुकसान|नुकसान कितना|मुनाफा कितना)|कितना घाटा हुआ)$/.test(intent)) {
    const { cash, equity, net, realized, drawdown } = account
    return report(hi
      ? `नकद ${rupees(cash)}। कुल मूल्य ${rupees(equity)}। शुद्ध लाभ या घाटा ${rupees(net)} = बिके शेयरों पर ${rupees(realized)} + खुले सौदों पर ${rupees(net - realized)}। शिखर से गिरावट ${drawdown.toFixed(3)}% है। शुल्क पहले ही घट चुका है।`
      : `Cash ${rupees(cash)}. Equity ${rupees(equity)}. Net P&L ${rupees(net)} = ${rupees(realized)} realized + ${rupees(net - realized)} unrealized. Drawdown ${drawdown.toFixed(3)}% from the session peak. Fees are already included.`, 'drawdown-recovery')
  }
}
