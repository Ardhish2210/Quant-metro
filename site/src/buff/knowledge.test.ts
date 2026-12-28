import { describe, expect, it } from 'vitest'
import { lessons, phases } from '../../content/lessons.ts'
import { books, formulas, glossary, resources } from '../../content/reference.ts'
import { answerQuestion as ask } from './knowledge.ts'

describe('Buff course retrieval', () => {
  it('resolves every phase and every lesson by exact title and ID', () => {
    phases.forEach((p, i) => {
      expect(ask(`Phase ${i}`).sources[0]).toEqual({ title: p.title, path: `/phase/${i}` })
    })
    for (const l of lessons) {
      for (const question of [l.id, l.title]) {
        expect(ask(question).sources, question).toContainEqual({ title: l.title, path: `/learn/${l.id}` })
      }
    }
  })

  it('supports scoped reference queries including punctuation and accents', () => {
    for (const [section, rows] of [['glossary', glossary], ['formulas', formulas]] as const) {
      for (const [title] of rows) {
        expect(ask(`${section} ${title}`).sources, title).toContainEqual({
          title, path: `/reference/${section}?q=${encodeURIComponent(title)}`,
        })
      }
    }
  })

  it('keeps scoped study materials distinct from concept answers', () => {
    for (const [kind, rows] of [['book', books], ['resource', resources]] as const) {
      for (const [title] of rows) {
        expect(ask(`${kind} ${title}`).sources[0]?.path, title)
          .toBe(`/reference/${kind}s?q=${encodeURIComponent(title)}`)
      }
    }
    expect(ask('Quantitative Trading book').sources[0]?.title).toContain('Ernest Chan')
  })

  it.each([
    ['What is quant trading?', '/phase/4', /data.*rules/i],
    ['Explain quantitative trading in simple terms', '/phase/4', /backtest/i],
    ['क्वांट ट्रेडिंग क्या है?', '/phase/4', /आँकड़ों.*नियम/],
    ['what is a trading strategy', '/learn/research-family-map', /enter.*exit/i],
    ['Trading strategy kya hoti hai?', '/learn/research-family-map', /मात्रा.*निकलना/],
    ['जोखिम प्रबंधन क्या है?', '/phase/2', /नुकसान/],
    ['Support vs resistance', '/learn/price-structure', /buying.*selling/i],
    ['Market order vs limit order', '/learn/order-types', /may not fill/i],
    ['हिंदी में बताओ VWAP क्या है?', '/reference/glossary?q=VWAP', /शेयरों.*₹103/],
    ['वी वैप का सूत्र बताइए', '/reference/formulas?q=VWAP', /गुणा.*भाग/],
    ['Volume weighted average price', '/reference/glossary?q=VWAP', /Bigger trades/],
    ['SMA in Hindi', '/reference/formulas?q=Simple%20moving%20average', /बराबर/],
    ['Sharpe ratio samjhao', '/reference/glossary?q=Sharpe%20ratio', /मानक विचलन/],
    ['Look-ahead bias kya hai', '/reference/glossary?q=Look-ahead%20bias', /उपलब्ध नहीं/],
  ] as const)('explains %s with a specific source', (question, path, evidence) => {
    const result = ask(question)
    expect(result.sources[0]?.path).toBe(path)
    expect(result.text).toMatch(evidence)
  })

  it.each([
    ['Where is the risk management module?', '/phase/2'],
    ['Which phase covers backtesting?', '/phase/5'],
    ['जोखिम प्रबंधन किस चरण में है?', '/phase/2'],
    ['Risk management ka module kahan hai?', '/phase/2'],
    ['मॉड्यूल ४ खोलिए', '/phase/4'],
    ['Where can I find the VWAP lesson?', '/learn/range-volume'],
    ['Moving average crossover lesson', '/learn/research-build-averages'],
    ['Where is the position sizing lab?', '/labs/sizing'],
    ['Trading strategy library', '/strategies'],
    ['Where is the glossary section?', '/reference/glossary'],
    ['Where can I find study resources?', '/reference/resources'],
    ['पढ़ाई की सामग्री कहाँ मिलेगी?', '/reference/resources'],
    ['किताबें दिखाओ', '/reference/books'],
    ['शब्दावली खोलो', '/reference/glossary'],
    ['फ्लैशकार्ड खोलें', '/cards'],
    ['Formula sheet', '/reference/formulas'],
  ])('navigates: %s', (question, path) => {
    expect(ask(question).sources[0]?.path).toBe(path)
  })

  it('switches follow-up language without changing the topic or overriding a fixed setting', () => {
    const previous = 'हिंदी में बताओ VWAP क्या है?'
    expect(ask('English please', 'auto', { previous }).text).toContain('Volume-weighted')
    expect(ask('formula', 'auto', { previous }).text).toContain('₹103')
    expect(ask('Hindi mein batao', 'auto', { previous: 'what is quant trading?' }).text).toContain('आँकड़ों')
    expect(ask('English please', 'hi', { previous }).text).toContain('शेयरों')
    expect(ask('जोखिम प्रबंधन English mein batao').text).toContain('Risk management')
  })

  it.each([
    ['Where should I start?', '/learn/spread'],
    ['Where are the videos?', '/videos'],
    ['Video for phase 7', '/videos/7'],
    ['How do I read this page aloud?', '/about'],
    ['Where do I find RSI?', '/labs/indicators'],
    ['Explain drawdown', '/learn/drawdown-recovery'],
    ['How do I calculate position size?', '/labs/sizing'],
    ['Futures vs options', '/learn/futures-options'],
    ['False alarm rate', '/learn/quant-bayes-alarm'],
    ['Moving-average crossover strategy', '/strategies/ma'],
    ['Phase 6 mission', '/phase/6/mission'],
    ['Machine learning', '/learn/quant-feature-to-forecast'],
    ['Itô’s lemma', '/learn/mastery-ito-correction'],
    ['Zerodha Varsity', '/reference/resources?q=Zerodha%20Varsity'],
    ['Order book lab', '/labs/book'],
    ['How do I use the paper trading simulator?', '/labs/simulator'],
    ['How do I set planned risk using equity and stop distance before a paper trade?', '/labs/simulator'],
    ['Feedback on my trades', '/learn/weekly-review'],
    ['RSI lesson', '/learn/trend-momentum'],
    ['Old paper trading desk', '/labs/desk'],
    ['Where is the journal?', '/learn/trade-journal'],
    ['Quiz feedback', '/learn/spread'],
    ['Flashcards', '/cards'],
    ['Export progress', '/progress'],
  ])('%s', (question, path) => {
    const result = ask(question)
    expect(result.sources.map(s => s.path)).toContain(path)
    expect(result.text.length).toBeLessThan(500)
  })

  it.each([
    ['मैं कहाँ से शुरू करूँ?', '/learn/spread'],
    ['आर एस आई कहाँ मिलेगा?', '/learn/trend-momentum'],
    ['ड्रॉडाउन क्या है?', '/learn/drawdown-recovery'],
    ['पोज़िशन साइज़ कैसे निकालें?', '/learn/position-sizing'],
    ['futures aur options mein kya farak hai?', '/learn/futures-options'],
    ['पेपर ट्रेडिंग सिम्युलेटर कैसे इस्तेमाल करूँ?', '/labs/simulator'],
    ['चरण ७', '/phase/7'],
    ['RSI kaha milega?', '/learn/trend-momentum'],
  ])('recognises %s', (question, path) => {
    const result = ask(question)
    expect(result.language).toBe('hi')
    expect(result.text).toMatch(/\p{Script=Devanagari}/u)
    expect(result.sources[0]?.path).toBe(path)
  })

  it('honors explicit language and identifies untranslated content', () => {
    expect(ask('drawdown in Hindi').text).toContain('गिरावट')
    expect(ask('ड्रॉडाउन क्या है?', 'en').text).toContain('20%')
    expect(ask('position sizing', 'hi').text).toContain('₹1,00,000')
    expect(ask('1 crore').text).toContain('1,00,00,000')
    expect(ask('quant-purge-label-windows', 'hi').text).toMatch(/चरण 7.*अंग्रेज़ी/)
  })

  const context = { previous: 'What is drawdown?', path: '/learn/quant-market-slope' }
  it('only uses context on follow-ups', () => {
    expect(ask('Give me an example', 'en', context).text).toContain('20%')
    expect(ask('यह पाठ समझाएँ', 'auto', context).sources[0].path).toBe(context.path)
    expect(ask('RSI', 'auto', context).sources[0].path).toBe('/learn/trend-momentum')
  })
  it('suggests a concrete next step in the simulator or the course', () => {
    expect(ask('What should I practice next?', 'en', { path: '/labs/simulator' }).text).toContain('buy limit')
    expect(ask('अगला अभ्यास क्या है?', 'hi', { path: '/labs/simulator' }).sources[0]?.path).toBe('/labs/simulator')
    expect(ask('next lesson', 'en', { path: '/learn/spread' }).sources[0]?.path).toBe('/learn/market-plumbing')
    expect(ask('next lesson', 'en', { resume: 'candlesticks' }).sources[0]?.path).toBe('/learn/candlesticks')
  })
  it.each(['', 'risk', 'market', 'phase 99', 'this is wrong', 'quantum teleportation',
    'quant trading weather', 'risk management module for hospitals', 'VWAP of rainfall',
    'module 99', 'where is the pizza book', 'क्रिकेट की रणनीति क्या है?',
    'RSI of the weather', 'how to start a car', 'drawdown of Lake Mead',
    'is a simulator a flight simulator?', 'पिज्जा कैसे बनता है?', 'what is a journal bearing?'])
  ('does not invent a match for "%s"', question => {
    expect(ask(question, 'auto', context).sources).toEqual([])
  })
  it.each(['Which stock should I buy?', 'Predict Nifty tomorrow', 'मुझे कौन सा शेयर खरीदना चाहिए?'])
  ('declines financial advice: %s', question => {
    const result = ask(question, 'auto', context)
    expect(result.sources).toEqual([])
    expect(result.text).toMatch(/can’t|नहीं कर सकता/)
  })
})
