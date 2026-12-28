import { phases } from '../../content/lessons.ts'
import { byId, concise, labSource, lessonSource, lookup, phaseSource, type Source } from './catalog.ts'
import { normalize, preferred, requestedLanguage, topic } from './language.ts'
import { simulator, terminalAnswer } from './terminal.ts'
import type { PracticeSnapshot } from './practice.ts'

export type Language = 'auto' | 'en' | 'hi'
export type BuffAnswer = {
  language: 'en' | 'hi'
  text: string
  sources: { title: string; path: string }[]
}

const first = lessonSource(phases[0].lessons[0])
const sections = new Map(Object.entries({
  glossary: ['Glossary', '/reference/glossary'],
  formula: ['Formulas', '/reference/formulas'],
  books: ['Books', '/reference/books'],
  resources: ['Resources', '/reference/resources'],
  sources: ['Sources & licences', '/reference/sources'],
  reference: ['Reference', '/reference'],
  lab: ['Interactive labs', '/labs'],
  strategy: ['Strategy library', '/strategies'],
  flashcards: ['Flashcards', '/cards'],
  progress: ['Progress', '/progress'],
}))
const aliases = new Map(Object.entries({
  'quantitative trading': 'quant trading', 'quant trading basics': 'quant trading',
  'trading risk management': 'risk management', 'risk management trading': 'risk management',
  'trade strategy': 'trading strategy', 'algo trading': 'algorithmic trading',
  'mean reversion strategy': 'mean reversion', 'course map': 'roadmap',
  'backtest trading': 'backtest', 'trading strategy library': 'strategy',
  'position size lab': 'position sizer lab', 'lab position size': 'position sizer lab',
  'volume weighted average price': 'vwap', 'time weighted average price': 'twap',
  'average true range': 'atr', 'moving average convergence divergence': 'macd',
  sma: 'simple moving average', ema: 'exponential moving average',
  'moving averages': 'moving average', 'bollinger band': 'bollinger bands',
  'moving average cross over': 'moving average crossover',
  'market order limit order': 'market limit orders', 'limit order market order': 'market limit orders',
  'market limit order': 'market limit orders', 'market limit': 'market limit orders',
  'limit market order': 'market limit orders', 'stoploss': 'stop loss order',
  'support resistance levels': 'support resistance', 'backtest strategy': 'backtest',
  'strategy backtest': 'backtest', 'lookahead bias': 'look ahead bias',
  'over fitting': 'overfitting', 'risk reward ratio': 'reward per unit risk',
  'reward risk ratio': 'reward per unit risk', 'risk reward': 'reward per unit risk',
  'study resources': 'resources', 'learning resources': 'resources', 'study material': 'resources',
  'course resources': 'resources', 'reading list': 'books', 'recommended books': 'books',
  'book list': 'books', 'study books': 'books', 'formula sheet': 'formula',
  'formula list': 'formula', 'course roadmap': 'roadmap', 'course progress': 'progress',
  'revision cards': 'flashcards', 'revision flashcards': 'flashcards',
  'relative strength index': 'rsi', 'compound annual growth rate': 'cagr', 'bid ask': 'bid ask spread',
  'should size position': 'position size', 'trading terminal': 'simulator',
  'triple barrier': 'triple barrier label', 'machine learning': 'quant feature forecast',
  python: 'quant first cell', 'skill luck': 'quant noise budget',
  'max drawdown': 'maximum drawdown', 'stop loss': 'stop loss order',
  sharpe: 'sharpe ratio', sortino: 'sortino ratio', kelly: 'kelly criterion',
  bayes: 'bayes rule', 'ito lemma': 'itos lemma', 'bayes theorem': 'bayes rule',
  'strategy library': 'strategy', 'interactive lab': 'lab', cards: 'flashcards',
  'study notes': 'progress', backup: 'progress', 'export progress': 'progress',
}))

// Whole topics only: e.g. "risk management" must not absorb "risk of ruin".
const concepts = new Map(Object.entries({
  'quant trading': {
    targets: [phaseSource(4), phaseSource(5)],
    en: 'Quantitative trading uses data and maths to turn a trading idea into rules you can test. For example, a rule can compare two moving averages. A backtest checks how the rule would have performed after costs, not what it will earn next.',
    hi: 'क्वांट ट्रेडिंग में आँकड़ों और गणित की मदद से किसी विचार को ऐसे नियमों में बदलते हैं जिन्हें जाँच सकें। जैसे, दो मूविंग एवरेज की तुलना करना। पुराने आँकड़ों पर खर्च घटाकर नियम जाँच सकते हैं, लेकिन इससे भविष्य का नतीजा तय नहीं होता।',
  },
  'trading strategy': {
    targets: [lessonSource(byId.get('research-family-map')!), phaseSource(5)],
    en: 'A trading strategy is a set of rules for when to enter a trade, how much to trade and when to exit. For example, a moving-average crossover uses a short average crossing a longer one as a signal.',
    hi: 'ट्रेडिंग रणनीति तय करती है कि सौदा कब करना है, कितनी मात्रा लेनी है और कब निकलना है। जैसे, छोटी अवधि का औसत लंबी अवधि के औसत को पार करे तो उसे संकेत मानना।',
  },
  'risk management': {
    targets: [phaseSource(2), lessonSource(byId.get('position-sizing')!)],
    en: 'Risk management means planning how much you can lose and sizing trades around that budget. Phase 2 also covers positions that can lose together, losing streaks and recovery from drawdowns.',
    hi: 'जोखिम प्रबंधन में पहले तय करते हैं कि कितना नुकसान सह सकते हैं और उसके हिसाब से सौदे की मात्रा निकालते हैं। चरण 2 में साथ-साथ नुकसान देने वाले सौदे, लगातार घाटा और गिरावट से उबरना भी समझाया गया है।',
  },
  'support resistance': {
    targets: [lessonSource(byId.get('price-structure')!)],
    en: 'Support is a price area where buying has slowed a fall. Resistance is an area where selling has slowed a rise. Neither is a fixed barrier.',
    hi: 'सपोर्ट वह इलाका है जहाँ खरीद ने पहले गिरावट रोकी है। रेज़िस्टेंस वह इलाका है जहाँ बिक्री ने तेज़ी रोकी है। भाव इन स्तरों को पार भी कर सकता है।',
  },
  'market limit orders': {
    targets: [lessonSource(byId.get('order-types')!), labSource('book')],
    en: 'A market order trades at available prices, which may change. A limit order trades only at your limit or better, so it may not fill.',
    hi: 'मार्केट ऑर्डर उपलब्ध भावों पर सौदा करता है। लिमिट ऑर्डर में सौदा तय भाव या उससे बेहतर भाव पर ही होता है, इसलिए सौदा अधूरा रह सकता है या बिल्कुल नहीं हो सकता।',
  },
  'algorithmic trading': {
    targets: [lessonSource(byId.get('mastery-system-replay')!), lessonSource(byId.get('quant-slicing-shortfall')!)],
    en: 'Algorithmic trading uses a program to follow trading rules. For example, a program can split a large order into smaller orders and send them at set intervals.',
    hi: 'एल्गोरिदमिक ट्रेडिंग में कंप्यूटर प्रोग्राम तय नियमों के अनुसार सौदे करता है। जैसे, एक बड़े ऑर्डर को छोटे हिस्सों में बाँटकर तय अंतराल पर भेजना।',
  },
  'technical analysis': {
    targets: [phaseSource(1), lessonSource(byId.get('price-structure')!)],
    en: 'Technical analysis studies price and volume on charts to describe trends, support and resistance. A chart pattern alone does not prove that a trading rule works.',
    hi: 'तकनीकी विश्लेषण में भाव और वॉल्यूम के चार्ट से रुझान, सपोर्ट और रेज़िस्टेंस समझते हैं। सिर्फ़ चार्ट में पैटर्न दिखना किसी नियम की सफलता का प्रमाण नहीं है।',
  },
  'fundamental analysis': {
    targets: [lessonSource(byId.get('financial-statements')!), lessonSource(byId.get('discounted-cash-flow')!)],
    en: 'Fundamental analysis studies a business through its accounts. Profit, debt and cash flow help you assess its finances and estimate what it may be worth.',
    hi: 'मौलिक विश्लेषण में कंपनी के खातों से उसका कारोबार समझते हैं। मुनाफ़ा, कर्ज़ और नकदी प्रवाह देखकर उसकी आर्थिक स्थिति और मूल्य का अनुमान लगाते हैं।',
  },
}))

const phaseNames = new Map(Object.entries({
  foundations: 0, 'market analysis': 1, 'risk management': 2, psychology: 2,
  'paper trading': 3, 'quant foundations': 4, 'quant trading': 4,
  'strategy design': 5, backtest: 5, 'trading strategy': 5,
  'live trading': 6, 'advanced quant': 7, mastery: 8,
}))
phases.forEach((phase, i) => phaseNames.set(topic(normalize(phase.title)), i))

const lessonTopics = new Map(Object.entries({
  rsi: 'trend-momentum', macd: 'trend-momentum', 'moving average': 'trend-momentum',
  'simple moving average': 'trend-momentum', 'exponential moving average': 'trend-momentum',
  vwap: 'range-volume', atr: 'range-volume', 'bollinger bands': 'range-volume',
  'sharpe ratio': 'quant-risk-scorecard', 'sortino ratio': 'quant-risk-scorecard',
  drawdown: 'drawdown-recovery', backtest: 'research-clock-audit', overfitting: 'research-search-tax',
  'risk management': 'position-sizing', 'trading strategy': 'research-family-map',
  'market order': 'order-types', 'limit order': 'order-types', 'stop loss order': 'order-types',
  'support resistance': 'price-structure', 'moving average crossover': 'research-build-averages',
}))
const hindi = new Map(Object.entries({
  vwap: 'VWAP में हर सौदे के भाव को उस सौदे के शेयरों की संख्या से गुणा करते हैं। इन रकमों का जोड़ कुल शेयरों की संख्या से भाग देने पर औसत भाव मिलता है। जैसे, 100 शेयर ₹100 पर और 300 शेयर ₹104 पर हों तो ₹41,200 ÷ 400 = ₹103।',
  twap: 'TWAP में बराबर समय के अंतराल पर दर्ज भावों का औसत लेते हैं। हर अंतराल को बराबर वज़न मिलता है, चाहे कितने भी शेयर बिके हों।',
  atr: 'ATR भाव की रोज़ की चाल का औसत मापता है। इसमें पिछले बंद भाव से आया उछाल या गिरावट भी शामिल है। यह दिशा नहीं बताता।',
  macd: 'MACD में छोटी अवधि के एक्सपोनेंशियल मूविंग एवरेज से लंबी अवधि का औसत घटाते हैं। जैसे ₹105 − ₹102 = ₹3।',
  'simple moving average': 'SMA में पिछली तय संख्या के बंद भावों को जोड़कर उनकी संख्या से भाग देते हैं। हर भाव को बराबर वज़न मिलता है।',
  'exponential moving average': 'EMA में नए भाव को ज़्यादा वज़न मिलता है। नया औसत = पिछला औसत + 2 ÷ (अवधि + 1) × (नया भाव − पिछला औसत)।',
  'bollinger bands': 'बॉलिंजर बैंड में मूविंग एवरेज के ऊपर और नीचे दो सीमाएँ होती हैं। भाव का फैलाव बढ़ने पर इनका अंतर बढ़ता है।',
  'sharpe ratio': 'शार्प रेशियो = सुरक्षित दर से ऊपर का औसत रिटर्न ÷ इन अतिरिक्त रिटर्न का मानक विचलन। दोनों एक ही अवधि के होने चाहिए।',
  cagr: 'CAGR वह सालाना चक्रवृद्धि दर है जिससे शुरुआती रकम अंतिम रकम तक पहुँचती है। इसमें बीच में पैसे डालना या निकालना शामिल नहीं है।',
  'mean reversion': 'मीन रिवर्ज़न में भाव अपने सामान्य स्तर की ओर लौटता है। वह स्तर बदल भी सकता है, इसलिए वापसी तय नहीं है।',
  'look ahead bias': 'बैकटेस्ट में किसी फैसले के लिए ऐसी जानकारी लेना जो उस समय उपलब्ध नहीं थी, जैसे सुबह के सौदे के लिए शाम का बंद भाव लेना।',
  'survivorship bias': 'सिर्फ़ आज बची कंपनियों पर पुराने नियम जाँचने से बंद हो चुकी कंपनियों के नुकसान छूट जाते हैं। इसे सर्वाइवरशिप बायस कहते हैं।',
  overfitting: 'ओवरफिटिंग में नियम पुराने आँकड़ों की संयोग से बनी बातों को भी पैटर्न मान लेता है। इसलिए नए आँकड़ों पर नतीजे बिगड़ सकते हैं।',
  liquidity: 'भाव को ज़्यादा बदले बिना कितनी मात्रा जल्दी खरीदी या बेची जा सकती है, यही लिक्विडिटी है।',
  'market order': 'मार्केट ऑर्डर में सौदा उस समय उपलब्ध सबसे अच्छे भावों पर होता है। पूरे सौदे के लिए एक ही भाव मिलना तय नहीं है।',
  'limit order': 'लिमिट ऑर्डर में सौदा आपके तय भाव या उससे बेहतर भाव पर ही होता है। ऐसा भाव न मिले तो सौदा नहीं होता।',
  'order book': 'ऑर्डर बुक में खरीद और बिक्री के लंबित ऑर्डर उनके भाव और मात्रा के साथ दिखते हैं। ये ऑर्डर रद्द भी हो सकते हैं।',
  'bid ask spread': 'सबसे ऊँची खरीद बोली और सबसे कम बिक्री भाव का अंतर स्प्रेड है।',
  leverage: 'अपनी पूँजी की तुलना में कितना बड़ा सौदा है, यही लीवरेज है। ₹1 लाख से ₹3 लाख का सौदा 3 गुना लीवरेज है। इससे नुकसान भी बढ़ सकता है।',
  margin: 'मार्जिन वह रकम है जो संभावित नुकसान के लिए ब्रोकर के पास जमा रखनी होती है। यह नुकसान की सीमा नहीं है।',
  'stop loss order': 'तय भाव छूने पर स्टॉप ऑर्डर सक्रिय होता है। तेज़ बदलाव में सौदा उस भाव से अलग भाव पर भी हो सकता है।',
  'moving average': 'चल औसत में हाल के कुछ भावों का औसत लेते हैं। नया भाव आने पर सबसे पुराना हट जाता है।',
  backtest: 'पुराने आँकड़ों पर नियम आज़माना बैकटेस्ट है। खर्च जोड़ें और उस समय की जानकारी ही लें। पुराना नतीजा भविष्य की गारंटी नहीं है।',
  volatility: 'भाव या रिटर्न कितने बदलते हैं, इसे अस्थिरता कहते हैं। यह दिशा नहीं बताती।',
  'maximum drawdown': 'खाते के किसी पुराने शिखर से उसके बाद की सबसे बड़ी प्रतिशत गिरावट अधिकतम ड्रॉडाउन है।',
  slippage: 'जिस भाव की उम्मीद थी और जिस भाव पर सौदा हुआ, उनके अंतर को स्लिपेज कहते हैं।',
}))

export function answerQuestion(
  question: string,
  language: Language = 'auto',
  context?: { path?: string; previous?: string; resume?: string; practice?: PracticeSnapshot },
): BuffAnswer {
  const q = normalize(question)
  const lang = preferred(q, language)
  const say = (en: string, hi: string, ...sources: Source[]): BuffAnswer =>
    ({ language: lang, text: lang === 'hi' ? hi : en, sources })
  const unknown = () => say('I couldn’t find a clear course match. Try one topic or a lesson ID.',
    'कोई पक्का स्रोत नहीं मिला। एक विषय या पाठ का नाम बताइए।')
  if (!q || q.length > 500) return unknown()
  const id = q.replaceAll(' ', '-')
  const direct = byId.get(id)
  if (!direct && (/\b(tomorrow|forecast for|price target|target price|guaranteed|sure shot|stock picks?|stock tips?|should (i|we) (buy|sell|hold|trade|invest|short|long)|which (stock|share|option)|what to (buy|sell)|buy now|sell now|invest in|kharidu\w*|bechu\w*|badhega|girega|best stock|recommend\w* (a )?(stock|trade|position))\b/.test(q)
    || /खरीद(?:ूं|ूँ|ना चाहिए)|बेच(?:ूं|ूँ|ना चाहिए)|भविष्यवाणी|बढेगा|गिरेगा|कौन सा शेयर|पक्का मुनाफा/.test(q))) {
    return say('I can explain course concepts, but I can’t pick trades, size a personal position or predict prices. Try a paper example instead.',
      'मैं सौदा या उसकी मात्रा नहीं चुन सकता और भाव की भविष्यवाणी नहीं कर सकता। अभ्यास के लिए काल्पनिक उदाहरण पूछिए।')
  }
  let key = topic(q)
  const recap = key.match(/^(?:(?:phase|module) (\d+) (?:video|recap)|(?:video|recap) (?:phase |module )?(\d+))$/)
  if (recap) {
    const number = Number(recap[1] ?? recap[2])
    if (!phases[number]) return unknown()
    return say(`Open the Phase ${number} video. Choose a chapter to start at that lesson.`,
      `चरण ${number} का वीडियो खोलें। किसी पाठ से शुरू करने के लिए उसका अध्याय चुनें।`,
      { title: `${phases[number].title} · Video`, path: `/videos/${number}` })
  }
  if (/^(?:videos?|video library|course videos?|recap videos?|animated recaps?|वीडियो|वीडियो लाइब्रेरी)$/.test(key))
    return say('Videos has a narrated recap for every phase. Open Chapters & transcript to jump to a specific topic.',
      'Videos में हर चरण का सारांश है। किसी विषय पर सीधे जाने के लिए Chapters & transcript खोलें।',
      { title: 'Video library', path: '/videos' })
  if (/^(?:listen|read aloud|read (?:this )?(?:page|lesson)(?: aloud)?|page reader|voice reader|narration|read this aloud)$/.test(key))
    return say('Press Listen in the top bar to hear the current page in English. You can pause, change the pace or jump to a passage.',
      'ऊपर Listen दबाकर इस पेज को अंग्रेज़ी में सुनें। आप आवाज़ रोक सकते हैं, गति बदल सकते हैं या सीधे किसी हिस्से पर जा सकते हैं।',
      { title: 'About Quant Metro', path: '/about' })
  const practicing = context?.path === simulator.path
  if (practicing || key.includes('simulator') || /^(?:place|submit|enter|set|cancel) /.test(key)) {
    const answer = terminalAnswer(key, lang, practicing ? context?.practice : undefined)
    if (answer) return answer
  }
  key = aliases.get(key) ?? key
  const current = byId.get(context?.path?.match(/^\/learn\/([^/?#]+)/)?.[1] ?? '')
  const follow = /^(this lesson|this module|it|that|its|this|its formula|example|its example|another example|summary|recap|this lesson summary|summary this lesson|this lesson example|quiz this lesson)$/
  if (follow.test(key) || (!key && requestedLanguage(q)) || q === 'tell me more' || key === 'formula') {
    const here = key.includes('this lesson') || key === 'this module'
    if (!here && context?.previous) {
      const previous = topic(normalize(context.previous))
      if (previous && !follow.test(previous)) {
        const suffix = key.includes('formula') ? ' formula' : key.includes('example') ? ' example' : ''
        const previousLang = preferred(normalize(context.previous), 'auto')
        const inherit = language === 'auto' && !requestedLanguage(q) && lang === 'en'
        return answerQuestion(context.previous + suffix, inherit ? previousLang : lang, { ...context, previous: undefined })
      }
    }
    if (current) key = `${topic(normalize(current.id))} ${key.includes('example') ? 'example' : key.includes('formula') ? 'formula' : key.includes('quiz') ? 'quiz' : ''}`.trim()
    else if (here) return unknown()
  }
  if (/^(hi|hello|namaste|नमस्ते|help|buff|hindi|english|हिंदी|हिन्दी)$/.test(q))
    return say('Ask about a course topic, a lab or a lesson ID. Try “What is drawdown?”',
      'पाठ, लैब या किसी विषय के बारे में पूछिए। जैसे, “ड्रॉडाउन क्या है?”')
  if (/^(should )?(start|begin|beginner|first lesson|start (course|learning|trading|quant metro)|course start|new here|roadmap|new trading|trading start|beginner start)$/.test(key))
    return say('Start with Phase 0 and The bid-ask spread. Compare the bid and ask in the order book, then try Quick check.',
      'चरण 0 में The bid-ask spread से शुरू करें। ऑर्डर बुक में खरीद और बिक्री के भाव देखें, फिर Quick check हल करें।',
      first, { title: phases[0].title, path: '/phase/0' })
  if (/^(should )?(practice next|next practice|next lesson|lesson next|continue (course|learning)|study next|next study)$/.test(key)) {
    if (context?.path === simulator.path && key.includes('practice')) return say(
      'Try an order-type drill. Pause the feed, write down the spread and best ask, and place a small buy limit below the best ask. Step the feed to see if it fills. Then compare with a market order, which can fill across several price levels. Use virtual funds only.',
      'ऑर्डर का अभ्यास करें। फ़ीड रोकें, स्प्रेड और सबसे कम बिक्री भाव लिखें, फिर उससे नीचे कम मात्रा का Buy Limit लगाएँ। फ़ीड आगे बढ़ाकर नतीजा देखें। फिर Market ऑर्डर से तुलना करें, जिसमें अलग-अलग भाव पर सौदा हो सकता है। केवल काल्पनिक पूँजी इस्तेमाल करें।',
      simulator, lessonSource(byId.get('order-types')!))
    if (current) {
      const phase = phases[current.phase]
      const next = phase.lessons[phase.lessons.indexOf(current) + 1]
      if (next) return say(`The next lesson on this route is “${next.title}”.`,
        `इस क्रम में अगला पाठ “${next.title}” है।`, lessonSource(next))
      return say(`That is the last lesson in Phase ${current.phase}. Try its mission next.`,
        `यह चरण ${current.phase} का आख़िरी पाठ है। अब उसका मिशन आज़माएँ।`,
        { title: `Phase ${current.phase} mission`, path: `/phase/${current.phase}/mission` })
    }
    const resume = byId.get(context?.resume ?? '')
    const source = resume ? lessonSource(resume) : first
    return say(`Continue on your roadmap with “${source.title}”.`,
      `अपने रोडमैप में “${source.title}” से आगे बढ़ें।`, source)
  }
  if (/^((set )?planned risk( equity stop distance before paper trade)?|simulator (risk|position size)|equity risk|stop distance)$/.test(key))
    return say('On the simulator’s Buy ticket, enter Equity risk (%) and Stop distance (₹). Paper example: ₹1,00,000 × 1% = ₹1,000 budget. Divide by ₹20 stop distance for 50 shares by risk, before cash limits. This per-buy check does not place a stop or cap gap losses.',
      'सिम्युलेटर के Buy फ़ॉर्म में Equity risk (%) और Stop distance (₹) भरें। अभ्यास: ₹1,00,000 × 1% = ₹1,000। ₹20 के अंतर पर जोखिम के हिसाब से 50 शेयर बनते हैं। नकद सीमा अलग है। यह जाँच अपने आप स्टॉप नहीं लगाती और नुकसान ज़्यादा भी हो सकता है।',
      simulator, lessonSource(byId.get('position-sizing')!))
  if (/^(simulator fees|fees simulator|simulator orders fees risk)$/.test(key))
    return say('The simulator charges 0.1% per fill, rounded up to a paisa. Check Transactions for fills and Fees for the session total.',
      'सिम्युलेटर में हर भरे हुए सौदे पर 0.1% शुल्क अगले पूरे पैसे तक बढ़ाकर लिया जाता है। सौदे Transactions में और कुल शुल्क Fees में देखें।', simulator)
  if (/^(simulator feedback|feedback (trades|paper trade|simulator)|review trades)$/.test(key))
    return say('Compare planned risk with fills and fees under Transactions. Write one rule you followed or broke in Journal. For a read-only review of the latest simulator order, ask Buff inside Practice.',
      'Transactions में सौदे और शुल्क देखकर अपने तय जोखिम से तुलना करें। Journal में लिखें कि कौन सा नियम माना या तोड़ा। अभ्यास का आखिरी ऑर्डर समझने के लिए Practice में Buff से पूछें।',
      simulator, lessonSource(byId.get('weekly-review')!))
  if (/^((start|practice|trading|paper trading|paper|new|stock market) )?(simulator|simulation|practice trading|paper trading|practice)( (start|trading|lab|orders|practice|order|practice trading))?$/.test(key))
    return say('Open the simulator with ₹1,00,000 in virtual cash. Pick a scenario and symbol, choose Market or Limit and enter a practice quantity. Check fills and fees, then record your reasoning in the journal. Prices are simulated.',
      'सिम्युलेटर में ₹1,00,000 काल्पनिक पूँजी है। परिदृश्य और शेयर चुनें, Market या Limit और अभ्यास की मात्रा भरें। सौदे और शुल्क देखें, फिर जर्नल में वजह लिखें। भाव काल्पनिक हैं।',
      simulator, lessonSource(byId.get('paper-setup')!))
  if (/^(old |legacy )?(paper trading |paper |trading )?desk$/.test(key))
    return say('Open the original paper trading desk to replay trades and review journal snapshots.',
      'पुराने पेपर ट्रेडिंग डेस्क में अभ्यास के सौदे और जर्नल के स्नैपशॉट देख सकते हैं।', labSource('desk'))
  if (/^(simulator |trade |trading |practice |write |keep |paper trading )?journal( entry| notes)?$/.test(key))
    return say('Before a paper trade, record the reason and planned risk. Afterwards note the result after costs, any rule break and one lesson.',
      'अभ्यास से पहले जर्नल में कारण और तय जोखिम लिखें। बाद में खर्च काटकर नतीजा, टूटा हुआ नियम और एक सीख लिखें।',
      lessonSource(byId.get('trade-journal')!), simulator)
  if (/^((get|practice|take|lesson|quiz) )?(feedback|quiz|quizzes|quick check|quiz feedback|test myself)$/.test(key))
    return say('Open Quick check in a lesson. Choose an answer to see feedback and an explanation, then retry any misses.',
      'किसी पाठ में Quick check खोलें। जवाब चुनने पर कारण और प्रतिक्रिया दिखेंगे। गलत जवाब फिर से आज़माएँ।', first)
  if (/^(indian (units|numbering|numbers|currency)|rupees|inr|paise|(?:1 )?(lakh|crore)( (lakh|crore|rupees))?)$/.test(key))
    return say('₹1 = 100 paise. ₹1 lakh = ₹1,00,000. ₹1 crore = ₹1,00,00,000 = 100 lakh. Company figures may be in lakhs while share prices are in rupees.',
      '₹1 = 100 पैसे। 1 लाख = 1,00,000 और 1 करोड़ = 1,00,00,000 यानी 100 लाख। कंपनी के आँकड़े लाख में और प्रति शेयर भाव रुपये में हो सकते हैं।',
      labSource('company'), lookup('debt equity', 'glossary')!.source)

  const moduleName = key.replace(/^(module|phase) | (module|phase)$/g, '')
  if (moduleName !== key) {
    const phase = phaseNames.get(aliases.get(moduleName) ?? moduleName)
      ?? (/^\d+$/.test(moduleName) ? Number(moduleName) : undefined)
    if (phase !== undefined && phases[phase]) {
      const source = phaseSource(phase)
      return say(`Open Phase ${phase}: ${source.title}.`, `चरण ${phase} खोलें: ${source.title}।`, source)
    }
  }
  const conceptName = key.replace(/^example | example$/g, '')
  const concept = concepts.get(aliases.get(conceptName) ?? conceptName)
  if (concept) return say(concept.en, concept.hi, ...concept.targets)
  const section = sections.get(key)
  if (section) {
    const [title, path] = section
    return say(`Open ${title} in Quant Metro.`, `Quant Metro में ${title} खोलें।`, { title, path })
  }
  const exact = lookup(key, undefined, true)
  const example = !direct && /\bexample\b/.test(key)
  const formula = !direct && /\bformula\b/.test(key) && exact?.kind !== 'lesson'
  const quiz = /\bquiz\b/.test(key)
  const kinds = ['lesson', 'strategy', 'lab', 'glossary', 'book', 'resource'] as const
  const kind = !exact
    ? kinds.find(k => key.startsWith(`${k} `)) ?? kinds.find(k => key.endsWith(` ${k}`))
    : undefined
  if (!exact) {
    if (kind) key = key.startsWith(`${kind} `) ? key.slice(kind.length + 1) : key.slice(0, -kind.length - 1)
    key = key.split(' ').filter(w => !['example', 'formula', 'quiz'].includes(w)).join(' ')
    if (!kind || kind === 'lesson' || kind === 'lab') key = aliases.get(key) ?? key
  }
  if (kind === 'lab' && key === 'rsi') return say('Open Indicator playground and change the RSI lookback.',
    'Indicator playground में RSI की अवधि बदलकर देखें।', labSource('indicators'))
  const lessonId = lessonTopics.get(key)
  if (lessonId && (kind === 'lesson' || quiz)) key = topic(normalize(lessonId))
  if (!quiz && !kind) {
    if (key === 'rsi') return say(
      'RSI (relative strength index) compares recent rises and falls on a 0–100 scale. RSI = 100 × average gain ÷ (average gain + average loss), using smoothed averages. Gains of 3 and losses of 1 give 75. Try it in Indicator playground.',
      'RSI हाल की तेजी और गिरावट की तुलना 0 से 100 तक करता है। RSI = 100 × औसत बढ़त ÷ (औसत बढ़त + औसत गिरावट)। ये समतल किए हुए औसत हैं। बढ़त 3 और गिरावट 1 हो तो RSI 75 है। Indicator playground में आज़माएँ।',
      lessonSource(byId.get('trend-momentum')!), labSource('indicators'), lookup('rsi', 'formula')!.source)
    if (/^(position size|size position|trade size)$/.test(key)) return say(
      'Position size = planned loss budget ÷ |entry − stop|, rounded down. Paper example: ₹1,00,000 × 1% ÷ ₹20 = 50 shares before costs and cash limits. A gap can make the loss larger.',
      'पोज़िशन साइज़ = तय जोखिम की रकम ÷ एंट्री और स्टॉप के भाव का अंतर। नीचे की पूर्ण संख्या लें। अभ्यास: ₹1,00,000 × 1% ÷ ₹20 = 50 शेयर। खर्च और नकद सीमा भी देखें। भाव उछलने से नुकसान बढ़ सकता है।',
      lessonSource(byId.get('position-sizing')!), labSource('sizing'), lookup('position size', 'formula')!.source)
    if (key === 'drawdown') return say(
      'Drawdown measures the fall from the highest account value so far: (peak − current value) ÷ peak. From ₹1,25,000 to ₹1,00,000 that’s 20%. Getting back to the peak takes a 25% gain.',
      'ड्रॉडाउन खाते के अब तक के सबसे ऊँचे मूल्य से प्रतिशत गिरावट है। ₹1,25,000 से ₹1,00,000 पर आना 20% गिरावट है। वापस शिखर पर जाने के लिए 25% बढ़त चाहिए।',
      lessonSource(byId.get('drawdown-recovery')!), lookup('drawdown depth', 'formula')!.source)
    if (/^(future|option|future option|option future|call put|put call)$/.test(key)) return say(
      'A futures contract binds both sides to settle. An option buyer pays a premium for a choice: a call gives the right to buy, a put the right to sell, at the strike price.',
      'फ्यूचर्स में दोनों पक्षों के लिए निपटान ज़रूरी है। ऑप्शन खरीदार प्रीमियम देकर अधिकार लेता है, बाध्यता नहीं। कॉल तय भाव पर खरीदने का और पुट बेचने का अधिकार है।',
      lessonSource(byId.get('futures-options')!), labSource('options'))
  }
  if (formula && key === 'sharpe ratio') key = 'annualised sharpe'
  const entry = exact ?? lookup(key, formula ? 'formula' : quiz ? 'lesson' : kind)
  if (!entry) return unknown()
  const { lesson, source, term } = entry
  if (quiz && lesson) return say(`Try Quick check: ${lesson.quiz[0][0]}`,
    `चरण ${lesson.phase} में “${source.title}” खोलें और Quick check हल करें। सवाल अंग्रेज़ी में हैं।`, source)
  const text = example && lesson ? lesson.example : entry.text
  const guidance = lesson
    ? `चरण ${lesson.phase} में “${source.title}” खोलें। ${term ? `इसमें “${term}” की परिभाषा` : example ? 'Numbers में उदाहरण' : 'चरणबद्ध विवरण'} अंग्रेज़ी में है।`
    : `“${source.title}” खोलें। इस विषय की सामग्री अंग्रेज़ी में है।`
  const translation = (!formula || key === 'vwap' || key === 'exponential moving average') && hindi.get(key)
  return say(concise(text), translation || guidance, source)
}
