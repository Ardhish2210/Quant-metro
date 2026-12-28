import type { Language } from './knowledge.ts'

// Strip Latin accents and nukta, not vowel signs or viramas.
export function normalize(text: string) {
  return text.toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f\u093c\u200c-\u200d'’]/g, '')
    .replace(/[०-९]/g, d => String(d.charCodeAt(0) - 0x966))
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim()
}

export function requestedLanguage(q: string) {
  if (/\benglish\b|अंग्रेजी|इंग्लिश/.test(q)) return 'en'
  if (/\b(hindi|hinglish)\b|हिंदी|हिन्दी/.test(q)) return 'hi'
}

export function preferred(q: string, language: Language) {
  if (language !== 'auto') return language
  const requested = requestedLanguage(q)
  if (requested) return requested
  return /\p{Script=Devanagari}|\b(kya|kaise|kese|hai|hain|hota|hoti|samjha\w*|bata\w*|btao|kaha[n]?|kidhar|mujhe|mera|meri|kitn[aei]|shuru|karu[n]?|ka|ki|ke|mein|matlab|namaste|kharidu\w*|dikhao|kholo|milega|jokhim)\b/u.test(q)
    ? 'hi' : 'en'
}

const translations: Record<string, string> = {
  क्वांट: 'quant', क्वान्ट: 'quant', क्वांटिटेटिव: 'quantitative', स्ट्रैटेजी: 'strategy',
  स्ट्रेटेजी: 'strategy', ranneeti: 'strategy', ranniti: 'strategy', prabandhan: 'management',
  वीवैप: 'vwap', वीवाप: 'vwap', वीडब्ल्यूएपी: 'vwap', एमएसीडी: 'macd', एटीआर: 'atr',
  स्लिपेज: 'slippage', लिक्विडिटी: 'liquidity', लिमिट: 'limit', मार्केट: 'market',
  सपोर्ट: 'support', रेजिस्टेंस: 'resistance', कैंडलस्टिक: 'candlestick',
  मॉड्यूल: 'module', मॉड्युल: 'module', कोर्स: 'course', मिशन: 'mission', chapter: 'lesson',
  तकनीकी: 'technical', मौलिक: 'fundamental', विश्लेषण: 'analysis',
  लेसन: 'lesson', रोडमैप: 'roadmap', प्रगति: 'progress', प्रोग्रेस: 'progress',
  शब्दावली: 'glossary', शब्दकोश: 'glossary', ग्लॉसरी: 'glossary', संदर्भ: 'reference',
  किताब: 'book', पुस्तक: 'book', किताबें: 'books', पुस्तकें: 'books', किताबों: 'books',
  संसाधन: 'resources', सामग्री: 'material', अध्ययन: 'study', पढाई: 'study',
  फ्लैशकार्ड: 'flashcards', फ्लैशकार्ड्स: 'flashcards', नोट्स: 'notes',
  फॉर्मूले: 'formula', सूत्रों: 'formula', रणनीतियां: 'strategy', रणनीतियाँ: 'strategy',
  आरएसआई: 'rsi', ड्रॉडाउन: 'drawdown', ड्राडाउन: 'drawdown', गिरावट: 'drawdown',
  पोजिशन: 'position', पोजीशन: 'position', साइज: 'size', साइजिंग: 'size',
  फ्यूचर्स: 'future', फ्यूचर: 'future', ऑप्शन: 'option', ऑप्शंस: 'option',
  वायदा: 'future', विकल्प: 'option', कॉल: 'call', पुट: 'put',
  शेयर: 'stock', बाजार: 'market', जोखिम: 'risk', रिस्क: 'risk', jokhim: 'risk',
  प्रबंधन: 'management', मैनेजमेंट: 'management', मार्जिन: 'margin', लीवरेज: 'leverage',
  स्टॉप: 'stop', लॉस: 'loss', स्प्रेड: 'spread', बोली: 'bid', ऑर्डर: 'order',
  वॉल्यूम: 'volume', अस्थिरता: 'volatility', मूविंग: 'moving', एवरेज: 'average',
  बैकटेस्ट: 'backtest', बैकटेस्टिंग: 'backtest', शार्प: 'sharpe', रेशियो: 'ratio',
  ट्रेडिंग: 'trading', ट्रेड: 'trade', पेपर: 'paper', सिम्युलेटर: 'simulator',
  सिमुलेटर: 'simulator', डेस्क: 'desk', पुराना: 'old', purana: 'old',
  जर्नल: 'journal', डायरी: 'journal', फीडबैक: 'feedback', प्रतिक्रिया: 'feedback',
  क्विज: 'quiz', सवाल: 'quiz', अभ्यास: 'practice', abhyas: 'practice', practise: 'practice',
  फेज: 'phase', चरण: 'phase', पाठ: 'lesson', अध्याय: 'lesson', लैब: 'lab',
  रणनीति: 'strategy', सूत्र: 'formula', फॉर्मूला: 'formula', उदाहरण: 'example',
  सारांश: 'summary', इस: 'this', यह: 'this', इसका: 'its', इसके: 'its', इसे: 'it', अगला: 'next', आगे: 'next',
  शुरुआत: 'start', शुरू: 'start', shuru: 'start', shuruaat: 'start', shuruat: 'start',
  लाख: 'lakh', करोड: 'crore', lakhon: 'lakh', lac: 'lakh', karod: 'crore',
  रुपये: 'rupees', रुपए: 'rupees', रुपया: 'rupees', rupee: 'rupees',
  sizing: 'size', backtesting: 'backtest', options: 'option', futures: 'future',
  strategies: 'strategy', formulas: 'formula', examples: 'example', labs: 'lab',
  lakh: 'lakh', lakhs: 'lakh', crores: 'crore', stocks: 'stock',
}

const filler = new Set(normalize(`
  what whats is are does do how can could would the a an i you my me we to of on in for
  and or vs between difference compare please tell give show find where learn about explain
  define meaning definition means work works use using calculate calculated get
  open go see want need terms briefly with more help buff answer reply switch
  hindi english hinglish detail understand teach locate navigate access link section page
  खोलो खोलिए दिखाएं दिखाएँ दिखाइए बताइये समझाइये समझा कृपया मिलेंगे मिलेगी बताना
  बारे सरल ढूंढें ढूँढें खोजें ढूँढूँ
  kholo kholiye dikha dijiye samjhayen samjhae samjhaaye bata bare baare
  milenge milegi bta bataana kripya
  क्या कैसे है हैं होती होता होते समझाओ समझाएं समझाएँ समझाइए बताओ बताएं बताएँ बताइए मुझे में का की के
  को पर से और या कहाँ कहां किधर मिलता मिलेगा मिले ढूंढूं करूं करूँ करें करना करते मैं
  दिखाओ दो दें दीजिए हिंदी हिन्दी अंग्रेजी इंग्लिश जवाब भाषा आसान शब्दों मतलब अंतर बीच
  लगाएं निकालें निकालूं इस्तेमाल उपयोग चलाएं चलाएँ चलाऊं चलाऊँ खोलें खोलूं सीखूं सीखें कीजिए
  kya kaise kese hai hain h hota hoti hote samjhao samjhaao samjhaiye samjha
  batao bataiye btao mujhe mein mai main ka ki ke ko par se aur ya kaha kahan kidhar
  milega milta karu karun kare karna karte dikhao do matlab antar farak farq beech
  sikhu seekhu chalaun chalau chalana nikale nikalu nikalte kro karo
`).split(' '))

export function topic(q: string) {
  return q.replace(phrasePattern, phrase => phrases.get(phrase)!)
    .split(' ').filter(w => w && !filler.has(w))
    .map(w => Object.hasOwn(translations, w) ? translations[w] : w).join(' ')
}

const phrases = new Map(Object.entries({
  'draw down': 'drawdown', 'ड्रॉ डाउन': 'drawdown', 'f o': 'future option',
  'r s i': 'rsi', 'आर एस आई': 'rsi', 'v w a p': 'vwap', 'वी वैप': 'vwap',
  'वी डब्ल्यू ए पी': 'vwap', 'एम ए सी डी': 'macd', 'ए टी आर': 'atr',
  'flash cards': 'flashcards', 'back testing': 'backtest', 'back test': 'backtest',
  'simple terms': '', 'simple words': '', 'simple english': '', 'simple hindi': '',
  'which phase covers': 'phase', 'which module covers': 'module',
  'किस चरण': 'phase', 'किस मॉड्यूल': 'module', 'kis phase': 'phase', 'kis module': 'module',
  'where can i study': '', 'where do i study': '',
}))
const phrasePattern = new RegExp(`(?<!\\S)(?:${[...phrases.keys()].join('|')})(?!\\S)`, 'g')
