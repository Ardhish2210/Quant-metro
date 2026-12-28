// @vitest-environment jsdom
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { pagePassages } from './text'

function read(html: string) {
  const root = document.createElement('main')
  root.innerHTML = html
  document.body.replaceChildren(root)
  const before = root.outerHTML
  const passages = pagePassages(root)
  expect(root.outerHTML).toBe(before)
  return passages
}

function speech(html: string) {
  return read(html).map(p => p.text).join(' ')
}

describe('pagePassages', () => {
  it('reads nested teaching blocks once, including closed details, with heading context', () => {
    expect(read(`
      <h1>Learn<br>the <em>spread</em></h1>
      <dl><dt>Bid</dt><dd>The <strong>best</strong> offer to buy.</dd></dl>
      <h2>Work it out</h2><ol class="teach-walk"><li>Find the ask</li><li>Subtract the bid.</li></ol>
      <details><summary>A deeper look</summary><p>Check liquidity.</p>
        <details><summary>Optional reading</summary><figure><blockquote>Wait.</blockquote>
        <figcaption>From <cite>Market notes</cite></figcaption></figure></details>
      </details><aside>Try again.</aside>`)).toEqual([
      { heading: 'Learn the spread', text: 'Learn the spread. Bid. The best offer to buy.' },
      { heading: 'Work it out', text: 'Work it out. Find the ask. Subtract the bid.' },
      { heading: 'A deeper look', text: 'A deeper look. Check liquidity.' },
      { heading: 'Optional reading', text: 'Optional reading. Wait. From Market notes.' },
      { heading: 'Work it out', text: 'Try again.' },
    ])
  })

  it('includes scene steps, quiz and lab choices, practice prompts and feedback', () => {
    expect(speech(`
      <section class="scene"><div class="stage">Duplicate</div>
      <ol class="scene-steps"><li><button><span aria-hidden="true">1</span>Buy low</button></li>
      <li><button>Sell high</button></li></ol></section>
      <fieldset><legend>Which side?</legend><div class="teach-options">
      <button>Bid</button><button>Ask</button></div><p role="status">Correct.</p></fieldset>
      <button class="st-choice">Mean reversion</button>
      <div class="il-key"><button disabled>A is real</button><button>B is real</button></div>
      <div class="teach-note"><label>Explain why.</label><textarea>Draft</textarea><small>Saved</small></div>
      <label><input type="checkbox">Compare your results</label><button>Reset</button>`))
      .toBe('Buy low. Sell high. Which side? Bid. Ask. Correct. Mean reversion. A is real. B is real. Explain why. Compare your results.')
  })

  it('ignores hidden alternate layouts, app controls and explicit opt outs', () => {
    expect(speech(`
      <style>.mobile-line { display: none }</style>
      <nav>Jump</nav><div class="reader-controls">Pause</div><div data-reader-skip><p>Secret</p></div>
      <div hidden>Hidden</div><span class="sr-only">Assistive</span>
      <div style="visibility:hidden">Hidden</div><div aria-hidden="true">Hidden</div>
      <div style="position:absolute;left:-9999px">Offscreen</div>
      <section class="metro-layout"><h2>Phase one</h2><a>Start here</a></section>
      <div class="mobile-line">Phase one</div>
      <svg role="img" aria-label="Price history"><text>Tick labels</text></svg>`))
      .toBe('Phase one. Start here. Price history.')
    expect(read('<button>Pause</button>')).toEqual([])
  })

  it('separates adjacent route titles, descriptions and table cells', () => {
    expect(speech(`<a class="lab-tile"><div><strong>Drawdown</strong><span>Find the peak</span></div></a>
      <div><span>Risk</span><b>12%</b></div>
      <table><caption>Market depth</caption><tbody><tr><th>Ask</th><td>₹10</td></tr></tbody></table>`))
      .toBe('Drawdown. Find the peak. Risk 12 percent. Market depth. Ask. 10 rupees.')
  })

  it('does not speak stored notes, editable fields, Python output or private trading history', () => {
    expect(speech(`
      <article class="st-note"><p>My answer</p></article>
      <input value="My name"><textarea>Draft</textarea><div contenteditable>Edits</div>
      <div class="python-cell"><textarea>print(secret)</textarea><pre>secret</pre></div>
      <section class="sim-ledger"><h2>Ledger</h2><ul><li>Plan: secret</li><li>Journal</li></ul></section>
      <div class="qd-card"><strong>Working order</strong><div>Limit</div>
        <small>My reason</small><button>Cancel order</button></div>
      <details class="qd-card"><summary>Trade journal</summary><details>My breach</details></details>
      <div class="qd-card"><details><summary>My review</summary></details></div>
      <div class="il-pair"></div><b>Score</b><ol><li>My clue</li></ol>`))
      .toBe('Ledger. Working order. Limit. Trade journal. Score.')
  })

  it('prepares currency, percentages, basis points and operators without rounding', () => {
    expect(speech('<p>₹1,23,456.05 + ₹1.01 − ₹0.50 = ₹1,23,456.56.</p>'))
      .toBe('123456 rupees and 5 paise plus 1 rupee and 1 paisa minus 50 paise equals 123456 rupees and 56 paise.')
    expect(speech('<p>P&amp;L: ₹-2.5. ₹0.00. ₹1.005. RSI ≥ 12.05% × 2. Fee: 15 bps.</p>'))
      .toBe('profit and loss: minus 2 rupees and 50 paise. 0 rupees. 1.005 rupees. R S I greater than or equal to 12.05 percent times 2. Fee: 15 basis points.')
  })

  it('uses one accessible representation of KaTeX and handles annotation-only formulas', () => {
    expect(speech(`<div class="st-math">${katex.renderToString(String.raw`\frac{x^2}{2}`)}</div>`))
      .toBe('x squared divided by 2.')
    expect(speech(String.raw`<span class="katex"><span class="katex-mathml"><math><semantics>
      <annotation encoding="application/x-tex">\frac{a}{b}\times 2</annotation></semantics></math></span>
      <span class="katex-html">duplicate</span></span>`)).toBe('a divided by b times 2.')
  })

  it('prefers complete sentences and clauses, keeping long terms and decimals intact', () => {
    const sentence = 'Compare the risk-adjusted return with 12345.6789 before changing the rule.'
    const prose = Array(10).fill(sentence).join(' ')
    const passages = read(`<h2>Risk</h2><p>${prose}</p>`)
    expect(passages.map(p => p.text).join(' ')).toBe(`Risk. ${prose}`)
    expect(passages.every(p => p.heading === 'Risk' && p.text.length <= 220 && p.text.endsWith('.'))).toBe(true)
    expect(passages[0].text).toBe(`Risk. ${sentence} ${sentence}`)
    const clause = 'risk-adjusted 12345.6789 '.repeat(6).trimEnd()
    expect(read(`<p>${clause}; ${clause}</p>`)[0].text).toBe(`${clause};`)
    expect(read('x'.repeat(501)).every(p => p.text.length <= 220)).toBe(true)
  })
})
